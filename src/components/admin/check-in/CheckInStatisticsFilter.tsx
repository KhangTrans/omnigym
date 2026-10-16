"use client";

import React, { useState } from "react";
import {
  Calendar,
  Filter,
  RotateCcw,
  Search,
  Check,
  ChevronDown,
  Layers,
  Sparkles,
} from "lucide-react";
import { CheckInFilterState } from "./types";

interface CheckInStatisticsFilterProps {
  filters: CheckInFilterState;
  onChange: (filters: CheckInFilterState) => void;
  onRefresh: () => void;
  loading?: boolean;
}

const PRESET_OPTIONS: { label: string; value: CheckInFilterState["timeRange"] }[] = [
  { label: "Hôm nay", value: "TODAY" },
  { label: "7 ngày qua", value: "LAST_7_DAYS" },
  { label: "30 ngày qua", value: "LAST_30_DAYS" },
  { label: "Tháng này", value: "THIS_MONTH" },
  { label: "Tháng trước", value: "LAST_MONTH" },
  { label: "Tùy chọn ngày", value: "CUSTOM" },
];

export function CheckInStatisticsFilter({
  filters,
  onChange,
  onRefresh,
  loading,
}: CheckInStatisticsFilterProps) {
  const [localStartDate, setLocalStartDate] = useState(filters.startDate || "");
  const [localEndDate, setLocalEndDate] = useState(filters.endDate || "");

  const handlePresetSelect = (preset: CheckInFilterState["timeRange"]) => {
    onChange({
      ...filters,
      timeRange: preset,
      specificDate: undefined,
    });
  };

  const handleApplyCustomDates = () => {
    if (!localStartDate || !localEndDate) return;
    onChange({
      ...filters,
      timeRange: "CUSTOM",
      startDate: localStartDate,
      endDate: localEndDate,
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
    setLocalStartDate("");
    setLocalEndDate("");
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
    <div className="p-4 sm:p-5 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm shadow-xl space-y-4">
      {/* Top row: Preset pills */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          {PRESET_OPTIONS.map((opt) => {
            const isActive =
              filters.timeRange === opt.value && !filters.specificDate;
            return (
              <button
                key={opt.value}
                type="button"
                onClick={() => handlePresetSelect(opt.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  isActive
                    ? "bg-blue-600 text-white shadow-lg shadow-blue-500/25 border border-blue-400"
                    : "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        {/* Refresh & Reset */}
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onRefresh}
            disabled={loading}
            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Làm mới số liệu"
          >
            <RotateCcw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
            <span>Làm mới</span>
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="px-2.5 py-1.5 rounded-xl text-xs text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800 transition-colors cursor-pointer"
            title="Đặt lại bộ lọc"
          >
            Đặt lại
          </button>
        </div>
      </div>

      {/* Bottom row: Custom date pickers and dropdown filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-3 border-t border-[#1a2438]">
        {/* Custom Date Range or Specific Date */}
        <div className="sm:col-span-2 flex flex-wrap items-center gap-2">
          {filters.timeRange === "CUSTOM" ? (
            <div className="flex items-center gap-2 w-full">
              <input
                type="date"
                value={localStartDate}
                onChange={(e) => setLocalStartDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <span className="text-zinc-500 text-xs">đến</span>
              <input
                type="date"
                value={localEndDate}
                onChange={(e) => setLocalEndDate(e.target.value)}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-blue-500"
              />
              <button
                type="button"
                onClick={handleApplyCustomDates}
                className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold cursor-pointer transition-colors shadow-sm"
              >
                Áp dụng
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-2">
              <span className="text-xs text-zinc-400 shrink-0">Xem riêng ngày:</span>
              <input
                type="date"
                value={filters.specificDate || ""}
                onChange={handleSpecificDateSelect}
                className="px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white focus:outline-none focus:border-blue-500"
                title="Chọn một ngày cụ thể để xem chi tiết 24 giờ của ngày đó"
              />
            </div>
          )}
        </div>

        {/* Method filter */}
        <div>
          <select
            value={filters.method}
            onChange={handleMethodChange}
            className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="ALL">Tất cả phương thức</option>
            <option value="QR">Mã QR Động</option>
            <option value="FACE">Nhận diện khuôn mặt</option>
            <option value="MANUAL">Thủ công (Lễ tân)</option>
          </select>
        </div>

        {/* Status filter */}
        <div>
          <select
            value={filters.status}
            onChange={handleStatusChange}
            className="w-full px-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-zinc-200 focus:outline-none focus:border-blue-500 cursor-pointer"
          >
            <option value="ALL">Tất cả trạng thái</option>
            <option value="SUCCESS">Chỉ lượt Hợp lệ</option>
            <option value="EXPIRED">Chỉ Hết hạn / Từ chối</option>
          </select>
        </div>
      </div>
    </div>
  );
}
