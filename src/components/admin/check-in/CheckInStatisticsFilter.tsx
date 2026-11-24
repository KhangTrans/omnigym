"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  Filter,
  RotateCcw,
  Check,
  Clock,
  QrCode,
  UserCheck,
  CheckCircle2,
  ShieldAlert,
  X,
  CalendarDays,
} from "lucide-react";
import { CheckInFilterState } from "./types";

interface CheckInStatisticsFilterProps {
  filters: CheckInFilterState;
  onChange: (filters: CheckInFilterState) => void;
  onRefresh: () => void;
  loading?: boolean;
}

const PRESET_OPTIONS: { label: string; value: CheckInFilterState["timeRange"] }[] = [
  { label: "Today", value: "TODAY" },
  { label: "Last 7 Days", value: "LAST_7_DAYS" },
  { label: "Last 30 Days", value: "LAST_30_DAYS" },
  { label: "This Month", value: "THIS_MONTH" },
  { label: "Last Month", value: "LAST_MONTH" },
  { label: "Custom Range", value: "CUSTOM" },
];

export function CheckInStatisticsFilter({
  filters,
  onChange,
  onRefresh,
  loading,
}: CheckInStatisticsFilterProps) {
  // Helper formats today and days ago to YYYY-MM-DD
  const formatYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const todayStr = formatYMD(new Date());
  const defaultPast7 = new Date();
  defaultPast7.setDate(defaultPast7.getDate() - 6);
  const defaultPast7Str = formatYMD(defaultPast7);

  const [localStartDate, setLocalStartDate] = useState(
    filters.startDate || defaultPast7Str
  );
  const [localEndDate, setLocalEndDate] = useState(
    filters.endDate || todayStr
  );

  useEffect(() => {
    if (filters.startDate) setLocalStartDate(filters.startDate);
    if (filters.endDate) setLocalEndDate(filters.endDate);
  }, [filters.startDate, filters.endDate]);

  const handlePresetSelect = (preset: CheckInFilterState["timeRange"]) => {
    if (preset === "CUSTOM") {
      const s = localStartDate || defaultPast7Str;
      const e = localEndDate || todayStr;
      onChange({
        ...filters,
        timeRange: "CUSTOM",
        startDate: s,
        endDate: e,
        specificDate: undefined,
      });
    } else {
      onChange({
        ...filters,
        timeRange: preset,
        startDate: "",
        endDate: "",
        specificDate: undefined,
      });
    }
  };

  const handleApplyCustomDates = () => {
    const s = localStartDate || defaultPast7Str;
    const e = localEndDate || todayStr;
    if (s > e) {
      alert("Start date cannot be after end date.");
      return;
    }
    onChange({
      ...filters,
      timeRange: "CUSTOM",
      startDate: s,
      endDate: e,
      specificDate: undefined,
    });
  };

  const handleSpecificDateSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    onChange({
      ...filters,
      specificDate: val || undefined,
    });
  };

  const handleClearSpecificDate = () => {
    onChange({
      ...filters,
      specificDate: undefined,
    });
  };

  const handleMethodChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({
      ...filters,
      method: e.target.value as any,
    });
  };

  const handleStatusChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({
      ...filters,
      status: e.target.value as any,
    });
  };

  const handleReset = () => {
    setLocalStartDate(defaultPast7Str);
    setLocalEndDate(todayStr);
    onChange({
      timeRange: "LAST_30_DAYS",
      startDate: "",
      endDate: "",
      specificDate: undefined,
      method: "ALL",
      status: "ALL",
    });
  };

  return (
    <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl space-y-4">
      {/* Top row: Preset pills + Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-zinc-300 uppercase tracking-wider shrink-0">
            <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Time Range:</span>
          </div>

          <div className="flex items-center gap-1 bg-[#090d14] border border-white/[0.08] p-1 rounded-lg overflow-x-auto no-scrollbar max-w-full">
            {PRESET_OPTIONS.map((opt) => {
              const isActive =
                filters.timeRange === opt.value && !filters.specificDate;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handlePresetSelect(opt.value)}
                  className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-white/[0.08] text-white border border-white/10"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Refresh & Reset Controls */}
        <div className="flex items-center gap-2 self-end md:self-auto shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="refresh-data-button h-8 px-3 rounded-lg text-xs font-medium bg-[#090d14] border border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.06] transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Refresh statistics"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Refresh</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="h-8 px-2.5 rounded-lg text-xs font-medium bg-[#090d14] border border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.06] transition-colors cursor-pointer"
            title="Reset filters to default"
          >
            Reset
          </button>
        </div>
      </div>

      {/* Specific Date Active Pill Alert */}
      {filters.specificDate && (
        <div className="flex items-center justify-between gap-2 px-3 py-2 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-300 text-xs">
          <div className="flex items-center gap-2">
            <CalendarDays className="w-4 h-4 text-amber-400 shrink-0" />
            <span>
              Viewing 24-hour traffic density for:{" "}
              <strong className="text-white font-mono">{filters.specificDate}</strong>
            </span>
          </div>
          <button
            type="button"
            onClick={handleClearSpecificDate}
            className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/20 hover:bg-amber-500/30 text-amber-200 text-[11px] font-medium cursor-pointer transition-colors"
          >
            <X className="w-3 h-3" />
            <span>Clear filter</span>
          </button>
        </div>
      )}

      {/* Bottom controls: Responsive Grid for Date range & Dropdown filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-white/[0.08]">
        {/* Date Selector Area (Spans 2 columns on tablet/desktop) */}
        <div className="sm:col-span-2">
          {filters.timeRange === "CUSTOM" && !filters.specificDate ? (
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 bg-[#090d14] p-1.5 rounded-lg border border-white/[0.08]">
              <div className="flex items-center gap-2 flex-1">
                <input
                  type="date"
                  value={localStartDate}
                  onChange={(e) => setLocalStartDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md bg-[#111622] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-white/25"
                />
                <span className="text-zinc-500 text-xs shrink-0">to</span>
                <input
                  type="date"
                  value={localEndDate}
                  onChange={(e) => setLocalEndDate(e.target.value)}
                  className="w-full px-2.5 py-1.5 rounded-md bg-[#111622] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-white/25"
                />
              </div>
              <button
                type="button"
                onClick={handleApplyCustomDates}
                className="px-3.5 py-1.5 rounded-md bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold cursor-pointer transition-colors shrink-0 shadow-xs"
              >
                Apply
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2 bg-[#090d14] p-1.5 rounded-lg border border-white/[0.08]">
              <span className="text-xs text-zinc-400 pl-1 shrink-0 flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                Inspect Date:
              </span>
              <input
                type="date"
                value={filters.specificDate || ""}
                onChange={handleSpecificDateSelect}
                className="flex-1 px-2.5 py-1 rounded-md bg-[#111622] border border-white/[0.08] text-xs text-white focus:outline-none focus:border-white/25"
                placeholder="Select date..."
                title="Select a specific date to view 24-hour hourly density"
              />
            </div>
          )}
        </div>

        {/* Method filter (QR & MANUAL only - FACE removed) */}
        <div>
          <div className="relative">
            <select
              value={filters.method}
              onChange={handleMethodChange}
              className="w-full px-3 py-2 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs text-zinc-200 focus:outline-none focus:border-white/25 cursor-pointer appearance-none"
            >
              <option value="ALL">All Methods</option>
              <option value="QR">Dynamic QR Code</option>
              <option value="MANUAL">Manual (Front Desk)</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 text-[10px]">
              ▼
            </div>
          </div>
        </div>

        {/* Status filter (SUCCESS & EXPIRED) */}
        <div>
          <div className="relative">
            <select
              value={filters.status}
              onChange={handleStatusChange}
              className="w-full px-3 py-2 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs text-zinc-200 focus:outline-none focus:border-white/25 cursor-pointer appearance-none"
            >
              <option value="ALL">All Statuses</option>
              <option value="SUCCESS">Valid Only</option>
              <option value="EXPIRED">Expired / Denied Only</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 text-[10px]">
              ▼
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
