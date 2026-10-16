"use client";

import React, { useState } from "react";
import {
  Calendar,
  Filter,
  RefreshCw,
  Clock,
  Sparkles,
  ArrowRight,
} from "lucide-react";
import { TimeRangePresetType, TotalRevenueFilterState } from "./types";

interface TotalRevenueFilterProps {
  filters: TotalRevenueFilterState;
  onChange: (filters: TotalRevenueFilterState) => void;
  onRefresh: () => void;
  loading?: boolean;
}

const PRESET_OPTIONS: Array<{
  value: TimeRangePresetType;
  label: string;
}> = [
  { value: "TODAY", label: "Hôm nay" },
  { value: "LAST_7_DAYS", label: "7 ngày qua" },
  { value: "LAST_30_DAYS", label: "30 ngày qua" },
  { value: "THIS_MONTH", label: "Tháng này" },
  { value: "LAST_MONTH", label: "Tháng trước" },
  { value: "THIS_QUARTER", label: "Quý này" },
  { value: "THIS_YEAR", label: "Năm nay" },
  { value: "CUSTOM", label: "Tùy chọn" },
];

export function TotalRevenueFilter({
  filters,
  onChange,
  onRefresh,
  loading,
}: TotalRevenueFilterProps) {
  const [customStart, setCustomStart] = useState<string>(filters.startDate || "");
  const [customEnd, setCustomEnd] = useState<string>(filters.endDate || "");

  const handleSelectPreset = (preset: TimeRangePresetType) => {
    if (preset !== "CUSTOM") {
      onChange({
        ...filters,
        timeRange: preset,
      });
    } else {
      onChange({
        ...filters,
        timeRange: "CUSTOM",
        startDate: customStart,
        endDate: customEnd,
      });
    }
  };

  const handleApplyCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customStart) return;
    onChange({
      ...filters,
      timeRange: "CUSTOM",
      startDate: customStart,
      endDate: customEnd,
    });
  };

  return (
    <div className="bg-[#0c1424]/90 border border-[#1a2438] rounded-3xl p-4 sm:p-5 shadow-xl space-y-4">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        {/* Presets Button Group */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
          <div className="flex items-center gap-1.5 p-1 rounded-2xl bg-[#080d19] border border-zinc-800/80 shrink-0">
            {PRESET_OPTIONS.map((opt) => {
              const isActive = filters.timeRange === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelectPreset(opt.value)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                  }`}
                >
                  {opt.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* Action button */}
        <div className="flex items-center gap-2 self-end lg:self-auto shrink-0">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl text-xs font-semibold bg-zinc-900 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin text-emerald-400" : ""}`}
            />
            <span>Làm mới dữ liệu</span>
          </button>
        </div>
      </div>

      {/* Custom Date Range Picker */}
      {filters.timeRange === "CUSTOM" && (
        <form
          onSubmit={handleApplyCustom}
          className="pt-3 border-t border-zinc-800/80 flex flex-wrap items-center gap-3 animate-fade-in text-xs"
        >
          <div className="flex items-center gap-2">
            <span className="text-zinc-400 font-medium">Từ ngày:</span>
            <input
              type="date"
              required
              value={customStart}
              onChange={(e) => setCustomStart(e.target.value)}
              className="bg-[#080d19] border border-zinc-800 rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-emerald-500 text-xs"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="text-zinc-400 font-medium">Đến ngày:</span>
            <input
              type="date"
              value={customEnd}
              onChange={(e) => setCustomEnd(e.target.value)}
              className="bg-[#080d19] border border-zinc-800 rounded-xl px-3 py-1.5 text-white focus:outline-none focus:border-emerald-500 text-xs"
            />
          </div>

          <button
            type="submit"
            className="px-4 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-xl text-xs transition-colors cursor-pointer"
          >
            Áp dụng khoảng ngày
          </button>
        </form>
      )}
    </div>
  );
}
