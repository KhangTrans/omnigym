"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  CheckCircle2,
  AlertCircle,
  X,
  Search,
  RefreshCw,
  Calendar,
  Lock,
  Dumbbell,
  LayoutGrid,
  Table2,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { Avatar, OPage } from "@/components/ops/kit";
import { ScheduleCalendar } from "@/components/shared/ScheduleCalendar";
import { Button } from "@/components/ui/button";
import { GymLoader } from "@/components/ui/gym-loader";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import {
  getGymMonday,
  getGymEndOfDay,
  getGymJsDay,
  getGymYMD,
  addDaysYMD,
} from "@/lib/format";

import {
  PersonalSessionItem,
  PersonalSessionExerciseItem,
  PersonalScheduleApiResponse,
  STANDARD_SLOTS,
} from "./types";
import {
  formatLocalDate,
  formatTime,
  getSessionLocalDateStr,
  getSessionTimeStatus,
  isSessionVerifyExpired,
  findSessionInSlot,
  isSessionReviewed,
} from "./calendar-utils";
import { SessionDetailModal } from "./SessionDetailModal";
import { LessonPlanModal } from "./LessonPlanModal";
import { ExerciseVideoModal } from "./ExerciseVideoModal";

// Re-export sub-modules for backwards-compatibility
export * from "./types";
export * from "./calendar-utils";
export * from "./SessionDetailModal";
export * from "./LessonPlanModal";
export * from "./ExerciseVideoModal";

