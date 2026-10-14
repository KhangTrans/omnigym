"use client";

import React, { useState } from "react";
import { QrCode, X } from "lucide-react";

interface TwoFactorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  onToast: (msg: string) => void;
}

export default function TwoFactorModal({
  isOpen,
  onClose,
  onSuccess,
  onToast,
}: TwoFactorModalProps) {
  const [otp2fa, setOtp2fa] = useState(["", "", "", "", "", ""]);

  if (!isOpen) return null;

  const handleOtp2faChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;
    setOtp2fa([...otp2fa.map((d, idx) => (idx === index ? element.value : d))]);
    if (element.value !== "" && element.nextElementSibling) {
      (element.nextElementSibling as HTMLInputElement).focus();
    }
  };

  const handleConfirm2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp2fa.join("").length === 6) {
      onSuccess();
      onClose();
      onToast("Kích hoạt xác thực 2 lớp (2FA) thành công!");
      setOtp2fa(["", "", "", "", "", ""]);
    } else {
      alert("Vui lòng nhập đủ 6 ký tự mã OTP!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl w-full max-w-[480px] overflow-hidden shadow-2xl animate-scale-up text-left">
        <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
          <h3 className="text-sm font-extrabold uppercase text-white tracking-wider flex items-center gap-2">
            <QrCode className="w-5 h-5 text-emerald-400" />
            Cấu Hình Xác Thực 2FA
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <form onSubmit={handleConfirm2FA}>
          <div className="p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-bold text-white">
                Bước 1: Quét mã QR
              </p>
              <p className="text-[10px] text-zinc-400 leading-relaxed">
                Sử dụng ứng dụng Google Authenticator hoặc Microsoft Authenticator
                trên điện thoại để quét mã QR dưới đây:
              </p>
            </div>

            <div className="flex justify-center py-2">
              <div className="w-36 h-36 bg-white p-3.5 rounded-2xl shadow-xl flex items-center justify-center border-4 border-zinc-800">
                <svg
                  className="w-full h-full text-slate-900"
                  viewBox="0 0 100 100"
                >
                  <path
                    fill="currentColor"
                    d="M10 10h30v30H10zm5 5v20h20V15zm45-5h30v30H60zm5 5v20h20V15zM10 60h30v30H10zm5 5v20h20V65zm50 0h10v10H60zm10 10h10v10H70zm10-10h10v10H80zm0 20h10v10H80zm-10 0h10v10H70zm-10-10h10v10H60zm20-20h10v10H80zm-10 0h10v10H70zm-10 0h10v10H60z"
                  />
                  <circle cx="50" cy="50" r="8" fill="#10b981" />
                </svg>
              </div>
            </div>

            <div className="space-y-1">
              <p className="text-[10px] text-zinc-400 font-bold text-center">
                Hoặc tự nhập mã thủ công:{" "}
                <code className="text-emerald-400 font-extrabold uppercase select-all tracking-wider font-mono">
                  OG26 OMNI GYM CTH
                </code>
              </p>
            </div>

            <div className="border-t border-zinc-800/80 my-3" />

            <div className="space-y-3.5">
              <div className="space-y-1">
                <p className="text-xs font-bold text-white">
                  Bước 2: Nhập mã xác thực 6 chữ số
                </p>
                <p className="text-[10px] text-zinc-400 leading-relaxed">
                  Nhập mã 6 chữ số do ứng dụng Authenticator của bạn tạo ra để kích hoạt:
                </p>
              </div>

              <div className="flex justify-between gap-2 py-2">
                {otp2fa.map((data, index) => (
                  <input
                    key={index}
                    type="text"
                    maxLength={1}
                    value={data}
                    onChange={(e) => handleOtp2faChange(e.target, index)}
                    onFocus={(e) => e.target.select()}
                    className="w-11 h-12 text-center bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-lg font-bold text-white focus:outline-none transition-colors"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 bg-slate-900/40 border-t border-zinc-850 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl transition-colors cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Xác Nhận & Kích Hoạt
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
