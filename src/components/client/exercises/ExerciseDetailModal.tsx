"use client";

import React, { useEffect } from "react";
import {
  X,
  Dumbbell,
  Flame,
  SlidersHorizontal,
  Info,
  Layers,
  ChevronRight,
  ShieldCheck,
} from "lucide-react";
import {
  ExerciseVideoPlayer,
  ExerciseTechnicalGuidance,
} from "@/components/shared/ExerciseComponents";
import { ExerciseItem } from "./types";

interface ExerciseDetailModalProps {
  exercise: ExerciseItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function ExerciseDetailModal({
  exercise,
  isOpen,
  onClose,
}: ExerciseDetailModalProps) {
  // Khóa cuộn trang nền và lắng nghe phím ESC khi Modal mở
  useEffect(() => {
    if (!isOpen || !exercise) return;

    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;

    // Tính toán độ rộng thanh cuộn để tránh giật giao diện (Layout Shift)
    const scrollBarWidth =
      window.innerWidth - document.documentElement.clientWidth;
    if (scrollBarWidth > 0) {
      document.body.style.paddingRight = `${scrollBarWidth}px`;
    }
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalOverflow;
      document.body.style.paddingRight = originalPaddingRight;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, exercise, onClose]);

  if (!isOpen || !exercise) return null;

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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-slate-950/80 backdrop-blur-md transition-opacity overscroll-contain"
        onClick={onClose}
      />

      {/* Modal Dialog Content */}
      <div className="relative w-full max-w-3xl rounded-3xl bg-[#0c1424] border border-[#1a2438] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh] my-auto overscroll-contain">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4.5 border-b border-[#1a2438] bg-[#0a0f1d]/80 sticky top-0 z-20 backdrop-blur-sm">
          <div className="space-y-1 pr-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-[#121c32] text-zinc-300 border border-[#1a2b4b]/60">
                <Flame className="w-3 h-3 text-orange-400" />
                {exercise.muscle_group}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${getLevelBadge(
                  exercise.level
                )}`}
              >
                {exercise.level || "Mới bắt đầu"}
              </span>
            </div>
            <h2 className="text-lg sm:text-xl font-black text-white tracking-wide">
              {exercise.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 rounded-full bg-zinc-800/60 hover:bg-zinc-800 text-zinc-400 hover:text-white transition flex-shrink-0 cursor-pointer"
            aria-label="Đóng cửa sổ"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6 overscroll-contain">
          {/* Video Player */}
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <span>Thị phạm động tác</span>
            </h4>
            <ExerciseVideoPlayer
              videoUrl={exercise.videoUrl}
              exerciseName={exercise.name}
            />
          </div>

          {/* Quick Specifications Meta Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-[#121c32]/50 border border-[#1a2b4b]/60 text-xs">
            <div>
              <span className="text-zinc-500 font-medium block">Nhóm cơ chính</span>
              <span className="font-bold text-white mt-0.5 block">
                {exercise.muscle_group}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 font-medium block">Dụng cụ tập</span>
              <span className="font-bold text-white mt-0.5 block">
                {exercise.equipment || "Không yêu cầu"}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-zinc-500 font-medium block">Mức độ áp dụng</span>
              <span className="font-bold text-emerald-400 mt-0.5 block">
                {exercise.level || "Mới bắt đầu"}
              </span>
            </div>
          </div>

          {/* Technical Step-by-Step Guidance */}
          <div className="space-y-2 pt-2">
            <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-4 h-4 text-emerald-400" />
              <span>Hướng dẫn kỹ thuật chi tiết</span>
            </h4>
            <div className="p-5 rounded-2xl bg-[#070b13]/60 border border-[#1a2438]">
              <ExerciseTechnicalGuidance instruction={exercise.instruction} />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 border-t border-[#1a2438] bg-[#0a0f1d]/80 flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Kỹ thuật chuẩn kiểm định bởi OmniGym</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl text-xs font-bold text-zinc-200 bg-[#121c32] hover:bg-[#1a2847] border border-[#1a2b4b]/60 transition cursor-pointer"
          >
            Đóng cửa sổ
          </button>
        </div>
      </div>
    </div>
  );
}
