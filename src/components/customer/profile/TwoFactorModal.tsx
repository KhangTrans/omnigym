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
      onToast("Two-factor authentication (2FA) enabled successfully!");
      setOtp2fa(["", "", "", "", "", ""]);
    } else {
      alert("Please enter the complete 6-digit OTP code!");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl w-full max-w-[480px] overflow-hidden shadow-2xl animate-scale-up text-left">
        <div className="p-4 sm:p-5 border-b border-white/[0.08] flex items-center justify-between">
          <h3 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
            <QrCode className="w-5 h-5 text-emerald-400" />
            Configure Two-Factor Authentication (2FA)
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 hover:bg-white/[0.06] rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleConfirm2FA}>
          <div className="p-5 sm:p-6 space-y-5">
            <div className="space-y-1">
              <p className="text-xs font-semibold text-white">
                Step 1: Scan QR Code
              </p>
              <p className="text-[11px] text-zinc-400 leading-relaxed">
                Use Google Authenticator or Microsoft Authenticator on your mobile device to scan the QR code below:
              </p>
            </div>

            <div className="flex justify-center py-2">
              <div className="w-36 h-36 bg-white p-3 rounded-xl shadow-lg flex items-center justify-center border border-white/20">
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
              <p className="text-[11px] text-zinc-400 text-center">
                Or enter setup key manually:{" "}
                <code className="text-emerald-400 font-mono font-semibold uppercase select-all tracking-wider ml-1">
                  OG26 OMNI GYM CTH
                </code>
              </p>
            </div>

            <div className="border-t border-white/[0.08] my-3" />

            <div className="space-y-3.5">
              <div className="space-y-1">
                <p className="text-xs font-semibold text-white">
                  Step 2: Enter 6-digit verification code
                </p>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Enter the 6-digit code displayed in your Authenticator app to activate:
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
                    className="w-11 h-12 text-center bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-lg font-bold text-white focus:outline-none transition-colors tabular-nums font-mono"
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="p-4 bg-[#090d14] border-t border-white/[0.08] flex justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-[#111622] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 font-medium text-xs rounded-lg transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg shadow-xs transition-all cursor-pointer"
            >
              Confirm & Enable
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
