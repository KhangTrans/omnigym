"use client";

import React from "react";
import {
  CalendarDays,
  Clock,
  UserCheck,
  Flame,
  CheckCircle2,
  CalendarClock,
  XCircle,
  TrendingUp,
} from "lucide-react";
import { TrainerScheduleKpi } from "../types";

interface ScheduleKpiCardsProps {
  kpi: TrainerScheduleKpi | null;
  isLoading: boolean;
}

export default function ScheduleKpiCards({ kpi, isLoading }: ScheduleKpiCardsProps) {
  if (isLoading || !kpi) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="h-28 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 animate-pulse p-4"
          />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {/* Peak hour highlight banner if available */}
      {kpi.peakHour && (
        <div className="flex items-center justify-between px-4 py-3 bg-gradient-to-r from-amber-500/10 via-orange-500/10 to-rose-500/10 border border-amber-500/30 rounded-2xl text-xs">
          <div className="flex items-center gap-2 text-amber-300 font-bold">
            <Flame className="w-4 h-4 text-amber-400 shrink-0 animate-bounce" />
            <span>Khung Giờ Cao Điểm Tập Luyện:</span>
            <span className="px-2 py-0.5 bg-amber-500/20 text-amber-200 border border-amber-500/30 rounded-lg font-black tracking-wide">
              {kpi.peakHour}
            </span>
          </div>
          <span className="hidden sm:inline-block text-[11px] text-zinc-400">
            Khuyến nghị điều phối thêm HLV trực sàn hỗ trợ
          </span>
        </div>
      )}

      {/* 4 Primary KPI metric cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Card 1: Tổng số ca */}
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm hover:border-emerald-500/30 transition-all text-left">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Tổng Số Ca Dạy</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{kpi.totalSessions}</span>
            <span className="text-xs text-zinc-400 font-semibold">ca</span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-zinc-400">
            <span className="text-emerald-400 font-bold">{kpi.scheduledSessions} sắp tới</span>
            <span>•</span>
            <span className="text-blue-400 font-bold">{kpi.completedSessions} hoàn thành</span>
          </div>
        </div>

        {/* Card 2: Tổng giờ dạy */}
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm hover:border-blue-500/30 transition-all text-left">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Tổng Giờ Giảng Dạy</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{kpi.totalTeachingHours}</span>
            <span className="text-xs text-zinc-400 font-semibold">giờ</span>
          </div>
          <div className="mt-2.5 text-[10px] text-zinc-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-blue-400" />
            <span>Thời lượng huấn luyện tích lũy</span>
          </div>
        </div>

        {/* Card 3: Số HLV hoạt động */}
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm hover:border-purple-500/30 transition-all text-left">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">HLV Có Lịch Dạy</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{kpi.activeTrainersCount}</span>
            <span className="text-xs text-zinc-400 font-semibold">HLV</span>
          </div>
          <div className="mt-2.5 text-[10px] text-zinc-400">
            Đang phục vụ hội viên trong kỳ
          </div>
        </div>

        {/* Card 4: Biến động trạng thái ca */}
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm hover:border-amber-500/30 transition-all text-left">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Dời Lịch & Hủy Ca</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">
              {kpi.rescheduledSessions + kpi.cancelledSessions}
            </span>
            <span className="text-xs text-zinc-400 font-semibold">ca biến động</span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px]">
            <span className="text-amber-400 font-bold">{kpi.rescheduledSessions} dời</span>
            <span className="text-zinc-500">•</span>
            <span className="text-rose-400 font-bold">{kpi.cancelledSessions} hủy</span>
          </div>
        </div>
      </div>
    </div>
  );
}
