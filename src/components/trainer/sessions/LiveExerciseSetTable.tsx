"use client";

import React from "react";
import { Minus, Plus, Check, Info } from "lucide-react";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { LiveExerciseItem, SetRow } from "./live-session-types";

interface LiveExerciseSetTableProps {
  exercise: LiveExerciseItem | null;
  sets: SetRow[];
  onUpdateSet: (index: number, patch: Partial<SetRow>) => void;
  onSetCompleted: (index: number, restSeconds: number) => void;
}

export function LiveExerciseSetTable({
  exercise,
  sets,
  onUpdateSet,
  onSetCompleted,
}: LiveExerciseSetTableProps) {
  if (!exercise) {
    return (
      <div className="py-12 text-center text-xs text-zinc-400">
        Select an exercise from the left list to track details.
      </div>
    );
  }

  // Stepper helper for Weight (step: 0.5 kg, min: 0, max: 300)
  const adjustWeight = (index: number, currentWeight: number, delta: number) => {
    const nextVal = Math.round((currentWeight + delta) * 10) / 10;
    const clamped = Math.min(300, Math.max(0, nextVal));
    onUpdateSet(index, { weight: clamped });
  };

  // Stepper helper for Reps (step: 1 rep, min: 1, max: 50)
  const adjustReps = (index: number, currentReps: number, delta: number) => {
    const clamped = Math.min(50, Math.max(1, currentReps + delta));
    onUpdateSet(index, { reps: clamped });
  };

  return (
    <div className="space-y-4">
      {/* Exercise instruction / form tips */}
      {exercise.instruction && (
        <div className="rounded-xl border border-white/[0.08] bg-[#090d14] p-3 text-xs text-zinc-300 flex items-start gap-2.5">
          <Info className="size-4 text-emerald-400 shrink-0 mt-0.5" />
          <div>
            <span className="font-bold text-emerald-400">Execution Tip: </span>
            <span>{exercise.instruction}</span>
          </div>
        </div>
      )}

      {/* Set rows table with responsive layout */}
      <div className="relative overflow-x-auto rounded-xl border border-white/[0.08] bg-[#090d14]">
        <table className="w-full min-w-[560px] text-xs">
          <thead>
            <tr className="text-left text-zinc-400 border-b border-white/[0.08] bg-white/[0.02]">
              <th className="p-3 font-bold w-14">Set</th>
              <th className="p-3 font-bold">Weight (kg)</th>
              <th className="p-3 font-bold">Reps</th>
              <th className="p-3 font-bold text-center">Set Volume</th>
              <th className="p-3 font-bold text-center w-28">Status</th>
            </tr>
          </thead>
          <tbody>
            {sets.map((row, j) => {
              const rowVolume = Math.round(row.weight * row.reps * 10) / 10;

              return (
                <tr
                  key={j}
                  className={cn(
                    "border-t border-white/[0.06] transition-colors",
                    row.done
                      ? "bg-emerald-500/[0.08] border-emerald-500/20"
                      : "hover:bg-white/[0.02]"
                  )}
                >
                  {/* Set number */}
                  <td className="p-3 font-mono font-bold text-white">
                    <span className="flex size-6 items-center justify-center rounded-md bg-white/[0.06] text-xs">
                      {j + 1}
                    </span>
                  </td>

                  {/* Weight with 0.5kg Steppers */}
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustWeight(j, row.weight, -0.5)}
                        disabled={row.weight <= 0}
                        className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Decrease weight by 0.5 kg"
                      >
                        <Minus className="size-3.5" />
                      </button>

                      <div className="relative">
                        <Input
                          type="number"
                          step="0.5"
                          min={0}
                          max={300}
                          className="w-20 h-8 text-center text-xs font-mono font-bold bg-[#0c1424] border-white/10 text-white focus-visible:border-emerald-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          value={row.weight}
                          onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            const safeVal = isNaN(val) ? 0 : Math.min(300, Math.max(0, val));
                            onUpdateSet(j, { weight: safeVal });
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => adjustWeight(j, row.weight, 0.5)}
                        disabled={row.weight >= 300}
                        className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Increase weight by 0.5 kg"
                      >
                        <Plus className="size-3.5" />
                      </button>
                      <span className="text-[11px] text-zinc-500 font-mono">kg</span>
                    </div>
                  </td>

                  {/* Reps with 1 rep Steppers */}
                  <td className="p-3">
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => adjustReps(j, row.reps, -1)}
                        disabled={row.reps <= 1}
                        className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Decrease reps by 1"
                      >
                        <Minus className="size-3.5" />
                      </button>

                      <div className="relative">
                        <Input
                          type="number"
                          step="1"
                          min={1}
                          max={50}
                          className="w-16 h-8 text-center text-xs font-mono font-bold bg-[#0c1424] border-white/10 text-white focus-visible:border-emerald-500/50 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                          value={row.reps}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            const safeVal = isNaN(val) ? 1 : Math.min(50, Math.max(1, val));
                            onUpdateSet(j, { reps: safeVal });
                          }}
                        />
                      </div>

                      <button
                        type="button"
                        onClick={() => adjustReps(j, row.reps, 1)}
                        disabled={row.reps >= 50}
                        className="flex size-7 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition-colors"
                        title="Increase reps by 1"
                      >
                        <Plus className="size-3.5" />
                      </button>
                      <span className="text-[11px] text-zinc-500 font-mono">reps</span>
                    </div>
                  </td>

                  {/* Set volume calculation */}
                  <td className="p-3 text-center font-mono">
                    <span
                      className={cn(
                        "font-semibold",
                        row.done ? "text-cyan-400" : "text-zinc-400"
                      )}
                    >
                      {rowVolume.toLocaleString("en-US")} kg
                    </span>
                  </td>

                  {/* Complete Button */}
                  <td className="p-3 text-center">
                    <button
                      type="button"
                      onClick={() => {
                        const nextDone = !row.done;
                        onUpdateSet(j, { done: nextDone });
                        if (nextDone) {
                          onSetCompleted(j + 1, exercise.restSeconds || 60);
                        }
                      }}
                      className={cn(
                        "inline-flex items-center justify-center gap-1.5 h-8 px-3 rounded-lg text-xs font-bold transition-all cursor-pointer shadow-sm",
                        row.done
                          ? "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-emerald-950/40"
                          : "border border-white/10 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.08] hover:text-white"
                      )}
                    >
                      {row.done ? (
                        <>
                          <Check className="size-3.5 stroke-[3]" />
                          <span>Done</span>
                        </>
                      ) : (
                        <span>Mark Done</span>
                      )}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
