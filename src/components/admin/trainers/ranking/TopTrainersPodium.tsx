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
        border: "border-amber-500/30",
        bg: "bg-[#111622]",
        ribbonBg: "bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold",
        ringColor: "ring-amber-500/30",
        medalText: "Quán quân • Hạng 1",
      },
      silver: {
        border: "border-zinc-500/30",
        bg: "bg-[#111622]",
        ribbonBg: "bg-zinc-500/15 border border-zinc-500/30 text-zinc-200 font-semibold",
        ringColor: "ring-zinc-400/30",
        medalText: "Á quân • Hạng 2",
      },
      bronze: {
        border: "border-amber-700/30",
        bg: "bg-[#111622]",
        ribbonBg: "bg-amber-700/15 border border-amber-700/30 text-amber-200 font-semibold",
        ringColor: "ring-amber-700/30",
        medalText: "Quý quân • Hạng 3",
      },
    }[position];

    return (
      <div
        className={`flex-1 w-full flex flex-col justify-between rounded-xl border ${badgeConfig.border} ${badgeConfig.bg} p-4 sm:p-5 shadow-xs relative overflow-hidden transition-all`}
      >
        {/* Top Header: Badge & OPS score */}
        <div className="flex items-center justify-between gap-1.5 mb-3 h-7">
          <span
            className={`px-2.5 py-0.5 rounded-md text-[11px] shrink-0 ${badgeConfig.ribbonBg}`}
          >
            {badgeConfig.medalText}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.04] border border-white/[0.08] text-zinc-300 shrink-0 tabular-nums">
            OPS: {item.performanceScore}
          </span>
        </div>

        {/* Avatar & Info */}
        <div className="flex flex-col items-center text-center my-1">
          <div className="relative mb-2">
            <div
              className={`w-16 h-16 sm:w-18 sm:h-18 rounded-full overflow-hidden bg-zinc-800 border-2 ${badgeConfig.border} ring-2 ${badgeConfig.ringColor} shrink-0`}
            >
              {item.avatarUrl ? (
                <img
                  src={item.avatarUrl}
                  alt={item.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-bold text-base sm:text-lg text-white">
                  {item.fullName.charAt(0)}
                </div>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 px-1.5 py-0.2 rounded-full bg-[#090d14] border border-white/[0.1] text-[10px] font-bold text-white tabular-nums">
              #{item.rank}
            </div>
          </div>

          {/* Name & Specialization */}
          <h4 className="text-sm font-semibold text-white truncate max-w-full px-1 h-6 flex items-center justify-center">
            {item.fullName}
          </h4>
          <p
            className="text-[11px] text-zinc-400 truncate max-w-full px-1 h-5 flex items-center justify-center"
            title={item.specialization}
          >
            {item.specialization || "Huấn luyện viên cá nhân"}
          </p>
          <div className="mt-1 h-6 flex items-center justify-center">
            <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.05] border border-white/[0.08] text-zinc-300">
              {item.trainerTier}
            </span>
          </div>
        </div>

        {/* 3 Metric Pills */}
        <div className="space-y-1.5 my-3 pt-3 border-t border-white/[0.07] text-xs">
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-[#090d14] px-3 py-1.5 rounded-lg border border-white/[0.07] h-9">
            <span className="flex items-center gap-1.5 text-[11px] text-zinc-400 shrink-0">
              <DollarSign className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              Doanh thu:
            </span>
            <strong className="text-emerald-400 font-semibold text-xs truncate tabular-nums">
              {formatCurrency(item.ptRevenue)}
            </strong>
          </div>
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-[#090d14] px-3 py-1.5 rounded-lg border border-white/[0.07] h-9">
            <span className="flex items-center gap-1.5 text-[11px] text-zinc-400 shrink-0">
              <Clock className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              Giờ dạy:
            </span>
            <strong className="text-white font-semibold text-xs truncate tabular-nums">
              {item.completedTeachingHours}h <span className="text-[10px] text-zinc-400 font-normal">({item.completedSessionsCount} ca)</span>
            </strong>
          </div>
          <div className="flex items-center justify-between gap-1 text-zinc-300 bg-[#090d14] px-3 py-1.5 rounded-lg border border-white/[0.07] h-9">
            <span className="flex items-center gap-1.5 text-[11px] text-zinc-400 shrink-0">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 shrink-0" />
              Đánh giá:
            </span>
            <strong className="text-zinc-200 font-semibold text-xs flex items-center gap-1 shrink-0 tabular-nums">
              {item.ratingAvg} <span className="text-[10px] text-zinc-500 font-normal">({item.reviewCount})</span>
            </strong>
          </div>
        </div>

        {/* Action Button */}
        {onSelectTrainer && (
          <button
            type="button"
            onClick={() => onSelectTrainer(item.id)}
            className="w-full mt-1 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/[0.08] hover:bg-white/[0.08] text-zinc-200 hover:text-white transition-colors flex items-center justify-center gap-1 cursor-pointer h-8 shrink-0"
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
        <Sparkles className="w-4 h-4 text-zinc-400" />
        <h3 className="text-xs sm:text-sm font-semibold text-white">
          Top 3 huấn luyện viên xuất sắc trong tháng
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
