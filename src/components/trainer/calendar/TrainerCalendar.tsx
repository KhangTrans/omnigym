"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Phone,
  Package as PackageIcon,
  CheckCircle2,
  AlertCircle,
  Activity,
  X,
  Search,
  RefreshCw,
  ShieldCheck,
  Calendar,
  Lock,
  Dumbbell,
  Video,
  Info,
  ExternalLink,
} from "lucide-react";
import { ExerciseVideoPlayer } from "@/components/shared/ExerciseComponents";
import { toast } from "@/lib/toast";

import { Avatar, ButtonLink, OPage } from "@/components/ops/kit";
import { ScheduleCalendar } from "@/components/shared/ScheduleCalendar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// --- 8 STANDARD SLOTS OF OMNIGYM ---
export interface StandardSlotDef {
  slotNumber: number;
  name: string;
  startTime: string;
  endTime: string;
  period: "morning" | "afternoon" | "evening";
  periodLabel: string;
}

export const STANDARD_SLOTS: StandardSlotDef[] = [
  { slotNumber: 1, name: "Slot 1", startTime: "05:00", endTime: "06:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 2, name: "Slot 2", startTime: "07:00", endTime: "08:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 3, name: "Slot 3", startTime: "09:00", endTime: "10:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 4, name: "Slot 4", startTime: "11:00", endTime: "12:30", period: "afternoon", periodLabel: "Noon" },
  { slotNumber: 5, name: "Slot 5", startTime: "13:00", endTime: "14:30", period: "afternoon", periodLabel: "Afternoon" },
  { slotNumber: 6, name: "Slot 6", startTime: "15:00", endTime: "16:30", period: "afternoon", periodLabel: "Afternoon" },
  { slotNumber: 7, name: "Slot 7", startTime: "17:00", endTime: "18:30", period: "evening", periodLabel: "Evening" },
  { slotNumber: 8, name: "Slot 8", startTime: "19:00", endTime: "20:30", period: "evening", periodLabel: "Evening" },
];

// --- TYPES FOR TRAINER PERSONAL CALENDAR ---
export interface PersonalCustomerInfo {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  phone: string | null;
  customerCode: string;
}

export interface PersonalPackageInfo {
  id: string;
  name: string;
  remainingSessions: number;
  totalSessions: number;
}

export interface PersonalSessionExerciseItem {
  id: string;
  dayOfWeek: number;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number | null;
  restSeconds?: number | null;
  setDetails?: Array<{
    set: number;
    reps: string;
    weight?: number | null;
  }> | null;
  exercise: {
    id: string;
    name: string;
    muscleGroup: string;
    equipment?: string | null;
    videoUrl?: string | null;
    instruction?: string | null;
  };
}

export interface PersonalSessionItem {
  sessionId: string;
  startTime: string;
  endTime: string;
  status: "SCHEDULED" | "COMPLETED" | "RESCHEDULED" | "CANCELLED";
  rescheduleTime: string | null;
  rescheduleReason: string | null;
  sessionNotes: string | null;
  rpeScore: number | null;
  customer: PersonalCustomerInfo;
  package: PersonalPackageInfo;
  workoutPlanId?: string | null;
  workoutPlanTitle: string | null;
  workoutPlanDetails?: PersonalSessionExerciseItem[];
  isAdvanceBookingCompliant: boolean;
  isVerifiedCompleted: boolean;
}

export interface PersonalDayOffItem {
  id: string;
  offDate: string | null;
  dayOfWeek: number | null;
  reason: string | null;
  status: string;
}

export interface PersonalKpiSummary {
  totalSessions: number;
  scheduledSessions: number;
  completedSessions: number;
  rescheduledSessions: number;
  cancelledSessions: number;
  totalTeachingHours: number;
  activeClientsCount: number;
}

export interface PersonalScheduleApiResponse {
  timeRange: {
    startDate: string;
    endDate: string;
  };
  kpi: PersonalKpiSummary;
  sessions: PersonalSessionItem[];
  dayOffs: PersonalDayOffItem[];
}

// Format local date YYYY-MM-DD
function formatLocalDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function getSessionLocalDateStr(isoString: string): string {
  try {
    const d = new Date(isoString);
    return formatLocalDate(d);
  } catch {
    return isoString.split("T")[0] || "";
  }
}

// Format time HH:mm
function formatTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return `${String(d.getHours()).padStart(2, "0")}:${String(
      d.getMinutes()
    ).padStart(2, "0")}`;
  } catch {
    return "";
  }
}

// Session time relative status
function getSessionTimeStatus(
  startTimeStr: string,
  endTimeStr: string
): "upcoming" | "active" | "ended" {
  try {
    const now = new Date().getTime();
    const start = new Date(startTimeStr).getTime();
    const end = new Date(endTimeStr).getTime();

    // Allow trainer to enter 15 minutes before session
    const earlyWindow = 15 * 60 * 1000;

    if (now < start - earlyWindow) {
      return "upcoming";
    }
    if (now > end) {
      return "ended";
    }
    return "active";
  } catch {
    return "upcoming";
  }
}

