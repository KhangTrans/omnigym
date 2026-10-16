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
      <div className="relative overflow-hidden rounded-2xl bg-[#0c1424]/90 border border-amber-500/30 p-4 sm:p-5 shadow-xl flex flex-col justify-between group hover:border-amber-500/50 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/15 transition-all pointer-events-none" />
        <div>
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="text-[11px] font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
              <Trophy className="w-3.5 h-3.5" />
              HLV Xuất Sắc Nhất (MVP)
            </span>
            {top && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300 border border-amber-500/30">
                OPS: {top.performanceScore}
              </span>
            )}
          </div>
          {top ? (
            <div className="flex items-center gap-3">
              <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 border border-amber-500/40 shrink-0">
                {top.avatarUrl ? (
                  <img
                    src={top.avatarUrl}
                    alt={top.fullName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center font-black text-amber-400 text-sm">
                    {top.fullName.charAt(0)}
                  </div>
                )}
                <div className="absolute -bottom-1 -right-1 p-0.5 bg-amber-500 rounded-full text-zinc-950 text-[10px]">
                  ★
                </div>
              </div>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-black text-white truncate">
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
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
          <span>Cấp bậc: <strong className="text-zinc-200">{top?.trainerTier || "N/A"}</strong></span>
          <span>{top?.activeMembersCount || 0} học viên active</span>
        </div>
      </div>

      {/* 2. Total PT Revenue Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0c1424]/90 border border-[#1a2438] p-4 sm:p-5 shadow-xl flex flex-col justify-between group hover:border-emerald-500/40 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-all pointer-events-none" />
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Tổng Doanh Thu Gói PT
            </span>
            <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shrink-0">
              <DollarSign className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-emerald-400 whitespace-nowrap truncate tracking-tight">
            {formatCurrency(summary.totalPtRevenue)}
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
          <span>Gói dịch vụ đã thanh toán</span>
          <span className="text-emerald-400 font-semibold">{summary.totalTrainers} HLV</span>
        </div>
      </div>

      {/* 3. Total Teaching Hours Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0c1424]/90 border border-[#1a2438] p-4 sm:p-5 shadow-xl flex flex-col justify-between group hover:border-blue-500/40 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-all pointer-events-none" />
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Tổng Giờ Dạy Hoàn Thành
            </span>
            <div className="p-2 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-black text-white whitespace-nowrap truncate tracking-tight">
            {summary.totalTeachingHours} <span className="text-sm font-medium text-zinc-400">giờ</span>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
          <span>Tổng số ca tập đứng lớp</span>
          <span className="text-blue-400 font-bold">{summary.totalCompletedSessions} ca</span>
        </div>
      </div>

      {/* 4. Average Customer Rating Card */}
      <div className="relative overflow-hidden rounded-2xl bg-[#0c1424]/90 border border-[#1a2438] p-4 sm:p-5 shadow-xl flex flex-col justify-between group hover:border-amber-500/40 transition-all">
        <div className="absolute top-0 right-0 w-32 h-32 bg-amber-500/5 rounded-full blur-2xl group-hover:bg-amber-500/10 transition-all pointer-events-none" />
        <div>
          <div className="flex items-center justify-between gap-2 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
              Điểm Đánh Giá Học Viên
            </span>
            <div className="p-2 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0">
              <Star className="w-4 h-4 fill-amber-400" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-xl sm:text-2xl font-black text-amber-300 tracking-tight">
              {summary.averageRating}
            </span>
            <span className="text-xs text-zinc-500">/ 5.0 sao</span>
          </div>
        </div>
        <div className="mt-3 pt-2.5 border-t border-zinc-800/80 flex items-center justify-between text-[11px] text-zinc-400">
          <span>Mức độ hài lòng chung</span>
          <span className="text-emerald-400 font-semibold">Tích cực 98%</span>
        </div>
      </div>
    </div>
  );
}
