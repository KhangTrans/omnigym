"use client";

import React, { useState, useEffect } from "react";
import {
  Calendar,
  RotateCcw,
  Search,
} from "lucide-react";
import { TopTrainersFilterState } from "./types";

interface TopTrainersFilterProps {
  filters: TopTrainersFilterState;
  onChange: (filters: TopTrainersFilterState) => void;
  onRefresh: () => void;
  loading?: boolean;
}

const PRESET_OPTIONS: { label: string; value: TopTrainersFilterState["timeRange"] }[] = [
  { label: "Tháng này", value: "THIS_MONTH" },
  { label: "Tháng trước", value: "LAST_MONTH" },
  { label: "30 ngày qua", value: "LAST_30_DAYS" },
  { label: "7 ngày qua", value: "LAST_7_DAYS" },
  { label: "Năm nay", value: "THIS_YEAR" },
  { label: "Tất cả", value: "ALL_TIME" },
  { label: "Tùy chọn ngày", value: "CUSTOM" },
];

export function TopTrainersFilter({
  filters,
  onChange,
  onRefresh,
  loading,
}: TopTrainersFilterProps) {
  const formatYMD = (d: Date) => {
    const y = d.getFullYear();
    const m = (d.getMonth() + 1).toString().padStart(2, "0");
    const day = d.getDate().toString().padStart(2, "0");
    return `${y}-${m}-${day}`;
  };

  const todayStr = formatYMD(new Date());
  const defaultPast30 = new Date();
  defaultPast30.setDate(defaultPast30.getDate() - 29);
  const defaultPast30Str = formatYMD(defaultPast30);

  const [localStartDate, setLocalStartDate] = useState(
    filters.startDate || defaultPast30Str
  );
  const [localEndDate, setLocalEndDate] = useState(
    filters.endDate || todayStr
  );
  const [localSearch, setLocalSearch] = useState(filters.search || "");

  useEffect(() => {
    if (filters.startDate) setLocalStartDate(filters.startDate);
    if (filters.endDate) setLocalEndDate(filters.endDate);
    if (filters.search !== undefined) setLocalSearch(filters.search);
  }, [filters.startDate, filters.endDate, filters.search]);

  const handlePresetSelect = (preset: TopTrainersFilterState["timeRange"]) => {
    if (preset === "CUSTOM") {
      const s = localStartDate || defaultPast30Str;
      const e = localEndDate || todayStr;
      onChange({
        ...filters,
        timeRange: "CUSTOM",
        startDate: s,
        endDate: e,
      });
    } else {
      onChange({
        ...filters,
        timeRange: preset,
        startDate: undefined,
        endDate: undefined,
      });
    }
  };

  const handleApplyCustomDates = () => {
    const s = localStartDate || defaultPast30Str;
    const e = localEndDate || todayStr;
    if (s > e) {
      alert("Ngày bắt đầu không được lớn hơn ngày kết thúc.");
      return;
    }
    onChange({
      ...filters,
      timeRange: "CUSTOM",
      startDate: s,
      endDate: e,
    });
  };

  const handleTierChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({
      ...filters,
      tier: e.target.value,
    });
  };

  const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    onChange({
      ...filters,
      sortBy: e.target.value,
    });
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onChange({
      ...filters,
      search: localSearch.trim() || undefined,
    });
  };

  const handleReset = () => {
    setLocalStartDate(defaultPast30Str);
    setLocalEndDate(todayStr);
    setLocalSearch("");
    onChange({
      timeRange: "THIS_MONTH",
      tier: "ALL",
      sortBy: "OPS",
      search: undefined,
      startDate: undefined,
      endDate: undefined,
    });
  };

  return (
    <div className="p-4 sm:p-5 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm shadow-xl space-y-4">
      {/* Top row: Preset pills + Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2 sm:gap-3">
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 uppercase tracking-wider shrink-0">
            <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Kỳ xếp hạng:</span>
          </div>

          <div className="flex items-center gap-1 bg-[#070e1b] border border-[#1a2538] p-1 rounded-xl overflow-x-auto no-scrollbar max-w-full">
            {PRESET_OPTIONS.map((opt) => {
              const isActive = filters.timeRange === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handlePresetSelect(opt.value)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
                    isActive
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                      : "text-slate-400 hover:text-white hover:bg-slate-800/50"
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
            className="h-8 px-3 rounded-xl text-xs font-medium bg-[#070e1b] border border-[#1a2538] text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Làm mới bảng xếp hạng"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="h-8 px-2.5 rounded-xl text-xs font-medium bg-[#070e1b] border border-[#1a2538] text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Đặt lại bộ lọc về mặc định"
          >
            Đặt lại
          </button>
        </div>
      </div>

      {/* Bottom controls: Search, Tier, SortBy, and Custom Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#1a2438]">
        {/* Search by name/specialization */}
        <div>
          <form onSubmit={handleSearchSubmit} className="relative">
            <input
              type="text"
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              placeholder="Tìm HLV hoặc chuyên môn..."
              className="w-full pl-9 pr-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
          </form>
        </div>

        {/* Tier filter */}
        <div>
          <div className="relative">
            <select
              value={filters.tier || "ALL"}
              onChange={handleTierChange}
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 cursor-pointer appearance-none"
            >
              <option value="ALL">Tất cả cấp bậc</option>
              <option value="JUNIOR">Junior PT</option>
              <option value="SENIOR">Senior PT</option>
              <option value="MASTER">Master PT</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 text-[10px]">
              ▼
            </div>
          </div>
        </div>

        {/* Sort by */}
        <div>
          <div className="relative">
            <select
              value={filters.sortBy || "OPS"}
              onChange={handleSortChange}
              className="w-full px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 cursor-pointer appearance-none"
            >
              <option value="OPS">Sắp xếp: Điểm tổng hợp (OPS)</option>
              <option value="REVENUE">Sắp xếp: Doanh thu PT cao nhất</option>
              <option value="HOURS">Sắp xếp: Giờ dạy nhiều nhất</option>
              <option value="RATING">Sắp xếp: Đánh giá cao nhất</option>
            </select>
            <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 text-[10px]">
              ▼
            </div>
          </div>
        </div>

        {/* Custom date range (if CUSTOM is selected) */}
        <div>
          {filters.timeRange === "CUSTOM" ? (
            <div className="flex items-center gap-1.5 bg-zinc-900/60 p-1 rounded-xl border border-zinc-800">
              <input
                type="date"
                value={localStartDate}
                onChange={(e) => setLocalStartDate(e.target.value)}
                className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <span className="text-zinc-500 text-xs shrink-0">-</span>
              <input
                type="date"
                value={localEndDate}
                onChange={(e) => setLocalEndDate(e.target.value)}
                className="w-full px-2 py-1 rounded-lg bg-zinc-900 border border-zinc-700 text-xs text-white focus:outline-none focus:border-emerald-500"
              />
              <button
                type="button"
                onClick={handleApplyCustomDates}
                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold cursor-pointer transition-colors shrink-0 shadow-md shadow-emerald-500/20"
              >
                Lọc
              </button>
            </div>
          ) : (
            <div className="h-full flex items-center px-3 py-2 rounded-xl bg-zinc-900/30 border border-zinc-800/40 text-xs text-zinc-500 italic">
              Đang áp dụng tiêu chuẩn chuẩn hóa Min-Max OPS
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
