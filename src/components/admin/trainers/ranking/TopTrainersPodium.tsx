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
        <div className="flex-1 w-full flex flex-col items-center justify-center p-5 rounded-2xl bg-zinc-900/30 border border-zinc-800/40 text-center opacity-40 min-h-[380px]">
          <div className="w-14 h-14 rounded-full border border-zinc-700 bg-zinc-800 flex items-center justify-center text-zinc-500 mb-2 font-bold text-lg">
            #{rankNumber}
          </div>
          <span className="text-xs text-zinc-500 font-medium">Chưa có ứng viên</span>
        </div>
      );
    }

    const badgeConfig = {
      gold: {
        border: "border-amber-500/50 shadow-amber-500/15",
        bg: "bg-gradient-to-b from-amber-500/10 via-[#0c1424] to-[#0c1424]",
        ribbonBg: "bg-gradient-to-r from-amber-500 to-yellow-400 text-zinc-950 font-black",
        ringColor: "ring-amber-400",
        medalText: "🥇 QUÁN QUÂN",
        glow: "bg-amber-400/10",
      },
      silver: {
        border: "border-slate-400/40 shadow-slate-400/10",
        bg: "bg-gradient-to-b from-slate-400/10 via-[#0c1424] to-[#0c1424]",
        ribbonBg: "bg-gradient-to-r from-slate-300 to-slate-400 text-zinc-950 font-black",
        ringColor: "ring-slate-300",
        medalText: "🥈 Á QUÂN",
        glow: "bg-slate-300/10",
      },
      bronze: {
        border: "border-amber-700/40 shadow-amber-700/10",
        bg: "bg-gradient-to-b from-amber-700/10 via-[#0c1424] to-[#0c1424]",
        ribbonBg: "bg-gradient-to-r from-amber-600 to-amber-700 text-white font-black",
        ringColor: "ring-amber-600",
        medalText: "🥉 QUÝ QUÂN",
        glow: "bg-amber-700/10",
      },
    }[position];

    return (
      <div
        className={`flex-1 w-full flex flex-col justify-between rounded-2xl border ${badgeConfig.border} ${badgeConfig.bg} p-4 sm:p-5 shadow-xl relative overflow-hidden transition-all hover:border-opacity-80`}
      >
        <div
          className={`absolute -top-10 left-1/2 -translate-x-1/2 w-40 h-40 ${badgeConfig.glow} rounded-full blur-3xl pointer-events-none`}
        />

        {/* Top Header: Badge & OPS score */}
        <div className="flex items-center justify-between gap-1.5 mb-3 h-7">
          <span
            className={`px-2.5 py-1 rounded-full text-[10px] tracking-wider uppercase shrink-0 shadow-sm ${badgeConfig.ribbonBg}`}
          >
            {badgeConfig.medalText}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-zinc-900/90 border border-zinc-700 text-zinc-300 shrink-0">
            OPS: {item.performanceScore}
          </span>
        </div>

        {/* Avatar & Info */}
        <div className="flex flex-col items-center text-center my-1">
          <div className="relative mb-2">
            <div
              className={`w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-zinc-800 border-2 ${badgeConfig.border} ring-4 ${badgeConfig.ringColor}/20 shrink-0`}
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

          {/* Name & Specialization with fixed heights to guarantee identical vertical alignment */}
          <h4 className="text-sm sm:text-base font-black text-white truncate max-w-full px-1 h-6 flex items-center justify-center">
            {item.fullName}
          </h4>
          <p
            className="text-[11px] text-zinc-400 truncate max-w-full px-1 h-5 flex items-center justify-center"
            title={item.specialization}
          >
            {item.specialization || "Huấn luyện viên cá nhân"}
          </p>
          <div className="mt-1 h-6 flex items-center justify-center">
            <span className="px-2.5 py-0.5 rounded text-[10px] font-bold bg-zinc-800/80 text-zinc-300">
              {item.trainerTier}
            </span>
          </div>
        </div>

        {/* 3 Metric Pills - Exactly equal height and spacing across all cards */}
        <div className="space-y-1.5 my-3 pt-3 border-t border-zinc-800/80 text-xs">
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-zinc-950/40 px-3 py-1.5 rounded-xl border border-zinc-800/50 h-9">
            <span className="flex items-center gap-1.5 text-[11px] text-zinc-400 shrink-0">
              <DollarSign className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Doanh thu:
            </span>
            <strong className="text-emerald-400 font-bold text-xs truncate">
              {formatCurrency(item.ptRevenue)}
            </strong>
          </div>
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-zinc-950/40 px-3 py-1.5 rounded-xl border border-zinc-800/50 h-9">
            <span className="flex items-center gap-1.5 text-[11px] text-zinc-400 shrink-0">
              <Clock className="w-3.5 h-3.5 text-blue-400 shrink-0" />
              Giờ dạy:
            </span>
            <strong className="text-white font-bold text-xs truncate">
              {item.completedTeachingHours}h <span className="text-[10px] text-zinc-400 font-normal">({item.completedSessionsCount} ca)</span>
            </strong>
          </div>
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-zinc-950/40 px-3 py-1.5 rounded-xl border border-zinc-800/50 h-9">
            <span className="flex items-center gap-1.5 text-[11px] text-zinc-400 shrink-0">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
              Đánh giá:
            </span>
            <strong className="text-amber-300 font-bold text-xs flex items-center gap-1 shrink-0">
              {item.ratingAvg} <span className="text-[10px] text-zinc-500 font-normal">({item.reviewCount})</span>
            </strong>
          </div>
        </div>

        {/* Action Button */}
        {onSelectTrainer && (
          <button
            type="button"
            onClick={() => onSelectTrainer(item.id)}
            className="w-full mt-1 py-2 rounded-xl text-xs font-semibold bg-zinc-900/90 border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-white transition-all flex items-center justify-center gap-1 cursor-pointer h-9 shrink-0"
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

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4 items-stretch">
        <div className="flex h-full">
          {renderTrainerCard(top1, "gold", 1)}
        </div>
        <div className="flex h-full">
          {renderTrainerCard(top2, "silver", 2)}
        </div>
        <div className="flex h-full">
          {renderTrainerCard(top3, "bronze", 3)}
        </div>
      </div>
    </div>
  );
}
