"use client";

import React from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  User,
  Calendar,
  Clock,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Phone,
  CreditCard,
  RotateCcw,
  Check,
} from "lucide-react";
import { CheckInInspectResponse, CheckInVerifyResponse } from "./types";
import { GymLoader } from "@/components/ui/gym-loader";

interface CheckInResultCardProps {
  inspectPreview?: CheckInInspectResponse | null;
  result: CheckInVerifyResponse | null;
  error: string | null;
  isProcessing: boolean;
  onConfirmEntry?: () => void;
  onRejectEntry?: (reason: string) => void;
  onReset: () => void;
  autoDismissSeconds?: number;
}

export function formatCheckInError(rawError: string | null): string {
  if (!rawError) return "";

  // 1. Loại bỏ các mã kỹ thuật / Exception tags như (EX-01), (EX-02), (BR-031), etc.
  let cleaned = rawError
    .replace(/\s*\([A-Z]{2,4}[-_]\d+[^)]*\)/gi, "")
    .trim();

  // 2. Rút gọn mã quét / chuỗi token quá dài (ví dụ VietQR hoặc mã QR ngoài hệ thống)
  cleaned = cleaned.replace(/"([^"]{24,})"/g, (_match, longCode) => {
    return `"${longCode.slice(0, 16)}..."`;
  });

  // Nếu cả chuỗi lỗi là một mã dài không có khoảng trắng (> 24 ký tự)
  if (!cleaned.includes(" ") && cleaned.length > 24) {
    cleaned = `Invalid QR code (${cleaned.slice(0, 16)}...)`;
  }

  // 3. Chuẩn hóa sang thông điệp tiếng Anh thân thiện, chuyên nghiệp
  if (cleaned.includes("Không tìm thấy hội viên với mã hoặc SĐT")) {
    cleaned = cleaned
      .replace("Không tìm thấy hội viên với mã hoặc SĐT", "Member not found with code or phone")
      .replace("trong hệ thống.", "in the system.")
      .replace("trong hệ thống", "in the system");
  } else if (cleaned.includes("Tài khoản hội viên hiện đang bị khóa")) {
    cleaned = "Member account is currently locked or suspended.";
  } else if (cleaned.includes("Hội viên đã điểm danh")) {
    cleaned = cleaned
      .replace("Hội viên đã điểm danh vào phòng tập hôm nay lúc", "Member already checked in today at")
      .replace("Mỗi tài khoản chỉ được phép check-in 1 lần mỗi ngày.", "Limit: 1 check-in per day.");
  } else if (cleaned.includes("Cổng không mở:")) {
    cleaned = cleaned.replace("Cổng không mở:", "Gate locked:");
  }

  return cleaned;
}

