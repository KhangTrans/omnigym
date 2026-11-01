"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, AlertCircle, ShieldAlert } from "lucide-react";
import { Customer } from "./types";

interface ViewLockReasonModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

export default function ViewLockReasonModal({
  customer,
  isOpen,
  onClose,
}: ViewLockReasonModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  if (!isOpen || !customer || !isClient) return null;

  const initials = customer.fullName
    .split(" ")
    .filter(Boolean)
    .slice(-2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl text-left text-zinc-100"
      >
        {/* Header Modal */}
        <div className="p-5 border-b border-white/[0.07] flex items-center justify-between shrink-0 bg-[#111622]">
          <h3 className="text-sm font-semibold text-white flex items-center gap-2">
            <span className="p-1 rounded-lg bg-rose-500/10 text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </span>
            <span>Account Lock Reason</span>
          </h3>
          <button
            onClick={onClose}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          {/* Thông tin tài khoản */}
          <div className="flex items-center gap-3 p-3 bg-[#090d14] rounded-xl border border-white/[0.07]">
            {customer.avatarUrl ? (
              <img
                src={customer.avatarUrl}
                alt={customer.fullName}
                className="w-10 h-10 rounded-lg object-cover border border-white/[0.08]"
              />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-white/[0.05] border border-white/[0.08] flex items-center justify-center font-semibold text-white text-xs">
                {initials}
              </div>
            )}
            <div>
              <p className="text-xs font-semibold text-white">{customer.fullName}</p>
              <p className="text-[11px] text-zinc-400 font-mono">
                {customer.customerCode} • {customer.email}
              </p>
            </div>
          </div>

          {/* Chi tiết lý do khóa */}
          <div className="space-y-1.5">
            <label className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
              <AlertCircle className="w-3.5 h-3.5 text-rose-400" />
              Violation Details / Administrator Notes
            </label>
            <div className="p-3.5 bg-[#090d14] border border-rose-500/20 rounded-xl text-xs text-rose-200 leading-relaxed font-normal">
              {customer.lockReason || "No detailed reason was recorded."}
            </div>
          </div>

          {/* Footer Action */}
          <div className="flex justify-end pt-3 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium text-zinc-200 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] rounded-xl transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
