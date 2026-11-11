"use client";

import React, { useMemo } from "react";
import {
  Dumbbell,
  CheckCircle2,
  AlertTriangle,
  MinusCircle,
  TrendingUp,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { LiveExerciseItem, SavedWorkoutLogItem } from "./live-session-types";

interface SetDetailItem {
  set?: number;
  setNumber?: number;
  reps?: string | number;
  weight?: string | number;
}

interface WorkoutPerformanceSummaryProps {
  logs: SavedWorkoutLogItem[];
  prescribedExercises?: LiveExerciseItem[];
  totalVolumeKg?: number;
  estimatedCalories?: number;
}

/**
 * Helper to resolve target weight and target repetitions for a specific set.
 * Handles cases where target_reps is formatted as:
 * - Multi-set sequence (e.g. "10-12-10-12" -> set 1: 10 reps, set 2: 12 reps)
 * - Standard rep range (e.g. "10 - 12" -> "10-12 reps")
 * - Single number (e.g. "10" -> "10 reps")
 * - Array of detailed set specifications (setDetails)
 */
function getTargetForSet(
  ex: LiveExerciseItem,
  setNumber: number,
  setIndex: number
): { targetRepsText: string; baselineReps: number; targetWeight: number } {
  // 1. If setDetails array is present and has set-level specifics
  if (Array.isArray(ex.setDetails) && ex.setDetails.length > 0) {
    const list = ex.setDetails as SetDetailItem[];
    const matched =
      list.find(
        (s) => s.set === setNumber || s.setNumber === setNumber
      ) || list[setIndex];
    if (matched) {
      const reps =
        matched.reps !== undefined && matched.reps !== null
          ? String(matched.reps).trim()
          : "";
      const weight =
        matched.weight !== undefined && matched.weight !== null
          ? Number(matched.weight)
          : Number(ex.targetWeightKg) || 0;
      if (reps) {
        const numMatch = reps.match(/\d+/);
        return {
          targetRepsText: reps.includes("rep") ? reps : `${reps} reps`,
          baselineReps: numMatch ? parseInt(numMatch[0], 10) : 10,
          targetWeight: weight,
        };
      }
    }
  }

  // 2. Parse targetReps string
  const rawReps = (ex.targetReps || "10 - 12").trim();
  const targetWeight = Number(ex.targetWeightKg) || 0;

  // Split by '-' or ',' or '/'
  const parts = rawReps
    .split(/[-,\/]/)
    .map((s) => s.trim())
    .filter(Boolean);

  // If there are more than 2 parts (e.g. "10-12-10-12"), each value is allocated to its respective set
  if (parts.length > 2) {
    const val = parts[setIndex] || parts[parts.length - 1] || "10";
    return {
      targetRepsText: `${val} reps`,
      baselineReps: parseInt(val, 10) || 10,
      targetWeight,
    };
  }

  // If 2 parts like "10-12" (standard rep range)
  if (parts.length === 2) {
    return {
      targetRepsText: `${parts[0]}-${parts[1]} reps`,
      baselineReps: parseInt(parts[0], 10) || 10,
      targetWeight,
    };
  }

  // Single number like "10"
  return {
    targetRepsText: `${rawReps.includes("rep") ? rawReps : `${rawReps} reps`}`,
    baselineReps: parseInt(rawReps, 10) || 10,
    targetWeight,
  };
}

export function WorkoutPerformanceSummary({
  logs = [],
  prescribedExercises = [],
}: WorkoutPerformanceSummaryProps) {
  // Group logs by pldId
  const logsByPldId = useMemo(() => {
    const map = new Map<string, SavedWorkoutLogItem[]>();
    logs.forEach((log) => {
      const existing = map.get(log.pldId) || [];
      existing.push(log);
      map.set(log.pldId, existing);
    });
    // Sort each group by setNumber
    map.forEach((items) => items.sort((a, b) => a.setNumber - b.setNumber));
    return map;
  }, [logs]);

  // Identify any ad-hoc logged exercises that were not part of the prescribed plan
  const extraLogsByPldId = useMemo(() => {
    const prescribedPldIds = new Set(prescribedExercises.map((e) => e.pldId));
    const extraMap = new Map<string, SavedWorkoutLogItem[]>();
    logs.forEach((log) => {
      if (!prescribedPldIds.has(log.pldId)) {
        const existing = extraMap.get(log.pldId) || [];
        existing.push(log);
        extraMap.set(log.pldId, existing);
      }
    });
    return extraMap;
  }, [logs, prescribedExercises]);

  const hasAnyData = prescribedExercises.length > 0 || logs.length > 0;

  if (!hasAnyData) {
    return (
      <div className="p-6 rounded-2xl bg-zinc-900/60 border border-white/[0.08] text-center text-zinc-400">
        <Dumbbell className="size-8 mx-auto mb-2 text-zinc-600" />
        <p className="text-xs">No workout routine or performance logs found for this session.</p>
      </div>
    );
  }

  return (
    <div className="p-5 rounded-2xl bg-zinc-900/60 border border-white/[0.08] space-y-4">
      {/* Header bar: Minimalist, clean */}
      <div className="flex items-center gap-2.5 border-b border-white/[0.06] pb-3">
        <div className="flex size-8 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
          <Dumbbell className="size-4" />
        </div>
        <div>
          <h3 className="text-sm font-bold text-white uppercase tracking-wider">
            Workout Performance Summary
          </h3>
          <p className="text-[11px] text-zinc-400">
            Prescribed Lesson Plan vs. Actual Completed Performance
          </p>
        </div>
      </div>

      {/* List of Prescribed Exercises */}
      <div className="space-y-4">
        {prescribedExercises.map((ex, exIdx) => {
          const exerciseLogs = logsByPldId.get(ex.pldId) || [];
          const hasLogs = exerciseLogs.length > 0;

          return (
            <div
              key={ex.pldId || exIdx}
              className="rounded-xl border border-white/[0.06] bg-zinc-950/40 p-4 space-y-3"
            >
              {/* Exercise Title & Muscle Header: clean title only */}
              <div className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-white/[0.08] text-[10px] font-mono font-bold text-zinc-300">
                  {exIdx + 1}
                </span>
                <span className="text-xs font-bold text-white">
                  {ex.exerciseName}
                </span>
                <span className="text-[10px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md font-medium">
                  {ex.muscleGroup}
                </span>
              </div>

              {/* Case 1: Exercise has recorded logs -> 4-Column Table */}
              {hasLogs ? (
                <div className="relative overflow-x-auto rounded-lg border border-white/[0.06] bg-[#090d14]">
                  <table className="w-full min-w-[500px] text-xs">
                    <thead>
                      <tr className="text-left text-zinc-400 border-b border-white/[0.06] bg-white/[0.02]">
                        <th className="p-2.5 font-bold w-16 text-center">Set</th>
                        <th className="p-2.5 font-bold">Target (Plan)</th>
                        <th className="p-2.5 font-bold">Actual Performance</th>
                        <th className="p-2.5 font-bold text-center w-36">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {exerciseLogs.map((log, setIdx) => {
                        const targetInfo = getTargetForSet(
                          ex,
                          log.setNumber,
                          setIdx
                        );
                        const actualWeight = Number(log.actualWeightKg) || 0;
                        const actualReps = log.actualReps || 0;
                        const weightDiff =
                          Math.round((actualWeight - targetInfo.targetWeight) * 10) /
                          10;
                        const repsDiff = actualReps - targetInfo.baselineReps;

                        return (
                          <tr
                            key={log.wlogId || log.setNumber}
                            className={cn(
                              "border-t border-white/[0.04] transition-colors",
                              log.isCompleted
                                ? "bg-emerald-500/[0.03]"
                                : "bg-white/[0.01]"
                            )}
                          >
                            <td className="p-2.5 text-center font-mono font-bold text-zinc-300">
                              #{log.setNumber}
                            </td>
                            <td className="p-2.5 font-mono text-zinc-400">
                              {targetInfo.targetWeight > 0
                                ? `${targetInfo.targetWeight} kg`
                                : "Bodyweight"}{" "}
                              × {targetInfo.targetRepsText}
                            </td>
                            <td className="p-2.5 font-mono font-bold text-white">
                              {actualWeight > 0
                                ? `${actualWeight} kg`
                                : "Bodyweight"}{" "}
                              × {actualReps} reps
                            </td>
                            <td className="p-2.5 text-center">
                              {!log.isCompleted ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-rose-400 bg-rose-500/10 border border-rose-500/20 px-2 py-0.5 rounded">
                                  <MinusCircle className="size-3" />
                                  Incomplete
                                </span>
                              ) : weightDiff > 0 ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded">
                                  <TrendingUp className="size-3" />
                                  +{weightDiff} kg
                                </span>
                              ) : repsDiff < 0 ? (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded">
                                  <AlertTriangle className="size-3" />
                                  {repsDiff} reps
                                </span>
                              ) : (
                                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                                  <CheckCircle2 className="size-3" />
                                  Target Met
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              ) : (
                /* Case 2: Exercise has NO recorded logs -> Informative Skipped Badge */
                <div className="flex items-center gap-2 p-3 rounded-lg border border-amber-500/20 bg-amber-500/[0.06] text-amber-300 text-xs">
                  <AlertTriangle className="size-4 text-amber-400 shrink-0" />
                  <span className="font-medium">
                    No workout logs recorded for this exercise in this session (Skipped / Not performed).
                  </span>
                </div>
              )}
            </div>
          );
        })}

        {/* Extra Ad-hoc exercises logged during live session if any */}
        {Array.from(extraLogsByPldId.entries()).map(([pldId, extraLogs], idx) => {
          const first = extraLogs[0];
          return (
            <div
              key={pldId}
              className="rounded-xl border border-white/[0.06] bg-zinc-950/40 p-4 space-y-3"
            >
              <div className="flex items-center gap-2">
                <span className="flex size-5 items-center justify-center rounded-full bg-white/[0.08] text-[10px] font-mono font-bold text-zinc-300">
                  {prescribedExercises.length + idx + 1}
                </span>
                <span className="text-xs font-bold text-white">
                  {first?.exerciseName || "Additional Exercise"}
                </span>
                {first?.muscleGroup && (
                  <span className="text-[10px] text-cyan-400 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md font-medium">
                    {first.muscleGroup}
                  </span>
                )}
                <span className="text-[10px] text-zinc-500 font-mono">(Ad-hoc movement)</span>
              </div>

              <div className="relative overflow-x-auto rounded-lg border border-white/[0.06] bg-[#090d14]">
                <table className="w-full min-w-[500px] text-xs">
                  <thead>
                    <tr className="text-left text-zinc-400 border-b border-white/[0.06] bg-white/[0.02]">
                      <th className="p-2.5 font-bold w-16 text-center">Set</th>
                      <th className="p-2.5 font-bold">Target</th>
                      <th className="p-2.5 font-bold">Actual Performance</th>
                      <th className="p-2.5 font-bold text-center w-36">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {extraLogs.map((log) => (
                      <tr
                        key={log.wlogId || log.setNumber}
                        className="border-t border-white/[0.04]"
                      >
                        <td className="p-2.5 text-center font-mono font-bold text-zinc-300">
                          #{log.setNumber}
                        </td>
                        <td className="p-2.5 font-mono text-zinc-500 italic">
                          Ad-hoc
                        </td>
                        <td className="p-2.5 font-mono font-bold text-white">
                          {log.actualWeightKg} kg × {log.actualReps} reps
                        </td>
                        <td className="p-2.5 text-center">
                          <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                            <CheckCircle2 className="size-3" />
                            Completed
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