export default function CheckInResultCard({
  inspectPreview,
  result,
  error,
  isProcessing,
  onConfirmEntry,
  onRejectEntry,
  onReset,
}: CheckInResultCardProps) {

  // Loading state
  if (isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[340px] bg-[#111622] border border-white/[0.07] rounded-xl p-6 text-center shadow-xs">
        <GymLoader
          size="lg"
          variant="plate"
          label="Verifying credentials..."
          sublabel="Validating member identity, account status, and package expiration."
        />
      </div>
    );
  }

  // Error state
  if (error) {
    const formattedError = formatCheckInError(error);

    return (
      <div className="flex flex-col h-full bg-[#111622] border border-rose-500/30 rounded-xl p-5 shadow-xs animate-fade-in overflow-hidden max-w-full">
        {/* Error Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-rose-500/20">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-rose-500/15 border border-rose-500/25 flex items-center justify-center text-rose-400 shrink-0">
              <ShieldAlert className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <span className="text-[10px] font-semibold text-rose-400 uppercase tracking-wider block">
                Entry Denied
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-white mt-0.5 truncate">Gate Remains Locked</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-md transition-colors cursor-pointer shrink-0 ml-2"
            title="Dismiss notice"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Error Detail */}
        <div className="flex-1 flex flex-col justify-center py-4 text-center overflow-hidden max-w-full">
          <div className="w-12 h-12 rounded-full bg-rose-500/10 border border-rose-500/25 flex items-center justify-center text-rose-400 mx-auto mb-3 shrink-0">
            <XCircle className="w-7 h-7" />
          </div>
          <p className="text-xs sm:text-sm font-semibold text-white px-2 leading-relaxed break-words [overflow-wrap:anywhere] max-w-full">
            {formattedError}
          </p>
          <div className="mt-3.5 p-3 bg-[#090d14] rounded-lg border border-white/[0.06] text-left space-y-1 max-w-full overflow-hidden">
            <p className="font-medium text-zinc-300 text-[11px] flex items-center gap-1.5">
              <AlertTriangle className="w-3 h-3 text-amber-400 shrink-0" />
              Common denial reasons:
            </p>
            <ul className="space-y-0.5 text-zinc-400 text-[11px] list-disc list-inside">
              <li>No active package or package has expired</li>
              <li>Already checked in today (1 entry/day limit)</li>
              <li>Account is temporarily locked</li>
              <li>QR code or phone number does not match</li>
            </ul>
          </div>
        </div>

        {/* Action button */}
        <div className="pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-400" />
            <span>Scanner paused — click Scan Again to continue</span>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="px-3 py-1.5 bg-zinc-800 hover:bg-zinc-700 active:scale-[0.98] text-white font-medium text-xs rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Scan Again</span>
          </button>
        </div>
      </div>
    );
  }

  // Identity Verification Preview State (Step 1 -> 2FA App Approval + Staff Photo Match)
  if (inspectPreview?.readyToConfirm && inspectPreview.customer) {
    const {
      customer,
      packageInfo,
      mode,
      hasProfilePhoto,
      requiresAppConfirmation,
      challengeStatus,
    } = inspectPreview;
    const isWaitingApp =
      requiresAppConfirmation && challengeStatus !== "APPROVED";
    const initials =
      customer.fullName
        .split(" ")
        .filter(Boolean)
        .slice(-2)
        .map((w) => w[0])
        .join("")
        .toUpperCase() || "MB";

    return (
      <div className="flex flex-col h-full bg-[#111622] border border-amber-500/35 rounded-xl p-5 shadow-xs animate-fade-in">
        <div className="flex items-center justify-between pb-3.5 border-b border-amber-500/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-amber-500/15 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <User className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-amber-400 uppercase tracking-wider block">
                Step 2: Identity & App 2FA
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-white mt-0.5">
                Verify Member Face & App Approval
              </h3>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded text-[10px] font-mono font-medium bg-[#090d14] text-zinc-300 border border-white/[0.08]">
            {mode === "MANUAL" ? "Manual Lookup" : "Static QR + 2FA"}
          </span>
        </div>

        {/* 2FA Status Banner */}
        {requiresAppConfirmation && (
          <div
            className={`mt-3 p-2.5 rounded-lg border flex items-center justify-between text-xs ${
              challengeStatus === "APPROVED"
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
                : "bg-amber-500/10 border-amber-500/30 text-amber-300"
            }`}
          >
            <span className="font-medium flex items-center gap-1.5">
              {challengeStatus === "APPROVED" ? (
                <>
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  Member approved on OmniGym App
                </>
              ) : (
                <>
                  <Clock className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
                  Waiting for member to tap Confirm on their App...
                </>
              )}
            </span>
          </div>
        )}

        {/* Large Photo for Staff Visual Comparison */}
        <div className="py-4 space-y-3.5">
          <div className="flex flex-col sm:flex-row items-center gap-4 p-3.5 bg-[#090d14] rounded-xl border border-white/[0.07]">
            {customer.avatarUrl ? (
              <img
                src={customer.avatarUrl}
                alt={customer.fullName}
                className="w-24 h-24 rounded-xl object-cover border-2 border-emerald-500/40 shrink-0"
              />
            ) : (
              <div className="w-24 h-24 rounded-xl bg-amber-500/10 border-2 border-amber-500/30 flex flex-col items-center justify-center text-amber-300 shrink-0">
                <span className="text-xl font-bold">{initials}</span>
                <span className="text-[9px] uppercase tracking-wider mt-1">
                  No Photo
                </span>
              </div>
            )}
            <div className="flex-1 min-w-0 text-center sm:text-left">
              <h4 className="text-base font-bold text-white truncate">
                {customer.fullName}
              </h4>
              <p className="text-xs font-mono text-emerald-400 mt-0.5">
                {customer.customerCode}
              </p>
              {customer.phone && (
                <p className="text-xs text-zinc-400 flex items-center justify-center sm:justify-start gap-1 mt-1">
                  <Phone className="w-3 h-3 text-zinc-500" />
                  {customer.phone}
                </p>
              )}
              {!hasProfilePhoto && (
                <p className="text-[11px] text-amber-400 mt-1.5 flex items-center justify-center sm:justify-start gap-1">
                  <AlertTriangle className="w-3 h-3 shrink-0" />
                  No profile photo — verify ID card manually
                </p>
              )}
            </div>
          </div>

          {packageInfo && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-[#090d14] rounded-lg border border-white/[0.06]">
                <span className="text-[11px] text-zinc-400 block mb-0.5">
                  Active Package
                </span>
                <p className="text-xs font-semibold text-white truncate">
                  {packageInfo.packageName}
                </p>
              </div>
              <div className="p-3 bg-[#090d14] rounded-lg border border-white/[0.06]">
                <span className="text-[11px] text-zinc-400 block mb-0.5">
                  Remaining Validity
                </span>
                <p className="text-xs font-semibold text-emerald-400 tabular-nums">
                  {packageInfo.remainingDays} days left
                </p>
              </div>
            </div>
          )}
        </div>

        {/* Confirm or Reject Actions */}
        <div className="mt-auto pt-3 border-t border-white/[0.08] flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
          <button
            type="button"
            onClick={() =>
              onRejectEntry?.(
                "Identity mismatch: Person at gate does not match member profile photo."
              )
            }
            className="px-3.5 py-2 bg-rose-500/15 hover:bg-rose-500/25 active:scale-[0.98] border border-rose-500/30 text-rose-300 font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            <XCircle className="w-3.5 h-3.5" />
            <span>Deny (Wrong Person)</span>
          </button>

          <button
            type="button"
            disabled={isWaitingApp}
            onClick={() => onConfirmEntry?.()}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 disabled:text-white/60 disabled:opacity-50 active:scale-[0.98] text-zinc-950 font-semibold text-xs rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer disabled:cursor-not-allowed"
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>{isWaitingApp ? "Awaiting App..." : "Confirm Entry"}</span>
          </button>
        </div>
      </div>
    );
  }

  // Success state
  if (result?.success && result.customer) {
    const { customer, packageInfo, checkInTime } = result;
    const formattedCheckInTime = checkInTime
      ? new Date(checkInTime).toLocaleTimeString("en-US", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      : "";

    const initials = customer.fullName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "MB";

    return (
      <div className="flex flex-col h-full bg-[#111622] border border-emerald-500/30 rounded-xl p-5 shadow-xs animate-fade-in">
        {/* Success Header */}
        <div className="flex items-center justify-between pb-3.5 border-b border-emerald-500/20">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider block">
                Turnstile Gate Unlocked
              </span>
              <h3 className="text-xs sm:text-sm font-bold text-white mt-0.5">Check-in Successful</h3>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1 justify-end tabular-nums">
              <Clock className="w-3 h-3 text-emerald-400" />
              {formattedCheckInTime}
            </div>
            <p className="text-[10px] text-zinc-500">Recorded time</p>
          </div>
        </div>

        {/* Member Profile Info */}
        <div className="py-4 space-y-3">
          <div className="flex items-center gap-3 p-3 bg-[#090d14] rounded-lg border border-white/[0.06]">
            {customer.avatarUrl ? (
              <img
                src={customer.avatarUrl}
                alt={customer.fullName}
                className="w-12 h-12 rounded-lg object-cover border border-emerald-500/30"
              />
            ) : (
              <div className="w-12 h-12 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-300 font-bold text-base">
                {initials}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-sm font-bold text-white truncate">
                  {customer.fullName}
                </h4>
                <span className="px-1.5 py-0.5 rounded text-[10px] font-mono font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                  {customer.customerCode}
                </span>
              </div>
              {customer.phone && (
                <p className="text-xs text-zinc-400 flex items-center gap-1 mt-0.5">
                  <Phone className="w-3 h-3 text-zinc-500" />
                  {customer.phone}
                </p>
              )}
            </div>
          </div>

          {/* Package details */}
          {packageInfo && (
            <div className="grid grid-cols-2 gap-2.5">
              <div className="p-3 bg-[#090d14] rounded-lg border border-white/[0.06]">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <CreditCard className="w-3 h-3 text-emerald-400" />
                  <span className="text-[11px]">Package</span>
                </div>
                <p className="text-xs font-semibold text-white truncate">
                  {packageInfo.packageName}
                </p>
                <p className="text-[10px] text-emerald-400 font-medium mt-0.5">
                  {packageInfo.tier === "TRAINER" ? "Personal Trainer (PT)" : packageInfo.tier}
                </p>
              </div>

              <div className="p-3 bg-[#090d14] rounded-lg border border-white/[0.06]">
                <div className="flex items-center gap-1.5 text-zinc-400 text-xs mb-1">
                  <Calendar className="w-3 h-3 text-blue-400" />
                  <span className="text-[11px]">Valid Until</span>
                </div>
                <p className="text-xs font-semibold text-white">
                  {packageInfo.endDate}
                </p>
                <p className="text-[10px] font-medium text-emerald-400 mt-0.5">
                  Remaining: {packageInfo.remainingDays} days
                </p>
              </div>
            </div>
          )}

          {/* Daily check-in status */}
          <div className="p-2.5 bg-emerald-500/5 rounded-lg border border-emerald-500/15 flex items-center justify-between text-xs text-zinc-300">
            <span className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Daily Check-in Allowance:
            </span>
            <span className="font-mono font-medium text-emerald-400 text-xs">
              1/1 entry (Verified)
            </span>
          </div>
        </div>

        {/* Footer requiring manual confirmation before next check-in */}
        <div className="mt-auto pt-3 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span>Scanner paused — click Continue for next check-in</span>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="px-3.5 py-1.5 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-zinc-950 font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-all cursor-pointer shrink-0"
          >
            <span>Continue</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Idle waiting state (Reception Terminal Ready)
  return (
    <div className="flex flex-col justify-between h-full min-h-[340px] bg-[#111622] border border-white/[0.07] rounded-xl p-5 shadow-xs">
      <div>
        <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
            <span className="text-xs font-semibold text-zinc-300">Turnstile Gate Status</span>
          </div>
          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-medium rounded-full">
            Ready
          </span>
        </div>

        <div className="py-6 text-center">
          <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-400 mx-auto mb-3">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          </div>

          <h3 className="text-sm font-semibold text-white">
            Ready for Member Check-in
          </h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-xs mx-auto leading-relaxed">
            Scan the member QR code in the OmniGym app with the camera or use the USB barcode reader at the desk to unlock the gate.
          </p>
        </div>
      </div>

      <div className="space-y-1.5 pt-3 border-t border-white/[0.08]">
        <div className="flex items-center gap-2 text-[11px] text-zinc-400 bg-[#090d14] px-3 py-2 rounded-lg border border-white/[0.05]">
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Automated verification of membership package & validity</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-zinc-400 bg-[#090d14] px-3 py-2 rounded-lg border border-white/[0.05]">
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Strict enforcement of 1 entry per day limit</span>
        </div>
        <div className="flex items-center gap-2 text-[11px] text-zinc-400 bg-[#090d14] px-3 py-2 rounded-lg border border-white/[0.05]">
          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Instant real-time check-in log synchronization</span>
        </div>
      </div>
    </div>
  );
}
