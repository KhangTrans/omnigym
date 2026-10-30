"use client";

import React, { useEffect } from "react";
import {
  X,
  Flame,
  Info,
  ShieldCheck,
} from "lucide-react";
import {
  ExerciseVideoPlayer,
  ExerciseTechnicalGuidance,
} from "@/components/shared/ExerciseComponents";
import {
  ExerciseItem,
  formatExerciseLevel,
  formatMuscleGroup,
  formatEquipment,
} from "./types";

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
  // Prevent page scroll and listen to ESC key when modal opens
  useEffect(() => {
    if (!isOpen || !exercise) return;

    const originalOverflow = document.body.style.overflow;
    const originalPaddingRight = document.body.style.paddingRight;

    // Calculate scrollbar width to prevent layout shift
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
    const formatted = formatExerciseLevel(level);
    switch (formatted) {
      case "Advanced":
        return "bg-rose-500/10 text-rose-400 border-rose-500/20";
      case "Intermediate":
        return "bg-amber-500/10 text-amber-400 border-amber-500/20";
      case "Beginner":
      default:
        return "bg-emerald-500/10 text-emerald-400 border-emerald-500/20";
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-xs transition-opacity overscroll-contain"
        onClick={onClose}
      />

      {/* Modal Dialog Content */}
      <div className="relative w-full max-w-3xl rounded-2xl bg-[#111622] border border-white/[0.08] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[90vh] my-auto overscroll-contain">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 sm:px-6 py-4 border-b border-white/[0.07] bg-[#111622] sticky top-0 z-20">
          <div className="space-y-1 pr-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#090d14] text-zinc-300 border border-white/[0.07]">
                <Flame className="w-3 h-3 text-orange-400" />
                {formatMuscleGroup(exercise.muscle_group)}
              </span>
              <span
                className={`px-2.5 py-0.5 rounded-full text-[11px] font-medium border ${getLevelBadge(
                  exercise.level
                )}`}
              >
                {formatExerciseLevel(exercise.level)}
              </span>
            </div>
            <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
              {exercise.name}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition flex-shrink-0 cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-5 overscroll-contain">
          {/* Video Player */}
          <div className="space-y-2">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
              Exercise Demonstration
            </h4>
            <ExerciseVideoPlayer
              videoUrl={exercise.videoUrl}
              exerciseName={exercise.name}
            />
          </div>

          {/* Quick Specifications Meta Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 p-4 rounded-xl bg-[#090d14] border border-white/[0.07] text-xs">
            <div>
              <span className="text-zinc-500 font-medium block">Primary Muscle</span>
              <span className="font-semibold text-white mt-0.5 block">
                {formatMuscleGroup(exercise.muscle_group)}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 font-medium block">Equipment</span>
              <span className="font-semibold text-white mt-0.5 block">
                {formatEquipment(exercise.equipment)}
              </span>
            </div>
            <div className="col-span-2 sm:col-span-1">
              <span className="text-zinc-500 font-medium block">Training Level</span>
              <span className="font-semibold text-emerald-400 mt-0.5 block">
                {formatExerciseLevel(exercise.level)}
              </span>
            </div>
          </div>

          {/* Technical Step-by-Step Guidance */}
          <div className="space-y-2 pt-1">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Info className="w-3.5 h-3.5 text-emerald-400" />
              <span>Detailed Technical Guidance</span>
            </h4>
            <div className="p-4 sm:p-5 rounded-xl bg-[#090d14] border border-white/[0.07]">
              <ExerciseTechnicalGuidance instruction={exercise.instruction} />
            </div>
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-5 sm:px-6 py-3.5 border-t border-white/[0.07] bg-[#111622] flex items-center justify-between gap-3">
          <div className="flex items-center gap-1.5 text-xs text-zinc-500">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Standard technique verified by OmniGym</span>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-xs font-medium text-zinc-200 bg-[#090d14] hover:bg-white/[0.05] border border-white/[0.08] transition cursor-pointer"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
}
