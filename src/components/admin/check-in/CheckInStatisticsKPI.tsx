"use client";

import React from "react";
import {
  TrendingUp,
  TrendingDown,
  Clock,
  Users,
  ShieldCheck,
  Activity,
  Timer,
  Minus,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { CheckInSummaryKpi } from "./types";

interface CheckInStatisticsKPIProps {
  summary: CheckInSummaryKpi | null;
  loading: boolean;
}

export function CheckInStatisticsKPI({
  summary,
  loading,
}: CheckInStatisticsKPIProps) {
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-4 sm:p-5 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-4 w-28 bg-zinc-800" />
              <Skeleton className="size-9 rounded-xl bg-zinc-800" />
            </div>
            <div className="mt-3">
              <Skeleton className="h-8 w-32 bg-zinc-800" />
            </div>
            <div className="mt-3 pt-3 border-t border-[#1a2438]/50 flex items-center justify-between">
              <Skeleton className="h-3 w-16 bg-zinc-800" />
              <Skeleton className="h-4 w-12 rounded-full bg-zinc-800" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const {
    totalCheckIns,
    uniqueMembers,
    peakHour,
    peakHourCheckIns,
    peakHourPercentage,
    successRate,
    averageDailyCheckIns,
    averageDurationMinutes,
    periodGrowthRate,
  } = summary;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
      {/* KPI 1: Tổng lượt check-in */}
      <div className="relative p-4 sm:p-5 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm hover:border-[#2a3852] transition-all group overflow-hidden flex flex-col justify-between">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all pointer-events-none" />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-zinc-400 uppercase tracking-wider truncate">
              Tổng Lượt Check-in
            </p>
            <p className="text-2xl sm:text-3xl font-black text-white mt-1 tracking-tight">
              {totalCheckIns.toLocaleString("vi-VN")}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
            <Activity className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#1a2438] flex items-center justify-between text-xs gap-1">
          <span className="text-zinc-400 truncate">vs Kỳ trước:</span>
          {periodGrowthRate !== null ? (
            <div
              className={`flex items-center gap-1 font-bold px-2 py-0.5 rounded-full text-[11px] whitespace-nowrap shrink-0 ${
                periodGrowthRate > 0
                  ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                  : periodGrowthRate < 0
                  ? "bg-rose-500/15 text-rose-400 border border-rose-500/30"
                  : "bg-zinc-800 text-zinc-400 border border-zinc-700"
              }`}
            >
              {periodGrowthRate > 0 ? (
                <TrendingUp className="w-3 h-3" />
              ) : periodGrowthRate < 0 ? (
                <TrendingDown className="w-3 h-3" />
              ) : (
                <Minus className="w-3 h-3" />
              )}
              <span>
                {periodGrowthRate > 0 ? `+${periodGrowthRate}%` : `${periodGrowthRate}%`}
              </span>
            </div>
          ) : (
            <span className="text-zinc-500 text-[11px] whitespace-nowrap">Mới bắt đầu</span>
          )}
        </div>
      </div>

      {/* KPI 2: Khung giờ cao điểm nhất */}
      <div className="relative p-4 sm:p-5 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm hover:border-[#2a3852] transition-all group overflow-hidden flex flex-col justify-between">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-[11px] sm:text-xs font-bold text-zinc-400 uppercase tracking-wider truncate">
                Khung Giờ Cao Điểm
              </p>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-amber-500/20 text-amber-300 border border-amber-500/40 shrink-0">
                Peak
              </span>
            </div>
            <p className="text-lg sm:text-xl lg:text-lg xl:text-xl font-black text-amber-400 mt-1 tracking-tight whitespace-nowrap truncate">
              {peakHour || "18:00 - 19:00"}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
            <Clock className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#1a2438] flex items-center justify-between text-xs gap-1">
          <span className="text-zinc-400 truncate">Lưu lượng giờ đỉnh:</span>
          <div className="flex items-center gap-1 font-bold text-zinc-200 whitespace-nowrap shrink-0">
            <span className="text-amber-400">{peakHourCheckIns} lượt</span>
            <span className="text-zinc-500 text-[11px]">({peakHourPercentage}%)</span>
          </div>
        </div>
      </div>

      {/* KPI 3: Hội viên điểm danh & Trung bình ngày */}
      <div className="relative p-4 sm:p-5 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm hover:border-[#2a3852] transition-all group overflow-hidden flex flex-col justify-between">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-zinc-400 uppercase tracking-wider truncate">
              Hội Viên Điểm Danh
            </p>
            <p className="text-2xl sm:text-3xl font-black text-emerald-400 mt-1 tracking-tight">
              {uniqueMembers.toLocaleString("vi-VN")}
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#1a2438] flex items-center justify-between text-xs gap-1">
          <span className="text-zinc-400 truncate">TB mỗi ngày:</span>
          <span className="font-bold text-white bg-zinc-900/90 px-2 py-0.5 rounded-md border border-zinc-800 whitespace-nowrap shrink-0">
            {averageDailyCheckIns} lượt
          </span>
        </div>
      </div>

      {/* KPI 4: Tỷ lệ hợp lệ & Thời lượng tập TB */}
      <div className="relative p-4 sm:p-5 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm hover:border-[#2a3852] transition-all group overflow-hidden flex flex-col justify-between">
        <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/5 rounded-full blur-2xl group-hover:bg-purple-500/10 transition-all pointer-events-none" />
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-bold text-zinc-400 uppercase tracking-wider truncate">
              Tỷ Lệ Hợp Lệ
            </p>
            <p className="text-2xl sm:text-3xl font-black text-purple-400 mt-1 tracking-tight">
              {successRate}%
            </p>
          </div>
          <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-[#1a2438] flex items-center justify-between text-xs gap-1">
          <span className="text-zinc-400 truncate">Thời lượng TB:</span>
          <div className="flex items-center gap-1 font-bold text-zinc-200 whitespace-nowrap shrink-0">
            <Timer className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span>
              {averageDurationMinutes ? `${averageDurationMinutes} phút` : "Đang ghi nhận"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