export function TrainerCalendar() {
  const searchParams = useSearchParams();
  const dateParam = searchParams?.get("date");
  const highlightParam = searchParams?.get("highlight");

  const [currentDate, setCurrentDate] = useState<Date>(() => {
    if (typeof window !== "undefined") {
      const urlDate = new URLSearchParams(window.location.search).get("date");
      if (urlDate) {
        const parsed = new Date(`${urlDate}T00:00:00`);
        if (!isNaN(parsed.getTime())) return parsed;
      }
    }
    return new Date();
  });
  const [view, setView] = useState<"week" | "month">("week");
  const [calendarMode, setCalendarMode] = useState<"grid" | "matrix">("grid");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSession, setSelectedSession] = useState<PersonalSessionItem | null>(null);
  const [viewingPlanSession, setViewingPlanSession] = useState<PersonalSessionItem | null>(null);
  const [exerciseModalItem, setExerciseModalItem] = useState<PersonalSessionExerciseItem | null>(null);

  const [highlightedDate, setHighlightedDate] = useState<string | null>(() => {
    if (typeof window !== "undefined") {
      return new URLSearchParams(window.location.search).get("date");
    }
    return null;
  });

  const clearHighlight = () => {
    setHighlightedDate(null);
    try {
      const url = new URL(window.location.href);
      url.searchParams.delete("highlight");
      window.history.replaceState({}, "", url.pathname + (url.searchParams.has("date") ? `?date=${url.searchParams.get("date")}` : ""));
    } catch {}
  };

  // Jump to specific date when navigating from notifications
  useEffect(() => {
    if (dateParam) {
      const parsed = new Date(`${dateParam}T00:00:00`);
      if (!isNaN(parsed.getTime())) {
        setCurrentDate(parsed);
        setHighlightedDate(dateParam);
      }
    }
  }, [dateParam]);

  // Auto-dismiss highlight after 8 seconds or when viewed
  useEffect(() => {
    if (highlightedDate) {
      const timer = setTimeout(() => {
        setHighlightedDate(null);
      }, 8000);
      return () => clearTimeout(timer);
    }
  }, [highlightedDate]);

  // Sync saved calendar mode after client mount to prevent hydration mismatch
  useEffect(() => {
    try {
      const saved = localStorage.getItem("trainer_calendar_mode");
      if (saved === "matrix" || saved === "grid") {
        setCalendarMode(saved);
      }
    } catch {}
  }, []);

  const handleModeChange = (mode: "grid" | "matrix") => {
    setCalendarMode(mode);
    try {
      localStorage.setItem("trainer_calendar_mode", mode);
    } catch {}
  };

  // Calculate Monday and Sunday of currentDate in HCM
  const weekRange = useMemo(() => {
    const monday = getGymMonday(currentDate);
    const sunday = getGymEndOfDay(
      new Date(monday.getTime() + 6 * 24 * 60 * 60 * 1000)
    );
    return { monday, sunday };
  }, [currentDate]);

  // Calculate start & end of month for month view in HCM
  const monthRange = useMemo(() => {
    const ymd = getGymYMD(currentDate);
    const year = Number(ymd.slice(0, 4));
    const month = Number(ymd.slice(5, 7));
    const start = new Date(`${year}-${String(month).padStart(2, "0")}-01T00:00:00.000+07:00`);
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    const end = new Date(`${year}-${String(month).padStart(2, "0")}-${String(lastDay).padStart(2, "0")}T23:59:59.999+07:00`);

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
    return `/api/trainers/me/schedules?${params.toString()}`;
  }, [apiStartDate, apiEndDate, statusFilter, searchQuery]);

  // SWR Fetch
  const { data, error, isLoading, mutate } = useSWR<PersonalScheduleApiResponse>(
    apiUrl,
    {
      revalidateOnFocus: true,
      dedupingInterval: 5000,
    }
  );

  // Smooth scroll to target day if specified in URL
  useEffect(() => {
    if (dateParam) {
      const timer = setTimeout(() => {
        const el = document.getElementById(`trainer-calendar-day-${dateParam}`);
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "nearest", inline: "center" });
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [dateParam, data]);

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
      const dayOfWeekJs = getGymJsDay(d); // 0=Sun, 1=Mon...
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
        displayDate: `${dateStr.slice(5, 7)}/${dateStr.slice(8, 10)}`,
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
        <div className="flex flex-wrap items-center gap-2">
          {view === "week" && (
            <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/90 p-0.5">
              <button
                type="button"
                onClick={() => handleModeChange("grid")}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer",
                  calendarMode === "grid"
                    ? "bg-emerald-500 text-zinc-950 font-bold shadow-xs"
                    : "text-zinc-400 hover:text-white"
                )}
                title="7-Day Weekly Grid (Day-Card Grid)"
              >
                <LayoutGrid className="size-3.5" />
                <span className="hidden sm:inline">Grid</span>
              </button>
              <button
                type="button"
                onClick={() => handleModeChange("matrix")}
                className={cn(
                  "flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition-all cursor-pointer",
                  calendarMode === "matrix"
                    ? "bg-emerald-500 text-zinc-950 font-bold shadow-xs"
                    : "text-zinc-400 hover:text-white"
                )}
                title="8-Slot Matrix"
              >
                <Table2 className="size-3.5" />
                <span className="hidden sm:inline">8 Slots</span>
              </button>
            </div>
          )}

          <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/90 p-0.5">
            <button
              type="button"
              onClick={() => setView("week")}
              className={cn(
                "rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                view === "week"
                  ? "bg-zinc-800 text-white font-bold"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              Week
            </button>
            <button
              type="button"
              onClick={() => setView("month")}
              className={cn(
                "rounded-lg px-3 py-1 text-xs font-semibold transition-all cursor-pointer",
                view === "month"
                  ? "bg-zinc-800 text-white font-bold"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              Month
            </button>
          </div>

          <Button
            variant="outline"
            size="sm"
            onClick={() => mutate()}
            disabled={isLoading}
            className="refresh-data-button rounded-xl border-zinc-800 bg-zinc-900/90 cursor-pointer"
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
              className="flex items-center gap-1.5 rounded-xl border border-zinc-700/80 bg-zinc-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 hover:border-zinc-600 transition-colors motion-safe:transition-transform shadow-sm active:scale-[0.96]"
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
            <div className="relative w-full sm:w-auto sm:min-w-52">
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
        {error ? (
          <div className="flex h-96 flex-col items-center justify-center rounded-2xl border border-rose-500/20 bg-rose-500/5 p-8 text-center space-y-3">
            <AlertCircle className="size-8 text-rose-400" />
            <p className="text-sm font-semibold text-rose-300">
              Failed to load training schedule
            </p>
            <p className="text-xs text-zinc-400 max-w-md">
              {error?.message || "Please check your network connection or try reloading."}
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => mutate()}
              className="mt-2 text-xs border-rose-500/30 text-rose-300 hover:bg-rose-500/10 cursor-pointer"
            >
              <RefreshCw className="size-3.5 mr-1.5" />
              <span>Retry</span>
            </Button>
          </div>
        ) : isLoading && !data ? (
          <div className="flex h-96 flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-[#0c1424]/50 p-8 text-center">
            <GymLoader size="lg" label="Loading training schedule..." />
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
          <>
            {/* Mobile-First Daily Agenda View (< md) */}
            <div className="md:hidden space-y-3">
              {weekDays.map((col) => {
                const sortedSessions = [...col.sessions].sort((a, b) =>
                  a.startTime.localeCompare(b.startTime)
                );

                return (
                  <div
                    key={col.date}
                    id={`trainer-calendar-mobile-day-${col.date}`}
                    onClick={clearHighlight}
                    className={cn(
                      "rounded-2xl border border-zinc-800/80 bg-[#0c1424]/90 p-3.5 space-y-3 shadow-lg",
                      col.isToday && "border-emerald-500/40 bg-emerald-500/[0.04]",
                      highlightedDate === col.date && "ring-2 ring-emerald-500/80"
                    )}
                  >
                    <div className="flex items-center justify-between gap-2 pb-2 border-b border-zinc-800/70">
                      <div className="flex items-center gap-2">
                        <span
                          className={cn(
                            "text-sm font-bold",
                            col.isToday ? "text-emerald-400" : "text-white"
                          )}
                        >
                          {col.dayName}
                        </span>
                        <span className="text-xs font-mono text-zinc-400">
                          {col.displayDate}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {col.isToday && (
                          <span className="rounded-md bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-400">
                            Today
                          </span>
                        )}
                        {col.isDayOff && (
                          <span className="rounded-md bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-400">
                            Off
                          </span>
                        )}
                        <span
                          className={cn(
                            "text-[11px] font-semibold",
                            sortedSessions.length > 0 ? "text-emerald-400" : "text-zinc-500"
                          )}
                        >
                          {sortedSessions.length} {sortedSessions.length === 1 ? "session" : "sessions"}
                        </span>
                      </div>
                    </div>

                    {sortedSessions.length > 0 ? (
                      <div className="space-y-2.5">
                        {sortedSessions.map((s) => {
                          const timeStatus = getSessionTimeStatus(s.startTime, s.endTime);
                          const isExpiredScheduled =
                            s.status === "SCHEDULED" &&
                            timeStatus === "ended" &&
                            isSessionVerifyExpired(s.endTime);
                          const isPastScheduled =
                            s.status === "SCHEDULED" &&
                            timeStatus === "ended" &&
                            !isExpiredScheduled;
                          const isActiveScheduled =
                            s.status === "SCHEDULED" && timeStatus === "active";
                          const isCompleted = s.status === "COMPLETED";

                          return (
                            <div
                              key={s.sessionId}
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedSession(s);
                                clearHighlight();
                              }}
                              className={cn(
                                "cursor-pointer rounded-xl border p-3 transition-colors space-y-2",
                                isCompleted
                                  ? "border-zinc-800 bg-zinc-900/70"
                                  : isExpiredScheduled
                                  ? "border-zinc-700/70 bg-zinc-900/60"
                                  : isPastScheduled
                                  ? "border-amber-500/30 bg-amber-950/15"
                                  : isActiveScheduled
                                  ? "border-emerald-500/50 bg-emerald-500/10"
                                  : "border-zinc-800 bg-zinc-900/80"
                              )}
                            >
                              <div className="flex items-center justify-between gap-2">
                                <div className="flex items-center gap-1.5 font-mono text-xs font-semibold text-zinc-200">
                                  <Clock className="size-3.5 text-emerald-400 shrink-0" />
                                  <span>
                                    {formatTime(s.startTime)} – {formatTime(s.endTime)}
                                  </span>
                                </div>
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold border",
                                    isCompleted
                                      ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                                      : isExpiredScheduled
                                      ? "border-zinc-700 bg-zinc-800/90 text-zinc-400"
                                      : isPastScheduled
                                      ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                      : s.status === "SCHEDULED"
                                      ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                      : "border-zinc-700/60 bg-zinc-800 text-zinc-400"
                                  )}
                                >
                                  {isCompleted
                                    ? "Completed"
                                    : isExpiredScheduled
                                    ? "Expired"
                                    : isPastScheduled
                                    ? "Pending"
                                    : s.status === "SCHEDULED"
                                    ? timeStatus === "active"
                                      ? "In Progress"
                                      : "Upcoming"
                                    : s.status === "RESCHEDULED"
                                    ? "Rescheduled"
                                    : "Cancelled"}
                                </span>
                              </div>

                              <div className="flex items-center gap-2.5">
                                <Avatar
                                  name={s.customer.fullName}
                                  src={s.customer.avatarUrl || undefined}
                                  className="size-8 shrink-0 border border-zinc-700"
                                />
                                <div className="min-w-0 flex-1">
                                  <p className="truncate text-xs font-bold text-white">
                                    {s.customer.fullName}
                                  </p>
                                  <p className="truncate text-[11px] text-zinc-400">
                                    {s.package.name}
                                  </p>
                                </div>
                              </div>

                              {s.workoutPlanTitle && (
                                <div className="flex items-center gap-1.5 text-[11px] text-cyan-300/90 bg-cyan-500/10 border border-cyan-500/20 px-2.5 py-1 rounded-lg truncate">
                                  <Dumbbell className="size-3.5 text-cyan-400 shrink-0" />
                                  <span className="truncate">{s.workoutPlanTitle}</span>
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-xs text-zinc-500 py-1">
                        {col.isDayOff ? "Trainer rest day" : "No sessions scheduled"}
                      </p>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop / Tablet Views (>= md) */}
            <div className="hidden md:block">
              {calendarMode === "grid" ? (
          /* --- BÀN CỜ THẺ 7 NGÀY (DAY-CARD GRID) --- */
          <div className="overflow-x-auto rounded-2xl border border-zinc-800/80 bg-[#0c1424]/90 shadow-xl pb-2">
            <div className="grid grid-cols-7 min-w-[1000px] divide-x divide-zinc-800/70 border-b border-zinc-800/80 bg-[#0f172a]/95 text-left text-xs">
              {weekDays.map((col) => (
                <div
                  key={col.date}
                  id={`trainer-calendar-day-${col.date}`}
                  onClick={clearHighlight}
                  className={cn(
                    "p-3.5 transition-colors cursor-pointer",
                    col.isToday && "bg-emerald-500/10",
                    highlightedDate === col.date && "bg-emerald-500/20 ring-2 ring-emerald-500/80"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span
                        className={cn(
                          "block text-xs font-bold",
                          col.isToday
                            ? "text-emerald-400"
                            : highlightedDate === col.date
                            ? "text-emerald-300"
                            : "text-white"
                        )}
                      >
                        {col.dayName}
                      </span>
                      <span className="block text-[11px] font-medium text-zinc-400">
                        {col.displayDate}
                      </span>
                    </div>
                    <div className="flex items-center gap-1">
                      {highlightedDate === col.date && (
                        <span className="rounded-md bg-emerald-500/30 border border-emerald-400 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300 animate-pulse">
                          Target
                        </span>
                      )}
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
                  </div>
                  <div className="mt-2 flex items-center justify-between text-[11px]">
                    <span
                      className={cn(
                        "font-medium",
                        col.sessions.length > 0 ? "text-emerald-400" : "text-zinc-500"
                      )}
                    >
                      {col.sessions.length} {col.sessions.length === 1 ? "session" : "sessions"}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* 7 Days Body */}
            <div className="grid grid-cols-7 min-w-[1000px] divide-x divide-zinc-800/60 bg-[#0c1424]/40">
              {weekDays.map((col) => {
                const sortedSessions = [...col.sessions].sort((a, b) =>
                  a.startTime.localeCompare(b.startTime)
                );

                return (
                  <div
                    key={col.date}
                    className={cn(
                      "p-2.5 flex flex-col gap-2.5 min-h-[320px] transition-colors",
                      col.isToday && "bg-emerald-500/2",
                      highlightedDate === col.date && "bg-emerald-500/[0.04]"
                    )}
                  >
                    {sortedSessions.length > 0 ? (
                      sortedSessions.map((s) => {
                        const timeStatus = getSessionTimeStatus(s.startTime, s.endTime);
                        const isExpiredScheduled =
                          s.status === "SCHEDULED" &&
                          timeStatus === "ended" &&
                          isSessionVerifyExpired(s.endTime);
                        const isPastScheduled =
                          s.status === "SCHEDULED" &&
                          timeStatus === "ended" &&
                          !isExpiredScheduled;
                        const isActiveScheduled =
                          s.status === "SCHEDULED" && timeStatus === "active";
                        const isUpcomingScheduled =
                          s.status === "SCHEDULED" && timeStatus === "upcoming";
                        const isCompleted = s.status === "COMPLETED";

                        const theme = isCompleted
                          ? {
                              cardBorder: "border-zinc-800 hover:border-cyan-500/50",
                              cardBg: "bg-zinc-900/70 hover:bg-zinc-900/90",
                            }
                          : isExpiredScheduled
                          ? {
                              cardBorder: "border-zinc-800 hover:border-zinc-700",
                              cardBg: "bg-zinc-900/50 hover:bg-zinc-900/70",
                            }
                          : isPastScheduled
                          ? {
                              cardBorder: "border-amber-500/30 hover:border-amber-500/50",
                              cardBg: "bg-amber-950/10 hover:bg-amber-950/20",
                            }
                          : isActiveScheduled
                          ? {
                              cardBorder: "border-emerald-500/50 hover:border-emerald-500/70",
                              cardBg: "bg-emerald-950/20 hover:bg-emerald-950/30",
                            }
                          : {
                              cardBorder: "border-zinc-800 hover:border-zinc-700",
                              cardBg: "bg-zinc-900/70 hover:bg-zinc-900/90",
                            };

                        return (
                          <div
                            key={s.sessionId}
                            onClick={() => {
                              setSelectedSession(s);
                              clearHighlight();
                            }}
                            className={cn(
                              "group cursor-pointer rounded-2xl border p-3 transition-all hover:scale-[1.01] hover:shadow-lg flex flex-col justify-between overflow-hidden gap-2.5",
                              theme.cardBorder,
                              theme.cardBg
                            )}
                          >
                            <div>
                              {/* 1. Time & Status */}
                              <div className="flex items-center justify-between gap-1 flex-wrap">
                                <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-300">
                                  <Clock className="size-3 text-emerald-400 shrink-0" />
                                  <span>
                                    {formatTime(s.startTime)} – {formatTime(s.endTime)}
                                  </span>
                                </div>
                                <span
                                  className={cn(
                                    "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-semibold whitespace-nowrap border",
                                    isCompleted
                                      ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                                      : isExpiredScheduled
                                      ? "border-zinc-700 bg-zinc-800/90 text-zinc-400"
                                      : isPastScheduled
                                      ? "border-amber-500/30 bg-amber-500/10 text-amber-300"
                                      : s.status === "SCHEDULED"
                                      ? timeStatus === "active"
                                        ? "border-emerald-500/40 bg-emerald-500/20 text-emerald-300 animate-pulse"
                                        : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                      : "border-zinc-700/60 bg-zinc-800 text-zinc-400"
                                  )}
                                >
                                  <span className="size-1 rounded-full bg-current" />
                                  {isCompleted
                                    ? "Completed"
                                    : isExpiredScheduled
                                    ? "Expired"
                                    : isPastScheduled
                                    ? "Pending"
                                    : s.status === "SCHEDULED"
                                    ? timeStatus === "active"
                                      ? "In Progress"
                                      : "Upcoming"
                                    : s.status === "RESCHEDULED"
                                    ? "Rescheduled"
                                    : "Cancelled"}
                                </span>
                              </div>

                              {/* 2. Customer Avatar & Name */}
                              <div className="mt-2.5 flex items-center gap-2">
                                <Avatar
                                  name={s.customer.fullName}
                                  src={s.customer.avatarUrl || undefined}
                                  className="size-7 shrink-0 border border-zinc-700"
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

                              {/* 3. Lesson Plan Title */}
                              {s.workoutPlanTitle && (
                                <div className="mt-2 flex items-center gap-1.5 text-[10px] text-cyan-300/90 bg-cyan-500/10 border border-cyan-500/20 px-2 py-1 rounded-lg truncate">
                                  <Dumbbell className="size-3 text-cyan-400 shrink-0" />
                                  <span className="truncate">{s.workoutPlanTitle}</span>
                                </div>
                              )}
                            </div>

                            {/* 4. Action Button */}
                            <div className="border-t border-zinc-800/70 pt-2">
                              {isExpiredScheduled ? (
                                <button
                                  type="button"
                                  disabled
                                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-zinc-700/50 bg-zinc-800/40 py-1.5 text-[10px] font-medium text-zinc-500 cursor-not-allowed text-center"
                                  title="Verification deadline has expired (24h limit)"
                                >
                                  <Lock className="size-2.5 text-zinc-500 shrink-0" />
                                  <span>Verification Expired</span>
                                </button>
                              ) : isPastScheduled ? (
                                <Link
                                  href={`/trainer/sessions/${s.sessionId}/verify`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-amber-500/60 bg-amber-500/10 py-1.5 text-[10px] font-bold text-amber-300 hover:bg-amber-500/20 hover:border-amber-400 transition-all text-center shadow-xs"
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
                                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-zinc-700/50 bg-zinc-800/50 py-1.5 text-[10px] font-medium text-zinc-400 hover:border-zinc-600 hover:text-white transition-all cursor-pointer text-center"
                                  title={`Starts at ${formatTime(s.startTime)} (Unlocks 15 min before)`}
                                >
                                  <Lock className="size-2.5 text-zinc-400 shrink-0" />
                                  <span>Not Started</span>
                                </button>
                              ) : isActiveScheduled ? (
                                <Link
                                  href={`/trainer/live-sessions/${s.sessionId}`}
                                  onClick={(e) => e.stopPropagation()}
                                  className="flex w-full items-center justify-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/20 py-1.5 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/30 transition-all animate-pulse text-center"
                                >
                                  <span>Start Session →</span>
                                </Link>
                              ) : isCompleted ? (() => {
                                const isReviewed = isSessionReviewed(s);
                                return (
                                  <Link
                                    href={`/trainer/sessions/${s.sessionId}/feedback`}
                                    onClick={(e) => e.stopPropagation()}
                                    className={cn(
                                      "flex w-full items-center justify-center gap-1 rounded-lg py-1 text-[10px] font-semibold transition-all text-center border",
                                      isReviewed
                                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/60 shadow-sm"
                                        : "border-zinc-700/70 bg-zinc-800/70 text-zinc-300 hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-300"
                                    )}
                                  >
                                    {isReviewed ? (
                                      <>
                                        <CheckCircle2 className="size-3 text-emerald-400" />
                                        <span>Reviewed ✓</span>
                                      </>
                                    ) : (
                                      <span>Review →</span>
                                    )}
                                  </Link>
                                );
                              })() : (
                                <div className="text-[10px] text-zinc-500 font-mono text-center py-1">
                                  {s.status}
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })
                    ) : col.isDayOff ? (
                      <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-rose-500/20 bg-rose-500/5 p-3 text-center">
                        <span className="text-xs font-semibold text-rose-400/90">Day Off</span>
                        <span className="text-[10px] text-zinc-500 mt-0.5">Trainer rest day</span>
                      </div>
                    ) : (
                      <div className="flex h-32 flex-col items-center justify-center rounded-xl border border-dashed border-zinc-800/60 bg-zinc-900/20 p-3 text-center text-zinc-600">
                        <Calendar className="size-4 text-zinc-700 mb-1" />
                        <span className="text-xs font-medium text-zinc-500">No sessions</span>
                        <span className="text-[10px] text-zinc-600 mt-0.5">Free all day</span>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* --- MA TRẬN 8 CA CHUẨN (8-SLOT MATRIX) --- */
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
                            const isExpiredScheduled =
                              s.status === "SCHEDULED" &&
                              timeStatus === "ended" &&
                              isSessionVerifyExpired(s.endTime);
                            const isPastScheduled =
                              s.status === "SCHEDULED" &&
                              timeStatus === "ended" &&
                              !isExpiredScheduled;
                            const isActiveScheduled = s.status === "SCHEDULED" && timeStatus === "active";
                            const isUpcomingScheduled = s.status === "SCHEDULED" && timeStatus === "upcoming";
                            const isCompleted = s.status === "COMPLETED";

                            const theme = isCompleted
                              ? {
                                  cardBorder: "border-zinc-800 hover:border-cyan-500/40",
                                  cardBg: "bg-zinc-900/60 hover:bg-zinc-900/80",
                                  timeColor: "text-zinc-300",
                                }
                              : isExpiredScheduled
                              ? {
                                  cardBorder: "border-zinc-800 hover:border-zinc-700",
                                  cardBg: "bg-zinc-900/40 hover:bg-zinc-900/60",
                                  timeColor: "text-zinc-400",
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
                                onClick={() => {
                                  setSelectedSession(s);
                                  clearHighlight();
                                }}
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
                                          : isExpiredScheduled
                                          ? "border-zinc-700 bg-zinc-800/90 text-zinc-400"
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
                                        : isExpiredScheduled
                                        ? "Expired"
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
                                  {isExpiredScheduled ? (
                                    <button
                                      type="button"
                                      disabled
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-zinc-700/50 bg-zinc-800/40 py-1 text-[10px] font-medium text-zinc-500 cursor-not-allowed text-center"
                                      title="Verification deadline has expired (24h limit)"
                                    >
                                      <Lock className="size-2.5 text-zinc-500 shrink-0" />
                                      <span>Verification Expired</span>
                                    </button>
                                  ) : isPastScheduled ? (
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
                                  ) : isCompleted ? (() => {
                                const isReviewed = isSessionReviewed(s);
                                return (
                                  <Link
                                    href={`/trainer/sessions/${s.sessionId}/feedback`}
                                    onClick={(e) => e.stopPropagation()}
                                    className={cn(
                                      "flex w-full items-center justify-center gap-1 rounded-lg py-1 text-[10px] font-semibold transition-all text-center border",
                                      isReviewed
                                        ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/60 shadow-sm"
                                        : "border-zinc-700/70 bg-zinc-800/70 text-zinc-300 hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-300"
                                    )}
                                  >
                                    {isReviewed ? (
                                      <>
                                        <CheckCircle2 className="size-3 text-emerald-400" />
                                        <span>Reviewed ✓</span>
                                      </>
                                    ) : (
                                      <span>Review →</span>
                                    )}
                                  </Link>
                                );
                              })() : (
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
            </div>
          </>
        )}

        {/* 4. SESSION DETAIL MODAL */}
<SessionDetailModal
          session={selectedSession}
          onClose={() => setSelectedSession(null)}
          onViewPlan={(s) => setViewingPlanSession(s)}
          onRescheduleSuccess={() => mutate()}
        />

        {/* 5. WORKOUT PLAN MODAL */}
        <LessonPlanModal
          session={viewingPlanSession}
          onClose={() => setViewingPlanSession(null)}
          onWatchVideo={(item) => setExerciseModalItem(item)}
        />

        {/* 6. EXERCISE VIDEO MODAL */}
        <ExerciseVideoModal
          item={exerciseModalItem}
          onClose={() => setExerciseModalItem(null)}
        />
      </div>
    </OPage>
  );
}
