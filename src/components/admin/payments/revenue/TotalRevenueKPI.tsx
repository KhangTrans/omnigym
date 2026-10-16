"use client";

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  CreditCard,
  Award,
  RotateCcw,
  Sparkles,
  ArrowUpRight,
} from "lucide-react";
import { TotalRevenueSummary } from "./types";

interface TotalRevenueKPIProps {
  summary?: TotalRevenueSummary;
  loading?: boolean;
}

export function TotalRevenueKPI({ summary, loading }: TotalRevenueKPIProps) {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const renderGrowthBadge = (rate: number | null | undefined, label: string = "kỳ trước") => {
    if (rate === null || rate === undefined) {
      return (
        <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-medium">
          Kỳ đầu tiên
        </span>
      );
    }
    const isPositive = rate >= 0;
    return (
      <span
        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-full ${
          isPositive
            ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
            : "bg-rose-500/15 text-rose-400 border border-rose-500/30"
        }`}
      >
        {isPositive ? (
          <TrendingUp className="w-3 h-3" />
        ) : (
          <TrendingDown className="w-3 h-3" />
        )}
        <span>
          {isPositive ? "+" : ""}
          {rate}%
        </span>
      </span>
    );
  };

  if (loading || !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-2xl bg-[#0c1424]/90 border border-slate-800 p-5 shadow-xl animate-pulse space-y-4"
          >
            <div className="flex justify-between items-center">
              <div className="h-3 w-28 bg-slate-800 rounded" />
              <div className="h-8 w-8 bg-slate-800 rounded-xl" />
            </div>
            <div className="h-7 w-36 bg-slate-800 rounded" />
            <div className="h-3 w-44 bg-slate-800 rounded" />
            <div className="pt-2 border-t border-slate-800/80 flex justify-between">
              <div className="h-3 w-20 bg-slate-800 rounded" />
              <div className="h-4 w-16 bg-slate-800 rounded-full" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {/* 1. Tổng Doanh Thu Thuần (Net Cash Flow) */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0c1424]/90 border border-emerald-500/30 p-4 sm:p-5 shadow-xl flex flex-col justify-between group hover:border-emerald-500/50 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl group-hover:bg-emerald-500/15 transition-all pointer-events-none" />
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <DollarSign className="w-3.5 h-3.5" />
              Tổng Doanh Thu Thuần
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
              <Sparkles className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white tracking-tight">
            {formatCurrency(summary.netRevenue)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">
            Doanh thu gộp:{" "}
            <strong className="text-zinc-200">
              {formatCurrency(summary.grossRevenue)}
            </strong>
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="text-zinc-400 text-[11px]">So với kỳ trước:</span>
          {renderGrowthBadge(summary.periodGrowthRate)}
        </div>
      </div>

      {/* 2. Doanh Thu Gói Thẻ Hội Viên */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0c1424]/90 border border-blue-500/30 p-4 sm:p-5 shadow-xl flex flex-col justify-between group hover:border-blue-500/50 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/10 rounded-full blur-2xl group-hover:bg-blue-500/15 transition-all pointer-events-none" />
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-blue-400 flex items-center gap-1.5">
              <CreditCard className="w-3.5 h-3.5" />
              Gói Thẻ Hội Viên
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 border border-blue-500/30 text-blue-300">
              {summary.membershipPercentage}% doanh thu
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-blue-400 tracking-tight">
            {formatCurrency(summary.membershipRevenue)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">
            Đã bán:{" "}
            <strong className="text-zinc-200">
              {summary.membershipTransactions} gói hội viên
            </strong>
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="text-zinc-400 text-[11px]">Tăng trưởng thẻ:</span>
          {renderGrowthBadge(summary.membershipGrowthRate)}
        </div>
      </div>

      {/* 3. Doanh Thu Gói Huấn Luyện Viên (PT) */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0c1424]/90 border border-amber-500/30 p-4 sm:p-5 shadow-xl flex flex-col justify-between group hover:border-amber-500/50 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/15 transition-all pointer-events-none" />
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Award className="w-3.5 h-3.5" />
              Gói Huấn Luyện (PT)
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 border border-amber-500/30 text-amber-300">
              {summary.ptPercentage}% doanh thu
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-amber-400 tracking-tight">
            {formatCurrency(summary.ptRevenue)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">
            Đã ký kết:{" "}
            <strong className="text-zinc-200">
              {summary.ptTransactions} gói PT kèm cặp
            </strong>
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="text-zinc-400 text-[11px]">Tăng trưởng PT:</span>
          {renderGrowthBadge(summary.ptGrowthRate)}
        </div>
      </div>

      {/* 4. Tổng Hoàn Tiền & Đơn Hàng TB */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0c1424]/90 border border-zinc-800 p-4 sm:p-5 shadow-xl flex flex-col justify-between group hover:border-zinc-700 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-rose-500/5 rounded-full blur-2xl group-hover:bg-rose-500/10 transition-all pointer-events-none" />
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
              <RotateCcw className="w-3.5 h-3.5 text-rose-400" />
              Hoàn Trả & Giá Trị TB
            </span>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 border border-zinc-700 text-zinc-300">
              {summary.totalPaidTransactions} đơn thành công
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black text-rose-400 tracking-tight">
            {formatCurrency(summary.totalRefunded)}
          </div>
          <p className="text-[11px] text-zinc-400 mt-1">
            Tiền hoàn trả các đơn đã duyệt hủy
          </p>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-xs">
          <span className="text-zinc-400 text-[11px]">Giá trị TB đơn (AOV):</span>
          <strong className="text-white font-bold text-xs">
            {formatCurrency(summary.averageOrderValue)}
          </strong>
        </div>
      </div>
    </div>
  );
}