function getSessionDayOfWeek(isoString: string): number {
  try {
    const d = new Date(isoString);
    const day = d.getDay(); // 0 = Sunday, 1 = Mon...
    return day === 0 ? 8 : day + 1; // 2..8
  } catch {
    return 2;
  }
}

function getDayOfWeekLabel(dayNum: number): string {
  switch (dayNum) {
    case 2:
      return "Monday";
    case 3:
      return "Tuesday";
    case 4:
      return "Wednesday";
    case 5:
      return "Thursday";
    case 6:
      return "Friday";
    case 7:
      return "Saturday";
    case 8:
      return "Sunday";
    default:
      return `Day ${dayNum}`;
  }
}

function formatRestTime(seconds?: number | null): string {
  if (!seconds || seconds <= 0) return "60s";
  if (seconds < 60) return `${seconds}s`;
  const minutes = seconds / 60;
  if (Number.isInteger(minutes)) return `${minutes} min`;
  return `${Number(minutes.toFixed(1))} min`;
}

function getWeightSummary(item: PersonalSessionExerciseItem): string {
  if (Array.isArray(item.setDetails) && item.setDetails.length > 0) {
    const weights = item.setDetails
      .map((s) => s.weight)
      .filter((w): w is number => w !== undefined && w !== null && w > 0);
    if (weights.length === 0) return "Bodyweight";
    const minW = Math.min(...weights);
    const maxW = Math.max(...weights);
    return minW === maxW ? `${minW} kg` : `${minW} - ${maxW} kg`;
  }
  if (
    item.targetWeightKg !== null &&
    item.targetWeightKg !== undefined &&
    item.targetWeightKg > 0
  ) {
    return `${item.targetWeightKg} kg`;
  }
  return "Bodyweight";
}

function getRepsSummary(item: PersonalSessionExerciseItem): string {
  if (Array.isArray(item.setDetails) && item.setDetails.length > 0) {
    const allReps = item.setDetails.map((s) => s.reps.trim()).filter(Boolean);
    const uniqueReps = Array.from(new Set(allReps));
    if (uniqueReps.length === 1) return uniqueReps[0]!;

    const numericReps = allReps.flatMap((r) => {
      const parts = r
        .split("-")
        .map((p) => parseFloat(p.trim()))
        .filter((n) => !isNaN(n));
      return parts;
    });

    if (numericReps.length > 0) {
      const minR = Math.min(...numericReps);
      const maxR = Math.max(...numericReps);
      return minR === maxR ? `${minR}` : `${minR} - ${maxR}`;
    }
    return uniqueReps.join(", ");
  }
  return item.targetReps || "10-12";
}

// Exercise set details table
function getExerciseSetsTable(item: PersonalSessionExerciseItem) {
  if (Array.isArray(item.setDetails) && item.setDetails.length > 0) {
    return item.setDetails.map((s) => {
      let repsText = `${s.reps}`.trim();
      if (!repsText.toLowerCase().includes("rep")) {
        repsText = `${repsText} reps`;
      }
      return {
        set: s.set,
        reps: repsText,
        weight:
          s.weight !== undefined && s.weight !== null && s.weight > 0
            ? `${s.weight} kg`
            : item.targetWeightKg && item.targetWeightKg > 0
            ? `${item.targetWeightKg} kg`
            : "Bodyweight",
      };
    });
  }

  const count = item.targetSets > 0 ? item.targetSets : 3;
  const defaultReps = item.targetReps?.trim()
    ? item.targetReps.toLowerCase().includes("rep")
      ? item.targetReps
      : `${item.targetReps} reps`
    : "10 - 12 reps";
  const defaultWeight =
    item.targetWeightKg && item.targetWeightKg > 0
      ? `${item.targetWeightKg} kg`
      : "Bodyweight";

  return Array.from({ length: count }, (_, i) => ({
    set: i + 1,
    reps: defaultReps,
    weight: defaultWeight,
  }));
}

// Match session to slot
function findSessionInSlot(
  daySessions: PersonalSessionItem[],
  slot: StandardSlotDef
): PersonalSessionItem | undefined {
  return daySessions.find((s) => {
    const sStart = formatTime(s.startTime);
    if (sStart === slot.startTime) return true;

    const [sH, sM] = sStart.split(":").map(Number);
    const [slotH, slotM] = slot.startTime.split(":").map(Number);
    if (isNaN(sH) || isNaN(slotH)) return false;

    const sTotalMin = sH * 60 + (sM || 0);
    const slotTotalMin = slotH * 60 + (slotM || 0);
    return Math.abs(sTotalMin - slotTotalMin) <= 45;
  });
}

