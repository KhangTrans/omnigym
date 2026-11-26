"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Lock, Unlock, X, AlertCircle } from "lucide-react";
import { Customer } from "./types";
import { GymLoader } from "@/components/ui/gym-loader";

interface CustomerStatusModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (reason?: string) => Promise<void> | void;
}

const emptySubscribe = () => () => {};

export default function CustomerStatusModal({
  customer,
  isOpen,
  onClose,
  onConfirm,
}: CustomerStatusModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [reason, setReason] = useState("");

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

  // Tự động xóa trống ô nhập lý do mỗi khi mở modal hoặc đổi sang tài khoản khách hàng khác
  useEffect(() => {
    if (isOpen) {
      setReason("");
    }
  }, [isOpen, customer?.cus_id]);

  if (!isOpen || !customer || !isClient) return null;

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
            {isLocking ? (
              <span className="p-1 rounded-lg bg-red-500/10 text-red-400">
                <Lock className="w-4 h-4" />
              </span>
            ) : (
              <span className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                <Unlock className="w-4 h-4" />
              </span>
            )}
            {isLocking ? "Lock Customer Account?" : "Unlock Customer Account?"}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.05] disabled:opacity-50 transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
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

          <p className="text-xs text-zinc-300 leading-relaxed">
            {isLocking
              ? `The account for customer ${customer.fullName} will be locked. The customer will not be able to log in to OmniGym until unlocked.`
              : `The account for customer ${customer.fullName} will be unlocked. The customer will regain full access to OmniGym services.`}
          </p>

          {/* Ô nhập lý do khóa (khi Admin thực hiện khóa tài khoản) */}
          {isLocking && (
            <div className="space-y-1.5 pt-1">
              <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
                <AlertCircle className="w-3.5 h-3.5 text-amber-400" />
                Reason for locking (saved to system records)
              </label>
              <input
                type="text"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="e.g., Violation of gym floor regulations..."
                className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                maxLength={255}
              />
            </div>
          )}

          {/* Footer Actions */}
          <div className="flex justify-end gap-2.5 pt-3 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-3.5 py-2 text-xs font-medium text-zinc-400 hover:text-white bg-white/[0.04] border border-white/[0.08] rounded-xl hover:bg-white/[0.08] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isSubmitting}
              className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                isLocking
                  ? "bg-rose-500 hover:bg-rose-600 text-white"
                  : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold"
              }`}
            >
              {isSubmitting && <GymLoader size="sm" variant="plate" />}
              <span>{isLocking ? "Lock Account" : "Unlock Account"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
