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
            className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-4 w-28 bg-white/[0.05]" />
              <Skeleton className="size-9 rounded-lg bg-white/[0.05]" />
            </div>
            <div className="mt-3">
              <Skeleton className="h-8 w-32 bg-white/[0.05]" />
            </div>
            <div className="mt-3 pt-3 border-t border-white/[0.08] flex items-center justify-between">
              <Skeleton className="h-3 w-16 bg-white/[0.05]" />
              <Skeleton className="h-4 w-12 rounded-full bg-white/[0.05]" />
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
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl hover:border-white/20 transition-colors flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-zinc-400 uppercase tracking-wider truncate">
              Total Check-ins
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tracking-tight tabular-nums">
              {totalCheckIns.toLocaleString("en-US")}
            </p>
          </div>
          <div className="p-2 sm:p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
            <Activity className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs gap-1">
          <span className="text-zinc-400 truncate">vs Previous Period:</span>
          {periodGrowthRate !== null ? (
            <div
              className={`flex items-center gap-1 font-semibold px-2 py-0.5 rounded-full text-[11px] whitespace-nowrap shrink-0 tabular-nums ${
                periodGrowthRate > 0
                  ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                  : periodGrowthRate < 0
                  ? "bg-rose-500/10 text-rose-400 border border-rose-500/20"
                  : "bg-white/[0.05] text-zinc-400 border border-white/[0.08]"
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
            <span className="text-zinc-500 text-[11px] whitespace-nowrap">New baseline</span>
          )}
        </div>
      </div>

      {/* KPI 2: Khung giờ cao điểm nhất */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl hover:border-white/20 transition-colors flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <p className="text-[11px] sm:text-xs font-medium text-zinc-400 uppercase tracking-wider truncate">
                Peak Traffic Hour
              </p>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-semibold uppercase bg-amber-500/15 text-amber-300 border border-amber-500/30 shrink-0">
                Peak
              </span>
            </div>
            <p className="text-lg sm:text-xl lg:text-lg xl:text-xl font-bold text-amber-400 mt-1 tracking-tight whitespace-nowrap truncate tabular-nums">
              {peakHour || "18:00 - 19:00"}
            </p>
          </div>
          <div className="p-2 sm:p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
            <Clock className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs gap-1">
          <span className="text-zinc-400 truncate">Peak hour volume:</span>
          <div className="flex items-center gap-1 font-medium text-zinc-200 whitespace-nowrap shrink-0 tabular-nums">
            <span className="text-amber-400">{peakHourCheckIns} visits</span>
            <span className="text-zinc-500 text-[11px]">({peakHourPercentage}%)</span>
          </div>
        </div>
      </div>

      {/* KPI 3: Hội viên điểm danh & Trung bình ngày */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl hover:border-white/20 transition-colors flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-zinc-400 uppercase tracking-wider truncate">
              Unique Members
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tracking-tight tabular-nums">
              {uniqueMembers.toLocaleString("en-US")}
            </p>
          </div>
          <div className="p-2 sm:p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
            <Users className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs gap-1">
          <span className="text-zinc-400 truncate">Daily Average:</span>
          <span className="font-medium text-zinc-200 bg-[#090d14] px-2 py-0.5 rounded border border-white/[0.08] whitespace-nowrap shrink-0 tabular-nums">
            {averageDailyCheckIns} visits
          </span>
        </div>
      </div>

      {/* KPI 4: Tỷ lệ hợp lệ & Thời lượng tập TB */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl hover:border-white/20 transition-colors flex flex-col justify-between">
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <p className="text-[11px] sm:text-xs font-medium text-zinc-400 uppercase tracking-wider truncate">
              Pass Validation Rate
            </p>
            <p className="text-2xl sm:text-3xl font-bold text-white mt-1 tracking-tight tabular-nums">
              {successRate}%
            </p>
          </div>
          <div className="p-2 sm:p-2.5 rounded-lg bg-purple-500/10 border border-purple-500/20 text-purple-400 shrink-0">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>

        <div className="mt-4 pt-3 border-t border-white/[0.08] flex items-center justify-between text-xs gap-1">
          <span className="text-zinc-400 truncate">Avg Session Duration:</span>
          <div className="flex items-center gap-1 font-medium text-zinc-200 whitespace-nowrap shrink-0 tabular-nums">
            <Timer className="w-3.5 h-3.5 text-purple-400 shrink-0" />
            <span>
              {averageDurationMinutes ? `${averageDurationMinutes} mins` : "Recording"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