export function TrainerCalendar() {
  const [currentDate, setCurrentDate] = useState<Date>(() => new Date());
  const [view, setView] = useState<"week" | "month">("week");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSession, setSelectedSession] = useState<PersonalSessionItem | null>(null);
  const [viewingPlanSession, setViewingPlanSession] = useState<PersonalSessionItem | null>(null);
  const [exerciseModalItem, setExerciseModalItem] = useState<PersonalSessionExerciseItem | null>(null);

  // Calculate Monday and Sunday of currentDate
  const weekRange = useMemo(() => {
    const d = new Date(currentDate);
    const day = d.getDay(); // 0 = Sun, 1 = Mon...
    const diffToMonday = day === 0 ? -6 : 1 - day;

    const monday = new Date(d);
    monday.setDate(d.getDate() + diffToMonday);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    return { monday, sunday };
  }, [currentDate]);

  // Calculate start & end of month for month view
  const monthRange = useMemo(() => {
    const year = currentDate.getFullYear();
    const month = currentDate.getMonth();

    const start = new Date(year, month, 1, 0, 0, 0, 0);
    const end = new Date(year, month + 1, 0, 23, 59, 59, 999);

    return { start, end };
  }, [currentDate]);

  const apiStartDate = useMemo(() => {
    if (view === "month") {
      return formatLocalDate(monthRange.start);
    }
    return formatLocalDate(weekRange.monday);
  }, [view, weekRange, monthRange]);

  const apiEndDate = useMemo(() => {
    if (view === "month") {
      return formatLocalDate(monthRange.end);
    }
    return formatLocalDate(weekRange.sunday);
  }, [view, weekRange, monthRange]);

  // API query URL
  const apiUrl = useMemo(() => {
    const params = new URLSearchParams();
    params.set("startDate", apiStartDate);
    params.set("endDate", apiEndDate);
    if (statusFilter !== "ALL") {
      params.set("status", statusFilter);
    }
    if (searchQuery.trim()) {
      params.set("search", searchQuery.trim());
    }
    return `/api/trainers/me/calendar?${params.toString()}`;
  }, [apiStartDate, apiEndDate, statusFilter, searchQuery]);

  // SWR Fetch
  const { data, error, isLoading, mutate } = useSWR<PersonalScheduleApiResponse>(
    apiUrl,
    {
      revalidateOnFocus: true,
      dedupingInterval: 5000,
    }
  );

  // Time navigation
  const handlePrev = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (view === "month") {
        next.setMonth(next.getMonth() - 1);
      } else {
        next.setDate(next.getDate() - 7);
      }
      return next;
    });
  };

  const handleNext = () => {
    setCurrentDate((prev) => {
      const next = new Date(prev);
      if (view === "month") {
        next.setMonth(next.getMonth() + 1);
      } else {
        next.setDate(next.getDate() + 7);
      }
      return next;
    });
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // 7 days array
  const weekDays = useMemo(() => {
    const days = [];
    const dayNames = [
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
      "Sunday",
    ];
    const shortNames = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const todayStr = formatLocalDate(new Date());

    for (let i = 0; i < 7; i++) {
      const d = new Date(weekRange.monday);
      d.setDate(d.getDate() + i);
      const dateStr = formatLocalDate(d);
      const isToday = dateStr === todayStr;

      // Find sessions for day
      const daySessions =
        data?.sessions.filter(
          (s) => getSessionLocalDateStr(s.startTime) === dateStr
        ) || [];

      // Check trainer days off
      const dayOfWeekJs = d.getDay(); // 0=Sun, 1=Mon...
      const isDayOff =
        data?.dayOffs.some(
          (off) =>
            (off.offDate ? getSessionLocalDateStr(off.offDate) === dateStr : false) ||
            off.dayOfWeek === dayOfWeekJs
        ) || false;

      days.push({
        date: dateStr,
        dayName: dayNames[i],
        shortName: shortNames[i],
        displayDate: `${String(d.getMonth() + 1).padStart(2, "0")}/${String(
          d.getDate()
        ).padStart(2, "0")}`,
        isToday,
        isDayOff,
        sessions: daySessions,
      });
    }
    return days;
  }, [weekRange, data]);

  // Full date formatter
  const formatFullDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("en-US", {
        weekday: "long",
        month: "short",
        day: "2-digit",
        year: "numeric",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <OPage
      area="trainer"
      title="Training Schedule"
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant={view === "week" ? "default" : "outline"}
            onClick={() => setView("week")}
            size="sm"
          >
            Week
          </Button>
          <Button
            variant={view === "month" ? "default" : "outline"}
            onClick={() => setView("month")}
            size="sm"
          >
            Month
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => mutate()}
            disabled={isLoading}
          >
            <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* 1. KPI SUMMARY CARDS */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-zinc-800 bg-[#0c1424]/70 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Total Sessions</span>
              <Calendar className="size-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {data?.kpi.totalSessions ?? 0}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              {data?.kpi.totalTeachingHours ?? 0} training hours
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-emerald-400">
              <span className="text-xs font-medium">Upcoming</span>
              <Clock className="size-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-400">
              {data?.kpi.scheduledSessions ?? 0}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-500/80">
              {data?.kpi.activeClientsCount ?? 0} clients scheduled
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-cyan-400">
              <span className="text-xs font-medium">Completed</span>
              <CheckCircle2 className="size-4 text-cyan-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-cyan-400">
              {data?.kpi.completedSessions ?? 0}
            </p>
            <p className="mt-0.5 text-[11px] text-cyan-500/80">
              Dual OTP & signature verified
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-amber-400">
              <span className="text-xs font-medium">Rescheduled / Cancelled</span>
              <AlertCircle className="size-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-400">
              {(data?.kpi.rescheduledSessions ?? 0) +
                (data?.kpi.cancelledSessions ?? 0)}
            </p>
            <p className="mt-0.5 text-[11px] text-amber-500/80">
              {data?.kpi.rescheduledSessions ?? 0} rescheduled ·{" "}
              {data?.kpi.cancelledSessions ?? 0} cancelled
            </p>
          </div>
        </div>

        {/* 2. NAVIGATION BAR & FILTERS */}
        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-[#0c1424]/95 p-3 sm:px-4 shadow-lg backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          {/* Navigation group */}
          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleToday}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-700/80 bg-zinc-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 hover:border-zinc-600 transition-all shadow-sm active:scale-95"
            >
              <CalendarDays className="size-3.5 text-emerald-400 shrink-0" />
              <span>Today</span>
            </button>

            <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/90 p-0.5">
              <button
                type="button"
                onClick={handlePrev}
                title="Previous week"
                className="flex size-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="h-3.5 w-px bg-zinc-800" />
              <button
                type="button"
                onClick={handleNext}
                title="Next week"
                className="flex size-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Date range label */}
            <div className="flex items-center gap-1.5 pl-1">
              {view === "month" ? (
                <span className="text-sm font-bold text-white tracking-tight">
                  {currentDate.toLocaleDateString("en-US", { month: "long", year: "numeric" })}
                </span>
              ) : (
                <div className="flex items-center gap-1 text-xs sm:text-sm font-semibold">
                  <span className="text-zinc-400 font-medium">Week:</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {weekRange.monday.toLocaleDateString("en-US", { month: "short", day: "numeric" })}
                  </span>
                  <span className="text-zinc-500 font-mono">–</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {weekRange.sunday.toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Filter & search controls */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Status controls */}
            <div className="flex items-center rounded-xl border border-zinc-800/80 bg-zinc-900/90 p-1">
              {[
                { key: "ALL", label: "All" },
                { key: "SCHEDULED", label: "Upcoming" },
                { key: "COMPLETED", label: "Completed" },
              ].map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStatusFilter(s.key)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    statusFilter === s.key
                      ? "bg-emerald-500 text-zinc-950 shadow-sm"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Search input */}
            <div className="relative min-w-52">
              <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="Search client, phone..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8.5 rounded-xl border-zinc-800 bg-zinc-900/90 pl-9 pr-7 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3. CALENDAR GRID */}
        {isLoading && !data ? (
          <div className="flex h-96 flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-[#0c1424]/50 p-8 text-center">
            <RefreshCw className="size-8 animate-spin text-emerald-400" />
            <p className="mt-3 text-sm font-medium text-zinc-400">
              Loading training schedule...
            </p>
          </div>
        ) : view === "month" ? (
          <ScheduleCalendar
            initialMonth={currentDate}
            events={
              data?.sessions.map((s) => ({
                day: new Date(s.startTime).getDate(),
                label: `${s.customer.fullName} (${s.package.name})`,
                time: formatTime(s.startTime),
                tone:
                  s.status === "COMPLETED"
                    ? "cyan"
                    : s.status === "SCHEDULED"
                    ? "primary"
                    : "warning",
              })) || []
            }
          />
        ) : (
          <div className="overflow-x-auto rounded-2xl border border-[#1a2438] bg-[#0c1424]/90 shadow-xl">
            <table className="w-full min-w-240 border-collapse text-left text-xs table-fixed">
              <thead>
                <tr className="border-b border-zinc-800 bg-[#0f172a]/95">
                  {weekDays.map((col) => (
                    <th
                      key={col.date}
                      className={cn(
                        "w-[14.28%] p-3.5 font-bold border-r border-zinc-800/60 last:border-r-0 transition-colors",
                        col.isToday
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "text-zinc-300"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="block text-xs font-bold">{col.dayName}</span>
                          <span className="block text-[11px] font-normal text-zinc-400">
                            {col.displayDate}
                          </span>
                        </div>
                        {col.isToday && (
                          <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">
                            Today
                          </span>
                        )}
                        {col.isDayOff && (
                          <span className="rounded-md bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">
                            Off
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {STANDARD_SLOTS.map((slot) => (
                  <tr key={slot.slotNumber} className="hover:bg-zinc-800/20 transition-colors">
                    {weekDays.map((col) => {
                      const s = findSessionInSlot(col.sessions, slot);
                      return (
                        <td
                          key={col.date}
                          className={cn(
                            "w-[14.28%] p-1.5 border-r border-zinc-800/60 last:border-r-0 align-top h-36 min-h-36",
                            col.isToday && "bg-emerald-500/2"
                          )}
                        >
                          {s ? (() => {
                            const timeStatus = getSessionTimeStatus(s.startTime, s.endTime);
                            const isPastScheduled = s.status === "SCHEDULED" && timeStatus === "ended";
                            const isActiveScheduled = s.status === "SCHEDULED" && timeStatus === "active";
                            const isUpcomingScheduled = s.status === "SCHEDULED" && timeStatus === "upcoming";
                            const isCompleted = s.status === "COMPLETED";

                            const theme = isCompleted
                              ? {
                                  cardBorder: "border-zinc-800 hover:border-cyan-500/40",
                                  cardBg: "bg-zinc-900/60 hover:bg-zinc-900/80",
                                  timeColor: "text-zinc-300",
                                }
                              : isPastScheduled
                              ? {
                                  cardBorder: "border-zinc-800 hover:border-amber-500/40",
                                  cardBg: "bg-zinc-900/60 hover:bg-zinc-900/80",
                                  timeColor: "text-zinc-300",
                                }
                              : isActiveScheduled
                              ? {
                                  cardBorder: "border-emerald-500/40 hover:border-emerald-500/60",
                                  cardBg: "bg-emerald-950/15 hover:bg-emerald-950/25",
                                  timeColor: "text-emerald-400",
                                }
                              : {
                                  cardBorder: "border-zinc-800 hover:border-zinc-700",
                                  cardBg: "bg-zinc-900/60 hover:bg-zinc-900/80",
                                  timeColor: "text-zinc-300",
                                };

                            return (
                              <div
                                onClick={() => setSelectedSession(s)}
                                className={cn(
                                  "group cursor-pointer rounded-xl border p-2.5 transition-all hover:scale-[1.01] hover:shadow-lg h-full flex flex-col justify-between overflow-hidden",
                                  theme.cardBorder,
                                  theme.cardBg
                                )}
                              >
                                <div>
                                  {/* 1. Time */}
                                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-300">
                                    <Clock className="size-3 text-zinc-400 shrink-0" />
                                    <span>
                                      {formatTime(s.startTime)} – {formatTime(s.endTime)}
                                    </span>
                                  </div>

                                  {/* 2. Status Badge */}
                                  <div className="mt-1">
                                    <span
                                      className={cn(
                                        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-medium whitespace-nowrap border",
                                        isCompleted
                                          ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                                          : isPastScheduled
                                          ? "border-amber-500/30 bg-amber-500/10 text-amber-300/90"
                                          : s.status === "SCHEDULED"
                                          ? timeStatus === "active"
                                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                          : "border-zinc-700/60 bg-zinc-800 text-zinc-400"
                                      )}
                                    >
                                      <span className="size-1 rounded-full bg-current" />
                                      {isCompleted
                                        ? "Completed"
                                        : isPastScheduled
                                        ? "Pending Confirmation"
                                        : s.status === "SCHEDULED"
                                        ? timeStatus === "active"
                                          ? "In Progress"
                                          : "Upcoming"
                                        : s.status === "RESCHEDULED"
                                        ? "Rescheduled"
                                        : "Cancelled"}
                                    </span>
                                  </div>

                                  {s.rescheduleTime && (
                                    <div className="mt-1">
                                      <span className="inline-flex items-center gap-1 rounded-md border border-amber-500/40 bg-amber-500/15 px-1.5 py-0.5 text-[9px] font-semibold text-amber-300">
                                        <Clock className="size-2.5" />
                                        <span>Reschedule Requested</span>
                                      </span>
                                    </div>
                                  )}

                                  {/* 3. Customer Info */}
                                  <div className="mt-2 flex items-center gap-2">
                                    <Avatar
                                      name={s.customer.fullName}
                                      src={s.customer.avatarUrl || undefined}
                                      className="size-7 shrink-0 border border-zinc-700/80"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                                        {s.customer.fullName}
                                      </p>
                                      <p className="truncate text-[10px] text-zinc-400 mt-0.5">
                                        {s.package.name}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {/* 4. Action button */}
                                <div className="mt-2 border-t border-zinc-800/60 pt-1.5">
                                  {isPastScheduled ? (
                                    <Link
                                      href={`/trainer/sessions/${s.sessionId}/verify`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-amber-500/60 bg-amber-500/10 py-1 text-[10px] font-bold text-amber-300 hover:bg-amber-500/20 hover:border-amber-400 transition-all text-center shadow-xs"
                                      title="Click to verify session completion"
                                    >
                                      <span>Confirm →</span>
                                    </Link>
                                  ) : isUpcomingScheduled ? (
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toast.info(
                                          `Session has not started! Starts at ${formatTime(s.startTime)}. Unlocks 15 minutes before.`
                                        );
                                      }}
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-zinc-700/50 bg-zinc-800/50 py-1 text-[10px] font-medium text-zinc-400 hover:border-zinc-600 hover:text-white transition-all cursor-pointer text-center"
                                      title={`Starts at ${formatTime(s.startTime)} (Unlocks 15 min before)`}
                                    >
                                      <Lock className="size-2.5 text-zinc-400 shrink-0" />
                                      <span>Not Started</span>
                                    </button>
                                  ) : isActiveScheduled ? (
                                    <Link
                                      href={`/trainer/live-sessions/${s.sessionId}`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/25 transition-all animate-pulse text-center"
                                    >
                                      <span>Start Session →</span>
                                    </Link>
                                  ) : isCompleted ? (
                                    <Link
                                      href={`/trainer/sessions/${s.sessionId}/feedback`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-zinc-700/70 bg-zinc-800/70 py-1 text-[10px] font-semibold text-zinc-200 hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-300 transition-all text-center"
                                    >
                                      <span>Review →</span>
                                    </Link>
                                  ) : (
                                    <div className="text-[10px] text-zinc-500 font-mono text-center py-0.5">
                                      Slot {slot.slotNumber}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })() : col.isDayOff ? (
                            <div className="flex h-full min-h-32 items-center justify-center rounded-lg border border-dashed border-rose-500/20 bg-rose-500/5 text-rose-400/60 text-[11px]">
                              Day Off
                            </div>
                          ) : (
                            <div className="flex h-full min-h-32 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800/40 p-1 text-zinc-700 hover:border-zinc-700/60 hover:bg-zinc-800/10 transition-colors">
                              <span className="text-[10px] font-mono text-zinc-600">
                                {slot.startTime} – {slot.endTime}
                              </span>
                              <span className="text-[10px] text-zinc-700 mt-0.5">—</span>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. SESSION DETAIL MODAL */}
        {selectedSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
            <div className="relative w-full max-w-xl rounded-3xl border border-zinc-800 bg-[#0c1424] p-6 shadow-2xl text-white">
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="absolute right-4 top-4 rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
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
                    Session ID: {selectedSession.sessionId.slice(0, 8)}...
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
                        {formatTime(selectedSession.startTime)} –{" "}
                        {formatTime(selectedSession.endTime)}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {formatFullDate(selectedSession.startTime)}
                      </p>
                    </div>
                    <StatusBadge status={selectedSession.status.toLowerCase()} />
                  </div>
                </div>

                {/* Pending Reschedule Request Banner (UC-25) */}
                {selectedSession.rescheduleTime && (
                  <div className="rounded-2xl border border-amber-500/40 bg-amber-500/10 p-4 text-xs text-amber-300 space-y-1.5">
                    <div className="flex items-center gap-2 font-bold text-amber-400">
                      <AlertCircle className="size-4 shrink-0" />
                      <span>Client Requested Reschedule:</span>
                    </div>
                    <p className="text-zinc-200">
                      Proposed Time Slot:{" "}
                      <strong className="text-white">
                        {formatTime(selectedSession.rescheduleTime)} –{" "}
                        {formatFullDate(selectedSession.rescheduleTime)}
                      </strong>
                    </p>
                    {selectedSession.rescheduleReason && (
                      <p className="text-zinc-400 italic text-[11px]">
                        Reason: &quot;{selectedSession.rescheduleReason}&quot;
                      </p>
                    )}
                  </div>
                )}

                {/* Customer Details */}
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={selectedSession.customer.fullName}
                      src={selectedSession.customer.avatarUrl || undefined}
                      className="size-12 shrink-0 border border-zinc-700"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-zinc-400">Client</p>
                      <h4 className="text-base font-bold text-white truncate">
                        {selectedSession.customer.fullName}
                      </h4>
                      <p className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                        <span>Code: {selectedSession.customer.customerCode}</span>
                        {selectedSession.customer.phone && (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <Phone className="size-3" />
                            {selectedSession.customer.phone}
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
                      {selectedSession.package.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-emerald-400">
                      Remaining: {selectedSession.package.remainingSessions} /{" "}
                      {selectedSession.package.totalSessions} sessions
                    </p>
                  </div>

                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3.5">
                    <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                      <Activity className="size-3 text-cyan-400" /> Lesson Plan
                    </span>
                    <p className="mt-1 text-xs font-bold text-white truncate">
                      {selectedSession.workoutPlanTitle || "Open workout / Customized plan"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      RPE: {selectedSession.rpeScore ?? "Not rated"}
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
                        selectedSession.isVerifiedCompleted
                          ? "text-cyan-400"
                          : "text-zinc-500"
                      )}
                    >
                      {selectedSession.isVerifiedCompleted
                        ? "Dual Verified"
                        : "Pending Completion"}
                    </span>
                  </div>
                </div>

                {/* Session Notes */}
                {selectedSession.sessionNotes && (
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-3 text-xs text-zinc-300">
                    <span className="font-bold text-zinc-400">Notes:</span>{" "}
                    {selectedSession.sessionNotes}
                  </div>
                )}
              </div>

              {/* Action buttons */}
              <div className="mt-6 pt-3.5 border-t border-zinc-800/80 grid grid-cols-3 gap-2.5 sm:gap-3 w-full">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setSelectedSession(null)}
                  className="w-full h-10 text-xs font-semibold flex items-center justify-center shadow-sm"
                >
                  Close
                </Button>

                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setViewingPlanSession(selectedSession)}
                  className="w-full h-10 border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10 hover:text-cyan-300 font-semibold flex items-center justify-center gap-1.5 shadow-sm text-xs px-2 truncate"
                  title="View Lesson Plan"
                >
                  <Dumbbell className="size-3.5 text-cyan-400 shrink-0" />
                  <span className="truncate">View Plan</span>
                </Button>

                {selectedSession.status === "SCHEDULED" ? (() => {
                  const modalTimeStatus = getSessionTimeStatus(
                    selectedSession.startTime,
                    selectedSession.endTime
                  );
                  if (modalTimeStatus === "upcoming") {
                    return (
                      <Button
                        disabled
                        className="w-full h-10 cursor-not-allowed bg-zinc-800/90 text-zinc-500 border border-zinc-700/60 font-semibold text-xs px-2 truncate flex items-center justify-center"
                        title="Unlocks 15 minutes before start time"
                      >
                        <Lock className="size-3.5 mr-1 text-zinc-500 shrink-0" />
                        <span className="truncate">Not Started ({formatTime(selectedSession.startTime)})</span>
                      </Button>
                    );
                  }
                  if (modalTimeStatus === "ended") {
                    return (
                      <ButtonLink
                        to={`/trainer/sessions/${selectedSession.sessionId}/verify`}
                        className="w-full h-10 bg-amber-500 font-bold text-zinc-950 hover:bg-amber-400 shadow-md text-xs px-2 truncate text-center flex items-center justify-center"
                      >
                        <span className="truncate">Confirm Completion</span>
                      </ButtonLink>
                    );
                  }
                  return (
                    <ButtonLink
                      to={`/trainer/live-sessions/${selectedSession.sessionId}`}
                      className="w-full h-10 bg-emerald-500 font-bold text-zinc-950 hover:bg-emerald-400 shadow-md text-xs px-2 truncate text-center flex items-center justify-center"
                    >
                      <span className="truncate">Start Session</span>
                    </ButtonLink>
                  );
                })() : selectedSession.status === "COMPLETED" ? (
                  <ButtonLink
                    to={`/trainer/sessions/${selectedSession.sessionId}/feedback`}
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
                      {selectedSession.status === "RESCHEDULED" ? "Session Rescheduled" : "Session Cancelled"}
                    </span>
                  </Button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 5. WORKOUT PLAN MODAL */}
        {viewingPlanSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
            <div className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl border border-zinc-800 bg-[#0c1424] p-5 sm:p-6 shadow-2xl text-white overflow-hidden">
              <button
                type="button"
                onClick={() => setViewingPlanSession(null)}
                className="absolute right-4 top-4 rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white z-10 cursor-pointer"
              >
                <X className="size-5" />
              </button>

              <div className="flex items-start gap-3.5 pb-4 border-b border-zinc-800/80 shrink-0 pr-10">
                <div className="flex size-11 items-center justify-center rounded-2xl bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shrink-0">
                  <Dumbbell className="size-6" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-bold text-white truncate">
                      Lesson Plan: {viewingPlanSession.workoutPlanTitle || "Open workout / Customized plan"}
                    </h3>
                  </div>
                  <p className="text-xs text-zinc-400 mt-1 flex items-center gap-2 flex-wrap">
                    <span className="text-cyan-400 font-medium">
                      {formatFullDate(viewingPlanSession.startTime)} ({formatTime(viewingPlanSession.startTime)} – {formatTime(viewingPlanSession.endTime)})
                    </span>
                    <span>•</span>
                    <span>Client: <strong className="text-zinc-200">{viewingPlanSession.customer.fullName}</strong></span>
                  </p>
                </div>
              </div>

              <div
                style={{ colorScheme: "dark" }}
                className="flex-1 min-h-0 overflow-y-auto mt-4 pr-1.5 space-y-4 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-zinc-900/60"
              >
                {(() => {
                  const sessionDay = getSessionDayOfWeek(viewingPlanSession.startTime);
                  const allDetails = viewingPlanSession.workoutPlanDetails || [];
                  const todayExercises = allDetails.filter((d) => d.dayOfWeek === sessionDay);
                  const displayExercises = todayExercises.length > 0 ? todayExercises : allDetails;

                  if (displayExercises.length === 0) {
                    return (
                      <div className="text-center py-12 px-4 rounded-2xl border border-dashed border-zinc-800 bg-zinc-900/30">
                        <Dumbbell className="size-10 mx-auto text-zinc-600 mb-3" />
                        <h4 className="text-sm font-semibold text-zinc-300">
                          No predetermined exercises assigned
                        </h4>
                        <p className="text-xs text-zinc-500 mt-1 max-w-sm mx-auto">
                          This session does not have specific exercises assigned yet. The trainer can guide custom exercises tailored to client condition.
                        </p>
                      </div>
                    );
                  }

                  return (
                    <div className="space-y-3.5">
                      <div className="flex items-center justify-between px-1">
                        <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                          {todayExercises.length > 0
                            ? `Today's Exercises (${getDayOfWeekLabel(sessionDay)} - ${todayExercises.length} exercises):`
                            : `Assigned Plan Exercises (${displayExercises.length} exercises):`}
                        </span>
                        <span className="text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-medium">
                          {getDayOfWeekLabel(sessionDay)}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {displayExercises.map((item, idx) => (
                          <div
                            key={item.id || idx}
                            className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 shadow-sm hover:border-zinc-700/80 transition-all flex flex-col justify-between"
                          >
                            <div>
                              <div className="flex items-start justify-between gap-2 mb-2">
                                <div className="min-w-0 pr-1 flex-1">
                                  <h4 className="font-bold text-white text-sm sm:text-base line-clamp-1">
                                    {item.exercise.name}
                                  </h4>
                                  <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                                    <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                                      {item.exercise.muscleGroup}
                                    </span>
                                    {item.exercise.equipment && (
                                      <span className="text-[11px] text-zinc-300 bg-zinc-800/80 px-2 py-0.5 rounded-md">
                                        {item.exercise.equipment}
                                      </span>
                                    )}
                                  </div>
                                </div>

                                {item.exercise.videoUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setExerciseModalItem(item)}
                                    className="shrink-0 flex items-center gap-1.5 text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 px-2.5 py-1.5 rounded-xl transition-all cursor-pointer"
                                  >
                                    <Video className="size-3.5" />
                                    <span>Watch Video</span>
                                  </button>
                                )}
                              </div>

                              <div className="flex items-center gap-2 text-xs text-zinc-400 my-2.5 pt-1.5 border-t border-zinc-800/60 flex-wrap">
                                <span className="font-medium text-white">{item.targetSets} sets</span>
                                <span>•</span>
                                <span>{getRepsSummary(item)} reps</span>
                                <span>•</span>
                                <span>Rest: {formatRestTime(item.restSeconds)}</span>
                              </div>

                              <div className="mt-2.5 overflow-hidden rounded-xl border border-zinc-800/80 bg-zinc-950/70">
                                <table className="w-full text-xs">
                                  <thead>
                                    <tr className="border-b border-zinc-800/80 bg-zinc-900/60 text-zinc-400 font-medium">
                                      <th className="py-2 px-3 text-left">Set</th>
                                      <th className="py-2 px-3 text-center">Reps</th>
                                      <th className="py-2 px-3 text-right">Suggested Weight</th>
                                    </tr>
                                  </thead>
                                  <tbody className="divide-y divide-zinc-800/50">
                                    {getExerciseSetsTable(item).map((s) => (
                                      <tr key={s.set} className="hover:bg-zinc-900/30 transition-colors">
                                        <td className="py-2 px-3 font-semibold text-white">Set {s.set}</td>
                                        <td className="py-2 px-3 text-center text-zinc-300">{s.reps}</td>
                                        <td className="py-2 px-3 text-right font-semibold text-emerald-400">
                                          {s.weight}
                                        </td>
                                      </tr>
                                    ))}
                                  </tbody>
                                </table>
                              </div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })()}
              </div>

              <div className="mt-5 pt-3.5 border-t border-zinc-800/80 flex items-center justify-between shrink-0 gap-3">
                <Button
                  variant="outline"
                  onClick={() => setViewingPlanSession(null)}
                >
                  Close
                </Button>
                {viewingPlanSession.workoutPlanId && (
                  <ButtonLink
                    to={`/trainer/lesson-plans/${viewingPlanSession.workoutPlanId}`}
                    className="bg-cyan-500 font-bold text-zinc-950 hover:bg-cyan-400 shadow-md flex items-center gap-1.5"
                  >
                    <span>View Full Plan</span>
                    <ChevronRight className="size-4" />
                  </ButtonLink>
                )}
              </div>
            </div>
          </div>
        )}

        {/* 6. EXERCISE VIDEO MODAL */}
        {exerciseModalItem && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in">
            <div className="relative w-full max-w-3xl rounded-3xl border border-zinc-800 bg-[#0c1424] p-5 sm:p-6 shadow-2xl text-white">
              <button
                type="button"
                onClick={() => setExerciseModalItem(null)}
                className="absolute right-4 top-4 rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white z-10 cursor-pointer"
              >
                <X className="size-5" />
              </button>
              <div className="flex items-center gap-2 mb-4">
                <Dumbbell className="size-5 text-emerald-400" />
                <h3 className="text-lg font-bold text-white">
                  {exerciseModalItem.exercise.name}
                </h3>
              </div>
              <div className="space-y-4">
                <ExerciseVideoPlayer
                  videoUrl={exerciseModalItem.exercise.videoUrl}
                  exerciseName={exerciseModalItem.exercise.name}
                />
                {exerciseModalItem.exercise.instruction && (
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4 max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700">
                    <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                      <Info className="size-3.5 text-cyan-400" />
                      Technique Guidance & Notes
                    </h4>
                    <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                      {exerciseModalItem.exercise.instruction}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </div>
    </OPage>
  );
}
