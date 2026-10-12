"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  CreditCard,
  Check,
  Loader2,
  ShieldCheck,
  Sparkles,
  CheckCircle2,
  X,
  ScanFace,
  ChevronDown,
  ChevronUp,
  RefreshCw,
  UploadCloud,
  Smartphone,
  ExternalLink,
  QrCode,
} from "lucide-react";
import { toast } from "@/lib/toast";

interface IdentitySectionProps {
  email: string;
  identityNumber: string;
  setIdentityNumber: (val: string) => void;
  identityCardFront: string;
  setIdentityCardFront?: (val: string) => void;
  isUploadingFront: boolean;
  frontInputRef: React.RefObject<HTMLInputElement | null>;
  onFrontFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  identityCardBack: string;
  setIdentityCardBack?: (val: string) => void;
  isUploadingBack: boolean;
  backInputRef: React.RefObject<HTMLInputElement | null>;
  onBackFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  avatarUrl?: string;
  setAvatarUrl?: (val: string) => void;
  kycVerified?: boolean;
  setKycVerified?: (val: boolean) => void;
}

export function IdentitySection({
  email,
  identityNumber,
  setIdentityNumber,
  identityCardFront,
  setIdentityCardFront,
  isUploadingFront,
  frontInputRef,
  onFrontFile,
  identityCardBack,
  setIdentityCardBack,
  isUploadingBack,
  backInputRef,
  onBackFile,
  avatarUrl,
  setAvatarUrl,
  kycVerified: externalKycVerified,
  setKycVerified: externalSetKycVerified,
}: IdentitySectionProps) {
  const [isStartingKyc, setIsStartingKyc] = useState(false);
  const [isPollingKyc, setIsPollingKyc] = useState(false);
  const [localKycVerified, setLocalKycVerified] = useState(false);
  const kycVerified = externalKycVerified ?? localKycVerified;
  const setKycVerified = externalSetKycVerified ?? setLocalKycVerified;

  const [showQrModal, setShowQrModal] = useState(false);
  const [diditSessionUrl, setDiditSessionUrl] = useState<string | null>(null);
  const pollTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Lắng nghe postMessage từ Didit (nếu có sự kiện hoàn thành)
  useEffect(() => {
    const handleMessage = (event: MessageEvent) => {
      try {
        const raw = event.data;
        if (
          raw &&
          (raw.type?.includes("didit") ||
            raw.status === "Approved" ||
            raw.event === "completed")
        ) {
          checkKycStatus(email?.trim() || "");
        }
      } catch {
        // Bỏ qua
      }
    };
    window.addEventListener("message", handleMessage);
    return () => window.removeEventListener("message", handleMessage);
  }, [email]);

  // Dọn dẹp timer polling khi unmount
  useEffect(() => {
    return () => {
      if (pollTimerRef.current) {
        clearInterval(pollTimerRef.current);
      }
    };
  }, []);

  // Kiểm tra trạng thái eKYC từ backend
  const checkKycStatus = async (vendorData: string) => {
    try {
      const res = await fetch(`/api/kyc/status/${encodeURIComponent(vendorData)}`);
      if (!res.ok) return false;
      const data = await res.json();

      if (data?.status === "APPROVED") {
        setKycVerified(true);
        setIsPollingKyc(false);
        setShowQrModal(false);
        if (pollTimerRef.current) {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
        }

        // Tự động điền số CCCD và ảnh nếu Didit OCR trích xuất được
        if (data.documentNumber && setIdentityNumber) {
          const cleanDoc = String(data.documentNumber).replace(/\D/g, "").slice(0, 12);
          if (cleanDoc.length === 12 || cleanDoc.length === 9) {
            setIdentityNumber(cleanDoc);
          }
        }
        if (data.frontImage && setIdentityCardFront) {
          setIdentityCardFront(data.frontImage);
        }
        if (data.backImage && setIdentityCardBack) {
          setIdentityCardBack(data.backImage);
        }
        if (data.portraitImage && setAvatarUrl) {
          setAvatarUrl(data.portraitImage);
        }

        toast.success("Xác thực eKYC thành công! Thông tin CCCD đã được cập nhật.");
        return true;
      } else if (data?.status === "REJECTED") {
        setIsPollingKyc(false);
        setShowQrModal(false);
        if (pollTimerRef.current) {
          clearInterval(pollTimerRef.current);
          pollTimerRef.current = null;
        }
        toast.error("Xác minh eKYC bị từ chối. Vui lòng bấm xác minh lại.");
        return false;
      }
      return false;
    } catch {
      return false;
    }
  };

  // Khởi tạo phiên eKYC với Didit và mở Modal QR Custom
  const handleStartDiditKyc = async () => {
    const cleanEmail = email?.trim();
    if (!cleanEmail) {
      toast.error("Vui lòng nhập Email ở Bước 1 trước khi bắt đầu xác minh eKYC.");
      return;
    }

    setIsStartingKyc(true);

    try {
      const res = await fetch("/api/kyc/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vendor_data: cleanEmail,
          callback_url: typeof window !== "undefined" ? window.location.href : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const rawMsg = data.message;
        const msg =
          typeof rawMsg === "string" && !rawMsg.includes("Cannot POST")
            ? rawMsg
            : "Không thể khởi tạo phiên xác minh eKYC lúc này. Vui lòng thử lại sau.";
        throw new Error(msg);
      }

      if (data.url_redirect) {
        setDiditSessionUrl(data.url_redirect);
        setShowQrModal(true);

        // Polling kiểm tra trạng thái mỗi 3 giây
        setIsPollingKyc(true);
        if (pollTimerRef.current) clearInterval(pollTimerRef.current);
        pollTimerRef.current = setInterval(() => {
          checkKycStatus(cleanEmail);
        }, 3000);
      } else {
        throw new Error("Không nhận được URL chuyển hướng từ Didit.");
      }
    } catch (err: any) {
      toast.error(err.message || "Lỗi kết nối tới dịch vụ Didit eKYC.");
    } finally {
      setIsStartingKyc(false);
    }
  };

  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
      <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
        <div className="w-9 h-9 shrink-0 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center">
          <CreditCard className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-2">
            2. Xác thực định danh Căn cước công dân (eKYC)
            <span className="text-[11px] px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30">
              Bắt buộc
            </span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Xác thực danh tính điện tử tự động (chụp CCCD 2 mặt & quét khuôn mặt sinh trắc học)
          </p>
        </div>
      </div>

      {/* ======================================================== */}
      {/* KHUNG XÁC MINH eKYC TRUNG TÂM (GIAO DIỆN CHÍNH)          */}
      {/* ======================================================== */}
      {!kycVerified ? (
        <div className="p-6 sm:p-8 rounded-2xl border border-emerald-500/30 bg-gradient-to-b from-zinc-950/80 via-zinc-900/60 to-emerald-950/20 text-center flex flex-col items-center justify-center mb-6">
          <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center mb-4 shadow-lg shadow-emerald-500/10">
            <ShieldCheck className="w-8 h-8" />
          </div>

          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold mb-3">
            <Sparkles className="w-3.5 h-3.5" /> Xác thực tự động bảo mật cao
          </div>

          <h4 className="text-base sm:text-lg font-bold text-white mb-2 max-w-md">
            Xác minh Căn cước công dân & Khuôn mặt
          </h4>

          <p className="text-xs sm:text-sm text-zinc-400 max-w-md mb-6 leading-relaxed">
            Nhấn nút bên dưới để nhận mã QR xác thực. Bạn chỉ cần dùng điện thoại quét mã để chụp 2 mặt CCCD và quét khuôn mặt trong 30 giây.
          </p>

          {isPollingKyc ? (
            <div className="flex flex-col items-center gap-3">
              <button
                type="button"
                onClick={() => setShowQrModal(true)}
                className="px-6 py-3 rounded-xl bg-purple-600/20 hover:bg-purple-600/30 border border-purple-500/40 text-purple-300 font-semibold text-xs sm:text-sm flex items-center gap-2 transition cursor-pointer shadow-lg shadow-purple-600/10"
              >
                <QrCode className="w-4 h-4 text-purple-400" />
                Đang chờ xác minh (Bấm để xem lại mã QR)
              </button>
              <span className="text-[11px] text-zinc-500">
                Sau khi quét xong trên điện thoại, hệ thống sẽ tự động cập nhật kết quả
              </span>
            </div>
          ) : (
            <button
              type="button"
              disabled={isStartingKyc}
              onClick={handleStartDiditKyc}
              className="px-8 py-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs sm:text-sm flex items-center gap-2.5 transition shadow-xl shadow-emerald-600/25 cursor-pointer hover:scale-[1.02] active:scale-[0.98]"
            >
              {isStartingKyc ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang tạo phiên xác minh...
                </>
              ) : (
                <>
                  <ScanFace className="w-5 h-5" />
                  Bắt đầu xác minh eKYC (Chụp CCCD & Quét mặt)
                </>
              )}
            </button>
          )}
        </div>
      ) : (
        /* KHI ĐÃ XÁC THỰC THÀNH CÔNG: HIỂN THỊ THẺ KẾT QUẢ */
        <div className="mb-6 p-5 sm:p-6 rounded-2xl border border-emerald-500/40 bg-zinc-950/70 shadow-xl shadow-emerald-500/5">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-4 border-b border-zinc-800">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                  Đã xác thực eKYC thành công!
                  <span className="text-[10px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                    Hợp lệ
                  </span>
                </h4>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Dữ liệu CCCD và sinh trắc học khuôn mặt đã được xác minh và lưu tự động
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleStartDiditKyc}
              className="text-xs text-zinc-400 hover:text-emerald-400 flex items-center gap-1 transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" /> Xác minh lại
            </button>
          </div>

          {/* Chi tiết kết quả trích xuất tự động */}
          <div className="mt-4 grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex flex-col justify-center">
              <label className="text-[11px] text-zinc-400 block mb-1">
                Số Căn cước công dân:
              </label>
              <input
                type="text"
                value={identityNumber}
                onChange={(e) => {
                  const val = e.target.value.replace(/\D/g, "").slice(0, 12);
                  setIdentityNumber(val);
                }}
                placeholder="Nhập 12 số CCCD"
                maxLength={12}
                className="w-full bg-zinc-950/80 border border-zinc-700/60 focus:border-emerald-500 rounded-lg px-2.5 py-1 text-sm font-bold text-emerald-400 font-mono tracking-wider focus:outline-none transition"
              />
            </div>

            {/* Ảnh mặt trước */}
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-zinc-950 border border-zinc-700/60 overflow-hidden shrink-0 flex items-center justify-center">
                {identityCardFront ? (
                  <img src={identityCardFront} alt="CCCD Front" className="w-full h-full object-cover" />
                ) : (
                  <CreditCard className="w-5 h-5 text-zinc-500" />
                )}
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-zinc-400 block">Mặt trước CCCD:</span>
                <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1 mt-0.5">
                  <Check className="w-3 h-3 text-emerald-400" /> Đã quét xong
                </span>
              </div>
            </div>

            {/* Ảnh mặt sau */}
            <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-zinc-800 flex items-center gap-3">
              <div className="w-12 h-12 rounded-lg bg-zinc-950 border border-zinc-700/60 overflow-hidden shrink-0 flex items-center justify-center">
                {identityCardBack ? (
                  <img src={identityCardBack} alt="CCCD Back" className="w-full h-full object-cover" />
                ) : (
                  <CreditCard className="w-5 h-5 text-zinc-500" />
                )}
              </div>
              <div className="min-w-0">
                <span className="text-[11px] text-zinc-400 block">Mặt sau CCCD:</span>
                <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1 mt-0.5">
                  <Check className="w-3 h-3 text-emerald-400" /> Đã quét xong
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODAL MÃ QR XÁC MINH CUSTOM 100% GIAO DIỆN OMNIGYM      */}
      {/* ======================================================== */}
      {showQrModal && diditSessionUrl && (
        <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl w-full max-w-sm p-4 sm:p-5 shadow-2xl flex flex-col items-center relative animate-in fade-in zoom-in-95 duration-200">
            {/* Nút đóng X */}
            <button
              type="button"
              onClick={() => setShowQrModal(false)}
              className="absolute top-3 right-3 text-zinc-400 hover:text-white p-1.5 rounded-xl hover:bg-zinc-900 transition cursor-pointer z-10"
              title="Đóng cửa sổ"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header Modal gọn gàng */}
            <div className="flex items-center gap-2 mb-1 mt-0.5">
              <div className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <h3 className="text-base font-bold text-white text-center">
                Xác minh danh tính điện tử
              </h3>
            </div>
            <p className="text-[11px] text-zinc-400 text-center max-w-xs leading-relaxed">
              Mở camera hoặc Zalo trên điện thoại quét mã QR bên dưới để chụp CCCD và quét khuôn mặt
            </p>

            {/* Khung chứa mã QR vừa vặn, không bị tràn màn hình */}
            <div className="relative mt-3 p-2.5 rounded-2xl bg-white shadow-xl shadow-emerald-500/10 border-2 border-emerald-500/40 flex items-center justify-center group shrink-0">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                  diditSessionUrl
                )}&margin=1`}
                alt="eKYC QR Code"
                className="w-40 h-40 sm:w-44 sm:h-44 object-contain rounded-lg"
              />

              {/* Hiệu ứng quét laser chuyển động */}
              <div className="absolute inset-x-3 h-0.5 bg-gradient-to-r from-transparent via-emerald-500 to-transparent animate-pulse top-1/2 -translate-y-1/2 pointer-events-none shadow-md shadow-emerald-500" />
            </div>

            {/* Trạng thái lắng nghe thời gian thực */}
            <div className="mt-3 flex items-center gap-2 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[11px] text-zinc-300 shrink-0">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping shrink-0" />
              <span>Đang chờ hoàn tất trên điện thoại...</span>
            </div>

            {/* Hướng dẫn từng bước gọn đẹp */}
            <div className="mt-3 w-full bg-zinc-900/60 rounded-xl p-2.5 border border-zinc-800/80 text-left space-y-1 shrink-0">
              <div className="flex items-center gap-2 text-[11px] text-zinc-300">
                <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold shrink-0">1</span>
                <span>Quét mã QR bằng Camera / Zalo trên điện thoại</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-300">
                <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold shrink-0">2</span>
                <span>Chụp ảnh 2 mặt CCCD và quét khuôn mặt</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-300">
                <span className="w-4 h-4 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-[10px] font-bold shrink-0">3</span>
                <span>Màn hình này sẽ tự động đóng và cập nhật kết quả</span>
              </div>
            </div>

            {/* Nút mở trực tiếp nếu người dùng muốn mở tab mới */}
            <div className="mt-2.5 flex items-center justify-between w-full text-[11px] text-zinc-400 pt-2 border-t border-zinc-900 shrink-0">
              <button
                type="button"
                onClick={() => checkKycStatus(email?.trim() || "")}
                className="text-zinc-400 hover:text-emerald-400 flex items-center gap-1 transition cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Kiểm tra lại
              </button>

              <button
                type="button"
                onClick={() => window.open(diditSessionUrl, "_blank")}
                className="text-emerald-400 hover:underline flex items-center gap-1 font-medium cursor-pointer"
              >
                <ExternalLink className="w-3 h-3" /> Mở trong tab mới
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
