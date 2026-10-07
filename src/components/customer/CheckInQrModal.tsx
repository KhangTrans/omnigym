"use client";

import React, { useEffect } from "react";
import { X, QrCode, ShieldCheck } from "lucide-react";
import CheckInQrCard from "./CheckInQrCard";

interface CheckInQrModalProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenHistory?: () => void;
}

export default function CheckInQrModal({
  isOpen,
  onClose,
  onOpenHistory,
}: CheckInQrModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-md animate-fade-in">
      {/* Backdrop click to close */}
      <div className="absolute inset-0" onClick={onClose} />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-md bg-[#0a101f] border border-[#1e2c47] rounded-3xl p-6 shadow-2xl shadow-emerald-500/10 z-10 space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-[#1b2742] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white tracking-wide uppercase">
                Mã Check-in Vào Cửa (UC-21)
              </h3>
              <p className="text-[10px] text-zinc-400">
                Tự động đổi mới mỗi 45s (BR-031) • Cooldown 5 phút (BR-033)
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-xl transition cursor-pointer"
            title="Đóng"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Dynamic QR Card Body */}
        <CheckInQrCard
          onOpenHistory={() => {
            onClose();
            if (onOpenHistory) onOpenHistory();
          }}
        />
      </div>
    </div>
  );
}
