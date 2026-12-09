"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Check,
  Info,
  CreditCard,
  Loader2,
  AlertCircle,
  AlertTriangle,
} from "lucide-react";
import { formatCurrency } from "@/lib/format";
import { GymLoader } from "@/components/ui/gym-loader";
import type { ContestedMatchItem } from "@/lib/schedule-compatibility";

export interface ConfirmPTTrainerInfo {
  id: string;
  fullName: string;
  avatarUrl?: string | null;
  trainerTier?: string;
  specialization?: string;
}

export interface ConfirmPTPackageInfo {
  id: string;
  name: string;
  price: number;
  totalSessions?: number;
  durationDays?: number;
}

interface ConfirmPTPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageItem: ConfirmPTPackageInfo | null;
  trainer: ConfirmPTTrainerInfo | null;
  formatVND?: (amount: number) => string;
  onConfirmCheckout: () => Promise<void>;
  isCheckingOut: boolean;
  checkoutError?: string | null;
  onChangeTrainer?: () => void;
  onEditAvailability?: () => void;
  scheduleNotice?: {
    highCount: number;
    moderateCount: number;
    slots: ContestedMatchItem[];
  } | null;
  lowCompatibilityNotice?: {
    matchedCount: number;
    conflictedCount: number;
  } | null;
}

