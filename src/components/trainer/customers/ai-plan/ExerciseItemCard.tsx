"use client";

import React from "react";
import {
  Clock,
  Play,
  RefreshCw,
  Pencil,
  ArrowUp,
  ArrowDown,
  Trash2,
  Sparkles,
  Plus,
  Info,
  MoreVertical,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuTrigger,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { ExerciseItem, getEnrichedSetNote } from "./types";

interface ExerciseItemCardProps {
  exercise: ExerciseItem;
  exerciseIndex: number;
  dayIndex: number;
  totalExercises: number;
  onOpenVideo: (exercise: ExerciseItem) => void;
  onSwapExercise: (dayIndex: number, exerciseIndex: number) => void;
  onEditParameters: (dayIndex: number, exerciseIndex: number) => void;
  onMoveExercise: (dayIndex: number, exerciseIndex: number, direction: -1 | 1) => void;
  onDeleteExercise: (dayIndex: number, exerciseIndex: number) => void;
}

export function ExerciseItemCard({
  exercise: ex,
  exerciseIndex: eIdx,
  dayIndex,
  totalExercises,
  onOpenVideo,
  onSwapExercise,
  onEditParameters,
  onMoveExercise,
  onDeleteExercise,
}: ExerciseItemCardProps) {
  return (
    <div
      className={cn(
        "rounded-xl bg-[#090d14] border overflow-hidden transition-all",
        ex.isCustomAdded
          ? "border-amber-500/30 hover:border-amber-500/50"
          : ex.isReplaced
          ? "border-cyan-500/30 hover:border-cyan-500/50"
          : ex.isCustomized
          ? "border-emerald-500/30 hover:border-emerald-500/50"
          : "border-white/[0.08] hover:border-white/[0.14]"
      )}
    >
      {/* Exercise Header */}
      <div className="p-3.5 bg-[#111622]/70 border-b border-white/[0.06] flex items-start sm:items-center justify-between gap-3">
        {/* Left: exercise index & title & badges */}
        <div className="flex items-start sm:items-center gap-3 min-w-0 flex-1">
          <span className="flex items-center justify-center size-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs shrink-0 mt-0.5 sm:mt-0 font-mono">
            {String(eIdx + 1).padStart(2, "0")}
          </span>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h4 className="font-bold text-xs sm:text-sm text-white truncate">
                {ex.exerciseName}
              </h4>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08] shrink-0">
                {ex.muscleGroup}
              </span>

              {/* Badges indicating modification state */}
              {ex.isReplaced ? (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1 shrink-0">
                  <RefreshCw className="size-2.5" />
                  Replaced
                </span>
              ) : ex.isCustomAdded ? (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1 shrink-0">
                  <Plus className="size-2.5" />
                  Added
                </span>
              ) : ex.isCustomized ? (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1 shrink-0">
                  <Pencil className="size-2.5" />
                  Edited
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.05] text-zinc-400 border border-white/[0.08] flex items-center gap-1 shrink-0">
                  <Sparkles className="size-2.5 text-emerald-400" />
                  AI
                </span>
              )}
            </div>

            {ex.isReplaced && ex.originalExerciseName && (
              <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
                Replaces: <span className="line-through text-zinc-500">{ex.originalExerciseName}</span>
              </p>
            )}

            <div className="flex items-center gap-2 sm:gap-2.5 mt-1 text-[11px] text-zinc-400 flex-wrap">
              <span className="flex items-center gap-1">
                <Clock className="size-3 text-zinc-500" />
                Rest: <strong className="text-zinc-300 font-medium">{ex.restSeconds || 60}s</strong>
              </span>
              <span>•</span>
              <span>
                Sets: <strong className="text-emerald-400 font-medium">{ex.targetSets}</strong>
              </span>
              <span>•</span>
              <span>
                Reps: <strong className="text-zinc-200 font-medium">{ex.targetReps}</strong>
              </span>
              {ex.targetWeightKg !== undefined && (
                <>
                  <span>•</span>
                  <span>
                    Weight: <strong className="text-amber-400 font-bold">{ex.targetWeightKg > 0 ? `${ex.targetWeightKg} kg` : "Bodyweight"}</strong>
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* 1. MOBILE 3-DOTS ACTION MENU (Shown on mobile screens < md) */}
        <div className="flex md:hidden items-center shrink-0">
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="size-8 rounded-lg bg-[#090d14] hover:bg-white/[0.08] active:scale-95 border border-white/[0.08] text-zinc-300 hover:text-white transition flex items-center justify-center cursor-pointer shadow-xs"
                aria-label="More exercise actions"
              >
                <MoreVertical className="size-4" />
              </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-52 bg-[#111622] border-white/[0.1] shadow-2xl p-1.5 z-50">
              {ex.videoUrl && (
                <DropdownMenuItem
                  onClick={() => onOpenVideo(ex)}
                  className="text-emerald-400 hover:text-emerald-300 hover:bg-emerald-500/10 cursor-pointer flex items-center gap-2 py-2"
                >
                  <Play className="size-3.5 fill-emerald-400 text-emerald-400" />
                  <span>Watch Demo Video</span>
                </DropdownMenuItem>
              )}

              <DropdownMenuItem
                onClick={() => onEditParameters(dayIndex, eIdx)}
                className="text-zinc-200 hover:text-white cursor-pointer flex items-center gap-2 py-2"
              >
                <Pencil className="size-3.5 text-emerald-400" />
                <span>Edit Sets &amp; Weights</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onSwapExercise(dayIndex, eIdx)}
                className="text-blue-300 hover:text-blue-200 hover:bg-blue-500/10 cursor-pointer flex items-center gap-2 py-2"
              >
                <RefreshCw className="size-3.5 text-blue-400" />
                <span>Swap Exercise</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onMoveExercise(dayIndex, eIdx, -1)}
                disabled={eIdx === 0}
                className={cn(
                  "text-zinc-300 cursor-pointer flex items-center gap-2 py-2",
                  eIdx === 0 && "opacity-40 pointer-events-none"
                )}
              >
                <ArrowUp className="size-3.5 text-zinc-400" />
                <span>Move Up</span>
              </DropdownMenuItem>

              <DropdownMenuItem
                onClick={() => onMoveExercise(dayIndex, eIdx, 1)}
                disabled={eIdx === totalExercises - 1}
                className={cn(
                  "text-zinc-300 cursor-pointer flex items-center gap-2 py-2",
                  eIdx === totalExercises - 1 && "opacity-40 pointer-events-none"
                )}
              >
                <ArrowDown className="size-3.5 text-zinc-400" />
                <span>Move Down</span>
              </DropdownMenuItem>

              <DropdownMenuSeparator className="bg-white/[0.08] my-1" />

              <DropdownMenuItem
                onClick={() => onDeleteExercise(dayIndex, eIdx)}
                className="text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 cursor-pointer flex items-center gap-2 py-2"
              >
                <Trash2 className="size-3.5" />
                <span>Remove Exercise</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>

        {/* 2. DESKTOP ACTION BUTTONS TOOLBAR (Shown on desktop >= md) */}
        <div className="hidden md:flex items-center gap-1.5 shrink-0">
          {/* Video button */}
          {ex.videoUrl && (
            <button
              type="button"
              onClick={() => onOpenVideo(ex)}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 active:scale-95 transition cursor-pointer h-8"
              title="Watch video demonstration"
            >
              <Play className="size-3 fill-emerald-400 text-emerald-400 shrink-0" />
              <span>Video</span>
            </button>
          )}

          {/* Swap Exercise Button */}
          <button
            type="button"
            onClick={() => onSwapExercise(dayIndex, eIdx)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20 hover:bg-blue-500/20 active:scale-95 transition cursor-pointer h-8"
            title="Swap with another exercise from library"
          >
            <RefreshCw className="size-3 text-blue-400 shrink-0" />
            <span>Swap</span>
          </button>

          {/* Edit Parameters Button */}
          <button
            type="button"
            onClick={() => onEditParameters(dayIndex, eIdx)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-white/[0.06] text-zinc-200 border border-white/[0.1] hover:bg-white/[0.12] active:scale-95 transition cursor-pointer h-8"
            title="Edit sets, reps, weight, and rest intervals"
          >
            <Pencil className="size-3 text-emerald-400 shrink-0" />
            <span>Edit Sets</span>
          </button>

          {/* Reorder buttons */}
          <div className="flex items-center bg-[#090d14] rounded-lg border border-white/[0.08] p-0.5 h-8">
            <button
              type="button"
              disabled={eIdx === 0}
              onClick={() => onMoveExercise(dayIndex, eIdx, -1)}
              className="size-7 rounded text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center active:scale-95"
              title="Move Up"
            >
              <ArrowUp className="size-3.5" />
            </button>
            <button
              type="button"
              disabled={eIdx === totalExercises - 1}
              onClick={() => onMoveExercise(dayIndex, eIdx, 1)}
              className="size-7 rounded text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer flex items-center justify-center active:scale-95"
              title="Move Down"
            >
              <ArrowDown className="size-3.5" />
            </button>
          </div>

          {/* Delete Exercise Button */}
          <button
            type="button"
            onClick={() => onDeleteExercise(dayIndex, eIdx)}
            className="size-8 rounded-lg text-rose-400 hover:bg-rose-500/10 active:scale-95 transition cursor-pointer border border-rose-500/20 flex items-center justify-center"
            title="Remove exercise from session"
          >
            <Trash2 className="size-3.5" />
          </button>
        </div>
      </div>

      {/* Desktop Table View of Sets */}
      <div className="hidden sm:block overflow-x-auto scrollbar-thin">
        <table className="w-full min-w-[620px] text-left text-xs table-auto">
          <thead>
            <tr className="bg-[#0b101b] text-zinc-400 uppercase text-[10px] font-semibold tracking-wider border-b border-white/[0.04]">
              <th className="py-2.5 px-3.5 w-16 text-center whitespace-nowrap">Set</th>
              <th className="py-2.5 px-3.5 w-28 whitespace-nowrap">Category</th>
              <th className="py-2.5 px-3.5 w-32 text-center whitespace-nowrap">Reps</th>
              <th className="py-2.5 px-3.5 w-36 text-center whitespace-nowrap">Weight (kg)</th>
              <th className="py-2.5 px-3.5 min-w-[220px] whitespace-nowrap">Target &amp; Instructions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {ex.setDetails && ex.setDetails.length > 0 ? (
              ex.setDetails.map((s, sIdx) => {
                const isWarmup =
                  s.note?.toLowerCase().includes("khởi động") ||
                  s.note?.toLowerCase().includes("warmup") ||
                  s.note?.toLowerCase().includes("warm-up") ||
                  (sIdx === 0 && ex.setDetails!.length > 2);
                const isMain =
                  s.note?.toLowerCase().includes("chính") ||
                  s.note?.toLowerCase().includes("main") ||
                  s.note?.toLowerCase().includes("working") ||
                  s.note?.toLowerCase().includes("top") ||
                  sIdx === ex.setDetails!.length - 1;
                return (
                  <tr
                    key={sIdx}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                      <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] font-semibold text-zinc-200 font-mono">
                        {s.setNumber}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 whitespace-nowrap">
                      {isWarmup ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                          Warm-up
                        </span>
                      ) : isMain ? (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                          Working Set
                        </span>
                      ) : (
                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                          Progressive
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                      <span className="text-zinc-100 font-semibold text-xs tabular-nums font-mono">
                        {s.reps}
                      </span>
                      <span className="text-zinc-500 text-[10px] ml-1">
                        reps
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                      <span className="text-amber-400 font-bold text-xs tabular-nums font-mono">
                        {s.weightKg > 0 ? `${s.weightKg} kg` : "Bodyweight"}
                      </span>
                    </td>
                    <td className="py-2.5 px-3.5 text-zinc-300 text-[11px] leading-relaxed">
                      {getEnrichedSetNote(s.note, isWarmup, isMain)}
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr className="hover:bg-white/[0.02]">
                <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                  <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] text-[11px] font-semibold text-zinc-200 font-mono">
                    {ex.targetSets}
                  </span>
                </td>
                <td className="py-2.5 px-3.5 whitespace-nowrap">
                  <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                    Standard
                  </span>
                </td>
                <td className="py-2.5 px-3.5 text-center font-semibold text-zinc-100 text-xs whitespace-nowrap font-mono">
                  {ex.targetReps} reps
                </td>
                <td className="py-2.5 px-3.5 text-center text-amber-400 font-bold text-xs whitespace-nowrap font-mono">
                  {ex.targetWeightKg ? `${ex.targetWeightKg} kg` : "Bodyweight"}
                </td>
                <td className="py-2.5 px-3.5 text-zinc-300 text-[11px] leading-relaxed">
                  {ex.notes || "Controlled breathing cadence, peak muscle contraction"}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Mobile View */}
      <div className="block sm:hidden divide-y divide-white/[0.04] p-3 space-y-2.5">
        {ex.setDetails && ex.setDetails.length > 0 ? (
          ex.setDetails.map((s, sIdx) => {
            const isWarmup =
              s.note?.toLowerCase().includes("khởi động") ||
              s.note?.toLowerCase().includes("warmup") ||
              s.note?.toLowerCase().includes("warm-up") ||
              (sIdx === 0 && ex.setDetails!.length > 2);
            const isMain =
              s.note?.toLowerCase().includes("chính") ||
              s.note?.toLowerCase().includes("main") ||
              s.note?.toLowerCase().includes("working") ||
              s.note?.toLowerCase().includes("top") ||
              sIdx === ex.setDetails!.length - 1;
            return (
              <div
                key={sIdx}
                className="pt-2.5 first:pt-0 flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] font-semibold text-zinc-200 font-mono">
                      {s.setNumber}
                    </span>
                    {isWarmup ? (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                        Warm-up
                      </span>
                    ) : isMain ? (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                        Working Set
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                        Progressive
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 font-semibold text-xs tabular-nums font-mono">
                    <span className="text-zinc-100">{s.reps} reps</span>
                    <span className="text-zinc-600">×</span>
                    <span className="text-amber-400 font-bold">
                      {s.weightKg > 0 ? `${s.weightKg} kg` : "Bodyweight"}
                    </span>
                  </div>
                </div>
                <p className="text-[11px] text-zinc-400 pl-7 leading-relaxed">
                  {getEnrichedSetNote(s.note, isWarmup, isMain)}
                </p>
              </div>
            );
          })
        ) : (
          <div className="flex items-center justify-between text-xs py-1">
            <span className="text-zinc-300">
              {ex.targetSets} sets × {ex.targetReps}
            </span>
            <span className="text-amber-400 font-bold font-mono">
              {ex.targetWeightKg ? `${ex.targetWeightKg} kg` : "Bodyweight"}
            </span>
          </div>
        )}
      </div>

      {/* Trainer notes */}
      {ex.notes && (
        <div className="px-3.5 py-2 bg-[#0c121e] border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-zinc-400">
          <Info className="size-3 text-emerald-400 shrink-0" />
          <span>
            <strong className="text-zinc-300">Trainer&apos;s Note:</strong> {ex.notes}
          </span>
        </div>
      )}
    </div>
  );
}
