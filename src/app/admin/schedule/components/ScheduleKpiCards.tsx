"use client";

import React from "react";
import {
  CalendarDays,
  Clock,
  UserCheck,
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
    <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {/* Card 1: Tổng số ca */}
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm hover:border-emerald-500/30 transition-all text-left">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Coaching Sessions</span>
            <div className="w-8 h-8 rounded-xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
              <CalendarDays className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{kpi.totalSessions}</span>
            <span className="text-xs text-zinc-400 font-semibold">sessions</span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px] text-zinc-400">
            <span className="text-emerald-400 font-bold">{kpi.scheduledSessions} upcoming</span>
            <span>•</span>
            <span className="text-blue-400 font-bold">{kpi.completedSessions} completed</span>
          </div>
        </div>

        {/* Card 2: Tổng giờ dạy */}
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm hover:border-blue-500/30 transition-all text-left">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Total Teaching Hours</span>
            <div className="w-8 h-8 rounded-xl bg-blue-500/10 text-blue-400 flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{kpi.totalTeachingHours}</span>
            <span className="text-xs text-zinc-400 font-semibold">hrs</span>
          </div>
          <div className="mt-2.5 text-[10px] text-zinc-400 flex items-center gap-1">
            <TrendingUp className="w-3 h-3 text-blue-400" />
            <span>Cumulative training duration</span>
          </div>
        </div>

        {/* Card 3: Số HLV hoạt động */}
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm hover:border-purple-500/30 transition-all text-left">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Active Roster PTs</span>
            <div className="w-8 h-8 rounded-xl bg-purple-500/10 text-purple-400 flex items-center justify-center">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">{kpi.activeTrainersCount}</span>
            <span className="text-xs text-zinc-400 font-semibold">PTs</span>
          </div>
          <div className="mt-2.5 text-[10px] text-zinc-400">
            Actively training members this period
          </div>
        </div>

        {/* Card 4: Biến động trạng thái ca */}
        <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-4 shadow-sm hover:border-amber-500/30 transition-all text-left">
          <div className="flex items-center justify-between text-zinc-400 mb-2">
            <span className="text-[11px] font-bold uppercase tracking-wider">Rescheduled & Cancelled</span>
            <div className="w-8 h-8 rounded-xl bg-amber-500/10 text-amber-400 flex items-center justify-center">
              <CalendarClock className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-black text-white">
              {kpi.rescheduledSessions + kpi.cancelledSessions}
            </span>
            <span className="text-xs text-zinc-400 font-semibold">schedule changes</span>
          </div>
          <div className="mt-2.5 flex items-center gap-1.5 text-[10px]">
            <span className="text-amber-400 font-bold">{kpi.rescheduledSessions} rescheduled</span>
            <span className="text-zinc-500">•</span>
            <span className="text-rose-400 font-bold">{kpi.cancelledSessions} cancelled</span>
          </div>
        </div>
      </div>
  );
}
