"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  Clock,
  User,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Dumbbell,
  AlertCircle,
  CalendarCheck,
  Award,
  Info,
  Coffee,
  Heart,
} from "lucide-react";
import { Avatar } from "@/components/ops/kit";
import { cn } from "@/lib/utils";
import { getGymYMD, getGymOmniDay, addDaysYMD } from "@/lib/format";

export interface ScheduledExercise {
  id: string;
  name: string;
  muscleGroup: string;
  equipment?: string | null;
  videoUrl?: string | null;
  sets: number;
  reps: string;
  weightKg?: number | null;
  restSeconds?: number;
}

export interface CustomerScheduleSession {
  id: string;
  planId?: string | null;
  planName: string;
  packageName: string;
  date: string; // YYYY-MM-DD
  dayOfWeek: number; // 2..8
  dayLabel: string;
  slotNumber: number | null;
  startTime: string; // HH:mm
  endTime: string; // HH:mm
  status: "SCHEDULED" | "COMPLETED" | "RESCHEDULED" | "CANCELLED";
  sessionNotes?: string | null;
  trainer: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    phone?: string | null;
  };
  trainerName: string;
  exercisesCount: number;
  exercises: ScheduledExercise[];
  isAdvanceBookingCompliant: boolean;
  canReschedule: boolean;
  hoursUntilStart: number;
  rescheduleTime?: string | null;
  rescheduleReason?: string | null;
  completionRequestedAt?: string | null;
  completedAt?: string | null;
  verifyMethod?: string | null;
  isReviewed?: boolean;
  rpeScore?: number | null;
  trainerFeedback?: string | null;
  customerFeedback?: string | null;
  hasCustomerFeedback?: boolean;
}

export interface CustomerAvailabilitySlot {
  id: string;
  dayOfWeek: number;
  dayLabel: string;
  startTime: string;
  endTime: string;
  note?: string | null;
}

interface CustomerScheduleCalendarProps {
  sessions: CustomerScheduleSession[];
  availabilities?: CustomerAvailabilitySlot[];
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  onPrevPeriod: () => void;
  onNextPeriod: () => void;
  onToday: () => void;
  viewMode: "1week" | "2weeks" | "4weeks";
  onChangeViewMode: (mode: "1week" | "2weeks" | "4weeks") => void;
  onSelectSession?: (session: CustomerScheduleSession) => void;
  onViewFeedback?: (session: CustomerScheduleSession) => void;
  onGiveFeedback?: (session: CustomerScheduleSession) => void;
  selectedSessionId?: string | null;
  targetDate?: string | null;
}

function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// 8 Slot cố định theo quy chuẩn hệ thống
const STANDARD_SLOTS = [
  { slotNumber: 1, startTime: "07:00", endTime: "08:30" },
  { slotNumber: 2, startTime: "08:45", endTime: "10:15" },
  { slotNumber: 3, startTime: "10:30", endTime: "12:00" },
  { slotNumber: 4, startTime: "12:30", endTime: "14:00" },
  { slotNumber: 5, startTime: "14:15", endTime: "15:45" },
  { slotNumber: 6, startTime: "16:00", endTime: "17:30" },
  { slotNumber: 7, startTime: "17:45", endTime: "19:15" },
  { slotNumber: 8, startTime: "19:30", endTime: "21:00" },
];


function checkHasTrainerFeedback(session: CustomerScheduleSession): boolean {
  if (session.isReviewed) return true;
  if (session.trainerFeedback) {
    try {
      const parsed = JSON.parse(session.trainerFeedback);
      if (parsed && typeof parsed === "object" && (parsed.strengths || parsed.techniqueScore)) {
        return true;
      }
    } catch {
      // ignore
    }
  }
  if (session.rpeScore !== null && session.rpeScore !== undefined) return true;
  if (!session.sessionNotes) return false;
  try {
    const parsed = JSON.parse(session.sessionNotes);
    if (parsed && typeof parsed === "object" && (parsed.strengths || parsed.techniqueScore)) {
      return true;
    }
  } catch {
    // plain string
  }
  return false;
}

