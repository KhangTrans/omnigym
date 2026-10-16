"use client";

import React from "react";
import { Star, Clock, DollarSign, ChevronRight, Sparkles } from "lucide-react";
import { TopTrainerItem } from "./types";

interface TopTrainersPodiumProps {
  rankings: TopTrainerItem[];
  onSelectTrainer?: (id: string) => void;
}

export function TopTrainersPodium({
  rankings,
  onSelectTrainer,
}: TopTrainersPodiumProps) {
  if (!rankings || rankings.length === 0) return null;

  const top1 = rankings.find((t) => t.rank === 1);
  const top2 = rankings.find((t) => t.rank === 2);
  const top3 = rankings.find((t) => t.rank === 3);

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const renderTrainerCard = (
    item: TopTrainerItem | undefined,
    position: "gold" | "silver" | "bronze",
    rankNumber: number
  ) => {
    if (!item) {
      return (
        <div className="flex-1 flex flex-col items-center justify-center p-4 rounded-2xl bg-zinc-900/30 border border-zinc-800/40 text-center opacity-40 min-h-[220px]">
          <div className="w-12 h-12 rounded-full border border-zinc-700 bg-zinc-800 flex items-center justify-center text-zinc-500 mb-2">
            #{rankNumber}
          </div>
          <span className="text-xs text-zinc-500">Chưa có ứng viên</span>
        </div>
      );
    }

    const badgeConfig = {
      gold: {
        border: "border-amber-500/50 shadow-amber-500/20",
        bg: "bg-gradient-to-b from-amber-500/10 via-[#0c1424] to-[#0c1424]",
        ribbonBg: "bg-gradient-to-r from-amber-500 to-yellow-400 text-zinc-950",
        ringColor: "ring-amber-400",
        medalText: "🥇 Hạng 1 - Quán Quân",
        shortMedalText: "🥇 Quán Quân",
        glow: "bg-amber-400/15",
        elevation: "md:-translate-y-1.5",
      },
      silver: {
        border: "border-slate-400/40 shadow-slate-400/15",
        bg: "bg-gradient-to-b from-slate-400/10 via-[#0c1424] to-[#0c1424]",
        ribbonBg: "bg-gradient-to-r from-slate-300 to-slate-400 text-zinc-950",
        ringColor: "ring-slate-300",
        medalText: "🥈 Hạng 2 - Á Quân",
        shortMedalText: "🥈 Á Quân",
        glow: "bg-slate-300/10",
        elevation: "",
      },
      bronze: {
        border: "border-amber-700/40 shadow-amber-700/15",
        bg: "bg-gradient-to-b from-amber-700/10 via-[#0c1424] to-[#0c1424]",
        ribbonBg: "bg-gradient-to-r from-amber-600 to-amber-700 text-white",
        ringColor: "ring-amber-600",
        medalText: "🥉 Hạng 3 - Quý Quân",
        shortMedalText: "🥉 Quý Quân",
        glow: "bg-amber-700/10",
        elevation: "",
      },
    }[position];

    return (
      <div
        className={`flex-1 flex flex-col justify-between rounded-2xl border ${badgeConfig.border} ${badgeConfig.bg} p-3.5 sm:p-4 lg:p-5 shadow-xl relative overflow-hidden transition-all hover:scale-[1.01] ${badgeConfig.elevation}`}
      >
        <div
          className={`absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 ${badgeConfig.glow} rounded-full blur-3xl pointer-events-none`}
        />

        {/* Top badge */}
        <div className="flex items-center justify-between gap-1 mb-2.5">
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-black tracking-wider uppercase shrink-0 ${badgeConfig.ribbonBg}`}
          >
            <span className="hidden xl:inline">{badgeConfig.medalText}</span>
            <span className="xl:hidden">{badgeConfig.shortMedalText}</span>
          </span>
          <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold bg-zinc-900/90 border border-zinc-700 text-zinc-300 shrink-0">
            OPS: {item.performanceScore}
          </span>
        </div>

        {/* Avatar & Name */}
        <div className="flex flex-col items-center text-center my-1.5">
          <div className="relative mb-2">
            <div
              className={`w-14 h-14 sm:w-16 sm:h-16 lg:w-20 lg:h-20 rounded-full overflow-hidden bg-zinc-800 border-2 ${badgeConfig.border} ring-4 ${badgeConfig.ringColor}/20 shrink-0`}
            >
              {item.avatarUrl ? (
                <img
                  src={item.avatarUrl}
                  alt={item.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-black text-lg sm:text-xl text-white">
                  {item.fullName.charAt(0)}
                </div>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 px-1.5 py-0.5 rounded-full bg-zinc-950 border border-zinc-700 text-[10px] font-black text-white">
              #{item.rank}
            </div>
          </div>

          <h4 className="text-xs sm:text-sm lg:text-base font-black text-white truncate max-w-full px-1">
            {item.fullName}
          </h4>
          <p className="text-[10px] sm:text-[11px] text-zinc-400 truncate max-w-full px-1 mt-0.5">
            {item.specialization}
          </p>
          <span className="mt-1 px-2 py-0.5 rounded text-[9px] sm:text-[10px] font-bold bg-zinc-800/80 text-zinc-300">
            {item.trainerTier}
          </span>
        </div>

        {/* 3 Metric Pills - Optimized for tablet & mobile */}
        <div className="space-y-1.5 my-2.5 pt-2.5 border-t border-zinc-800/80 text-xs">
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-zinc-950/40 px-2 py-1.5 rounded-lg border border-zinc-800/50">
            <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-zinc-400 shrink-0">
              <DollarSign className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-emerald-400 shrink-0" />
              Doanh thu:
            </span>
            <strong className="text-emerald-400 font-bold text-[11px] sm:text-xs truncate">
              {formatCurrency(item.ptRevenue)}
            </strong>
          </div>
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-zinc-950/40 px-2 py-1.5 rounded-lg border border-zinc-800/50">
            <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-zinc-400 shrink-0">
              <Clock className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-blue-400 shrink-0" />
              Giờ dạy:
            </span>
            <strong className="text-white font-bold text-[11px] sm:text-xs truncate">
              {item.completedTeachingHours}h <span className="text-[9px] sm:text-[10px] text-zinc-400 font-normal">({item.completedSessionsCount} ca)</span>
            </strong>
          </div>
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-zinc-950/40 px-2 py-1.5 rounded-lg border border-zinc-800/50">
            <span className="flex items-center gap-1 text-[10px] sm:text-[11px] text-zinc-400 shrink-0">
              <Star className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-amber-400 fill-amber-400 shrink-0" />
              Đánh giá:
            </span>
            <strong className="text-amber-300 font-bold text-[11px] sm:text-xs flex items-center gap-1 shrink-0">
              {item.ratingAvg} <span className="text-[9px] sm:text-[10px] text-zinc-500 font-normal">({item.reviewCount})</span>
            </strong>
          </div>
        </div>

        {/* Action Button */}
        {onSelectTrainer && (
          <button
            type="button"
            onClick={() => onSelectTrainer(item.id)}
            className="w-full mt-1.5 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white transition-all flex items-center justify-center gap-1 cursor-pointer"
          >
            <span>Chi tiết hồ sơ</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-2">
        <Sparkles className="w-4 h-4 text-amber-400" />
        <h3 className="text-xs sm:text-sm font-bold text-white uppercase tracking-wider">
          Bục Vinh Danh Top 3 Huấn Luyện Viên Xuất Sắc
        </h3>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 lg:gap-4 items-stretch">
        {/* Hạng 2: Silver */}
        <div className="order-2 md:order-1 flex">
          {renderTrainerCard(top2, "silver", 2)}
        </div>

        {/* Hạng 1: Gold (Center) */}
        <div className="order-1 md:order-2 flex">
          {renderTrainerCard(top1, "gold", 1)}
        </div>

        {/* Hạng 3: Bronze */}
        <div className="order-3 md:order-3 flex">
          {renderTrainerCard(top3, "bronze", 3)}
        </div>
      </div>
    </div>
  );
}
