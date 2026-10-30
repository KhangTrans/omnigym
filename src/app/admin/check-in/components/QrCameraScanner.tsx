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
            setCameraError("No camera or webcam device found.");
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          const errMsg = err instanceof Error ? err.message : String(err);
          setCameraError(
            `Cannot access camera. Please allow camera permissions in your browser (${errMsg}).`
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
        setCameraError("Please select a camera device.");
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
            // Chống quét trùng lặp cùng một mã trong vòng 2.5 giây
            if (
              now - lastScanTimeRef.current < 2500 &&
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

            // Tạm dừng decode trong khi xử lý nhưng TUYỆT ĐỐI KHÔNG DỪNG VIDEO
            isPausedRef.current = true;
            try {
              if (
                scannerRef.current &&
                scannerRef.current.getState() === Html5QrcodeScannerState.SCANNING
              ) {
                // QUAN TRỌNG: Truyền false để video feed tiếp tục chạy mượt mà, không bị đóng băng/đơ
                scannerRef.current.pause(false);
              }
            } catch (err) {
              console.warn("Error pausing camera scanner:", err);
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
        setCameraError(`Failed to start camera: ${errMsg}`);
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
          // Chỉ pause decoding, KHÔNG pause video stream
          scannerRef.current.pause(false);
        }
      } else {
        // Khi unpause: Reset sạch bộ nhớ cache và timer để sẵn sàng quét mã mới ngay lập tức
        lastScannedCodeRef.current = null;
        lastScanTimeRef.current = 0;
        setLastScannedCode(null);
        isPausedRef.current = false;

        if (state === Html5QrcodeScannerState.PAUSED) {
          scannerRef.current.resume();
        }
      }
    } catch (err) {
      console.warn("Lỗi khi đồng bộ pause/resume scanner:", err);
    }
  }, [isPaused]);

  // Tiếp tục quét thủ công hoặc tự động reset
  const handleManualResume = useCallback(() => {
    lastScannedCodeRef.current = null;
    lastScanTimeRef.current = 0;
    setLastScannedCode(null);
    isPausedRef.current = false;

    if (scannerRef.current) {
      try {
        if (scannerRef.current.getState() === Html5QrcodeScannerState.PAUSED) {
          scannerRef.current.resume();
        }
      } catch (err) {
        console.warn("Lỗi khi resume scanner:", err);
      }
    }

    if (onResumeScan) {
      onResumeScan();
    }
  }, [onResumeScan]);

  // Dọn dẹp khi unmount
  useEffect(() => {
    return () => {
      stopScanner();
    };
  }, [stopScanner]);

  return (
    <div className="flex flex-col h-full bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-5 shadow-xs">
      {/* Header controls */}
      <div className="flex items-center justify-between pb-3.5 border-b border-white/[0.08]">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <Camera className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-semibold text-white">
                QR Code Scanner
              </h3>
              {isScanning && !isPaused && (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  Scanning
                </span>
              )}
              {isScanning && isPaused && (
                <span className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/15 text-amber-300 border border-amber-500/25">
                  <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                  Paused
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Automatically scans member QR passes via webcam
            </p>
          </div>
        </div>

        {/* Start / Stop button */}
        {isScanning ? (
          <button
            type="button"
            onClick={stopScanner}
            className="px-3 py-1.5 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/25 text-rose-300 text-xs font-medium rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <CameraOff className="w-3.5 h-3.5" />
            <span>Turn Off Camera</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => startScanner()}
            disabled={!selectedCameraId || disabled}
            className="px-3.5 py-1.5 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 text-xs font-semibold rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Turn On Camera</span>
          </button>
        )}
      </div>

      {/* Camera device selector */}
      {cameras.length > 1 && (
        <div className="pt-2.5 flex items-center gap-2">
          <Video className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
          <span className="text-[11px] text-zinc-400">Device:</span>
          <select
            value={selectedCameraId}
            onChange={(e) => {
              const newId = e.target.value;
              setSelectedCameraId(newId);
              if (isScanning) {
                startScanner(newId);
              }
            }}
            className="flex-1 bg-[#090d14] border border-zinc-800 text-xs text-zinc-200 rounded-lg px-2.5 py-1 focus:outline-none focus:border-emerald-500/50"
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
      <div className="relative mt-3.5 flex-1 min-h-[260px] sm:min-h-[300px] aspect-[4/3] sm:aspect-[16/10] max-h-[360px] flex items-center justify-center bg-black rounded-lg overflow-hidden border border-white/[0.08]">
        <div
          id={readerElementId}
          className="w-full h-full max-w-[420px] aspect-square flex items-center justify-center [&_video]:rounded-lg [&_video]:object-cover [&_video]:w-full [&_video]:h-full [&>div]:hidden [&_span]:hidden"
        />

        {/* When camera is NOT active */}
        {!isScanning && (
          <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center bg-zinc-950/80 backdrop-blur-xs">
            <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 mb-2.5">
              <Camera className="w-6 h-6 opacity-80" />
            </div>
            <p className="text-xs sm:text-sm font-semibold text-zinc-200">Camera is inactive</p>
            <p className="text-xs text-zinc-400 mt-1 max-w-xs leading-relaxed">
              Click &ldquo;Turn On Camera&rdquo; to scan member QR passes or use a front-desk barcode reader.
            </p>
            <button
              type="button"
              onClick={() => startScanner()}
              disabled={!selectedCameraId || disabled}
              className="mt-3.5 px-3.5 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 font-medium text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <Camera className="w-3.5 h-3.5" />
              Start Camera
            </button>
          </div>
        )}

        {/* Paused HUD overlay when customer result or processing is active */}
        {isScanning && isPaused && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center p-6 text-center bg-black/50 backdrop-blur-xs animate-fade-in">
            <div className="w-10 h-10 rounded-xl bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-300 mb-2">
              <Pause className="w-5 h-5" />
            </div>
            <span className="text-xs font-semibold text-white">
              Pass Verified • Standby
            </span>
            <p className="text-[11px] text-zinc-300 mt-1 max-w-xs leading-relaxed">
              Decoding is paused while reviewing member entry status.
            </p>

            <button
              type="button"
              onClick={handleManualResume}
              className="mt-3.5 px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs rounded-lg flex items-center gap-1.5 transition-colors cursor-pointer shadow-sm"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Scan Next Member
            </button>
          </div>
        )}

        {/* Laser scanner HUD when active and NOT paused (Minimalist, No AI Laser Gimmick) */}
        {isScanning && !isPaused && (
          <div className="absolute inset-0 pointer-events-none flex flex-col items-center justify-center p-6">
            <div className="w-56 h-56 sm:w-60 sm:h-60 relative flex items-center justify-center">
              {/* Corner brackets */}
              <span className="absolute top-0 left-0 w-5 h-5 border-t-2 border-l-2 border-emerald-400 rounded-tl-sm" />
              <span className="absolute top-0 right-0 w-5 h-5 border-t-2 border-r-2 border-emerald-400 rounded-tr-sm" />
              <span className="absolute bottom-0 left-0 w-5 h-5 border-b-2 border-l-2 border-emerald-400 rounded-bl-sm" />
              <span className="absolute bottom-0 right-0 w-5 h-5 border-b-2 border-r-2 border-emerald-400 rounded-br-sm" />

              {isProcessing && (
                <div className="bg-black/85 backdrop-blur-xs px-3.5 py-2 rounded-lg border border-white/10 flex items-center gap-2 text-emerald-400 text-xs font-medium">
                  <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                  Verifying pass...
                </div>
              )}
            </div>
            <p className="text-[11px] text-zinc-400 font-medium bg-black/70 px-3 py-0.5 rounded-full mt-3 backdrop-blur-xs">
              Align QR code within the frame
            </p>
          </div>
        )}
      </div>

      {/* Error alert */}
      {cameraError && (
        <div className="mt-3 p-3 bg-rose-500/10 border border-rose-500/25 rounded-lg flex items-start gap-2.5 text-xs text-rose-300">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
          <div className="flex-1">
            <p className="font-semibold">Camera Access Error</p>
            <p className="text-[11px] text-rose-300/80 mt-0.5">{cameraError}</p>
          </div>
        </div>
      )}
    </div>
  );
}
