"use client";

import React, { useEffect, useRef, useState, useCallback } from "react";
import { Camera, CameraOff, RefreshCw, AlertCircle, Video, Pause, RotateCcw } from "lucide-react";
import { Html5Qrcode, CameraDevice, Html5QrcodeScannerState } from "html5-qrcode";

interface QrCameraScannerProps {
  onScanSuccess: (decodedText: string) => void;
  isProcessing: boolean;
  isPaused?: boolean;
  disabled?: boolean;
  onResumeScan?: () => void;
}

export default function QrCameraScanner({
  onScanSuccess,
  isProcessing,
  isPaused = false,
  disabled = false,
  onResumeScan,
}: QrCameraScannerProps) {
  const [cameras, setCameras] = useState<CameraDevice[]>([]);
  const [selectedCameraId, setSelectedCameraId] = useState<string>("");
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const [lastScannedCode, setLastScannedCode] = useState<string | null>(null);

  const scannerRef = useRef<Html5Qrcode | null>(null);
  const isScanningRef = useRef<boolean>(false);
  const isPausedRef = useRef<boolean>(false);
  const lastScanTimeRef = useRef<number>(0);
  const lastScannedCodeRef = useRef<string | null>(null);
  const readerElementId = "admin-qr-reader-viewport";

  // Lấy danh sách camera khả dụng
  useEffect(() => {
    let isMounted = true;

    async function loadCameras() {
      try {
        const devices = await Html5Qrcode.getCameras();
        if (isMounted) {
          if (devices && devices.length > 0) {
            setCameras(devices);
            // Ưu tiên camera sau (back / environment) nếu có, hoặc camera đầu tiên
            const backCam = devices.find(
              (d: any) =>
                d.label.toLowerCase().includes("back") ||
                d.label.toLowerCase().includes("rear") ||
                d.label.toLowerCase().includes("environment")
            );
            setSelectedCameraId(backCam ? backCam.id : devices[0].id);
          } else {
            setCameraError("Không tìm thấy thiết bị camera / webcam nào.");
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          const errMsg = err instanceof Error ? err.message : String(err);
          setCameraError(
            `Không thể truy cập camera. Vui lòng cấp quyền camera trong trình duyệt (${errMsg}).`
          );
        }
      }
    }

    loadCameras();

    return () => {
      isMounted = false;
    };
  }, []);

  // Xử lý dừng scanner an toàn
  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === Html5QrcodeScannerState.PAUSED) {
          try {
            scannerRef.current.resume();
          } catch {
            // ignore
          }
        }
        if (state === Html5QrcodeScannerState.SCANNING || isScanningRef.current) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch {
        // bỏ qua lỗi nếu đã dừng
      } finally {
        scannerRef.current = null;
        isScanningRef.current = false;
        isPausedRef.current = false;
        setIsScanning(false);
      }
    }
  }, []);

  // Xử lý bật scanner
  const startScanner = useCallback(
    async (cameraId?: string) => {
      setCameraError(null);
      await stopScanner();

      const camId = cameraId || selectedCameraId;
      if (!camId) {
        setCameraError("Vui lòng chọn một thiết bị camera.");
        return;
      }

      try {
        const html5QrCode = new Html5Qrcode(readerElementId);
        scannerRef.current = html5QrCode;

        await html5QrCode.start(
          camId,
          {
            fps: 12,
            qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
              const edgeSize = Math.floor(Math.min(viewfinderWidth, viewfinderHeight) * 0.72);
              return { width: edgeSize, height: edgeSize };
            },
            aspectRatio: 1.0,
          },
          (decodedText: string) => {
            const now = Date.now();
            // Chống quét trùng lặp cùng một mã trong vòng 15 giây
            if (
              now - lastScanTimeRef.current < 15000 &&
              lastScannedCodeRef.current === decodedText
            ) {
              return;
            }

            if (isProcessing || disabled || isPaused || isPausedRef.current) {
              return;
            }

            // Ghi nhận thời gian và mã vừa quét
            lastScanTimeRef.current = now;
            lastScannedCodeRef.current = decodedText;
            setLastScannedCode(decodedText);

            // Ngưng quét liên tục ngay lập tức sau khi bắt được mã
            isPausedRef.current = true;
            try {
              if (
                scannerRef.current &&
                scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
              ) {
                scannerRef.current.pause(true);
              }
            } catch (err) {
              console.warn("Lỗi khi pause camera scanner:", err);
            }

            onScanSuccess(decodedText);
          },
          () => {
            // Không quét thấy mã trong frame - bỏ qua log để tránh spam
          }
        );

        isScanningRef.current = true;
        setIsScanning(true);
      } catch (err: unknown) {
        const errMsg = err instanceof Error ? err.message : String(err);
        setCameraError(`Không thể khởi động camera: ${errMsg}`);
        setIsScanning(false);
        isScanningRef.current = false;
      }
    },
    [selectedCameraId, isProcessing, disabled, isPaused, onScanSuccess, stopScanner]
  );

  // Quản lý trạng thái pause / resume dựa trên prop `isPaused`
  useEffect(() => {
    isPausedRef.current = Boolean(isPaused);
    if (!scannerRef.current) return;

    try {
      const state = scannerRef.current.getState();
      if (isPaused) {
        if (state === Html5QrcodeScannerState.SCANNING) {
          scannerRef.current.pause(true);
        }
      } else {
        if (state === Html5QrcodeScannerState.PAUSED) {
          scannerRef.current.resume();
        }
      }
    } catch (err) {
      console.warn("Lỗi khi đồng bộ pause/resume scanner:", err);
    }
  }, [isPaused]);

  // Tiếp tục quét thủ công
  const handleManualResume = useCallback(() => {
    lastScannedCodeRef.current = null;
    setLastScannedCode(null);
    if (onResumeScan) {
      onResumeScan();
    } else if (scannerRef.current) {
      try {
        if (scannerRef.current.getState() === Html5QrcodeScannerState.PAUSED) {
          scannerRef.current.resume();
        }
        isPausedRef.current = false;
      } catch (err) {
        console.warn("Lỗi khi resume scanner:", err);
      }
    }
  }, [onResumeScan]);

  // Dọn dẹp khi unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  return (
    <div className="flex flex-col h-full bg-[#111827] border border-zinc-800 rounded-2xl p-5 shadow-xl">
      {/* Header controls */}
      <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
        <div className="flex items-center gap-2">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Camera className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              Camera Quét Mã QR
              {isScanning && !isPaused && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  Đang quét
                </span>
              )}
              {isScanning && isPaused && (
                <span className="flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  Tạm dừng quét
                </span>
              )}
            </h3>
            <p className="text-[11px] text-zinc-400">
              Nhận diện tự động mã QR thẻ thành viên qua webcam quầy lễ tân
            </p>
          </div>
        </div>

        {/* Start / Stop button */}
        {isScanning ? (
          <button
            type="button"
            onClick={stopScanner}
            className="px-3 py-1.5 bg-red-500/15 hover:bg-red-500/25 border border-red-500/30 text-red-400 hover:text-red-300 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <CameraOff className="w-3.5 h-3.5" />
            Tắt Camera
          </button>
        ) : (
          <button
            type="button"
            onClick={() => startScanner()}
            disabled={!selectedCameraId || disabled}
            className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 text-xs font-black rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-500/10"
          >
            <Camera className="w-3.5 h-3.5" />
            Bật Camera
          </button>
        )}
      </div>

      {/* Camera device selector */}
      {cameras.length > 1 && (
        <div className="pt-3 flex items-center gap-2">
          <Video className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="text-[11px] text-zinc-400">Chọn thiết bị:</span>
          <select
            value={selectedCameraId}
            onChange={(e) => {
              const newId = e.target.value;
              setSelectedCameraId(newId);
              if (isScanning) {
                startScanner(newId);
              }
            }}
            className="flex-1 bg-[#0c101d] border border-zinc-800 text-xs text-zinc-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-emerald-500/50"
          >
            {cameras.map((cam, idx) => (
              <option key={cam.id} value={cam.id}>
                {cam.label || `Camera ${idx + 1}`}
              </option>
            ))}
          </select>
        </div>
      )}

      {/* Scanner Viewport */}
      <div className="relative mt-4 flex-1 min-h-[300px] flex items-center justify-center bg-black/70 rounded-xl overflow-hidden border border-zinc-800/80">
        <div
          id={readerElementId}
          className="w-full h-full max-w-[420px] aspect-square flex items-center justify-center [&_video]:rounded-xl [&_video]:object-cover [&>div]:hidden"
        />

        {/* When camera is NOT active */}
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-zinc-950/80 backdrop-blur-xs">
            <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500 mb-3 shadow-inner">
              <Camera className="w-8 h-8 opacity-70" />
            </div>
            <p className="text-sm font-bold text-zinc-200">Camera chưa được kích hoạt</p>
            <p className="text-xs text-zinc-400 mt-1 max-w-xs leading-relaxed">
              Nhấn nút &ldquo;Bật Camera&rdquo; ở trên để bắt đầu nhận diện mã QR của khách hàng trực tiếp qua ống kính.
            </p>
            <button
              type="button"
              onClick={() => startScanner()}
              disabled={!selectedCameraId || disabled}
              className="mt-4 px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-400 font-bold text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              Khởi động Camera quét mã
            </button>
          </div>
        )}

        {/* Paused HUD overlay when customer result or processing is active */}
        {isScanning && isPaused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-black/85 backdrop-blur-sm animate-fade-in">
            <div className="w-14 h-14 rounded-2xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 mb-3 shadow-lg">
              <Pause className="w-7 h-7" />
            </div>
            <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/30">
              ĐÃ NHẬN DIỆN MÃ • TẠM DỪNG QUÉT
            </span>
            <p className="text-xs text-zinc-300 mt-2.5 max-w-xs leading-relaxed font-medium">
              Camera tạm dừng quét để hiển thị kết quả đối soát và chống quét trùng lặp gây lỗi.
            </p>

            <button
              type="button"
              onClick={handleManualResume}
              className="mt-5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl flex items-center gap-2 transition-all cursor-pointer shadow-lg shadow-emerald-500/20 active:scale-95"
            >
              <RotateCcw className="w-4 h-4" />
              Tiếp tục quét lượt tiếp theo
            </button>
          </div>
        )}

        {/* Laser scanner HUD when active and NOT paused */}
        {isScanning && !isPaused && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-8">
            <div className="w-64 h-64 border-2 border-dashed border-emerald-400/40 rounded-2xl relative flex items-center justify-center">
              {/* Corner brackets */}
              <span className="absolute top-0 left-0 w-6 h-6 border-t-4 border-l-4 border-emerald-400 rounded-tl-lg" />
              <span className="absolute top-0 right-0 w-6 h-6 border-t-4 border-r-4 border-emerald-400 rounded-tr-lg" />
              <span className="absolute bottom-0 left-0 w-6 h-6 border-b-4 border-l-4 border-emerald-400 rounded-bl-lg" />
              <span className="absolute bottom-0 right-0 w-6 h-6 border-b-4 border-r-4 border-emerald-400 rounded-br-lg" />

              {/* Laser beam */}
              <div className="absolute left-2 right-2 h-0.5 bg-linear-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_12px_#10b981] animate-bounce" />

              {isProcessing && (
                <div className="bg-black/80 backdrop-blur-md px-4 py-2 rounded-xl border border-emerald-500/40 flex items-center gap-2 text-emerald-400 text-xs font-bold">
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  Đang đối soát hệ thống...
                </div>
              )}
            </div>
            <p className="text-[11px] text-zinc-300 font-medium bg-black/60 px-3 py-1 rounded-full mt-4 backdrop-blur-sm">
              Đưa mã QR trên ứng dụng OmniGym của khách vào khung ngắm
            </p>
          </div>
        )}
      </div>

      {/* Error alert */}
      {cameraError && (
        <div className="mt-3 p-3 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2.5 text-xs text-red-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
          <div className="flex-1">
            <p className="font-bold">Lỗi truy cập máy ảnh</p>
            <p className="text-[11px] text-red-300/80 mt-0.5">{cameraError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
