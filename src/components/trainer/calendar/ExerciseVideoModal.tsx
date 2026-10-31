"use client";

import React from "react";
import { Dumbbell, Info, X } from "lucide-react";
import { ExerciseVideoPlayer } from "@/components/shared/ExerciseComponents";
import { PersonalSessionExerciseItem } from "./types";

interface ExerciseVideoModalProps {
  item: PersonalSessionExerciseItem | null;
  onClose: () => void;
}

export function ExerciseVideoModal({
  item,
  onClose,
}: ExerciseVideoModalProps) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/85 p-4 backdrop-blur-md animate-in fade-in">
      <div className="relative w-full max-w-3xl rounded-3xl border border-zinc-800 bg-[#0c1424] p-5 sm:p-6 shadow-2xl text-white">
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white z-10 cursor-pointer"
        >
          <X className="size-5" />
        </button>
        <div className="flex items-center gap-2 mb-4">
          <Dumbbell className="size-5 text-emerald-400" />
          <h3 className="text-lg font-bold text-white">
            {item.exercise.name}
          </h3>
        </div>
        <div className="space-y-4">
          <ExerciseVideoPlayer
            videoUrl={item.exercise.videoUrl}
            exerciseName={item.exercise.name}
          />
          {item.exercise.instruction && (
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4 max-h-48 overflow-y-auto scrollbar-thin scrollbar-thumb-zinc-700">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Info className="size-3.5 text-cyan-400" />
                Technique Guidance & Notes
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line">
                {item.exercise.instruction}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
