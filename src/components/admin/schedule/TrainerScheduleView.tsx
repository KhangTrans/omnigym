"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useSearchParams } from "next/navigation";
import { createPortal } from "react-dom";
import useSWR from "swr";
import {
  CalendarDays,
  Search,
  Filter,
  RefreshCw,
  Clock,
  User,
  Award,
  AlertTriangle,
  Calendar,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  List,
  CheckCircle2,
  CalendarClock,
  XCircle,
  Eye,
  Inbox,
  Loader2,
  History,
  ShieldAlert,
} from "lucide-react";
import Link from "next/link";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import {
  AdminTrainerScheduleResponse,
  TrainerScheduleItem,
  TimeSlotFilter,
} from "./types";
import WeeklyCalendarView, { DaySchedule } from "./WeeklyCalendarView";
import SessionDetailModal from "./SessionDetailModal";

export default function TrainerScheduleView() {
  const { toast } = useToast();
  const searchParams = useSearchParams();

  // Helper date tính toán mặc định: Thứ Hai đầu tuần hiện tại đến Chủ Nhật cuối tuần
  const getDefaultDateRange = () => {
    const now = new Date();
    const day = now.getDay();
    const diffToMonday = (day === 0 ? -6 : 1) - day;
    const monday = new Date(now);
    monday.setDate(now.getDate() + diffToMonday);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);

    const format = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const date = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${date}`;
    };

    return {
      start: format(monday),
      end: format(sunday),
    };
  };

  const defaultDates = useMemo(() => getDefaultDateRange(), []);

  // Filter States
  const [startDate, setStartDate] = useState(defaultDates.start);
  const [endDate, setEndDate] = useState(defaultDates.end);
  const [selectedTrainerId, setSelectedTrainerId] = useState<string | null>(
    searchParams.get("trainerId") || null
  );
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [timeSlotFilter, setTimeSlotFilter] = useState<TimeSlotFilter>("ALL");
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  // Preset timeframes
  const [activePreset, setActivePreset] = useState<
    "THIS_WEEK" | "NEXT_WEEK" | "TODAY" | "THIS_MONTH" | "CUSTOM"
  >("THIS_WEEK");

  // View mode: calendar (Lịch tuần) | table (Danh sách)
  const [viewMode, setViewMode] = useState<"calendar" | "table">("calendar");

  // Selected session for detail modal
  const [selectedSession, setSelectedSession] =
    useState<TrainerScheduleItem | null>(null);

  // Timing filter tab: ALL | UPCOMING | PAST
  const [timingFilter, setTimingFilter] = useState<"ALL" | "UPCOMING" | "PAST">("ALL");
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [refreshTarget, setRefreshTarget] = useState<HTMLElement | null>(null);

  useEffect(() => {
    setRefreshTarget(document.getElementById("trainer-schedule-refresh-action"));
  }, []);

  // SWR Cache cho thời khóa biểu HLV
  const swrKey = [
    "/api/trainers/admin/schedules",
    {
      startDate,
      endDate,
      trainerId: selectedTrainerId || undefined,
      status: statusFilter !== "ALL" ? statusFilter : undefined,
      timeSlot: timeSlotFilter !== "ALL" ? timeSlotFilter : undefined,
      search: debouncedSearch.trim() || undefined,
    },
  ];

  const { data, isLoading, error, mutate } = useSWR<AdminTrainerScheduleResponse>(swrKey);

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await mutate();
    } finally {
      setIsRefreshing(false);
    }
  };

  // Retain all trainers list so dropdown never loses items when a trainer is selected
  const [cachedTrainers, setCachedTrainers] = useState<
    Array<{ trainerId: string; fullName: string; sessionCount: number }>
  >([]);

  // Helper to ensure clean trainer name (no duplicate "HLV HLV ...")
  const cleanTrainerName = (fullName: string) => {
    if (!fullName) return "";
    return fullName.replace(/^HLV\s+/i, "").trim();
  };

  useEffect(() => {
    if (error) {
      setCachedTrainers([]);
      return;
    }
    if (data?.trainerWorkloads && data.trainerWorkloads.length > 0) {
      setCachedTrainers((prev) => {
        if (data.trainerWorkloads.length >= prev.length) {
          return data.trainerWorkloads.map((tw) => ({
            trainerId: tw.trainerId,
            fullName: tw.fullName,
            sessionCount: tw.sessionCount,
          }));
        }
        return prev;
      });
    }
  }, [data?.trainerWorkloads, error]);

  // Helper date key matching local timezone
  const getLocalDateKey = (dInput: string | Date) => {
    const d = new Date(dInput);
    const year = d.getFullYear();
    const month = String(d.getMonth() + 1).padStart(2, "0");
    const date = String(d.getDate()).padStart(2, "0");
    return `${year}-${month}-${date}`;
  };

  // Check if session has occurred or completed
  const isSessionInPast = (session: TrainerScheduleItem) => {
    try {
      const end = new Date(session.endTime).getTime();
      return end < Date.now() || session.status === "COMPLETED";
    } catch {
      return false;
    }
  };

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  // Sync URL trainerId if changed
  useEffect(() => {
    const urlTrainerId = searchParams.get("trainerId");
    if (urlTrainerId) {
      setSelectedTrainerId(urlTrainerId);
    }
  }, [searchParams]);

  // Presets Handlers
  const handleApplyPreset = (
    preset: "THIS_WEEK" | "NEXT_WEEK" | "TODAY" | "THIS_MONTH"
  ) => {
    setActivePreset(preset);
    const now = new Date();
    const format = (d: Date) => {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, "0");
      const date = String(d.getDate()).padStart(2, "0");
      return `${year}-${month}-${date}`;
    };

    if (preset === "TODAY") {
      const todayStr = format(now);
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === "THIS_WEEK") {
      const day = now.getDay();
      const diffToMonday = (day === 0 ? -6 : 1) - day;
      const monday = new Date(now);
      monday.setDate(now.getDate() + diffToMonday);
      const sunday = new Date(monday);
      sunday.setDate(monday.getDate() + 6);
      setStartDate(format(monday));
      setEndDate(format(sunday));
    } else if (preset === "NEXT_WEEK") {
      const day = now.getDay();
      const diffToMonday = (day === 0 ? -6 : 1) - day + 7;
      const nextMonday = new Date(now);
      nextMonday.setDate(now.getDate() + diffToMonday);
      const nextSunday = new Date(nextMonday);
      nextSunday.setDate(nextMonday.getDate() + 6);
      setStartDate(format(nextMonday));
      setEndDate(format(nextSunday));
    } else if (preset === "THIS_MONTH") {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0);
      setStartDate(format(firstDay));
      setEndDate(format(lastDay));
    }
  };

  // Shift week handler
  const handleShiftWeek = (offsetWeeks: number) => {
    setActivePreset("CUSTOM");
    const [y, m, d] = startDate.split("-").map(Number);
    const currStart = new Date(y, m - 1, d);
    currStart.setDate(currStart.getDate() + offsetWeeks * 7);

    const currEnd = new Date(currStart);
    currEnd.setDate(currStart.getDate() + 6);

    const format = (dt: Date) => {
      const year = dt.getFullYear();
      const month = String(dt.getMonth() + 1).padStart(2, "0");
      const date = String(dt.getDate()).padStart(2, "0");
      return `${year}-${month}-${date}`;
    };

    setStartDate(format(currStart));
    setEndDate(format(currEnd));
  };



  // Check if error is 403 Forbidden (Unauthorized access)
  const isForbidden = useMemo(() => {
    if (!error) return false;
    const status =
      error?.status ||
      (error as any)?.statusCode ||
      (error as any)?.response?.status;
    if (status === 403) return true;
    const msg = (error?.message || "").toLowerCase();
    return msg.includes("không có quyền") || msg.includes("forbidden");
  }, [error]);

  // Filter sessions based on timing filter (UPCOMING / PAST / ALL)
  const displayedSessions = useMemo(() => {
    if (error || !data?.sessions) return [];
    let list = data.sessions;

    if (timingFilter === "UPCOMING") {
      list = list.filter((s) => !isSessionInPast(s));
    } else if (timingFilter === "PAST") {
      list = list.filter((s) => isSessionInPast(s));
    }

    return list;
  }, [data?.sessions, timingFilter, error]);

  // Compute counts for timing filter tabs
  const timingCounts = useMemo(() => {
    if (error || !data?.sessions) return { all: 0, upcoming: 0, past: 0 };
    const list = data.sessions;
    const upcoming = list.filter((s) => !isSessionInPast(s)).length;
    const past = list.filter((s) => isSessionInPast(s)).length;
    return { all: list.length, upcoming, past };
  }, [data?.sessions, error]);

  // Build DaySchedule array for WeeklyCalendarView
  const calendarDays = useMemo(() => {
    if (error || !startDate || !endDate) return [];
    const days: DaySchedule[] = [];
    const [sy, sm, sd] = startDate.split("-").map(Number);
    const [ey, em, ed] = endDate.split("-").map(Number);
    const start = new Date(sy, sm - 1, sd);
    const end = new Date(ey, em - 1, ed);

    const todayStr = getLocalDateKey(new Date());

    const dayNames = [
      "Sunday",
      "Monday",
      "Tuesday",
      "Wednesday",
      "Thursday",
      "Friday",
      "Saturday",
    ];
    const shortNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

    const curr = new Date(start);
    let safetyCount = 0;
    while (curr <= end && safetyCount < 31) {
      const dateKey = getLocalDateKey(curr);
      const dow = curr.getDay();
      const displayDate = `${String(curr.getDate()).padStart(2, "0")}/${String(
        curr.getMonth() + 1
      ).padStart(2, "0")}`;

      // Sessions for this day
      const daySessions = displayedSessions
        .filter((s) => getLocalDateKey(s.startTime) === dateKey)
        .sort(
          (a, b) =>
            new Date(a.startTime).getTime() - new Date(b.startTime).getTime()
        );

      // Day-offs on this day
      const dayOffs = (error ? [] : data?.dayOffs || []).filter((off) => {
        if (!off.offDate) return false;
        return getLocalDateKey(off.offDate) === dateKey;
      });

      days.push({
        date: dateKey,
        dayName: dayNames[dow],
        shortName: shortNames[dow],
        displayDate,
        isToday: dateKey === todayStr,
        sessions: daySessions,
        dayOffs,
      });

      curr.setDate(curr.getDate() + 1);
      safetyCount++;
    }

    return days;
  }, [startDate, endDate, displayedSessions, data?.dayOffs]);

  // Formatter for table view
  const formatSessionTime = (startTime: string, endTime: string) => {
    try {
      const s = new Date(startTime);
      const e = new Date(endTime);
      const timeStr = `${s.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })} - ${e.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      })}`;
      const dateStr = s.toLocaleDateString("vi-VN", {
        weekday: "short",
        day: "2-digit",
        month: "2-digit",
      });
      return { timeStr, dateStr };
    } catch {
      return { timeStr: "", dateStr: "" };
    }
  };

  const getStatusBadge = (status: string, isPast: boolean) => {
    switch (status) {
      case "COMPLETED":
        return {
          bg: "bg-blue-500/10 text-blue-400 border-blue-500/25",
          text: "Completed",
        };
      case "SCHEDULED":
        return isPast
          ? {
              bg: "bg-zinc-800 text-zinc-400 border-zinc-700/60",
              text: "Past",
            }
          : {
              bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/25",
              text: "Upcoming",
            };
      case "RESCHEDULED":
        return {
          bg: "bg-amber-500/10 text-amber-400 border-amber-500/25",
          text: "Rescheduled",
        };
      case "CANCELLED":
        return {
          bg: "bg-rose-500/10 text-rose-400 border-rose-500/25",
          text: "Cancelled",
        };
      default:
        return {
          bg: "bg-zinc-800 text-zinc-300 border-zinc-700",
          text: status,
        };
    }
  };

  // Helper date range label
  const formattedRangeLabel = useMemo(() => {
    try {
      const [sy, sm, sd] = startDate.split("-").map(Number);
      const [ey, em, ed] = endDate.split("-").map(Number);
      const s = new Date(sy, sm - 1, sd);
      const e = new Date(ey, em - 1, ed);
      return `${s.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
      })} - ${e.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      })}`;
    } catch {
      return `${startDate} - ${endDate}`;
    }
  }, [startDate, endDate]);

  if (isForbidden) {
    return (
      <div className="bg-[#131b2e] border border-red-500/30 rounded-2xl p-10 sm:p-14 text-center text-zinc-100 flex flex-col items-center justify-center gap-4 max-w-xl mx-auto my-12 animate-fade-in shadow-2xl">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-400">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h3 className="text-lg font-black text-white">You do not have permission to access this page</h3>
          <p className="text-xs text-zinc-400 leading-relaxed max-w-md">
            {error?.response?.data?.message ||
              error?.message ||
              "Trainer schedule lookup is restricted to Managers and Administrators."}
          </p>
        </div>
        <div className="flex items-center gap-3 pt-3">
          <Link
            href="/admin/dashboard"
            className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-xl transition cursor-pointer"
          >
            Back to Dashboard
          </Link>
          <button
            onClick={() => mutate()}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black rounded-xl transition cursor-pointer"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-zinc-100">
      {refreshTarget && createPortal(
            <button
              onClick={handleRefresh}
              disabled={isRefreshing || isLoading}
              className="refresh-data-button flex items-center gap-1.5 px-3 py-1.5 bg-[#090d14] hover:bg-white/[0.05] text-zinc-300 hover:text-white text-xs font-medium rounded-lg border border-white/[0.08] transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isRefreshing ? "animate-spin" : ""
                }`}
              />
              <span>Refresh</span>
            </button>
      , refreshTarget)}
      {/* 1. TOP TOOLBAR & CONTROLS */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-3.5 shadow-xs space-y-3">
        {/* Row 1: Week Navigator & Quick Counts & Refresh */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          {/* Week Navigation */}
          <div className="flex items-center gap-2">
            <div className="flex items-center bg-[#090d14] border border-white/[0.08] rounded-lg p-0.5">
              <button
                onClick={() => handleShiftWeek(-1)}
                className="p-1.5 rounded-md hover:bg-white/[0.05] text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Previous Week"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => handleApplyPreset("THIS_WEEK")}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors cursor-pointer ${
                  activePreset === "THIS_WEEK"
                    ? "bg-white/[0.1] text-white"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                This Week
              </button>
              <button
                onClick={() => handleShiftWeek(1)}
                className="p-1.5 rounded-md hover:bg-white/[0.05] text-zinc-400 hover:text-white transition-colors cursor-pointer"
                title="Next Week"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <span className="text-xs font-semibold text-white px-3 py-1.5 rounded-lg bg-[#090d14] border border-white/[0.08] tabular-nums">
              {formattedRangeLabel}
            </span>
          </div>

          {/* Quick Stats Badges & Refresh */}
          <div className="flex items-center gap-2">
            {/* Quick counters */}
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="px-2.5 py-1 rounded-lg bg-[#090d14] border border-white/[0.08] text-zinc-300 tabular-nums">
                Total: <span className="text-white font-medium">{timingCounts.all} sessions</span>
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 tabular-nums font-medium">
                Upcoming: {timingCounts.upcoming}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-400 tabular-nums">
                Past: {timingCounts.past}
              </span>
            </div>


          </div>
        </div>

        {/* Row 2: Filters & Search */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5 pt-2 border-t border-white/[0.07]">
          {/* Trainer Filter */}
          <div className="flex items-center gap-2 px-3 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg">
            <Award className="w-4 h-4 text-zinc-400 shrink-0" />
            <select
              value={selectedTrainerId || "ALL"}
              onChange={(e) =>
                setSelectedTrainerId(
                  e.target.value === "ALL" ? null : e.target.value
                )
              }
              className="bg-transparent border-none text-xs text-white focus:outline-none font-medium w-full cursor-pointer"
            >
              <option value="ALL" className="bg-[#111622]">
                All Personal Trainers
              </option>
              {(cachedTrainers.length > 0
                ? cachedTrainers
                : data?.trainerWorkloads || []
              ).map((tw) => (
                <option
                  key={tw.trainerId}
                  value={tw.trainerId}
                  className="bg-[#111622]"
                >
                  PT {cleanTrainerName(tw.fullName)} ({tw.sessionCount} sessions)
                </option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div className="flex items-center gap-2 px-3 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg">
            <CheckCircle2 className="w-4 h-4 text-zinc-400 shrink-0" />
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="bg-transparent border-none text-xs text-white focus:outline-none font-medium w-full cursor-pointer"
            >
              <option value="ALL" className="bg-[#111622]">
                All Statuses
              </option>
              <option value="SCHEDULED" className="bg-[#111622]">
                Upcoming
              </option>
              <option value="COMPLETED" className="bg-[#111622]">
                Completed
              </option>
              <option value="RESCHEDULED" className="bg-[#111622]">
                Rescheduled
              </option>
              <option value="CANCELLED" className="bg-[#111622]">
                Cancelled
              </option>
            </select>
          </div>

          {/* Time Slot Filter */}
          <div className="flex items-center gap-2 px-3 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg">
            <Clock className="w-4 h-4 text-zinc-400 shrink-0" />
            <select
              value={timeSlotFilter}
              onChange={(e) => setTimeSlotFilter(e.target.value as TimeSlotFilter)}
              className="bg-transparent border-none text-xs text-white focus:outline-none font-medium w-full cursor-pointer"
            >
              <option value="ALL" className="bg-[#111622]">
                All Shifts
              </option>
              <option value="MORNING" className="bg-[#111622]">
                Morning (06:00 - 12:00)
              </option>
              <option value="AFTERNOON" className="bg-[#111622]">
                Afternoon (12:00 - 17:00)
              </option>
              <option value="EVENING" className="bg-[#111622]">
                Evening (17:00 - 22:00)
              </option>
            </select>
          </div>

          {/* Search Input */}
          <div className="flex items-center gap-2 px-3 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg">
            <Search className="w-4 h-4 text-zinc-500 shrink-0" />
            <input
              type="text"
              placeholder="Search trainer, member, package..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="bg-transparent border-none text-xs text-white placeholder-zinc-500 focus:outline-none font-normal w-full"
            />
          </div>
        </div>

        {/* Row 3: Timing Tabs & View Mode */}
        <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-white/[0.07]">
          {/* Timing filter tabs */}
          <div className="flex items-center gap-1 bg-[#090d14] p-1 rounded-lg border border-white/[0.08] text-xs">
            <button
              onClick={() => setTimingFilter("ALL")}
              className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                timingFilter === "ALL"
                  ? "bg-white/[0.1] text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              All ({timingCounts.all})
            </button>
            <button
              onClick={() => setTimingFilter("UPCOMING")}
              className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                timingFilter === "UPCOMING"
                  ? "bg-emerald-500/15 text-emerald-300 border border-emerald-500/30"
                  : "text-zinc-400 hover:text-emerald-400"
              }`}
            >
              <span>Upcoming ({timingCounts.upcoming})</span>
            </button>
            <button
              onClick={() => setTimingFilter("PAST")}
              className={`px-3 py-1 rounded-md font-medium transition-colors cursor-pointer flex items-center gap-1.5 ${
                timingFilter === "PAST"
                  ? "bg-white/[0.1] text-zinc-200"
                  : "text-zinc-400 hover:text-zinc-300"
              }`}
            >
              <span>Past ({timingCounts.past})</span>
            </button>
          </div>

          {/* View Mode: Calendar vs Table */}
          <div className="flex items-center gap-1 bg-[#090d14] border border-white/[0.08] rounded-lg p-1 text-xs">
            <button
              onClick={() => setViewMode("calendar")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                viewMode === "calendar"
                  ? "bg-white/[0.1] text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <CalendarDays className="w-3.5 h-3.5" />
              <span>Weekly Calendar</span>
            </button>
            <button
              onClick={() => setViewMode("table")}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-md font-medium transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-white/[0.1] text-white"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              <List className="w-3.5 h-3.5" />
              <span>List View</span>
            </button>
          </div>
        </div>
      </div>

      {/* ERROR BANNER IF FETCH FAILS */}
      {error && (
        <div className="bg-rose-500/10 border border-rose-500/30 rounded-2xl p-4 flex items-center justify-between gap-3 text-rose-300">
          <div className="flex items-center gap-3">
            <AlertTriangle className="w-5 h-5 text-rose-400 shrink-0" />
            <div>
              <p className="text-sm font-bold text-rose-300">
                Unable to load schedule data
              </p>
              <p className="text-xs text-rose-400/90">
                {error?.response?.data?.message ||
                  error?.message ||
                  "An error occurred connecting to the server or insufficient permissions."}
              </p>
            </div>
          </div>
          <button
            onClick={() => mutate()}
            className="px-3 py-1.5 bg-rose-500 hover:bg-rose-600 text-white text-xs font-bold rounded-xl transition cursor-pointer"
          >
            Try Again
          </button>
        </div>
      )}

      {/* 2. TRAINER DAY-OFF ALERT (IF ANY IN SELECTED PERIOD) */}
      {!error && data?.dayOffs && data.dayOffs.length > 0 && (
        <div className="bg-amber-500/10 border border-amber-500/25 rounded-2xl p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-left">
          <div className="flex items-center gap-3">
            <div className="w-7 h-7 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center shrink-0">
              <AlertTriangle className="w-3.5 h-3.5" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-amber-300">
                Trainer Leave of Absence this Week ({data.dayOffs.length} approved leave requests)
              </h4>
              <p className="text-[11px] text-amber-200/80 mt-0.5">
                {data.dayOffs
                  .map(
                    (d) =>
                      `HLV ${cleanTrainerName(d.trainerName)}${
                        d.offDate ? ` (${d.offDate.split("T")[0]})` : ""
                      }${d.reason ? `: ${d.reason}` : ""}`
                  )
                  .join(" • ")}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 3. MAIN SCHEDULE CONTENT: WEEKLY CALENDAR OR TABLE LIST */}
      {viewMode === "calendar" ? (
        /* PRIMARY VIEW: WEEKLY TIMETABLE CALENDAR */
        <WeeklyCalendarView
          days={calendarDays}
          isLoading={isLoading}
          onSelectSession={(sess) => setSelectedSession(sess)}
          cleanTrainerName={cleanTrainerName}
        />
      ) : (
        /* ALTERNATIVE VIEW: TABLE LIST */
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm text-left">
          <div className="p-4 border-b border-zinc-800/80 bg-zinc-950/20 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <List className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-black uppercase text-white tracking-wider">
                Coaching Sessions List ({displayedSessions.length} sessions)
              </h3>
            </div>
          </div>

          {isLoading ? (
            <div className="p-16 text-center text-zinc-400 flex flex-col items-center justify-center gap-3">
              <Loader2 className="w-8 h-8 animate-spin" />
              <p className="text-xs font-bold">Loading coaching sessions...</p>
            </div>
          ) : displayedSessions.length === 0 ? (
            <div className="p-16 text-center text-zinc-400 flex flex-col items-center justify-center gap-2">
              <Inbox className="w-10 h-10 text-zinc-600 mb-1" />
              <p className="text-sm font-bold text-zinc-300">
                No coaching sessions match the current filters.
              </p>
              <p className="text-xs text-zinc-500">
                Try selecting another week or adjusting the trainer filters.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300">
                <thead className="bg-zinc-900/80 text-zinc-400 uppercase tracking-wider text-[10px] font-black border-b border-zinc-800">
                  <tr>
                    <th className="px-4 py-3">Time</th>
                    <th className="px-4 py-3">Trainer</th>
                    <th className="px-4 py-3">Member</th>
                    <th className="px-4 py-3">Package</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-800/60">
                  {displayedSessions.map((sess) => {
                    const { timeStr, dateStr } = formatSessionTime(
                      sess.startTime,
                      sess.endTime
                    );
                    const isPast = isSessionInPast(sess);
                    const badge = getStatusBadge(sess.status, isPast);

                    return (
                      <tr
                        key={sess.sessionId}
                        onClick={() => setSelectedSession(sess)}
                        className={`hover:bg-zinc-850/60 transition-colors cursor-pointer ${
                          isPast ? "opacity-75" : ""
                        }`}
                      >
                        <td className="px-4 py-3 font-semibold text-white whitespace-nowrap">
                          <div>{dateStr}</div>
                          <div className="text-[11px] text-zinc-400 font-mono">
                            {timeStr}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-bold text-zinc-200">
                            HLV {cleanTrainerName(sess.trainer.fullName)}
                          </div>
                          <div className="text-[10px] text-purple-400 font-medium">
                            {sess.trainer.specialization || "Personal Trainer"}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="font-medium text-white">
                            {sess.customer.fullName}
                          </div>
                          {sess.customer.phone && (
                            <div className="text-[10px] text-zinc-500 font-mono">
                              {sess.customer.phone}
                            </div>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <div className="font-medium text-zinc-300 truncate max-w-[180px]">
                            {sess.package?.name || "PT Coaching Package"}
                          </div>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span
                            className={`px-2 py-0.5 rounded text-[10px] font-bold border ${badge.bg}`}
                          >
                            {badge.text}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right whitespace-nowrap">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              setSelectedSession(sess);
                            }}
                            className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
                            title="View session details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* SESSION DETAIL MODAL POPUP */}
      <SessionDetailModal
        session={selectedSession}
        onClose={() => setSelectedSession(null)}
      />
    </div>
  );
}
