"use client";

import React, { useEffect } from "react";
import { X, QrCode } from "lucide-react";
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
      <div className="relative w-full max-w-md bg-[#111622] border border-white/[0.08] rounded-xl p-6 shadow-2xl z-10 space-y-4 max-h-[90vh] overflow-y-auto">
        {/* Header Modal */}
        <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <QrCode className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-white tracking-wide uppercase">
                Access Check-in QR
              </h3>
              <p className="text-[10px] text-zinc-400">
                Digital Membership Card • Present at gate scanner
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-white/[0.04] rounded-lg transition cursor-pointer"
            title="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* QR Card Body */}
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
