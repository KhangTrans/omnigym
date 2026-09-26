"use client";

import React, { useState } from "react";
import { Lock, Unlock, X, Loader2 } from "lucide-react";
import { Staff } from "../types";

interface StaffStatusModalProps {
  staff: Staff | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

export default function StaffStatusModal({
  staff,
  isOpen,
  onClose,
  onConfirm,
}: StaffStatusModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  if (!isOpen || !staff) return null;

  const isLocking = staff.status !== "LOCKED";

  const handleConfirm = async () => {
    try {
      setIsSubmitting(true);
      await onConfirm();
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#121c32] border border-[#1a2b4b] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
        <div className="p-5 border-b border-[#1a2b4b] flex items-center justify-between">
          <h3 className="text-sm font-black uppercase tracking-wider text-white flex items-center gap-2">
            {isLocking ? (
              <span className="p-1 rounded-lg bg-red-500/10 text-red-400">
                <Lock className="w-4 h-4" />
              </span>
            ) : (
              <span className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                <Unlock className="w-4 h-4" />
              </span>
            )}
            {isLocking ? "Khoá tài khoản nhân viên (LOCKED)?" : "Mở khoá tài khoản (ACTIVE)?"}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-[#1a2b4b] disabled:opacity-50"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-[#0c1424] rounded-xl border border-[#1a2b4b]">
            <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center font-bold text-white text-xs">
              {staff.fullName
                .split(" ")
                .filter(Boolean)
                .slice(-2)
                .map((w) => w[0])
                .join("")
                .toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-bold text-white">{staff.fullName}</p>
              <p className="text-[11px] text-zinc-400 font-mono">
                {staff.staffCode} • {staff.email}
              </p>
            </div>
          </div>

          <p className="text-xs text-zinc-300 leading-relaxed">
            {isLocking
              ? `Tài khoản của ${staff.fullName} sẽ bị tạm khoá. Nhân viên sẽ không thể đăng nhập vào hệ thống OmniGym cho đến khi được mở khoá lại.`
              : `Tài khoản của ${staff.fullName} sẽ được mở khoá. Nhân viên có thể đăng nhập tiếp tục làm việc bình thường.`}
          </p>

          <div className="flex justify-end gap-3 pt-3 border-t border-[#1a2b4b]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-zinc-400 hover:text-white bg-[#0c1424] border border-[#1a2b4b] rounded-xl hover:bg-[#1a2b4b] transition-colors disabled:opacity-50"
            >
              Huỷ
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isSubmitting}
              className={`px-4 py-2 text-xs font-black rounded-xl transition-all shadow-md flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed ${
                isLocking
                  ? "bg-red-500 hover:bg-red-600 text-white shadow-red-500/20"
                  : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
              }`}
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isLocking ? "Khoá tài khoản" : "Mở khoá tài khoản"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
