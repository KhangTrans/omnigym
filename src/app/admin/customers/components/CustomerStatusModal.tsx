"use client";

import React, { useState, useEffect } from "react";
import { Lock, Unlock, X, Loader2, AlertCircle } from "lucide-react";
import { Customer } from "../types";

interface CustomerStatusModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void> | void;
}

export default function CustomerStatusModal({
  customer,
  isOpen,
  onClose,
  onConfirm,
}: CustomerStatusModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reason, setReason] = useState("");

  // Tự động xóa trống ô nhập lý do mỗi khi mở modal hoặc đổi sang tài khoản khách hàng khác
  useEffect(() => {
    if (isOpen) {
      setReason("");
    }
  }, [isOpen, customer?.cus_id]);

  if (!isOpen || !customer) return null;

  const isLocking = customer.status !== "LOCKED";

  const handleConfirm = async () => {
    try {
      setIsSubmitting(true);
      await onConfirm(reason.trim() || undefined);
    } finally {
      setIsSubmitting(false);
    }
  };

  const initials = customer.fullName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#121c32] border border-[#1a2b4b] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
        {/* Header Modal */}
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
            {isLocking ? "Khoá tài khoản khách hàng (LOCKED)?" : "Mở khoá tài khoản (ACTIVE)?"}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-[#1a2b4b] disabled:opacity-50 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-[#0c1424] rounded-xl border border-[#1a2b4b]">
            {customer.avatarUrl ? (
              <img
                src={customer.avatarUrl}
                alt={customer.fullName}
                className="w-10 h-10 rounded-xl object-cover border border-[#1a2b4b]"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-zinc-800 flex items-center justify-center font-bold text-white text-xs">
                {initials}
              </div>
            )}
            <div>
              <p className="text-xs font-bold text-white">{customer.fullName}</p>
              <p className="text-[11px] text-zinc-400 font-mono">
                {customer.customerCode} • {customer.email}
              </p>
            </div>
          </div>

          <p className="text-xs text-zinc-300 leading-relaxed">
            {isLocking
              ? `Tài khoản của khách hàng ${customer.fullName} sẽ bị tạm khoá. Khách hàng sẽ không thể đăng nhập vào hệ thống OmniGym cho đến khi được mở khoá lại.`
              : `Tài khoản của khách hàng ${customer.fullName} sẽ được mở khoá. Khách hàng có thể đăng nhập tiếp tục sử dụng dịch vụ bình thường.`}
          </p>

          {/* Ô nhập lý do khóa (khi Admin thực hiện khóa tài khoản) */}
          {isLocking && (
            <div className="space-y-1.5 pt-1">
              <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                Lý do khóa tài khoản (lưu vào hệ thống)
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Ví dụ: Vi phạm quy định nội quy phòng tập (BR-083)..."
                className="w-full px-3.5 py-2.5 bg-[#0c1424] border border-[#1a2b4b] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-red-500/50 transition-colors"
                maxLength={255}
              />
            </div>
          )}

          {/* Footer Actions */}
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
