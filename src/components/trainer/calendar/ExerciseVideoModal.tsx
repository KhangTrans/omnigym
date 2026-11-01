"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Dumbbell, Info, X } from "lucide-react";
import { ExerciseVideoPlayer } from "@/components/shared/ExerciseComponents";
import { PersonalSessionExerciseItem } from "./types";

interface ExerciseVideoModalProps {
  item: PersonalSessionExerciseItem | null;
  onClose: () => void;
}

const emptySubscribe = () => () => {};

export function ExerciseVideoModal({
  item,
  onClose,
}: ExerciseVideoModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  useEffect(() => {
    if (item) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [item]);

  if (!item || !isClient) return null;

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-xl max-h-[88vh] flex flex-col rounded-2xl border border-white/[0.08] bg-[#0c1424] p-4 sm:p-5 shadow-2xl text-white my-auto overflow-hidden text-left"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute right-3.5 top-3.5 rounded-xl p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white z-10 cursor-pointer transition-colors"
        >
          <X className="size-5" />
        </button>
        <div className="flex items-center gap-2 mb-3.5 pr-8 shrink-0">
          <Dumbbell className="size-5 text-emerald-400" />
          <h3 className="text-base font-bold text-white truncate">
            {item.exercise.name}
          </h3>
        </div>
        <div className="space-y-3.5 flex-1 min-h-0 overflow-y-auto overscroll-contain custom-scrollbar pr-0.5">
          <div className="w-full">
            <ExerciseVideoPlayer
              videoUrl={item.exercise.videoUrl}
              exerciseName={item.exercise.name}
            />
          </div>
          {item.exercise.instruction && (
            <div className="rounded-xl border border-white/[0.07] bg-[#090d14] p-3.5 max-h-40 overflow-y-auto overscroll-contain custom-scrollbar">
              <h4 className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider mb-1.5 flex items-center gap-1.5">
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

  return createPortal(modalContent, document.body);
}
