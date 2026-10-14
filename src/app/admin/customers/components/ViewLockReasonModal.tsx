"use client";

import React from "react";
import { X, AlertCircle, ShieldAlert } from "lucide-react";
import { Customer } from "../types";

interface ViewLockReasonModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
}

export default function ViewLockReasonModal({
  customer,
  isOpen,
  onClose,
}: ViewLockReasonModalProps) {
  if (!isOpen || !customer) return null;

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
            <span className="p-1 rounded-lg bg-rose-500/10 text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <span>Lý do khóa tài khoản</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-[#1a2b4b] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Thông tin tài khoản */}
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

          {/* Chi tiết lý do khóa */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
              Nội dung vi phạm / Ghi chú của Quản trị viên
            </label>
            <div className="p-3.5 bg-[#0c1424] border border-rose-500/30 rounded-xl text-xs text-rose-200 leading-relaxed font-medium">
              {customer.lockReason || "Chưa có lý do chi tiết được ghi nhận."}
            </div>
          </div>

          {/* Footer Action */}
          <div className="flex justify-end pt-3 border-t border-[#1a2b4b]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-bold text-zinc-200 hover:text-white bg-[#1e293b] hover:bg-[#334155] rounded-xl transition-colors"
            >
              Đóng
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
