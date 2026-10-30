"use client";

import React from "react";
import {
  Clock,
  User,
  Award,
  AlertTriangle,
  Calendar,
  Sparkles,
  History,
  CheckCircle2,
  CalendarDays,
  ChevronRight,
  Inbox,
  Loader2,
} from "lucide-react";
import { TrainerScheduleItem, TrainerDayOffItem } from "../types";

export interface DaySchedule {
  date: string; // YYYY-MM-DD
  dayName: string; // "Thứ Hai", "Thứ Ba"...
  shortName: string; // "T2", "T3"...
  displayDate: string; // "06/10"
  isToday: boolean;
  sessions: TrainerScheduleItem[];
  dayOffs: TrainerDayOffItem[];
}

interface WeeklyCalendarViewProps {
  days: DaySchedule[];
  isLoading: boolean;
  onSelectSession: (session: TrainerScheduleItem) => void;
  cleanTrainerName: (name: string) => string;
}

export default function WeeklyCalendarView({
  days,
  isLoading,
  onSelectSession,
  cleanTrainerName,
}: WeeklyCalendarViewProps) {
  const isSessionInPast = (session: TrainerScheduleItem) => {
    try {
      const end = new Date(session.endTime).getTime();
      return end < Date.now() || session.status === "COMPLETED";
    } catch {
      return false;
    }
  };

  const getStatusBadge = (status: string, isPast: boolean) => {
    if (status === "CANCELLED") {
      return {
        bg: "bg-rose-500/10 text-rose-400 border-rose-500/20",
        text: "Cancelled",
      };
    }
    if (status === "RESCHEDULED") {
      return {
        bg: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        text: "Rescheduled",
      };
    }
    if (status === "COMPLETED") {
      return {
        bg: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        text: "Completed",
      };
    }
    if (isPast) {
      return {
        bg: "bg-zinc-800 text-zinc-400 border-zinc-700/60",
        text: "Past",
      };
    }
    return {
      bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
      text: "Upcoming",
    };
  };

  const formatTime = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return "";
    }
  };

  if (isLoading) {
    return (
      <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-16 text-center text-zinc-400 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
        <p className="text-xs font-bold text-zinc-300">Loading weekly trainer schedule...</p>
      </div>
    );
  }

  return (
    <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-3 sm:p-4 shadow-sm text-left overflow-hidden">
      {/* 7-DAY TIMETABLE GRID */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-3">
        {days.map((day) => {
          const totalSessions = day.sessions.length;

          return (
            <div
              key={day.date}
              className={`flex flex-col rounded-xl border transition-all min-h-[460px] ${
                day.isToday
                  ? "bg-zinc-900/90 border-emerald-500/50 shadow-md shadow-emerald-500/5 ring-1 ring-emerald-500/30"
                  : "bg-zinc-950/40 border-zinc-800/80 hover:border-zinc-700/80"
              }`}
            >
              {/* Day Header */}
              <div
                className={`p-3 border-b flex flex-col gap-1.5 transition-colors ${
                  day.isToday
                    ? "bg-emerald-500/10 border-emerald-500/30 text-white"
                    : "bg-zinc-900/60 border-zinc-800 text-zinc-300"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-black uppercase tracking-wider">
                    {day.dayName}
                  </span>
                  {day.isToday ? (
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500 text-zinc-950 text-[10px] font-black uppercase tracking-wider">
                      Today
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-zinc-400">
                      {day.displayDate}
                    </span>
                  )}
                </div>

                <div className="flex items-center justify-between text-[11px]">
                  <span
                    className={`font-semibold ${
                      day.isToday ? "text-emerald-300" : "text-zinc-400"
                    }`}
                  >
                    {day.isToday && `${day.displayDate} • `}
                    {totalSessions === 0 ? "0 sessions" : `${totalSessions} sessions`}
                  </span>

                  {day.dayOffs.length > 0 && (
                    <span
                      title={day.dayOffs
                        .map((o) => `Trainer ${cleanTrainerName(o.trainerName)} on leave`)
                        .join(", ")}
                      className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1 cursor-help"
                    >
                      <AlertTriangle className="w-2.5 h-2.5 shrink-0" />
                      <span>{day.dayOffs.length} on leave</span>
                    </span>
                  )}
                </div>
              </div>

              {/* Sessions List of this Day */}
              <div className="p-2 space-y-2 flex-1 overflow-y-auto max-h-[620px] scrollbar-thin scrollbar-thumb-zinc-800">
                {totalSessions === 0 ? (
                  <div className="h-full min-h-[160px] flex flex-col items-center justify-center text-center p-3 text-zinc-600">
                    <CalendarDays className="w-6 h-6 stroke-[1.5] mb-1 opacity-50" />
                    <p className="text-[11px] font-medium text-zinc-500">
                      No sessions scheduled
                    </p>
                  </div>
                ) : (
                  day.sessions.map((sess) => {
                    const isPast = isSessionInPast(sess);
                    const badge = getStatusBadge(sess.status, isPast);
                    const startT = formatTime(sess.startTime);
                    const endT = formatTime(sess.endTime);

                    return (
                      <div
                        key={sess.sessionId}
                        onClick={() => onSelectSession(sess)}
                        className={`group relative rounded-xl p-2.5 border transition-all text-left cursor-pointer space-y-2 select-none ${
                          isPast
                            ? "bg-zinc-950/60 border-zinc-850 opacity-75 hover:opacity-100 hover:border-zinc-700"
                            : "bg-zinc-900/90 border-zinc-800 hover:border-emerald-500/50 hover:bg-zinc-850 hover:shadow-md"
                        }`}
                      >
                        {/* Time & Status badge */}
                        <div className="flex items-center justify-between gap-1">
                          <div className="flex items-center gap-1 text-[11px] font-bold text-white">
                            <Clock
                              className={`w-3.5 h-3.5 shrink-0 ${
                                isPast ? "text-zinc-500" : "text-emerald-400"
                              }`}
                            />
                            <span>
                              {startT} - {endT}
                            </span>
                          </div>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border shrink-0 ${badge.bg}`}
                          >
                            {badge.text}
                          </span>
                        </div>

                        {/* Trainer info */}
                        <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
                          <Award className="w-3.5 h-3.5 text-purple-400 shrink-0" />
                          <span className="truncate" title={sess.trainer.fullName}>
                            PT {cleanTrainerName(sess.trainer.fullName)}
                          </span>
                        </div>

                        {/* Member info */}
                        <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                          <User className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                          <span className="truncate font-medium text-zinc-300" title={sess.customer.fullName}>
                            Member: {sess.customer.fullName}
                          </span>
                        </div>

                        {/* Package badge if available */}
                        {sess.package?.name && (
                          <div className="pt-1 border-t border-zinc-800/60 flex items-center justify-between text-[10px] text-zinc-500">
                            <span className="truncate font-medium" title={sess.package.name}>
                              {sess.package.name}
                            </span>
                            <ChevronRight className="w-3 h-3 text-zinc-600 group-hover:text-emerald-400 transition-colors shrink-0" />
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
