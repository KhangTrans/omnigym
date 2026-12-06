"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import {
  CalendarDays,
  AlertCircle,
  Clock,
  CheckCircle,
  Phone,
  Package as PackageIcon,
  Activity,
  X,
  ShieldCheck,
  Lock,
  Dumbbell,
  Loader2,
} from "lucide-react";
import { Avatar, ButtonLink } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import { cn } from "@/lib/utils";
import { PersonalSessionItem } from "./types";
import {
  formatTime,
  formatFullDate,
  getSessionTimeStatus,
  isSessionVerifyExpired,
} from "./calendar-utils";
import { TrainerRescheduleModal } from "./TrainerRescheduleModal";

interface SessionDetailModalProps {
  session: PersonalSessionItem | null;
  onClose: () => void;
  onViewPlan: (session: PersonalSessionItem) => void;
  onRescheduleSuccess?: () => void;
}

const emptySubscribe = () => () => {};

export function SessionDetailModal({
  session,
  onClose,
  onViewPlan,
  onRescheduleSuccess,
}: SessionDetailModalProps) {
  const router = useRouter();
  const [rescheduleModalOpen, setRescheduleModalOpen] = React.useState(false);
  const [toastMessage, setToastMessage] = React.useState<string | null>(null);
  const [isStartingLive, setIsStartingLive] = React.useState(false);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (session) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [session]);

  const handleStartLive = async () => {
    if (!session || isStartingLive) return;
    setIsStartingLive(true);
    try {
      await api.post(`/api/workout-plans/sessions/${session.sessionId}/start-live`);
      router.push(`/trainer/live-sessions/${session.sessionId}`);
    } catch (err: any) {
      const msg =
        err?.message ||
        err?.data?.message ||
        "Unable to start live session at this time. Please try again.";
      toast.error(msg);
      setIsStartingLive(false);
    }
  };

  const timeUntilStartHours = session
    ? (new Date(session.startTime).getTime() - Date.now()) / (1000 * 60 * 60)
    : 0;
  const isWithin12Hours = timeUntilStartHours <= 12;
  const isUnder4HoursOrPast = timeUntilStartHours < 4;
  const isRescheduleLimitReached = (session?.rescheduleCount || 0) >= 2;
  const isRescheduleDisabled = isUnder4HoursOrPast || isRescheduleLimitReached;

  const handleOpenReschedule = () => {
    if (!session) return;
    const fourHoursMs = 4 * 60 * 60 * 1000;
    const twelveHoursMs = 12 * 60 * 60 * 1000;
    const timeUntilStart = new Date(session.startTime).getTime() - Date.now();
    if (timeUntilStart > twelveHoursMs) {
      setToastMessage(
        "Reschedule proposals are only permitted for sessions starting within 12 hours."
      );
      setTimeout(() => setToastMessage(null), 4000);
      return;
    }
    if (timeUntilStart < fourHoursMs) {
      setToastMessage(
        "Rescheduling is only permitted at least 4 hours prior to session start time."
      );
      setTimeout(() => setToastMessage(null), 4000);
      return;
    }
    setRescheduleModalOpen(true);
  };

  if (!session || !isClient) return null;

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl max-h-[88vh] flex flex-col rounded-3xl border border-white/[0.08] bg-[#0c1424] p-5 sm:p-6 shadow-2xl text-white text-left my-auto overflow-hidden"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white cursor-pointer transition-colors z-10"
        >
          <X className="size-5" />
        </button>

        <div className="flex items-center gap-3 shrink-0 pr-8">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
            <CalendarDays className="size-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">PT Session Details</h3>
            <p className="text-xs text-zinc-400">
              Session ID: {session.sessionId.slice(0, 8)}...
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4 overflow-y-auto flex-1 min-h-0 overscroll-contain custom-scrollbar pr-1">
          {/* Time & Status */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#090d14] p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs text-zinc-400">Session Time</p>
                <p className="mt-0.5 text-base font-bold text-emerald-400">
                  {formatTime(session.startTime)} – {formatTime(session.endTime)}
                </p>
                <p className="text-xs text-zinc-400">
                  {formatFullDate(session.startTime)}
                </p>
              </div>
              <StatusBadge status={session.status.toLowerCase()} />
            </div>
          </div>

          {/* Pending Reschedule Request Banner (UC-25) */}
          {session.rescheduleTime && (
            <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-300 space-y-1.5">
              <div className="flex items-center gap-2 font-bold text-amber-400">
                <AlertCircle className="size-4 shrink-0" />
                <span>Client Requested Reschedule:</span>
              </div>
              <p className="text-zinc-200">
                Proposed Time Slot:{" "}
                <strong className="text-white">
                  {formatTime(session.rescheduleTime)} –{" "}
                  {formatFullDate(session.rescheduleTime)}
                </strong>
              </p>
              {session.rescheduleReason && (
                <p className="text-zinc-400 italic text-[11px]">
                  Reason: &quot;{session.rescheduleReason}&quot;
                </p>
              )}
            </div>
          )}

          {/* Customer Details */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#090d14] p-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={session.customer.fullName}
                src={session.customer.avatarUrl || undefined}
                className="size-12 shrink-0 border border-white/[0.08]"
              />
              <div className="min-w-0 flex-1">
                <p className="text-xs text-zinc-400">Client</p>
                <h4 className="text-base font-bold text-white truncate">
                  {session.customer.fullName}
                </h4>
                <p className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                  <span>Code: {session.customer.customerCode}</span>
                  {session.customer.phone && (
                    <span className="flex items-center gap-1 text-emerald-400">
                      <Phone className="size-3" />
                      {session.customer.phone}
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>

          {/* Package & Plan */}
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-2xl border border-white/[0.07] bg-[#090d14] p-3.5">
              <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                <PackageIcon className="size-3 text-emerald-400" /> Package
              </span>
              <p className="mt-1 text-xs font-bold text-white truncate">
                {session.package.name}
              </p>
              <p className="mt-0.5 text-[11px] text-emerald-400">
                Remaining: {session.package.remainingSessions} /{" "}
                {session.package.totalSessions} sessions
              </p>
            </div>

            <div className="rounded-2xl border border-white/[0.07] bg-[#090d14] p-3.5">
              <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                <Activity className="size-3 text-cyan-400" /> Lesson Plan
              </span>
              <p className="mt-1 text-xs font-bold text-white truncate">
                {session.workoutPlanTitle || "Open workout / Customized plan"}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                RPE: {session.rpeScore ?? (() => {
                  if (!session.trainerFeedback) return "Not rated";
                  try {
                    const p = JSON.parse(session.trainerFeedback);
                    return typeof p.rpeScore === "number" ? p.rpeScore : "Not rated";
                  } catch {
                    return "Not rated";
                  }
                })()}
              </p>
            </div>
          </div>

          {/* Booking Policy Verification */}
          <div className="rounded-2xl border border-white/[0.07] bg-[#090d14] p-3.5 space-y-2 text-xs">
            <div className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-emerald-400" />
                Booking Policy (min 12 hours advance):
              </span>
              <span className="font-bold text-emerald-400">Compliant</span>
            </div>
            <div className="flex items-center justify-between text-zinc-300">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="size-4 text-cyan-400" />
                Session Verification (Dual OTP & Digital Signature):
              </span>
              <span
                className={cn(
                  "font-bold",
                  session.isVerifiedCompleted
                    ? "text-cyan-400"
                    : "text-zinc-500"
                )}
              >
                {session.isVerifiedCompleted
                  ? "Dual Verified"
                  : "Pending Completion"}
              </span>
            </div>
          </div>

          {/* Session Notes */}
          {session.sessionNotes && (
            <div className="rounded-2xl border border-white/[0.07] bg-[#090d14] p-3 text-xs text-zinc-300">
              <span className="font-bold text-zinc-400">Notes:</span>{" "}
              {session.sessionNotes}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="mt-5 pt-3.5 border-t border-white/[0.07] flex flex-col gap-2.5 w-full shrink-0">
          {session.status === "SCHEDULED" && !session.rescheduleTime && isWithin12Hours && (
            <button
              type="button"
              disabled={isRescheduleDisabled}
              onClick={() => {
                if (!isRescheduleDisabled) handleOpenReschedule();
              }}
              className={cn(
                "w-full h-9 rounded-xl border font-semibold text-xs flex items-center justify-center gap-1.5 transition-colors shadow-xs",
                isRescheduleDisabled
                  ? "border-white/[0.08] bg-white/[0.03] text-zinc-500 cursor-not-allowed opacity-40 select-none shadow-none"
                  : "border-amber-500/30 bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 cursor-pointer"
              )}
              title={
                isRescheduleLimitReached
                  ? "This session has reached the maximum reschedule limit (2 times)"
                  : isUnder4HoursOrPast
                  ? "Cannot reschedule a past session or within 4 hours of start time"
                  : "Request session reschedule"
              }
            >
              <Clock className={cn("size-3.5 shrink-0", isRescheduleDisabled ? "text-zinc-500" : "text-amber-400")} />
              <span>Request Reschedule</span>
            </button>
          )}

          <div className="grid grid-cols-3 gap-2.5 sm:gap-3 w-full">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="w-full h-10 text-xs font-semibold flex items-center justify-center shadow-sm cursor-pointer border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-200"
          >
            Close
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => onViewPlan(session)}
            className="w-full h-10 border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300 font-semibold flex items-center justify-center gap-1.5 shadow-sm text-xs px-2 truncate cursor-pointer bg-cyan-950/20"
            title="View Lesson Plan"
          >
            <Dumbbell className="size-3.5 text-cyan-400 shrink-0" />
            <span className="truncate">View Plan</span>
          </Button>

          {session.status === "SCHEDULED" ? (() => {
            const modalTimeStatus = getSessionTimeStatus(
              session.startTime,
              session.endTime
            );
            if (modalTimeStatus === "upcoming") {
              return (
                <Button
                  disabled
                  className="w-full h-10 cursor-not-allowed bg-zinc-800/90 text-zinc-500 border border-zinc-700/60 font-semibold text-xs px-2 truncate flex items-center justify-center"
                  title="Unlocks 15 minutes before start time"
                >
                  <Lock className="size-3.5 mr-1 text-zinc-500 shrink-0" />
                  <span className="truncate">Not Started ({formatTime(session.startTime)})</span>
                </Button>
              );
            }
            if (modalTimeStatus === "ended") {
              if (isSessionVerifyExpired(session.endTime)) {
                return (
                  <Button
                    disabled
                    className="w-full h-10 cursor-not-allowed bg-zinc-800/90 text-zinc-400 border border-zinc-700/60 font-semibold text-xs px-2 truncate flex items-center justify-center"
                    title="Verification deadline has expired (24h limit)"
                  >
                    <Lock className="size-3.5 mr-1 text-zinc-400 shrink-0" />
                    <span className="truncate">Verification Expired</span>
                  </Button>
                );
              }
              const hasFeedback = Boolean(session.trainerFeedback || session.isReviewed);
              if (!hasFeedback) {
                return (
                  <ButtonLink
                    to={`/trainer/sessions/${session.sessionId}/verify`}
                    className="w-full h-10 bg-emerald-500 font-bold text-zinc-950 hover:bg-emerald-400 shadow-md text-xs px-2 truncate text-center flex items-center justify-center gap-1.5"
                  >
                    <span className="truncate">Evaluate & Verify Attendance</span>
                  </ButtonLink>
                );
              }
              return (
                <ButtonLink
                  to={`/trainer/sessions/${session.sessionId}/verify`}
                  className="w-full h-10 bg-amber-500 font-bold text-zinc-950 hover:bg-amber-400 shadow-md text-xs px-2 truncate text-center flex items-center justify-center"
                >
                  <span className="truncate">Confirm Completion</span>
                </ButtonLink>
              );
            }
            return (
              <Button
                type="button"
                onClick={handleStartLive}
                disabled={isStartingLive}
                className="w-full h-10 bg-emerald-500 font-bold text-zinc-950 hover:bg-emerald-400 shadow-md text-xs px-2 truncate text-center flex items-center justify-center cursor-pointer"
              >
                {isStartingLive ? (
                  <Loader2 className="size-4 animate-spin text-zinc-950" />
                ) : (
                  <span className="truncate">Start Session</span>
                )}
              </Button>
            );
          })() : session.status === "COMPLETED" ? (
            <ButtonLink
              to={`/trainer/sessions/${session.sessionId}/feedback`}
              className="w-full h-10 bg-cyan-500 font-bold text-zinc-950 hover:bg-cyan-400 shadow-md text-xs px-2 truncate text-center flex items-center justify-center"
            >
              <span className="truncate">View & Review</span>
            </ButtonLink>
          ) : (
            <Button
              disabled
              className="w-full h-10 cursor-not-allowed bg-zinc-800/60 text-zinc-500 border border-zinc-700/50 font-semibold text-xs px-2 truncate flex items-center justify-center"
            >
              <span className="truncate">
                {session.status === "RESCHEDULED" ? "Session Rescheduled" : "Session Cancelled"}
              </span>
            </Button>
          )}
          </div>
        </div>
      </div>

      {/* Reschedule Proposal Modal */}
      <TrainerRescheduleModal
        isOpen={rescheduleModalOpen}
        session={session}
        onClose={() => setRescheduleModalOpen(false)}
        onSuccess={(msg) => {
          setToastMessage(msg);
          if (onRescheduleSuccess) {
            onRescheduleSuccess();
          }
          setTimeout(() => {
            setToastMessage(null);
            onClose();
          }, 1500);
        }}
      />

      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-[10001] rounded-2xl bg-zinc-900 border border-emerald-500/40 text-emerald-400 p-4 shadow-2xl flex items-center gap-3 animate-in fade-in slide-in-from-bottom-4">
          <CheckCircle className="size-5 shrink-0 text-emerald-400" />
          <span className="text-xs font-semibold">{toastMessage}</span>
        </div>
      )}
    </div>
  );

  return createPortal(modalContent, document.body);
}
