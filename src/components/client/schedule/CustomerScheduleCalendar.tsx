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
  Sparkles,
  Info,
  Coffee,
} from "lucide-react";
import { Avatar } from "@/components/ops/kit";
import { cn } from "@/lib/utils";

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
  selectedSessionId?: string | null;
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
  selectedSessionId,
}: CustomerScheduleCalendarProps) {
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

    const base = new Date(startDate);
    const todayStr = formatLocalDate(new Date());

    for (let i = 0; i < numDays; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      const dateStr = formatLocalDate(d);
      const jsDay = d.getDay();
      const omniDay = jsDay === 0 ? 8 : jsDay + 1;
      const dayLabel = omniDay === 8 ? "Chủ Nhật" : `Thứ ${omniDay}`;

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

  // Gom nhóm sessions theo ngày
  const sessionsByDate = React.useMemo(() => {
    const map = new Map<string, CustomerScheduleSession[]>();
    for (const s of sessions) {
      const list = map.get(s.date) || [];
      list.push(s);
      map.set(s.date, list);
    }
    return map;
  }, [sessions]);

  // Gom nhóm khung giờ rảnh theo thứ trong tuần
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
      {/* 1. Header Điều Hướng Lịch */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-[#0a101d] border border-zinc-800/80 rounded-2xl p-4 shadow-sm">
        <div className="flex items-center gap-2">
          <div className="flex items-center rounded-xl bg-zinc-900 border border-zinc-800 p-0.5">
            <button
              type="button"
              onClick={onPrevPeriod}
              title="Khoảng thời gian trước"
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
            >
              <ChevronLeft className="size-4" />
            </button>
            <button
              type="button"
              onClick={onToday}
              className="px-3 py-1 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
            >
              Hôm nay
            </button>
            <button
              type="button"
              onClick={onNextPeriod}
              title="Khoảng thời gian kế tiếp"
              className="p-1.5 text-zinc-400 hover:text-white hover:bg-zinc-800 rounded-lg transition cursor-pointer"
            >
              <ChevronRight className="size-4" />
            </button>
          </div>

          <div className="flex items-center gap-2 font-mono text-xs font-bold text-zinc-200 pl-2">
            <CalendarDays className="size-4 text-emerald-400 shrink-0" />
            <span>{formatDateRangeLabel(startDate, endDate)}</span>
          </div>
        </div>

        {/* Chế độ xem: 1 Tuần / 2 Tuần / 4 Tuần */}
        <div className="flex items-center gap-1.5 bg-zinc-900/90 border border-zinc-800/80 p-1 rounded-xl">
          {(
            [
              { id: "1week", label: "1 Tuần" },
              { id: "2weeks", label: "2 Tuần" },
              { id: "4weeks", label: "4 Tuần" },
            ] as const
          ).map((m) => (
            <button
              key={m.id}
              type="button"
              onClick={() => onChangeViewMode(m.id)}
              className={cn(
                "px-2.5 py-1 text-xs font-semibold rounded-lg transition cursor-pointer",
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

      {/* 2. Banner Nhắc Nhở Quy Tắc Nghiệp Vụ BR-040 */}
      <div className="flex items-center justify-between gap-3 bg-emerald-500/5 border border-emerald-500/20 rounded-xl px-4 py-2.5 text-xs text-emerald-300">
        <div className="flex items-center gap-2">
          <Info className="size-4 text-emerald-400 shrink-0" />
          <span>
            <strong>Quy định đặt lịch hẹn:</strong> Học viên đặt lịch hoặc yêu cầu đổi buổi tập với Huấn luyện viên trước thời điểm bắt đầu tối thiểu 12 tiếng.
          </span>
        </div>
        <span className="hidden md:inline font-mono text-[10px] bg-emerald-500/10 px-2 py-0.5 rounded text-emerald-400 border border-emerald-500/20">
          Chính sách lịch hẹn
        </span>
      </div>

      {/* 3. Lưới Lịch Tuần (Weekly Calendar Grid) */}
      <div className="border border-zinc-800/80 bg-[#070b13] rounded-2xl overflow-hidden shadow-lg">
        <div className="overflow-x-auto">
          <div
            className={cn(
              "grid min-w-[760px] divide-x divide-zinc-800/70 border-b border-zinc-800/80 bg-zinc-900/40 text-center",
              numDays === 7 ? "grid-cols-7" : numDays === 14 ? "grid-cols-7" : "grid-cols-7"
            )}
          >
            {/* Header cột Thứ */}
            {["Thứ 2", "Thứ 3", "Thứ 4", "Thứ 5", "Thứ 6", "Thứ 7", "Chủ Nhật"].map((label, idx) => (
              <div key={idx} className="py-2.5 text-xs font-bold text-zinc-400 uppercase tracking-wider">
                {label}
              </div>
            ))}
          </div>

          {/* Body ngày và các ca tập */}
          <div className="grid grid-cols-7 min-w-[760px] divide-x divide-zinc-800/60 bg-[#070b13]">
            {calendarDays.map((day, idx) => {
              const daySessions = sessionsByDate.get(day.dateStr) || [];
              const dayFreeSlots = availabilitiesByDay.get(day.dayOfWeek) || [];

              return (
                <div
                  key={day.dateStr}
                  className={cn(
                    "min-h-[190px] p-2 flex flex-col gap-1.5 transition-colors border-b border-zinc-800/60",
                    day.isToday ? "bg-emerald-950/10" : "hover:bg-zinc-900/20"
                  )}
                >
                  {/* Nhãn ngày & Badge nhiều ca tập */}
                  <div className="flex items-center justify-between pb-1 border-b border-zinc-800/40">
                    <div className="flex items-center gap-1.5">
                      <span
                        className={cn(
                          "inline-flex items-center justify-center size-6 rounded-full text-xs font-bold font-mono",
                          day.isToday
                            ? "bg-emerald-500 text-slate-950 font-black shadow-sm shadow-emerald-500/30"
                            : "text-zinc-300"
                        )}
                      >
                        {day.dayNum}
                      </span>
                      {daySessions.length > 1 && (
                        <span
                          className="text-[9px] font-bold text-amber-400 bg-amber-500/15 px-1.5 py-0.5 rounded border border-amber-500/30 font-mono"
                          title={`Ngày tập cường độ cao: ${daySessions.length} ca tập`}
                        >
                          {daySessions.length} ca
                        </span>
                      )}
                    </div>
                    {day.isToday && (
                      <span className="text-[9px] font-bold text-emerald-400 uppercase tracking-wider">
                        Hôm nay
                      </span>
                    )}
                  </div>

                  {/* Danh sách ca tập trong ngày */}
                  <div className="flex-1 flex flex-col gap-2 pt-1">
                    {daySessions.map((session) => {
                      const isSelected = selectedSessionId === session.id;
                      const isCompleted = session.status === "COMPLETED";
                      const isCancelled = session.status === "CANCELLED";

                      return (
                        <div
                          key={session.id}
                          onClick={() => onSelectSession?.(session)}
                          className={cn(
                            "group text-left rounded-xl p-2.5 border transition-all cursor-pointer relative flex flex-col justify-between gap-2.5",
                            isSelected
                              ? "bg-[#142036] border-emerald-500/70 shadow-md ring-1 ring-emerald-500/40"
                              : isCompleted
                              ? "bg-zinc-900/50 border-cyan-500/30 hover:border-cyan-500/60"
                              : isCancelled
                              ? "bg-zinc-900/30 border-zinc-800 opacity-60"
                              : "bg-[#0b1322] border-zinc-700/60 hover:border-emerald-500/50 hover:bg-[#101b30]"
                          )}
                        >
                          {/* Phần trên: Huấn luyện viên trên cùng, Trạng thái, Khung giờ, Tên bài tập */}
                          <div className="space-y-1.5">
                            {/* 1. Header trên cùng: Avatar + Toàn bộ tên Huấn Luyện Viên (100% chiều ngang) */}
                            <div className="flex items-center gap-2 pb-1.5 border-b border-zinc-800/70">
                              <Avatar
                                name={session.trainerName}
                                src={session.trainer?.avatarUrl || undefined}
                                className="size-5 shrink-0 border border-zinc-700/80 shadow-sm"
                              />
                              <span
                                className="text-xs font-bold text-zinc-100 truncate flex-1 tracking-tight"
                                title={session.trainerName}
                              >
                                {session.trainerName}
                              </span>
                            </div>

                            {/* 2. Badge Trạng thái & Số bài tập */}
                            <div className="flex items-center justify-between gap-1 pt-0.5">
                              <span
                                className={cn(
                                  "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-medium border",
                                  isCompleted
                                    ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                                    : session.status === "SCHEDULED"
                                    ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                    : session.status === "RESCHEDULED"
                                    ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                    : "border-zinc-700 bg-zinc-800 text-zinc-400"
                                )}
                              >
                                <span className="size-1 rounded-full bg-current" />
                                {isCompleted
                                  ? "Hoàn thành"
                                  : session.status === "SCHEDULED"
                                  ? "Sắp diễn ra"
                                  : session.status === "RESCHEDULED"
                                  ? "Đã dời"
                                  : "Đã hủy"}
                              </span>

                              {session.exercisesCount > 0 && (
                                <span
                                  className="inline-flex items-center gap-1 text-[9px] font-mono font-medium text-emerald-400/90 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md shrink-0"
                                  title={session.exercisesCount + " bài tập"}
                                >
                                  <Dumbbell className="size-2.5 shrink-0" />
                                  <span>{session.exercisesCount} bài</span>
                                </span>
                              )}
                            </div>

                            {/* 3. Khung giờ ca tập */}
                            <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-200">
                              <Clock className="size-3 text-cyan-400 shrink-0" />
                              <span>{session.startTime} – {session.endTime}</span>
                            </div>

                            {/* 4. Tên bài tập / Tiêu điểm buổi tập */}
                            <p className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-2 leading-snug">
                              {session.planName}
                            </p>
                          </div>
                        </div>
                      );
                    })}

                    {daySessions.length === 0 && (
                      <div className="flex-1 flex flex-col items-center justify-center py-6 text-zinc-600 gap-1.5 select-none">
                        <Coffee className="size-4 opacity-35 stroke-[1.5]" />
                        <span className="text-[11px] font-medium text-zinc-500 tracking-wide">
                          Nghỉ ngơi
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