export function CustomerScheduleCalendar({
  sessions,
  availabilities = [],
  startDate,
  endDate,
  onPrevPeriod,
  onNextPeriod,
  onToday,
  viewMode,
  onChangeViewMode,
  onSelectSession,
  onViewFeedback,
  onGiveFeedback,
  selectedSessionId,
  targetDate,
}: CustomerScheduleCalendarProps) {
  // Smooth scroll to target day if specified
  React.useEffect(() => {
    if (targetDate) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`customer-day-${targetDate}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [targetDate, sessions]);
  // Tạo danh sách các ngày cần hiển thị dựa trên startDate và viewMode
  const numDays = viewMode === "1week" ? 7 : viewMode === "4weeks" ? 28 : 14;

  const calendarDays = React.useMemo(() => {
    const list: Array<{
      dateStr: string;
      dayOfWeek: number; // 2..8
      dayLabel: string;
      dayNum: number;
      isToday: boolean;
    }> = [];

    const todayStr = getGymYMD(new Date());

    for (let i = 0; i < numDays; i++) {
      const dateStr = addDaysYMD(startDate, i);
      const d = new Date(`${dateStr}T00:00:00.000+07:00`);
      const omniDay = getGymOmniDay(d);
      const dayNum = Number(dateStr.slice(8, 10));
      const dayLabel =
        omniDay === 8
          ? "Sun"
          : omniDay === 2
          ? "Mon"
          : omniDay === 3
          ? "Tue"
          : omniDay === 4
          ? "Wed"
          : omniDay === 5
          ? "Thu"
          : omniDay === 6
          ? "Fri"
          : "Sat";

      list.push({
        dateStr,
        dayOfWeek: omniDay,
        dayLabel,
        dayNum: d.getDate(),
        isToday: dateStr === todayStr,
      });
    }
    return list;
  }, [startDate, numDays]);

  // Group sessions by date
  const sessionsByDate = React.useMemo(() => {
    const map = new Map<string, CustomerScheduleSession[]>();
    for (const s of sessions) {
      const list = map.get(s.date) || [];
      list.push(s);
      map.set(s.date, list);
    }
    return map;
  }, [sessions]);

  // Group availabilities by day of week
  const availabilitiesByDay = React.useMemo(() => {
    const map = new Map<number, CustomerAvailabilitySlot[]>();
    for (const a of availabilities) {
      const list = map.get(a.dayOfWeek) || [];
      list.push(a);
      map.set(a.dayOfWeek, list);
    }
    return map;
  }, [availabilities]);

  const formatDateRangeLabel = (start: string, end: string) => {
    if (!start || !end) return "";
    const [sy, sm, sd] = start.split("-");
    const [ey, em, ed] = end.split("-");
    return `${sd}/${sm}/${sy} – ${ed}/${em}/${ey}`;
  };

  return (
    <div className="flex flex-col space-y-4">
      {/* 1. Schedule Navigation Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a101d] border border-zinc-800/80 rounded-2xl p-4 shadow-sm">
        <div className="flex flex-wrap items-center justify-between sm:justify-start gap-2 w-full sm:w-auto">
          <div className="flex items-center rounded-xl bg-zinc-900 border border-zinc-800 p-0.5">
            <button
              type="button"
              onClick={onPrevPeriod}
              title="Previous period"
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={onToday}
              className="px-3 py-1 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
            >
              Today
            </button>
            <button
              type="button"
              onClick={onNextPeriod}
              title="Next period"
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="flex items-center gap-1.5 font-mono text-xs font-bold text-zinc-200 whitespace-nowrap sm:pl-2">
            <CalendarDays className="size-4 text-emerald-400 shrink-0" />
            <span>{formatDateRangeLabel(startDate, endDate)}</span>
          </div>
        </div>

        {/* View Mode: 1 Week / 2 Weeks / 4 Weeks */}
        <div className="grid grid-cols-3 sm:flex items-center gap-1.5 w-full sm:w-auto bg-zinc-900/90 border border-zinc-800/80 p-1 rounded-xl">
          {(
            [
              { id: "1week", label: "1 Week" },
              { id: "2weeks", label: "2 Weeks" },
              { id: "4weeks", label: "4 Weeks" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeViewMode(m.id)}
              className={cn(
                "px-2.5 py-1.5 sm:py-1 text-xs font-semibold rounded-lg transition cursor-pointer whitespace-nowrap text-center",
                viewMode === m.id
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 font-bold"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Business Rule Reminder Banner */}
      <div className="flex items-start sm:items-center justify-between gap-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl px-3.5 sm:px-4 py-2.5 text-xs text-emerald-300">
        <div className="flex items-start sm:items-center gap-2 min-w-0 flex-1">
          <Info className="size-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
          <span className="leading-relaxed">
            <strong>Booking Policy:</strong> Sessions must be booked or rescheduled at least 12 hours prior to start time.
          </span>
        </div>
        <span className="hidden md:inline-block font-mono text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-400 border border-emerald-500/20 shrink-0">
          Booking Policy
        </span>
      </div>

      {/* 3. Mobile Agenda View (< md) & Desktop 7-Column Calendar Grid (>= md) */}
      <div className="border border-zinc-800/80 bg-[#070b13] rounded-2xl overflow-hidden shadow-lg">
        {/* Mobile-First Daily Agenda View */}
        <div className="md:hidden divide-y divide-zinc-800/70">
          {calendarDays.filter((d) => (sessionsByDate.get(d.dateStr)?.length || 0) > 0).length === 0 ? (
            <div className="py-12 px-4 text-center space-y-2">
              <CalendarDays className="size-8 text-zinc-600 mx-auto" />
              <p className="text-sm font-semibold text-zinc-300">No sessions scheduled</p>
              <p className="text-xs text-zinc-400">
                No training sessions found for this date range.
              </p>
            </div>
          ) : (
            calendarDays
              .filter((d) => (sessionsByDate.get(d.dateStr)?.length || 0) > 0)
              .map((day) => {
                const daySessions = sessionsByDate.get(day.dateStr) || [];
                const parsedDate = new Date(`${day.dateStr}T00:00:00`);
                const dayLabel = Number.isNaN(parsedDate.getTime())
                  ? day.dateStr
                  : parsedDate.toLocaleDateString("en-US", {
                      weekday: "long",
                      day: "2-digit",
                      month: "2-digit",
                    });

                return (
                  <div
                    key={day.dateStr}
                    className={cn(
                      "p-3.5 space-y-2.5",
                      day.isToday && "bg-emerald-950/15",
                      targetDate === day.dateStr && "bg-emerald-500/10"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-xs font-bold tracking-wide",
                            day.isToday ? "text-emerald-400" : "text-zinc-200"
                          )}
                        >
                          {dayLabel}
                        </span>
                        {day.isToday && (
                          <span className="text-[10px] font-bold text-zinc-950 bg-emerald-400 px-2 py-0.5 rounded-full uppercase">
                            Today
                          </span>
                        )}
                      </div>
                      <span className="text-[11px] font-mono font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full whitespace-nowrap">
                        {daySessions.length} {daySessions.length === 1 ? "session" : "sessions"}
                      </span>
                    </div>

                    <div className="space-y-2">
                      {daySessions.map((session) => {
                        const isCompleted = session.status === "COMPLETED";
                        const isCancelled = session.status === "CANCELLED";
                        const hasPendingReschedule = Boolean(session.rescheduleTime);
                        const hasFeedback = checkHasTrainerFeedback(session);

                        return (
                          <div
                            key={session.id}
                            onClick={() => {
                              if (isCompleted && onViewFeedback) {
                                onViewFeedback(session);
                              } else {
                                onSelectSession?.(session);
                              }
                            }}
                            className={cn(
                              "rounded-xl p-3.5 border transition-all cursor-pointer space-y-2.5",
                              hasPendingReschedule
                                ? "bg-[#181408] border-amber-500/60"
                                : isCompleted
                                ? "bg-zinc-900/60 border-cyan-500/30"
                                : isCancelled
                                ? "bg-zinc-900/30 border-zinc-800 opacity-60"
                                : "bg-[#0b1322] border-zinc-700/60 active:scale-[0.99]"
                            )}
                          >
                            <div className="flex items-center justify-between gap-2">
                              <div className="flex items-center gap-2 min-w-0">
                                <Avatar
                                  name={session.trainerName}
                                  src={session.trainer?.avatarUrl || undefined}
                                  className="size-6 shrink-0 border border-zinc-700/80"
                                />
                                <span className="text-xs font-bold text-white truncate">
                                  {session.trainerName}
                                </span>
                              </div>
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold whitespace-nowrap shrink-0 border",
                                  hasPendingReschedule
                                    ? "border-amber-500/50 bg-amber-500/20 text-amber-300"
                                    : isCompleted
                                    ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                                    : session.status === "SCHEDULED"
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                    : session.status === "RESCHEDULED"
                                    ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                    : "border-zinc-700 bg-zinc-800 text-zinc-400"
                                )}
                              >
                                <span className="size-1.5 rounded-full bg-current" />
                                {hasPendingReschedule
                                  ? "PT Reschedule"
                                  : isCompleted
                                  ? "Completed"
                                  : session.status === "SCHEDULED"
                                  ? "Upcoming"
                                  : session.status === "RESCHEDULED"
                                  ? "Rescheduled"
                                  : "Cancelled"}
                              </span>
                            </div>

                            <div className="flex items-center justify-between gap-2 text-xs">
                              <span className="font-semibold text-white">
                                {session.planName}
                              </span>
                              <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-cyan-300 whitespace-nowrap shrink-0">
                                <Clock className="size-3.5 shrink-0" />
                                {session.startTime} – {session.endTime}
                              </span>
                            </div>

                            {(session.exercisesCount > 0 || isCompleted || (session.status === "SCHEDULED" && session.completionRequestedAt)) && (
                              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/70">
                                {session.exercisesCount > 0 ? (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-mono text-emerald-400">
                                    <Dumbbell className="size-3" />
                                    {session.exercisesCount} exercises
                                  </span>
                                ) : (
                                  <span />
                                )}
                                {isCompleted && (
                                  <div className="flex items-center gap-2">
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        if (onViewFeedback) {
                                          onViewFeedback(session);
                                        } else {
                                          onSelectSession?.(session);
                                        }
                                      }}
                                      className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-500/15 border border-emerald-500/30 text-emerald-300"
                                    >
                                      {hasFeedback ? "Evaluated ✓" : "Review →"}
                                    </button>
                                    {onGiveFeedback && !(session.hasCustomerFeedback || session.customerFeedback) && (
                                      <button
                                        type="button"
                                        onClick={(e) => {
                                          e.stopPropagation();
                                          onGiveFeedback(session);
                                        }}
                                        className="px-2.5 py-1.5 rounded-lg text-[11px] font-semibold bg-emerald-500 text-zinc-950"
                                      >
                                        Feedback
                                      </button>
                                    )}
                                  </div>
                                )}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </div>
                );
              })
          )}
        </div>

        {/* Desktop 7-Column Calendar Grid */}
        <div className="hidden md:block overflow-x-auto">
          <div
            className="grid min-w-[1060px] grid-cols-7 border-b border-zinc-800/80 bg-zinc-900/40 text-center"
          >
            {/* Weekday headers */}
            {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((label, idx) => (
              <div
                key={idx}
                className="py-2.5 text-xs font-bold text-zinc-400 uppercase tracking-wider border-r border-zinc-800/70 last:border-r-0"
              >
                {label}
              </div>
            ))}
          </div>

          {/* Days body and sessions */}
          <div className="grid grid-cols-7 min-w-[1060px] bg-[#070b13]">
            {calendarDays.map((day, idx) => {
              const daySessions = sessionsByDate.get(day.dateStr) || [];
              const dayFreeSlots = availabilitiesByDay.get(day.dayOfWeek) || [];

              return (
                <div
                  key={day.dateStr}
                  id={`customer-day-${day.dateStr}`}
                  className={cn(
                    "min-h-[190px] p-2 flex flex-col gap-1.5 transition-colors border-b border-r border-zinc-800/60 [&:nth-child(7n)]:border-r-0",
                    day.isToday ? "bg-emerald-950/10" : "hover:bg-zinc-900/20",
                    targetDate === day.dateStr && "bg-emerald-500/15 ring-2 ring-emerald-500/80"
                  )}
                >
                  {/* Day label & High session badge */}
                  <div className="flex items-center justify-between pb-1 border-b border-zinc-800/40">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-flex items-center justify-center size-6 rounded-full text-xs font-bold font-mono",
                          day.isToday
                            ? "bg-emerald-500 text-slate-950 font-black shadow-sm shadow-emerald-500/30"
                            : targetDate === day.dateStr
                            ? "bg-emerald-400 text-slate-950 font-black shadow-sm shadow-emerald-400/30"
                            : "text-zinc-300"
                        )}
                      >
                        {day.dayNum}
                      </span>
                      {targetDate === day.dateStr && (
                        <span className="text-[9px] font-bold text-emerald-300 bg-emerald-500/25 px-1.5 py-0.5 rounded border border-emerald-400/40 font-mono animate-pulse">
                          Target
                        </span>
                      )}
                      {daySessions.length > 1 && (
                        <span
                          className="text-[9px] font-bold text-amber-400 bg-amber-500/15 px-1.5 py-0.5 rounded border border-amber-500/30 font-mono whitespace-nowrap"
                          title={`High intensity day: ${daySessions.length} sessions`}
                        >
                          {daySessions.length} sessions
                        </span>
                      )}
                    </div>
                    {day.isToday && (
                      <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">
                        Today
                      </span>
                    )}
                  </div>

                  {/* Sessions list */}
                  <div className="flex-1 flex flex-col gap-2 pt-1 min-w-0">
                    {daySessions.map((session) => {
                      const isSelected = selectedSessionId === session.id;
                      const isCompleted = session.status === "COMPLETED";
                      const isCancelled = session.status === "CANCELLED";
const hasFeedback = checkHasTrainerFeedback(session);
                      const hasPendingReschedule = Boolean(session.rescheduleTime);

                      return (
                        <div
                          key={session.id}
                          onClick={() => {
                            if (isCompleted && onViewFeedback) {
                              onViewFeedback(session);
                            } else {
                              onSelectSession?.(session);
                            }
                          }}
                          className={cn(
                            "group text-left rounded-xl p-2.5 border transition-all cursor-pointer relative flex flex-col justify-between gap-2.5 overflow-hidden w-full",
                            isSelected
                              ? "bg-[#142036] border-emerald-500/70 shadow-md ring-1 ring-emerald-500/40"
                              : hasPendingReschedule
                              ? "bg-[#181408] border-amber-500/70 hover:border-amber-400 hover:bg-[#221c0b] shadow-md shadow-amber-500/10 ring-1 ring-amber-500/40"
                              : isCompleted
                              ? "bg-zinc-900/50 border-cyan-500/30 hover:border-cyan-500/60"
                              : isCancelled
                              ? "bg-zinc-900/30 border-zinc-800 opacity-60"
                              : "bg-[#0b1322] border-zinc-700/60 hover:border-emerald-500/50 hover:bg-[#101b30]"
                          )}
                        >
                          {/* Top: Trainer, Status, Time, Plan name */}
                          <div className="space-y-1.5 min-w-0">
                            {/* 1. Header: Avatar + Trainer Name */}
                            <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-800/70 min-w-0">
                              <Avatar
                                name={session.trainerName}
                                src={session.trainer?.avatarUrl || undefined}
                                className="size-5 shrink-0 border border-zinc-700/80 shadow-sm"
                              />
                              <span
                                className="text-xs font-bold text-zinc-100 truncate flex-1 min-w-0 tracking-tight"
                                title={session.trainerName}
                              >
                                {session.trainerName}
                              </span>
                            </div>

                            {/* 2. Status badge & exercises count */}
                            <div className="flex flex-wrap items-center justify-between gap-1 pt-0.5 min-w-0">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] whitespace-nowrap shrink-0",
                                  hasPendingReschedule
                                    ? "border border-amber-500/50 bg-amber-500/20 text-amber-300 font-bold shadow-xs"
                                    : isCompleted
                                    ? "border border-cyan-500/30 bg-cyan-500/10 text-cyan-300 font-medium"
                                    : session.status === "SCHEDULED"
                                    ? "border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 font-medium"
                                    : session.status === "RESCHEDULED"
                                    ? "border border-amber-500/30 bg-amber-500/10 text-amber-300 font-medium"
                                    : "border border-zinc-700 bg-zinc-800 text-zinc-400 font-medium"
                                )}
                              >
                                {hasPendingReschedule ? (
                                  <span className="relative flex size-1.5">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75" />
                                    <span className="relative inline-flex rounded-full size-1.5 bg-amber-400" />
                                  </span>
                                ) : (
                                  <span className="size-1 rounded-full bg-current shrink-0" />
                                )}
                                <span>
                                  {hasPendingReschedule
                                    ? "PT Reschedule Request"
                                    : isCompleted
                                    ? "Completed"
                                    : session.status === "SCHEDULED"
                                    ? "Upcoming"
                                    : session.status === "RESCHEDULED"
                                    ? "Rescheduled"
                                    : "Cancelled"}
                                </span>
                              </span>

                              {session.exercisesCount > 0 && (
                                <span
                                  className="inline-flex items-center gap-1 text-[9px] font-mono font-medium text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md whitespace-nowrap shrink-0"
                                  title={session.exercisesCount + " exercises"}
                                >
                                  <Dumbbell className="size-2.5 shrink-0" />
                                  <span>{session.exercisesCount} exercises</span>
                                </span>
                              )}
                            </div>

                            {/* 3. Session time slot */}
                            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-200 whitespace-nowrap min-w-0">
                              <Clock className="size-3 text-cyan-400 shrink-0" />
                              <span className="truncate">{session.startTime} – {session.endTime}</span>
                            </div>

                            {/* 4. Plan name */}
                            <p className={cn(
                              "text-xs font-bold text-white transition-colors line-clamp-2 leading-snug break-words",
                              hasPendingReschedule ? "group-hover:text-amber-300" : "group-hover:text-emerald-300"
                            )}>
                              {session.planName}
                            </p>

                            {/* 5. Action Button: View Feedback (UC-62) or Confirm Session (UC-32) */}
                            {isCompleted ? (
                              <div className="pt-2 border-t border-zinc-800/80 mt-1 flex flex-col gap-1.5">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    if (onViewFeedback) {
                                      onViewFeedback(session);
                                    } else {
                                      onSelectSession?.(session);
                                    }
                                  }}
                                  className={cn(
                                    "w-full flex items-center justify-center gap-1.5 py-1 px-1.5 rounded-lg text-[10px] font-bold transition-all shadow-xs cursor-pointer text-center whitespace-nowrap overflow-hidden",
                                    hasFeedback
                                      ? "bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 hover:text-emerald-200 shadow-emerald-500/10"
                                      : "border-zinc-700/70 bg-zinc-800/70 text-zinc-300 hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-300"
                                  )}
                                  title={hasFeedback ? "View feedback from Coach" : "Awaiting feedback from Coach"}
                                >
                                  <Award className={cn("size-3 shrink-0", hasFeedback ? "text-emerald-400" : "text-zinc-400")} />
                                  <span className="truncate">{hasFeedback ? "Evaluated ✓" : "Review →"}</span>
                                </button>

                                {onGiveFeedback && (
                                  session.hasCustomerFeedback || session.customerFeedback ? (
                                    <div
                                      className="w-full flex items-center justify-center gap-1.5 py-1 px-1.5 rounded-lg text-[10px] font-bold border bg-zinc-800/40 border-zinc-700/60 text-emerald-400 select-none cursor-default"
                                      title="Feedback already submitted for this session"
                                    >
                                      <Heart className="size-3 shrink-0 text-emerald-400 fill-emerald-400" />
                                      <span className="truncate">Feedback Sent ✓</span>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        onGiveFeedback(session);
                                      }}
                                      className="w-full flex items-center justify-center gap-1.5 py-1 px-1.5 rounded-lg text-[10px] font-bold transition-all shadow-xs cursor-pointer text-center whitespace-nowrap overflow-hidden border bg-emerald-500 hover:bg-emerald-400 text-black border-emerald-400 shadow-emerald-500/15"
                                      title="Submit feedback on fatigue and soreness to Coach"
                                    >
                                      <Heart className="size-3 shrink-0 text-black" />
                                      <span className="truncate">Feedback</span>
                                    </button>
                                  )
                                )}
                              </div>
                            ) : session.status === "SCHEDULED" && session.completionRequestedAt ? (
                              <div className="pt-2 border-t border-zinc-800/80 mt-1">
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    onSelectSession?.(session);
                                  }}
                                  className="w-full flex items-center justify-center gap-1.5 py-1 px-1.5 rounded-lg bg-amber-500/15 hover:bg-amber-500/25 border border-amber-500/40 text-[10px] font-bold text-amber-300 hover:text-amber-200 transition-all cursor-pointer text-center whitespace-nowrap overflow-hidden"
                                >
                                  <CalendarCheck className="size-3 text-amber-400 shrink-0" />
                                  <span className="truncate">Confirm →</span>
                                </button>
                              </div>
                            ) : null}
                          </div>
                        </div>
                      );
                    })}

                    {daySessions.length === 0 && (
                      <div className="flex-1 flex flex-col items-center justify-center py-6 text-zinc-600 gap-1.5 select-none">
                        <Coffee className="size-4 opacity-35 stroke-[1.5]" />
                        <span className="text-[11px] font-medium text-zinc-500 tracking-wide">
                          Rest Day
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
