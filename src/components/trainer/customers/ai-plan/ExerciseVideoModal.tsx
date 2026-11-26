"use client";

import React from "react";
import { createPortal } from "react-dom";
import { Flame, Video, X, ExternalLink } from "lucide-react";
import { ExerciseVideoPlayer } from "@/components/shared/ExerciseComponents";
import { ExerciseItem } from "./types";

interface ExerciseVideoModalProps {
  exercise: ExerciseItem | null;
  onClose: () => void;
}

export function ExerciseVideoModal({
  exercise,
  onClose,
}: ExerciseVideoModalProps) {
  if (!exercise || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 md:p-6 overflow-y-auto overscroll-contain">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity overscroll-contain"
        onClick={onClose}
      />

      <div className="relative w-full max-w-3xl rounded-t-2xl sm:rounded-2xl bg-[#111622] border border-white/[0.08] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[94vh] sm:max-h-[90vh] my-0 sm:my-auto overscroll-contain">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20 shrink-0">
          <div className="space-y-1 pr-3 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-[#090d14] text-zinc-300 border border-white/[0.08]">
                <Flame className="w-3 h-3 text-orange-400" />
                {exercise.muscleGroup}
              </span>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Video className="w-3 h-3 text-emerald-400" />
                OmniGym Demonstration
              </span>
            </div>
            <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight truncate">
              {exercise.exerciseName}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="size-9 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-400 hover:text-white transition flex-shrink-0 cursor-pointer flex items-center justify-center shrink-0"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 overscroll-contain">
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                <span>Standard Form &amp; Movement Execution</span>
              </h4>
              {exercise.videoUrl && (
                <a
                  href={exercise.videoUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                >
                  Open external video <ExternalLink className="size-3" />
                </a>
              )}
            </div>
            <ExerciseVideoPlayer
              videoUrl={exercise.videoUrl}
              exerciseName={exercise.exerciseName}
            />
          </div>

          {/* 4 Stats Footer */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 p-3 sm:p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs tabular-nums">
            <div>
              <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Muscle Target</span>
              <span className="font-semibold text-white mt-0.5 block text-xs">
                {exercise.muscleGroup}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Training Volume</span>
              <span className="font-semibold text-emerald-400 mt-0.5 block text-xs">
                {exercise.targetSets} sets × {exercise.targetReps}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Suggested Weight</span>
              <span className="font-semibold text-amber-400 mt-0.5 block text-xs font-mono">
                {exercise.targetWeightKg ? `${exercise.targetWeightKg} kg` : "Bodyweight"}
              </span>
            </div>
            <div>
              <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Rest Interval</span>
              <span className="font-semibold text-zinc-300 mt-0.5 block text-xs font-mono">
                {exercise.restSeconds || 60} seconds
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