export default function ConfirmPTPackageModal({
  isOpen,
  onClose,
  packageItem,
  trainer,
  formatVND = formatCurrency,
  onConfirmCheckout,
  isCheckingOut,
  checkoutError,
  onChangeTrainer,
  onEditAvailability,
  scheduleNotice,
  lowCompatibilityNotice,
}: ConfirmPTPackageModalProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted || !packageItem || !trainer) {
    return null;
  }

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const tierLabel =
    trainer.trainerTier === "MASTER"
      ? "Master Coach"
      : trainer.trainerTier === "SENIOR"
      ? "Senior Coach"
      : "Junior Coach";

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="max-w-lg w-full bg-[#111622] border border-white/[0.08] rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto animate-in zoom-in-95 duration-200">
        {/* Close button */}
        <button
          disabled={isCheckingOut}
          onClick={onClose}
          className="absolute top-5 right-5 text-zinc-400 hover:text-white cursor-pointer disabled:opacity-50 transition-colors"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="space-y-1 text-center sm:text-left">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
            Confirm Service Registration
          </div>
          <h2 className="text-lg font-bold text-white">
            Personal Training Package Order
          </h2>
        </div>

        {/* Order summary */}
        <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-3.5 text-xs">
          {/* Trainer info */}
          <div className="flex items-center gap-3 pb-3 border-b border-white/[0.07]">
            <div className="w-10 h-10 rounded-lg overflow-hidden bg-zinc-800 border border-white/10 shrink-0">
              {trainer.avatarUrl ? (
                <img
                  src={trainer.avatarUrl}
                  alt={trainer.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-emerald-400 font-semibold">
                  {getInitials(trainer.fullName)}
                </div>
              )}
            </div>
            <div className="space-y-0.5">
              <div className="text-[10px] text-zinc-400 uppercase tracking-wider">
                Assigned Coach
              </div>
              <div className="text-sm font-semibold text-white">{trainer.fullName}</div>
              <div className="text-[11px] text-emerald-400 font-medium">
                {tierLabel} • {trainer.specialization || "Personal Trainer"}
              </div>
            </div>
          </div>

          {/* Package info */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Selected Package:</span>
              <span className="font-semibold text-white text-right">{packageItem.name}</span>
            </div>
            {packageItem.totalSessions ? (
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">1:1 Coaching Sessions:</span>
                <span className="font-semibold text-emerald-400 font-mono tabular-nums">
                  {packageItem.totalSessions} sessions
                </span>
              </div>
            ) : null}
            {packageItem.durationDays ? (
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Validity Period:</span>
                <span className="font-medium text-zinc-200 tabular-nums">
                  {packageItem.durationDays} days
                </span>
              </div>
            ) : null}
            <div className="flex items-center justify-between">
              <span className="text-zinc-400">Gym Privileges:</span>
              <span className="font-medium text-emerald-400 flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Full Access Included
              </span>
            </div>
          </div>

          {/* Carry-over policy */}
          <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/15 space-y-1 text-[11px] text-zinc-300">
            <div className="font-semibold text-emerald-400 flex items-center gap-1">
              <Info className="w-3.5 h-3.5" />
              <span>Membership Extension Policy</span>
            </div>
            <p className="leading-relaxed">
              If you currently have an active membership, your gym access from this PT package will automatically extend seamlessly after your existing membership expires.
            </p>
          </div>

          {/* Total amount */}
          <div className="pt-2 border-t border-white/[0.07] flex items-baseline justify-between">
            <span className="text-sm font-semibold text-white">Total Payment:</span>
            <span className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
              {formatVND(packageItem.price)}
            </span>
          </div>
        </div>

        {/* Error banner */}
        {checkoutError && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{checkoutError}</span>
          </div>
        )}

        {/* Low compatibility warning inside checkout modal */}
        {lowCompatibilityNotice && lowCompatibilityNotice.matchedCount < 2 && (
          <div className="p-3 rounded-lg border border-amber-500/30 bg-amber-500/10 text-amber-200 text-[11px] leading-relaxed flex items-start gap-2">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div className="space-y-1.5 flex-1">
              <div className="font-semibold text-white">
                Low Schedule Compatibility
              </div>
              <p>
                Your availability currently matches only{" "}
                <span className="font-semibold text-amber-300">
                  {lowCompatibilityNotice.matchedCount} slot(s)/week
                </span>{" "}
                with {trainer.fullName} (recommended &ge; 2)
                {lowCompatibilityNotice.conflictedCount > 0
                  ? `, as ${lowCompatibilityNotice.conflictedCount} selected slot(s) conflict with existing sessions`
                  : ""}
                . You can still book, or update your availability.
              </p>
              {onEditAvailability && (
                <button
                  type="button"
                  disabled={isCheckingOut}
                  onClick={onEditAvailability}
                  className="inline-flex items-center gap-1 mt-1 px-2.5 py-1 rounded-md border bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/35 text-amber-200 hover:text-white font-semibold text-[11px] transition-colors cursor-pointer disabled:opacity-50"
                >
                  Edit Availability
                </button>
              )}
            </div>
          </div>
        )}

        {/* Soft warning for contested slots */}
        {!(lowCompatibilityNotice && lowCompatibilityNotice.matchedCount < 2) &&
          scheduleNotice &&
          scheduleNotice.slots.length > 0 && (
          <div
            className={`p-3 rounded-lg border text-[11px] leading-relaxed flex items-start gap-2 ${
              scheduleNotice.highCount > 0
                ? "border-amber-500/30 bg-amber-500/10 text-amber-200"
                : "border-white/[0.1] bg-white/[0.03] text-zinc-300"
            }`}
          >
            {scheduleNotice.highCount > 0 ? (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            ) : (
              <Info className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
            )}
            <div className="space-y-1.5 flex-1">
              <div className="font-semibold text-white">
                {scheduleNotice.highCount > 0
                  ? "High-Demand Time Slot Notice"
                  : "Shared Waiting Slot Notice"}
              </div>
              <p>
                {scheduleNotice.highCount > 0
                  ? `${scheduleNotice.highCount} of your matching slot(s) are also needed by waiting member(s) with limited weekly availability. You can still book, and your coach will coordinate the final schedule.`
                  : `${scheduleNotice.moderateCount} of your matching slot(s) are also selected by other waiting members. Consider keeping extra backup slots in your availability.`}
              </p>
              {onEditAvailability && (
                <button
                  type="button"
                  disabled={isCheckingOut}
                  onClick={onEditAvailability}
                  className={`inline-flex items-center gap-1 mt-1 px-2.5 py-1 rounded-md border font-semibold text-[11px] transition-colors cursor-pointer disabled:opacity-50 ${
                    scheduleNotice.highCount > 0
                      ? "bg-amber-500/20 hover:bg-amber-500/30 border-amber-500/35 text-amber-200 hover:text-white"
                      : "bg-white/[0.06] hover:bg-white/[0.12] border-white/[0.15] text-zinc-200 hover:text-white"
                  }`}
                >
                  Edit Availability
                </button>
              )}
            </div>
          </div>
        )}

        {/* Action buttons */}
        <div className="space-y-2 pt-1">
          <button
            disabled={isCheckingOut}
            onClick={onConfirmCheckout}
            className="w-full py-3 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 text-zinc-950 font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed shadow-md shadow-emerald-500/10"
          >
            {isCheckingOut ? (
              <>
                <GymLoader size="sm" variant="plate" />
                <span>Connecting to PayOS...</span>
              </>
            ) : (
              <>
                <CreditCard className="w-4 h-4" />
                <span>Pay via PayOS QR Code</span>
              </>
            )}
          </button>

          <button
            type="button"
            disabled={isCheckingOut}
            onClick={() => {
              if (onChangeTrainer) {
                onChangeTrainer();
              } else {
                onClose();
              }
            }}
            className="w-full py-2.5 px-4 rounded-lg bg-zinc-900/60 hover:bg-zinc-800/80 text-zinc-400 hover:text-zinc-200 text-xs font-medium transition-colors cursor-pointer text-center"
          >
            {onChangeTrainer ? "Choose Another Trainer" : "Choose Another / Cancel"}
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
