"use client";

import React from "react";
import {
  Trophy,
  DollarSign,
  Clock,
  Star,
} from "lucide-react";
import { TopTrainersSummary } from "./types";

interface TopTrainersKPIProps {
  summary: TopTrainersSummary;
  loading?: boolean;
}

export function TopTrainersKPI({ summary, loading }: TopTrainersKPIProps) {
  if (loading || !summary) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="rounded-xl bg-[#111622] border border-white/[0.07] p-4 sm:p-5 shadow-xs flex flex-col justify-between animate-pulse min-h-[130px]"
          >
            <div>
              <div className="flex items-center justify-between gap-2 mb-3">
                <div className="h-3.5 w-28 rounded bg-zinc-800" />
                <div className="w-7 h-7 rounded-md bg-zinc-800/80" />
              </div>
              <div className="h-7 w-32 rounded bg-zinc-800 my-1" />
            </div>
            <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex items-center justify-between">
              <div className="h-3 w-20 rounded bg-zinc-800/60" />
              <div className="h-3 w-16 rounded bg-zinc-800/60" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const top = summary.topPerformer;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* 1. Top Performer MVP Card */}
      <div className="rounded-xl bg-[#111622] border border-amber-500/30 p-4 sm:p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-medium text-amber-300 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
              HLV xuất sắc nhất (MVP)
            </span>
            {top && (
              <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 tabular-nums">
                OPS: {top.performanceScore}
              </span>
            )}
          </div>
          {top ? (
            <div className="flex items-center gap-3">
              <div className="relative w-11 h-11 rounded-lg overflow-hidden bg-zinc-800 border border-white/[0.1] shrink-0">
                {top.avatarUrl ? (
                  <img
                    src={top.avatarUrl}
                    alt={top.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-bold text-amber-400 text-sm">
                    {top.fullName.charAt(0)}
                  </div>
                )}
              </div>
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-semibold text-white truncate">
                  {top.fullName}
                </h3>
                <p className="text-xs text-zinc-400 truncate">
                  {top.specialization}
                </p>
              </div>
            </div>
          ) : (
            <p className="text-xs text-zinc-500 italic py-2">
              Đang tổng hợp dữ liệu...
            </p>
          )}
        </div>
        <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-zinc-400">
          <span>Cấp bậc: <strong className="text-zinc-200 font-medium">{top?.trainerTier || "N/A"}</strong></span>
          <span className="tabular-nums">{top?.activeMembersCount || 0} học viên</span>
        </div>
      </div>

      {/* 2. Total PT Revenue Card */}
      <div className="rounded-xl bg-[#111622] border border-white/[0.07] p-4 sm:p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-medium text-zinc-400">
              Tổng doanh thu gói PT
            </span>
            <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-300 flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-emerald-400 whitespace-nowrap truncate tracking-tight tabular-nums">
            {formatCurrency(summary.totalPtRevenue)}
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-zinc-400">
          <span>Gói dịch vụ đã thanh toán</span>
          <span className="text-zinc-300 font-medium tabular-nums">{summary.totalTrainers} HLV</span>
        </div>
      </div>

      {/* 3. Total Teaching Hours Card */}
      <div className="rounded-xl bg-[#111622] border border-white/[0.07] p-4 sm:p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-medium text-zinc-400">
              Tổng giờ dạy hoàn thành
            </span>
            <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-300 flex items-center justify-center shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-bold text-white whitespace-nowrap truncate tracking-tight tabular-nums">
            {summary.totalTeachingHours} <span className="text-sm font-normal text-zinc-400">giờ</span>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-zinc-400">
          <span>Tổng số ca đứng lớp</span>
          <span className="text-zinc-300 font-medium tabular-nums">{summary.totalCompletedSessions} ca</span>
        </div>
      </div>

      {/* 4. Average Customer Rating Card */}
      <div className="rounded-xl bg-[#111622] border border-white/[0.07] p-4 sm:p-5 shadow-xs flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-medium text-zinc-400">
              Điểm đánh giá trung bình
            </span>
            <div className="w-8 h-8 rounded-lg bg-white/[0.04] border border-white/[0.08] text-amber-400 flex items-center justify-center shrink-0">
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-bold text-white tracking-tight tabular-nums">
              {summary.averageRating}
            </span>
            <span className="text-xs text-zinc-500">/ 5.0</span>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-white/[0.07] flex items-center justify-between text-[11px] text-zinc-400">
          <span>Hài lòng tích cực</span>
          <span className="text-emerald-400 font-medium tabular-nums">98%</span>
        </div>
      </div>
    </div>
  );
}
