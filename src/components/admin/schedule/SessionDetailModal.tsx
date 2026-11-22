"use client";

import React from "react";
import { createPortal } from "react-dom";
import { TrainerScheduleItem } from "./types";
import {
  Clock,
  User,
  Award,
  Phone,
  Package,
  Calendar,
  AlertCircle,
  FileText,
  Activity,
  X,
  Star,
  CheckCircle2,
} from "lucide-react";

interface SessionDetailModalProps {
  session: TrainerScheduleItem | null;
  onClose: () => void;
}

export default function SessionDetailModal({
  session,
  onClose,
}: SessionDetailModalProps) {
  if (!session) return null;

  const formatDateTime = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return {
        date: d.toLocaleDateString("vi-VN", {
          weekday: "long",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }),
        time: d.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };
    } catch {
      return { date: dateStr, time: "" };
    }
  };

  const startFormatted = formatDateTime(session.startTime);
  const endFormatted = formatDateTime(session.endTime);

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "COMPLETED":
        return {
          bg: "bg-emerald-500/15 text-emerald-400 border-emerald-500/30",
          text: "Completed",
        };
      case "SCHEDULED":
        return {
          bg: "bg-blue-500/15 text-blue-400 border-blue-500/30",
          text: "Upcoming",
        };
      case "RESCHEDULED":
        return {
          bg: "bg-amber-500/15 text-amber-400 border-amber-500/30",
          text: "Rescheduled",
        };
      case "CANCELLED":
        return {
          bg: "bg-rose-500/15 text-rose-400 border-rose-500/30",
          text: "Cancelled",
        };
      default:
        return {
          bg: "bg-zinc-800 text-zinc-300 border-zinc-700",
          text: status,
        };
    }
  };

  const statusBadge = getStatusBadge(session.status);

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#131b2e] border border-zinc-800 rounded-2xl w-full max-w-xl h-[85dvh] max-h-[85dvh] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100 flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-zinc-800/80 bg-zinc-950/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white uppercase tracking-wider">
                Personal Training Session Details
              </h3>
              <p className="text-[11px] text-zinc-400">Session ID: {session.sessionId}</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg bg-zinc-850 hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="min-h-0 flex-1 p-6 space-y-4 overflow-y-auto">
          {/* Status & Time Banner */}
          <div className="bg-zinc-900/70 border border-zinc-800/80 rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <div className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                Session Time
              </div>
              <div className="text-sm font-black text-white mt-0.5">
                {startFormatted.date}
              </div>
              <div className="text-xs font-bold text-emerald-400 mt-0.5">
                {startFormatted.time} — {endFormatted.time}
              </div>
            </div>

            <span
              className={`px-3 py-1 rounded-xl border text-xs font-black self-start sm:self-auto ${statusBadge.bg}`}
            >
              {statusBadge.text}
            </span>
          </div>

          {/* Reschedule alert if any */}
          {session.rescheduleReason && (
            <div className="bg-amber-500/10 border border-amber-500/30 rounded-xl p-3.5 text-xs text-amber-200 space-y-1">
              <div className="flex items-center gap-1.5 font-bold">
                <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                <span>Reschedule Notice:</span>
              </div>
              <p className="text-[11px] text-amber-300/90 pl-5.5">
                {session.rescheduleReason}
              </p>
            </div>
          )}

          {/* Trainer & Customer 2-column Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {/* Trainer Card */}
            <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-purple-400">
                <Award className="w-4 h-4" />
                <span>Personal Trainer</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700">
                  {session.trainer.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.trainer.avatarUrl}
                      alt={session.trainer.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400 font-bold text-sm">
                      {session.trainer.fullName.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs font-black text-white">
                    {session.trainer.fullName}
                  </div>
                  <div className="text-[10px] text-zinc-400 line-clamp-1">
                    {session.trainer.specialization || "Fitness Coach"}
                  </div>
                  <div className="flex items-center gap-1 text-[10px] text-amber-400 font-bold mt-0.5">
                    <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                    <span>{session.trainer.ratingAvg} / 5.0</span>
                  </div>
                </div>
              </div>
              {session.trainer.phone && (
                <div className="pt-2 border-t border-zinc-800/60 flex items-center gap-1.5 text-[11px] text-zinc-300">
                  <Phone className="w-3 h-3 text-zinc-500" />
                  <span>{session.trainer.phone}</span>
                </div>
              )}
            </div>

            {/* Customer Card */}
            <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                <User className="w-4 h-4" />
                <span>Assigned Member</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700">
                  {session.customer.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={session.customer.avatarUrl}
                      alt={session.customer.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-zinc-400 font-bold text-sm">
                      {session.customer.fullName.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <div className="text-xs font-black text-white">
                    {session.customer.fullName}
                  </div>
                  <div className="text-[10px] text-zinc-400">OmniGym Member</div>
                </div>
              </div>
              {session.customer.phone && (
                <div className="pt-2 border-t border-zinc-800/60 flex items-center gap-1.5 text-[11px] text-zinc-300">
                  <Phone className="w-3 h-3 text-zinc-500" />
                  <span>{session.customer.phone}</span>
                </div>
              )}
            </div>
          </div>

          {/* Package Info Card */}
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-4 space-y-2">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-blue-400">
                <Package className="w-4 h-4" />
                <span>PT Package Contract</span>
              </div>
              <span className="text-[10px] font-black px-2 py-0.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {session.package.remainingSessions} of {session.package.totalSessions} sessions remaining
              </span>
            </div>
            <div className="text-xs font-black text-white">
              {session.package.name}
            </div>
          </div>

          {/* Workout Plan & Notes */}
          <div className="bg-zinc-900/50 border border-zinc-800/80 rounded-xl p-4 space-y-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-xs font-bold text-zinc-300">
                <FileText className="w-4 h-4 text-emerald-400" />
                <span>Lesson Plan & Session Feedback</span>
              </div>
              {session.rpeScore && (
                <span className="text-[10px] font-black px-2 py-0.5 rounded bg-amber-500/15 text-amber-300 border border-amber-500/30">
                  RPE Exertion Score: {session.rpeScore}/10
                </span>
              )}
            </div>
            {session.workoutPlanTitle ? (
              <div className="text-xs text-zinc-200">
                <span className="text-zinc-400 font-medium">Lesson Plan: </span>
                <span className="font-bold text-emerald-300">{session.workoutPlanTitle}</span>
              </div>
            ) : (
              <div className="text-[11px] text-zinc-500 italic">
                No specific workout plan assigned to this session.
              </div>
            )}
            {session.sessionNotes && (
              <div className="p-3 bg-zinc-950/40 rounded-lg text-xs text-zinc-300 border border-zinc-800">
                <div className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider mb-1">
                  Trainer Session Notes:
                </div>
                {session.sessionNotes}
              </div>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800/80 bg-zinc-950/30 flex justify-end">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
