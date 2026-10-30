"use client";

import React from "react";
import { Star, Clock, DollarSign, ChevronRight, Sparkles, Trophy, Medal } from "lucide-react";
import { TopTrainerItem } from "./types";

export interface TopTrainersPodiumProps {
  rankings: TopTrainerItem[];
  onSelectTrainer?: (id: string) => void;
  loading?: boolean;
  isLoading?: boolean;
}

export function TopTrainersPodium({
  rankings,
  onSelectTrainer,
  loading = false,
  isLoading = false,
}: TopTrainersPodiumProps) {
  const isBusy = isLoading || loading;

  // Loading skeleton state
  if (isBusy) {
    return (
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-zinc-500 animate-pulse" />
            <div className="h-4 w-56 rounded bg-zinc-800 animate-pulse" />
          </div>
          <div className="h-3 w-36 rounded bg-zinc-800/60 animate-pulse hidden sm:block" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
          {[1, 2, 3].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-white/[0.07] bg-[#111622] p-3.5 flex flex-col justify-between animate-pulse"
            >
              {/* Top Header skeleton */}
              <div className="flex items-center justify-between mb-2">
                <div className="h-5 w-28 rounded-md bg-zinc-800" />
                <div className="h-5 w-14 rounded-md bg-zinc-800/70" />
              </div>

              {/* Profile skeleton */}
              <div className="flex items-center gap-3 my-2">
                <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-zinc-800 shrink-0" />
                <div className="flex-1 space-y-1.5 min-w-0">
                  <div className="h-4 w-32 rounded bg-zinc-800" />
                  <div className="h-3 w-40 rounded bg-zinc-800/60" />
                </div>
              </div>

              {/* Stats skeleton */}
              <div className="grid grid-cols-3 gap-1 my-2 p-2 rounded-lg bg-[#090d14]/70 border border-white/[0.05]">
                <div className="flex flex-col items-center gap-1 p-1">
                  <div className="h-2.5 w-12 rounded bg-zinc-800/60" />
                  <div className="h-3.5 w-14 rounded bg-zinc-800" />
                </div>
                <div className="flex flex-col items-center gap-1 p-1 border-x border-white/[0.06]">
                  <div className="h-2.5 w-10 rounded bg-zinc-800/60" />
                  <div className="h-3.5 w-12 rounded bg-zinc-800" />
                </div>
                <div className="flex flex-col items-center gap-1 p-1">
                  <div className="h-2.5 w-12 rounded bg-zinc-800/60" />
                  <div className="h-3.5 w-10 rounded bg-zinc-800" />
                </div>
              </div>

              {/* Button skeleton */}
              {onSelectTrainer && (
                <div className="h-7 w-full rounded-lg bg-zinc-800/50 mt-1" />
              )}
            </div>
          ))}
        </div>
      </div>
    );
  }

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
        <div className="flex-1 w-full flex flex-col items-center justify-center p-4 rounded-xl bg-zinc-900/20 border border-dashed border-zinc-800 text-center opacity-40 min-h-[175px]">
          <div className="w-8 h-8 rounded-full border border-zinc-700 bg-zinc-800 flex items-center justify-center text-zinc-500 mb-1 font-bold text-xs">
            #{rankNumber}
          </div>
          <span className="text-[11px] text-zinc-500 font-medium">Chưa có ứng viên</span>
        </div>
      );
    }

    const badgeConfig = {
      gold: {
        border: "border-amber-500/35 hover:border-amber-500/60",
        bg: "bg-gradient-to-b from-amber-500/[0.06] via-[#111622] to-[#111622]",
        ribbonBg: "bg-amber-500/15 border border-amber-500/30 text-amber-300 font-semibold",
        ringColor: "ring-amber-500/30",
        medalText: "Quán quân • Hạng 1",
        icon: <Trophy className="w-3 h-3 text-amber-400 shrink-0" />,
      },
      silver: {
        border: "border-zinc-500/30 hover:border-zinc-400/50",
        bg: "bg-gradient-to-b from-zinc-500/[0.05] via-[#111622] to-[#111622]",
        ribbonBg: "bg-zinc-500/15 border border-zinc-500/30 text-zinc-200 font-semibold",
        ringColor: "ring-zinc-400/30",
        medalText: "Á quân • Hạng 2",
        icon: <Medal className="w-3 h-3 text-zinc-300 shrink-0" />,
      },
      bronze: {
        border: "border-amber-700/35 hover:border-amber-700/60",
        bg: "bg-gradient-to-b from-amber-700/[0.06] via-[#111622] to-[#111622]",
        ribbonBg: "bg-amber-700/15 border border-amber-700/30 text-amber-200 font-semibold",
        ringColor: "ring-amber-700/30",
        medalText: "Quý quân • Hạng 3",
        icon: <Medal className="w-3 h-3 text-amber-600 shrink-0" />,
      },
    }[position];

    return (
      <div
        className={`flex-1 w-full flex flex-col justify-between rounded-xl border ${badgeConfig.border} ${badgeConfig.bg} p-3.5 shadow-xs relative overflow-hidden transition-all duration-200 group`}
      >
        {/* Top Header: Badge & OPS score */}
        <div className="flex items-center justify-between gap-1.5 mb-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[11px] shrink-0 ${badgeConfig.ribbonBg}`}
          >
            {badgeConfig.icon}
            {badgeConfig.medalText}
          </span>
          <span className="px-2 py-0.5 rounded-md text-[10.5px] font-mono font-medium bg-white/[0.04] border border-white/[0.08] text-zinc-300 shrink-0 tabular-nums">
            OPS: {item.performanceScore}
          </span>
        </div>

        {/* Profile: Avatar + Name + Specialization + Tier (Compact horizontal flex) */}
        <div className="flex items-center gap-3 my-1.5">
          <div className="relative shrink-0">
            <div
              className={`w-11 h-11 sm:w-12 sm:h-12 rounded-full overflow-hidden bg-zinc-800 border-2 ${badgeConfig.border} ring-2 ${badgeConfig.ringColor}`}
            >
              {item.avatarUrl ? (
                <img
                  src={item.avatarUrl}
                  alt={item.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center font-bold text-sm text-white bg-zinc-800">
                  {item.fullName.charAt(0)}
                </div>
              )}
            </div>
            <div className="absolute -bottom-1 -right-1 w-4.5 h-4.5 rounded-full bg-[#090d14] border border-white/20 text-[9.5px] font-bold text-white flex items-center justify-center tabular-nums shadow-xs">
              #{item.rank}
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <h4
                className="text-sm font-semibold text-white truncate group-hover:text-emerald-400 transition-colors"
                title={item.fullName}
              >
                {item.fullName}
              </h4>
              <span className="px-1.5 py-0.2 rounded text-[9.5px] font-semibold uppercase tracking-wider bg-white/[0.06] border border-white/[0.08] text-zinc-300 shrink-0">
                {item.trainerTier}
              </span>
            </div>
            <p
              className="text-[11px] text-zinc-400 truncate mt-0.5"
              title={item.specialization || "Huấn luyện viên cá nhân"}
            >
              {item.specialization || "Huấn luyện viên cá nhân"}
            </p>
          </div>
        </div>

        {/* 3 Metrics: Compact 3-column micro grid */}
        <div className="grid grid-cols-3 gap-1 my-2 p-2 rounded-lg bg-[#090d14]/70 border border-white/[0.05] text-center">
          <div className="flex flex-col items-center justify-center min-w-0 px-1">
            <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1">
              <DollarSign className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">Doanh thu</span>
            </span>
            <strong
              className="text-xs font-semibold text-emerald-400 mt-0.5 tabular-nums truncate max-w-full"
              title={formatCurrency(item.ptRevenue)}
            >
              {formatCurrency(item.ptRevenue)}
            </strong>
          </div>

          <div className="flex flex-col items-center justify-center min-w-0 px-1 border-x border-white/[0.06]">
            <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1">
              <Clock className="w-3 h-3 text-sky-400 shrink-0" />
              <span className="truncate">Giờ dạy</span>
            </span>
            <strong className="text-xs font-semibold text-zinc-200 mt-0.5 tabular-nums truncate max-w-full">
              {item.completedTeachingHours}h{" "}
              <span className="text-[10px] text-zinc-400 font-normal">
                ({item.completedSessionsCount})
              </span>
            </strong>
          </div>

          <div className="flex flex-col items-center justify-center min-w-0 px-1">
            <span className="text-[10px] text-zinc-400 font-medium flex items-center gap-1">
              <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
              <span className="truncate">Đánh giá</span>
            </span>
            <strong className="text-xs font-semibold text-amber-300 mt-0.5 tabular-nums truncate max-w-full">
              {item.ratingAvg}{" "}
              <span className="text-[10px] text-zinc-400 font-normal">
                ({item.reviewCount})
              </span>
            </strong>
          </div>
        </div>

        {/* Action Button */}
        {onSelectTrainer && (
          <button
            type="button"
            onClick={() => onSelectTrainer(item.id)}
            className="w-full mt-0.5 py-1.5 px-3 rounded-lg text-xs font-medium bg-white/[0.03] hover:bg-white/[0.08] border border-white/[0.07] hover:border-white/15 text-zinc-300 hover:text-white transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <span>Chi tiết hồ sơ</span>
            <ChevronRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 text-zinc-400 group-hover:text-white" />
          </button>
        )}
      </div>
    );
  };

  return (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-zinc-400" />
          <h3 className="text-xs sm:text-sm font-semibold text-white tracking-tight">
            Top 3 huấn luyện viên xuất sắc trong tháng
          </h3>
        </div>
        <span className="text-[11px] text-zinc-500 hidden sm:inline">
          Xếp hạng tự động theo chỉ số OPS
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch">
        <div className="flex h-full">{renderTrainerCard(top1, "gold", 1)}</div>
        <div className="flex h-full">{renderTrainerCard(top2, "silver", 2)}</div>
        <div className="flex h-full">{renderTrainerCard(top3, "bronze", 3)}</div>
      </div>
    </div>
  );
}
