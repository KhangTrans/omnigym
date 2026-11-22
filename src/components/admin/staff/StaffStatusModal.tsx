"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Lock, Unlock, X, Loader2 } from "lucide-react";
import { Staff } from "./types";

interface StaffStatusModalProps {
  staff: Staff | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => Promise<void> | void;
}

const emptySubscribe = () => () => {};

export default function StaffStatusModal({
  staff,
  isOpen,
  onClose,
  onConfirm,
}: StaffStatusModalProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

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

  if (!isOpen || !staff || !isClient) return null;

  const isLocking = staff.status !== "LOCKED";

  const handleConfirm = async () => {
    try {
      setIsSubmitting(true);
      await onConfirm();
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-md overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100"
      >
        <div className="p-5 border-b border-white/[0.06] flex items-center justify-between shrink-0">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-white flex items-center gap-2">
            {isLocking ? (
              <span className="p-1 rounded-lg bg-rose-500/10 text-rose-400">
                <Lock className="w-4 h-4" />
              </span>
            ) : (
              <span className="p-1 rounded-lg bg-emerald-500/10 text-emerald-400">
                <Unlock className="w-4 h-4" />
              </span>
            )}
            {isLocking ? "Lock Staff Account" : "Unlock Staff Account"}
          </h3>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.05] disabled:opacity-50 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center gap-3 p-3 bg-[#090d14] rounded-xl border border-white/[0.08]">
            <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center font-semibold text-zinc-200 text-xs">
              {staff.fullName
                .split(" ")
                .filter(Boolean)
                .slice(-2)
                .map((w) => w[0])
                .join("")
                .toUpperCase()}
            </div>
            <div>
              <p className="text-xs font-semibold text-white">{staff.fullName}</p>
              <p className="text-[11px] text-zinc-400 font-mono">
                {staff.staffCode} • {staff.email}
              </p>
            </div>
          </div>

          <p className="text-xs text-zinc-300 leading-relaxed">
            {isLocking
              ? `The account for ${staff.fullName} will be temporarily deactivated. The staff member will not be able to log in to OmniGym until unlocked.`
              : `The account for ${staff.fullName} will be reactivated. The staff member can log in and resume duties normally.`}
          </p>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.06]">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-[#090d14] border border-white/[0.08] rounded-xl hover:bg-white/[0.05] transition-colors disabled:opacity-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={isSubmitting}
              className={`px-4 py-2 text-xs font-semibold rounded-xl transition-all shadow-xs flex items-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer ${
                isLocking
                  ? "bg-rose-600 hover:bg-rose-500 text-white"
                  : "bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
              }`}
            >
              {isSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{isLocking ? "Lock Account" : "Unlock Account"}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
