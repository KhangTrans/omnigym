"use client";

import React from "react";
import Link from "next/link";
import {
  Video,
  VideoOff,
  Dumbbell,
  Layers,
  ChevronRight,
  Eye,
  Sparkles,
  Flame,
} from "lucide-react";
import { ExerciseItem } from "./types";

interface ExerciseCardProps {
  exercise: ExerciseItem;
  onQuickView?: (exercise: ExerciseItem) => void;
}

export function ExerciseCard({ exercise, onQuickView }: ExerciseCardProps) {
  // Cấp độ badge color
  const getLevelBadge = (level?: string | null) => {
    switch (level) {
      case "Nâng cao":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "Trung bình":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "Mới bắt đầu":
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  };

  const hasVideo = Boolean(exercise.videoUrl && exercise.videoUrl.trim());

  return (
    <div
      onClick={() => onQuickView && onQuickView(exercise)}
      className="group relative rounded-2xl bg-[#0c1424]/70 hover:bg-[#121c32]/80 border border-[#1a2438] hover:border-emerald-500/40 p-5 transition-all duration-300 shadow-lg hover:shadow-emerald-500/5 flex flex-col justify-between cursor-pointer"
    >
      <div className="space-y-3.5">
        {/* Top Badges: Media Status & Level */}
        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1.5 min-w-0">
            {hasVideo ? (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 whitespace-nowrap">
                <Video className="w-3 h-3 shrink-0" />
                Có video hướng dẫn
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-800/60 text-zinc-400 border border-zinc-700/40 whitespace-nowrap">
                <VideoOff className="w-3 h-3 text-zinc-500 shrink-0" />
                Hướng dẫn minh họa
              </span>
            )}
          </div>

          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 whitespace-nowrap ${getLevelBadge(
              exercise.level
            )}`}
          >
            {exercise.level || "Mới bắt đầu"}
          </span>
        </div>

        {/* Exercise Title */}
        <div>
          <h3 className="text-base font-bold text-white group-hover:text-emerald-300 transition-colors line-clamp-1">
            {exercise.name}
          </h3>
          <p className="text-xs text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
            {exercise.instruction ||
              "Hướng dẫn chi tiết kỹ thuật hít thở và các bước thực hiện an toàn."}
          </p>
        </div>

        {/* Muscle group & Equipment tags */}
        <div className="flex items-center gap-2 flex-wrap pt-1">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-[#121c32] text-zinc-300 border border-[#1a2b4b]/60">
            <Flame className="w-3.5 h-3.5 text-orange-400" />
            {exercise.muscle_group}
          </span>

          {exercise.equipment && (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium bg-[#0a0f1d] text-zinc-400 border border-[#1a2438]">
              <Dumbbell className="w-3.5 h-3.5 text-zinc-500" />
              {exercise.equipment}
            </span>
          )}
        </div>
      </div>

      {/* Footer Action */}
      <div className="pt-4 mt-4 border-t border-[#1a2438]/80 flex items-center justify-between text-xs">
        <span className="text-zinc-500 font-medium group-hover:text-zinc-400 transition-colors">
          Xem kỹ thuật chuẩn
        </span>
        <div className="flex items-center gap-1 text-emerald-400 font-semibold group-hover:translate-x-1 transition-transform">
          <span>Chi tiết</span>
          <ChevronRight className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}

export function ExerciseCardSkeleton() {
  return (
    <div className="rounded-2xl bg-[#0c1424]/40 border border-[#1a2438] p-5 space-y-4 animate-pulse">
      <div className="flex items-center justify-between">
        <div className="h-5 w-28 bg-zinc-800/80 rounded-full" />
        <div className="h-5 w-16 bg-zinc-800/80 rounded-full" />
      </div>
      <div className="space-y-2">
        <div className="h-5 w-3/4 bg-zinc-800 rounded" />
        <div className="h-3.5 w-full bg-zinc-800/60 rounded" />
        <div className="h-3.5 w-2/3 bg-zinc-800/60 rounded" />
      </div>
      <div className="flex gap-2 pt-1">
        <div className="h-6 w-20 bg-zinc-800/80 rounded-lg" />
        <div className="h-6 w-24 bg-zinc-800/80 rounded-lg" />
      </div>
      <div className="pt-4 border-t border-zinc-800/60 flex justify-between">
        <div className="h-4 w-24 bg-zinc-800/60 rounded" />
        <div className="h-4 w-14 bg-zinc-800/60 rounded" />
      </div>
    </div>
  );
}
