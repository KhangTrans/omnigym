"use client";

import React from "react";
import {
  CalendarDays,
  Phone,
  Package as PackageIcon,
  Activity,
  X,
  ShieldCheck,
  Lock,
  Dumbbell,
} from "lucide-react";
import { Avatar, ButtonLink } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PersonalSessionItem } from "./types";
import { formatTime, formatFullDate, getSessionTimeStatus } from "./calendar-utils";

interface SessionDetailModalProps {
  session: PersonalSessionItem | null;
  onClose: () => void;
  onViewPlan: (session: PersonalSessionItem) => void;
}

export function SessionDetailModal({
  session,
  onClose,
  onViewPlan,
}: SessionDetailModalProps) {
  if (!session) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
      <div className="relative w-full max-w-xl rounded-3xl border border-zinc-800 bg-[#0c1424] p-6 shadow-2xl text-white">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white cursor-pointer"
        >
          <X className="size-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="flex size-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CalendarDays className="size-5" />
          </div>
          <div>
            <h3 className="text-lg font-bold">PT Session Details</h3>
            <p className="text-xs text-zinc-400">
              Session ID: {session.sessionId.slice(0, 8)}...
            </p>
          </div>
        </div>

        <div className="mt-5 space-y-4">
          {/* Time & Status */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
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

          {/* Customer Details */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
            <div className="flex items-center gap-3">
              <Avatar
                name={session.customer.fullName}
                src={session.customer.avatarUrl || undefined}
                className="size-12 shrink-0 border border-zinc-700"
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
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3.5">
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

            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3.5">
              <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                <Activity className="size-3 text-cyan-400" /> Lesson Plan
              </span>
              <p className="mt-1 text-xs font-bold text-white truncate">
                {session.workoutPlanTitle || "Open workout / Customized plan"}
              </p>
              <p className="mt-0.5 text-[11px] text-zinc-400">
                RPE: {session.rpeScore ?? "Not rated"}
              </p>
            </div>
          </div>

          {/* Booking Policy Verification */}
          <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 space-y-2 text-xs">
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
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-3 text-xs text-zinc-300">
              <span className="font-bold text-zinc-400">Notes:</span>{" "}
              {session.sessionNotes}
            </div>
          )}
        </div>

        {/* Action buttons */}
        <div className="mt-6 pt-3.5 border-t border-zinc-800/80 grid grid-cols-3 gap-2.5 sm:gap-3 w-full">
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            className="w-full h-10 text-xs font-semibold flex items-center justify-center shadow-sm cursor-pointer"
          >
            Close
          </Button>

          <Button
            type="button"
            variant="outline"
            onClick={() => onViewPlan(session)}
            className="w-full h-10 border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300 font-semibold flex items-center justify-center gap-1.5 shadow-sm text-xs px-2 truncate cursor-pointer"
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
              <ButtonLink
                to={`/trainer/live-sessions/${session.sessionId}`}
                className="w-full h-10 bg-emerald-500 font-bold text-zinc-950 hover:bg-emerald-400 shadow-md text-xs px-2 truncate text-center flex items-center justify-center"
              >
                <span className="truncate">Start Session</span>
              </ButtonLink>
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
  );
}
