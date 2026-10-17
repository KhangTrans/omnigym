"use client";

import React from "react";
import {
  Calendar,
  Filter,
  RotateCcw,
  Layers,
  CreditCard,
  Clock,
  Sparkles,
} from "lucide-react";
import { Button } from "@/components/ui/button";

export interface FilterState {
  timeRange: string;
  startDate: string;
  endDate: string;
  groupBy?: string;
  packageType: string;
  paymentMethod: string;
}

interface PaymentStatisticsFilterProps {
  filters: FilterState;
  onChange: (newFilters: FilterState) => void;
  onApply?: () => void;
  onReset: () => void;
  loading: boolean;
}

const PRESET_OPTIONS = [
  { id: "TODAY", label: "Hôm nay" },
  { id: "LAST_7_DAYS", label: "7 ngày qua" },
  { id: "LAST_30_DAYS", label: "30 ngày qua" },
  { id: "THIS_MONTH", label: "Tháng này" },
  { id: "LAST_MONTH", label: "Tháng trước" },
  { id: "THIS_QUARTER", label: "Quý này" },
  { id: "THIS_YEAR", label: "Năm nay" },
  { id: "CUSTOM", label: "Tùy chọn ngày" },
];

export function PaymentStatisticsFilter({
  filters,
  onChange,
  onReset,
  loading,
}: PaymentStatisticsFilterProps) {
  const handlePresetChange = (preset: string) => {
    const updated: FilterState = {
      ...filters,
      timeRange: preset,
    };
    if (preset === "CUSTOM") {
      const now = new Date();
      if (!updated.startDate) {
        const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
        updated.startDate = firstDay.toISOString().slice(0, 10);
      }
      if (!updated.endDate) {
        updated.endDate = now.toISOString().slice(0, 10);
      }
    }
    onChange(updated);
  };

  return (
    <div className="p-4 sm:p-5 bg-[#0c1424]/90 border border-[#1a2438] rounded-2xl shadow-xl space-y-4">
      {/* 1. Quick presets bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
        <div className="flex items-center gap-2">
          <Calendar className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
            Khoảng Thời Gian:
          </span>
        </div>

        <div className="flex items-center gap-2 max-w-full overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 bg-[#070e1b] border border-[#1a2538] p-1 rounded-xl overflow-x-auto no-scrollbar shrink-0">
            {PRESET_OPTIONS.map((opt) => {
              const isActive = filters.timeRange === opt.id;
              return (
                <button
                  key={opt.id}
                  onClick={() => handlePresetChange(opt.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer whitespace-nowrap ${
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

          <button
            onClick={onReset}
            disabled={loading}
            className="h-8 px-2.5 bg-[#070e1b] border border-[#1e2e4a] hover:border-slate-600 rounded-xl text-xs text-slate-400 hover:text-white flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50 shrink-0"
            title="Đặt lại bộ lọc về mặc định 30 ngày qua"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Đặt lại</span>
          </button>
        </div>
      </div>

      {/* 2. Secondary controls: Custom Dates, Group By, Filters */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-3 pt-1">
        {/* Custom Start Date */}
        {filters.timeRange === "CUSTOM" && (
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">
              Từ ngày
            </label>
            <input
              type="date"
              value={filters.startDate}
              onChange={(e) =>
                onChange({ ...filters, startDate: e.target.value })
              }
              className="w-full h-9 px-3 bg-[#070e1b] border border-[#1e2e4a] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        )}

        {/* Custom End Date */}
        {filters.timeRange === "CUSTOM" && (
          <div>
            <label className="block text-[11px] font-medium text-slate-400 mb-1">
              Đến ngày
            </label>
            <input
              type="date"
              value={filters.endDate}
              onChange={(e) =>
                onChange({ ...filters, endDate: e.target.value })
              }
              className="w-full h-9 px-3 bg-[#070e1b] border border-[#1e2e4a] rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
            />
          </div>
        )}

        {/* Group By Interval */}
        <div>
          <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center gap-1">
            <Clock className="w-3 h-3 text-cyan-400" />
            Nhóm biểu đồ theo
          </label>
          <select
            value={filters.groupBy || "AUTO"}
            onChange={(e) =>
              onChange({
                ...filters,
                groupBy: e.target.value === "AUTO" ? undefined : e.target.value,
              })
            }
            className="w-full h-9 px-3 bg-[#070e1b] border border-[#1e2e4a] rounded-xl text-xs text-white focus:outline-none focus:border-cyan-500 transition-colors"
          >
            <option value="AUTO">Tự động tối ưu</option>
            <option value="DAY">Theo từng ngày (Day)</option>
            <option value="WEEK">Theo từng tuần (Week)</option>
            <option value="MONTH">Theo từng tháng (Month)</option>
          </select>
        </div>

        {/* Package Type filter */}
        <div>
          <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center gap-1">
            <Layers className="w-3 h-3 text-indigo-400" />
            Loại gói dịch vụ
          </label>
          <select
            value={filters.packageType}
            onChange={(e) =>
              onChange({ ...filters, packageType: e.target.value })
            }
            className="w-full h-9 px-3 bg-[#070e1b] border border-[#1e2e4a] rounded-xl text-xs text-white focus:outline-none focus:border-indigo-500 transition-colors"
          >
            <option value="ALL">Tất cả nguồn thu</option>
            <option value="MEMBERSHIP">Gói Thẻ Hội Viên</option>
            <option value="PT">Gói Huấn Luyện Viên (PT)</option>
          </select>
        </div>

        {/* Payment Method Info Badge */}
        <div className="min-w-0">
          <label className="block text-[11px] font-medium text-slate-400 mb-1 flex items-center gap-1 truncate">
            <CreditCard className="w-3 h-3 text-cyan-400 shrink-0" />
            <span className="truncate">Cổng thanh toán tự động</span>
          </label>
          <div
            className="h-9 px-3 bg-[#070e1b] border border-[#1e2e4a] rounded-xl text-xs text-cyan-300 flex items-center gap-2 whitespace-nowrap min-w-0"
            title="100% PayOS (QR Ngân Hàng - VietQR)"
          >
            <span className="size-2 rounded-full bg-cyan-400 shrink-0" />
            <span className="font-medium whitespace-nowrap truncate">
              100% PayOS (VietQR)
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
