"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  History,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ScanFace,
  UserCheck,
  RefreshCw,
  Dumbbell,
  Zap,
  Flame,
  ChevronLeft,
  ChevronRight,
  Filter,
  DoorOpen,
  XCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api-client";

export interface CheckInLogItem {
  chkId: string;
  checkInTime: string;
  checkOutTime: string | null;
  durationMinutes: number | null;
  method: "QR" | "FACE" | "MANUAL" | string;
  status: "SUCCESS" | "EXPIRED" | string;
  gateName: string;
  staffName: string | null;
}

export interface CheckInHistorySummary {
  totalCheckIns: number;
  thisMonthCheckIns: number;
  thisWeekCheckIns: number;
  lastCheckInTime: string | null;
  currentStreakDays: number;
}

export interface CheckInHistoryResponse {
  summary: CheckInHistorySummary;
  logs: CheckInLogItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface CheckInHistoryTabProps {
  onToast?: (msg: string) => void;
  onOpenQrModal?: () => void;
}

export default function CheckInHistoryTab({
  onToast,
  onOpenQrModal,
}: CheckInHistoryTabProps) {
  const [data, setData] = useState<CheckInHistoryResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [method, setMethod] = useState<string>("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [activePreset, setActivePreset] = useState<"all" | "today" | "week" | "month">("all");

  const fetchHistory = useCallback(
    async (isManualRefresh: boolean = false) => {
      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const params: Record<string, string | number> = {
          page,
          limit,
        };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        if (method !== "ALL") params.method = method;
        if (status !== "ALL") params.status = status;

        const res = await api.get<CheckInHistoryResponse>(
          "/api/check-in/history",
          { params }
        );
        setData(res);
        if (isManualRefresh && onToast) {
          onToast("Check-in history updated successfully");
        }
      } catch (err: any) {
        console.error("Failed to load check-in history:", err);
        setError(
          err?.message || "Unable to load check-in history. Please try again later."
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [page, limit, startDate, endDate, method, status, onToast]
  );

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Quick preset filter selection
  const handleSelectPreset = (preset: "all" | "today" | "week" | "month") => {
    setActivePreset(preset);
    setPage(1);

    const now = new Date();
    const toISODate = (d: Date) => d.toISOString().split("T")[0];

    if (preset === "all") {
      setStartDate("");
      setEndDate("");
    } else if (preset === "today") {
      const todayStr = toISODate(now);
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === "week") {
      const currentDay = now.getDay();
      const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
      const monday = new Date(now);
      monday.setDate(now.getDate() + diffToMonday);
      setStartDate(toISODate(monday));
      setEndDate(toISODate(now));
    } else if (preset === "month") {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(toISODate(firstDay));
      setEndDate(toISODate(now));
    }
  };

  const handleResetFilters = () => {
    setStartDate("");
    setEndDate("");
    setMethod("ALL");
    setStatus("ALL");
    setActivePreset("all");
    setPage(1);
  };

  // Friendly date formatting
  const formatFriendlyDate = (isoString?: string | null) => {
    if (!isoString) return { dateStr: "--", dayOfWeek: "", timeStr: "--", isToday: false };
    try {
      const d = new Date(isoString);
      const now = new Date();
      const isToday =
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear();

      const days = [
        "Sunday",
        "Monday",
        "Tuesday",
        "Wednesday",
        "Thursday",
        "Friday",
        "Saturday",
      ];
      const dayOfWeek = days[d.getDay()];

      const dateStr = d.toLocaleDateString("en-US", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

      const timeStr = d.toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      return { dateStr, dayOfWeek, timeStr, isToday };
    } catch {
      return { dateStr: isoString, dayOfWeek: "", timeStr: "", isToday: false };
    }
  };

  const formatDuration = (mins?: number | null) => {
    if (!mins || mins <= 0) return "--";
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    if (hours > 0) {
      return `${hours}h ${remainingMins > 0 ? `${remainingMins}m` : ""}`;
    }
    return `${mins} mins`;
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Quick Action */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-5 sm:p-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <History className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight">
                Check-in History
              </h3>
            </div>
            <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
              Detailed log of your gym visits, entry/exit timestamps, check-in gates,
              and verification status across OmniGym facilities.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fetchHistory(true)}
              disabled={isLoading || isRefreshing}
              className="px-3.5 py-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer border border-white/[0.08]"
              title="Refresh data"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isRefreshing ? "animate-spin text-emerald-400" : ""
                }`}
              />
              <span>Refresh</span>
            </button>

            {onOpenQrModal && (
              <button
                type="button"
                onClick={onOpenQrModal}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Open Check-in QR</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Total Check-ins */}
        <div className="p-4 rounded-xl bg-[#111622] border border-white/[0.07] relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Total Visits</span>
            <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Dumbbell className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
              {data?.summary?.totalCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-500 font-medium">sessions</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            All-time workout history
          </p>
        </div>

        {/* This Month */}
        <div className="p-4 rounded-xl bg-[#111622] border border-white/[0.07] relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>This Month</span>
            <div className="p-1.5 rounded-md bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
              {data?.summary?.thisMonthCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-500 font-medium">sessions</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 tabular-nums">
            {new Date().toLocaleString("en-US", { month: "long", year: "numeric" })}
          </p>
        </div>

        {/* This Week */}
        <div className="p-4 rounded-xl bg-[#111622] border border-white/[0.07] relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>This Week</span>
            <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
              {data?.summary?.thisWeekCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-500 font-medium">sessions</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            Maintain 3-5 sessions/week
          </p>
        </div>

        {/* Current Streak */}
        <div className="p-4 rounded-xl bg-[#111622] border border-white/[0.07] relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Current Streak</span>
            <div className="p-1.5 rounded-md bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
              {data?.summary?.currentStreakDays ?? 0}
            </span>
            <span className="text-xs text-zinc-500 font-medium">days</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 truncate tabular-nums">
            {data?.summary?.lastCheckInTime
              ? `Latest: ${
                  formatFriendlyDate(data.summary.lastCheckInTime).dateStr
                }`
              : "No visits yet"}
          </p>
        </div>
      </div>

      {/* 3. Filter Bar */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#111622] border border-white/[0.07] space-y-4">
        {/* Row 1: Filter Title & Quick Preset Tabs */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
            <Filter className="w-3.5 h-3.5 text-emerald-400" />
            <span>Search Filters</span>
          </div>

          {/* Quick preset tabs */}
          <div className="flex items-center gap-1 bg-[#090d14] p-1 rounded-lg border border-white/[0.08]">
            <button
              type="button"
              onClick={() => handleSelectPreset("all")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                activePreset === "all"
                  ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset("today")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                activePreset === "today"
                  ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset("week")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                activePreset === "week"
                  ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              This Week
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset("month")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                activePreset === "month"
                  ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              This Month
            </button>
          </div>

          {(startDate || endDate || method !== "ALL" || status !== "ALL") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer font-medium transition"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Clear Filters</span>
            </button>
          )}
        </div>

        {/* Row 2: Date Pickers & Attributes */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Start Date */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1 font-medium">
              Start Date
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setActivePreset("all");
                setPage(1);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 transition cursor-pointer"
            />
          </div>

          {/* End Date */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1 font-medium">
              End Date
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setActivePreset("all");
                setPage(1);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 transition cursor-pointer"
            />
          </div>

          {/* Verification Method */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1 font-medium">
              Method
            </label>
            <select
              value={method}
              onChange={(e) => {
                setMethod(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 transition cursor-pointer"
            >
              <option value="ALL">All Methods</option>
              <option value="QR">QR Code</option>
              <option value="FACE">Face ID Recognition</option>
              <option value="MANUAL">Front Desk (Manual)</option>
            </select>
          </div>

          {/* Check-in Status */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1 font-medium">
              Status
            </label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 transition cursor-pointer"
            >
              <option value="ALL">All Statuses</option>
              <option value="SUCCESS">Valid (SUCCESS)</option>
              <option value="EXPIRED">Invalid / Expired</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Detailed Check-in History Table */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl overflow-hidden">
        {/* List Header */}
        <div className="p-4 sm:p-5 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DoorOpen className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-white tracking-wide">
              Gym Attendance Log
            </h4>
            {data?.pagination?.total !== undefined && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 tabular-nums">
                {data.pagination.total} visits
              </span>
            )}
          </div>
        </div>

        {/* Content State */}
        {isLoading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-zinc-400">Loading check-in history...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
            <p className="text-xs text-red-300">{error}</p>
            <button
              onClick={() => fetchHistory(false)}
              className="px-4 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-medium hover:bg-red-500/20 transition cursor-pointer"
            >
              Try Again
            </button>
          </div>
        ) : !data || data.logs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-400 flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h5 className="text-sm font-semibold text-white">
              No Check-in Records Found
            </h5>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
              No check-in entries matched your active filters. Present your digital QR code
              upon arriving at the gym to log your workout sessions!
            </p>
            {onOpenQrModal && (
              <button
                type="button"
                onClick={onOpenQrModal}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                <QrCode className="w-4 h-4" />
                <span>View Member Card & QR</span>
              </button>
            )}
          </div>
        ) : (
          <>
            {/* Mobile View (< 768px): Responsive Cards */}
            <div className="block md:hidden divide-y divide-white/[0.06]">
              {data.logs.map((log) => {
                const checkInTimeFormatted = formatFriendlyDate(log.checkInTime);
                const checkOutTimeFormatted = log.checkOutTime
                  ? formatFriendlyDate(log.checkOutTime)
                  : null;

                return (
                  <div key={log.chkId} className="p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                          <Calendar className="w-4 h-4" />
                        </div>
                        <div>
                          <div className="flex items-center gap-1.5">
                            <p className="font-semibold text-white text-xs tabular-nums">
                              {checkInTimeFormatted.dateStr}
                            </p>
                            {checkInTimeFormatted.isToday && (
                              <span className="px-1.5 py-0.2 rounded text-[9px] font-medium uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                                Today
                              </span>
                            )}
                          </div>
                          <p className="text-[11px] text-zinc-400">
                            {checkInTimeFormatted.dayOfWeek}
                          </p>
                        </div>
                      </div>
                      <div>
                        {log.status === "SUCCESS" ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span>Valid</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-red-500/10 text-red-400 border border-red-500/20">
                            <AlertCircle className="w-3 h-3 text-red-400 shrink-0" />
                            <span>Invalid</span>
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2 bg-[#090d14] p-2.5 rounded-lg border border-white/[0.04] text-xs">
                      <div>
                        <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Check-in</span>
                        <span className="text-emerald-400 font-medium tabular-nums">{checkInTimeFormatted.timeStr}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Check-out</span>
                        {checkOutTimeFormatted ? (
                          <span className="text-zinc-200 font-medium tabular-nums">{checkOutTimeFormatted.timeStr}</span>
                        ) : (
                          <span className="text-sky-400 text-[11px] font-medium">In gym</span>
                        )}
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Duration</span>
                        <span className="text-zinc-300 tabular-nums">{formatDuration(log.durationMinutes)}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-zinc-500 uppercase font-semibold block">Method</span>
                        <span className="text-zinc-300">
                          {log.method === "QR" ? "QR Code" : log.method === "FACE" ? "Face ID" : "Manual"}
                        </span>
                      </div>
                    </div>

                    <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
                      <DoorOpen className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>{log.gateName}{log.staffName ? ` • Staff: ${log.staffName}` : ""}</span>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Desktop Table View (>= 768px) */}
            <div className="hidden md:block overflow-x-auto w-full">
              <table className="w-full text-left border-collapse min-w-[880px]">
              <thead>
                <tr className="bg-[#090d14] text-[11px] font-medium uppercase tracking-wider text-zinc-400 border-b border-white/[0.08]">
                  <th className="py-3 px-4 whitespace-nowrap min-w-[170px]">Visit Date</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[110px]">Check-in Time</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[140px]">Check-out Time</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[100px]">Duration</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[210px]">Gate / Counter</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[110px]">Method</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[110px] text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {data.logs.map((log) => {
                  const checkInTimeFormatted = formatFriendlyDate(
                    log.checkInTime
                  );
                  const checkOutTimeFormatted = log.checkOutTime
                    ? formatFriendlyDate(log.checkOutTime)
                    : null;

                  return (
                    <tr
                      key={log.chkId}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      {/* Visit Date */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-medium text-white">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-white whitespace-nowrap tabular-nums">
                                {checkInTimeFormatted.dateStr}
                              </p>
                              {checkInTimeFormatted.isToday && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-medium uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                  Today
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-400 mt-0.5 whitespace-nowrap">
                              {checkInTimeFormatted.dayOfWeek}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Check-in Time */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-medium text-emerald-400 tabular-nums">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <Clock className="w-3.5 h-3.5 text-emerald-500/80 shrink-0" />
                          {checkInTimeFormatted.timeStr}
                        </span>
                      </td>

                      {/* Check-out Time */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-zinc-300 tabular-nums">
                        {checkOutTimeFormatted ? (
                          <span className="inline-flex items-center gap-1.5 text-zinc-200 font-medium whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            {checkOutTimeFormatted.timeStr}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium text-sky-400 bg-sky-500/10 border border-sky-500/20 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse shrink-0" />
                            Currently in gym
                          </span>
                        )}
                      </td>

                      {/* Duration */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-zinc-300 tabular-nums">
                        <span className="px-2 py-0.5 rounded-md bg-[#090d14] border border-white/[0.08] text-[11px] text-zinc-200 font-medium whitespace-nowrap">
                          {formatDuration(log.durationMinutes)}
                        </span>
                      </td>

                      {/* Gate / Counter */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-zinc-300">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                            <DoorOpen className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium text-white whitespace-nowrap">
                              {log.gateName}
                            </span>
                            {log.staffName ? (
                              <span className="text-[11px] text-zinc-400 mt-0.5 whitespace-nowrap">
                                Attended by: {log.staffName}
                              </span>
                            ) : (
                              <span className="text-[10px] text-zinc-500 mt-0.5 whitespace-nowrap">
                                Automated Turnstile Gate
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Method */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {log.method === "QR" && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                            <QrCode className="w-3.5 h-3.5 shrink-0" />
                            <span>QR Code</span>
                          </span>
                        )}
                        {log.method === "FACE" && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
                            <ScanFace className="w-3.5 h-3.5 shrink-0" />
                            <span>Face ID</span>
                          </span>
                        )}
                        {log.method === "MANUAL" && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20 whitespace-nowrap">
                            <UserCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>Manual</span>
                          </span>
                        )}
                        {log.method !== "QR" &&
                          log.method !== "FACE" &&
                          log.method !== "MANUAL" && (
                            <span className="text-zinc-400 text-xs whitespace-nowrap">
                              {log.method}
                            </span>
                          )}
                      </td>

                      {/* Verification Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        {log.status === "SUCCESS" ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Valid</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-500/10 text-red-400 border border-red-500/20 whitespace-nowrap">
                            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                            <span>Invalid</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
        )}

        {/* Pagination Footer */}
        {data && data.pagination.totalPages > 1 && (
          <div className="p-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400 bg-[#090d14]">
            <span className="tabular-nums">
              Showing page <strong className="text-white">{data.pagination.page}</strong> /{" "}
              {data.pagination.totalPages} ({data.pagination.total} total visits)
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || isLoading}
                className="p-1.5 rounded-lg bg-[#111622] hover:bg-white/[0.06] disabled:opacity-40 text-zinc-300 transition cursor-pointer border border-white/[0.08]"
                title="Previous page"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums px-2.5 py-1 rounded-lg bg-[#111622] text-white border border-white/[0.08] text-xs font-medium">
                {page}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                }
                disabled={page >= data.pagination.totalPages || isLoading}
                className="p-1.5 rounded-lg bg-[#111622] hover:bg-white/[0.06] disabled:opacity-40 text-zinc-300 transition cursor-pointer border border-white/[0.08]"
                title="Next page"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
