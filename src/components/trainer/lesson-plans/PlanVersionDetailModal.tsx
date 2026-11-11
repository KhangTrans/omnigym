"use client";

import React from "react";
import {
  Calendar,
  Clock,
  Dumbbell,
  Layers,
  Repeat,
  Target,
  Weight,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface VersionExerciseDetail {
  id: string;
  dayOfWeek: number;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number | null;
  restSeconds?: number | null;
  setDetails?: Array<{ set: number; reps: string; weight?: number }> | null;
  exercise: {
    id: string;
    name: string;
    muscleGroup: string;
    equipment?: string | null;
    level?: string | null;
    videoUrl?: string | null;
    instruction?: string | null;
  };
}

export interface PlanVersionItem {
  id: string;
  version: number;
  planName: string;
  goal: string;
  durationWeeks: number;
  status: "DRAFT" | "ACTIVE" | "ARCHIVED" | string;
  isAiGenerated: boolean;
  planType: string;
  parentPlanId?: string | null;
  isCurrent: boolean;
  daysPerWeek: number;
  totalExercises: number;
  muscleGroups: string[];
  customer?: {
    id: string;
    fullName: string;
    customerCode: string;
    avatarUrl?: string | null;
  } | null;
  details: VersionExerciseDetail[];
}

interface PlanVersionDetailModalProps {
  version: PlanVersionItem | null;
  isOpen: boolean;
  onClose: () => void;
}

const DAY_NAMES: Record<number, string> = {
  1: "Sunday",
  2: "Monday",
  3: "Tuesday",
  4: "Wednesday",
  5: "Thursday",
  6: "Friday",
  7: "Saturday",
  8: "Sunday",
};

function formatRest(seconds?: number | null): string {
  if (!seconds || seconds <= 0) return "60s";
  if (seconds < 60) return `${seconds}s`;
  const m = seconds / 60;
  return Number.isInteger(m) ? `${m} min` : `${m.toFixed(1)} min`;
}

export function PlanVersionDetailModal({
  version,
  isOpen,
  onClose,
}: PlanVersionDetailModalProps) {
  if (!version) return null;

  // Group exercises by day of week
  const exercisesByDay = version.details.reduce<Record<number, VersionExerciseDetail[]>>(
    (acc, item) => {
      if (!acc[item.dayOfWeek]) {
        acc[item.dayOfWeek] = [];
      }
      acc[item.dayOfWeek].push(item);
      return acc;
    },
    {}
  );

  const sortedDays = Object.keys(exercisesByDay)
    .map(Number)
    .sort((a, b) => a - b);

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-2xl h-[85vh] max-h-[85vh] !flex !flex-col !p-0 sm:!p-0 !gap-0 overflow-hidden bg-zinc-950 border-zinc-800 text-white">
        <DialogHeader className="p-6 border-b border-zinc-800 bg-zinc-900/60 shrink-0">
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="font-mono text-sm px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              Version v{version.version}.0
            </span>
            <span
              className={cn(
                "text-xs px-2.5 py-0.5 rounded-full font-medium border",
                version.status === "ACTIVE"
                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                  : version.status === "ARCHIVED"
                  ? "bg-zinc-800 text-zinc-400 border-zinc-700"
                  : "bg-amber-500/10 text-amber-400 border-amber-500/20"
              )}
            >
              {version.status === "ACTIVE"
                ? "Active"
                : version.status === "ARCHIVED"
                ? "Archived"
                : "Draft"}
            </span>
            {version.isAiGenerated && (
              <span className="text-xs px-2.5 py-0.5 rounded-full font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
                AI Smart Coach
              </span>
            )}
          </div>
          <DialogTitle className="text-lg font-bold text-white truncate" title={version.planName}>
            {version.planName}
          </DialogTitle>
          <div className="flex flex-wrap items-center gap-4 text-xs text-zinc-400 mt-2">
            <span className="flex items-center gap-1">
              <Target className="w-3.5 h-3.5 text-zinc-400" />
              Goal: <strong className="text-zinc-200">{version.goal}</strong>
            </span>
            <span className="flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-zinc-400" />
              Duration: <strong className="text-zinc-200">{version.durationWeeks} weeks</strong>
            </span>
            <span className="flex items-center gap-1">
              <Dumbbell className="w-3.5 h-3.5 text-zinc-400" />
              Total Exercises: <strong className="text-zinc-200">{version.totalExercises}</strong>
            </span>
          </div>
        </DialogHeader>

        {/* Exercises list grouped by day */}
        <div className="p-6 overflow-y-auto min-h-0 flex-1 space-y-6">
          {sortedDays.length === 0 ? (
            <div className="text-center py-10 text-zinc-400 text-sm">
              No detailed exercises configured for this version.
            </div>
          ) : (
            sortedDays.map((day) => {
              const dayExercises = exercisesByDay[day] || [];
              const dayLabel = DAY_NAMES[day] || `Day ${day}`;

              return (
                <div
                  key={day}
                  className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-4 overflow-hidden"
                >
                  <div className="flex items-center gap-2 mb-3 pb-2 border-b border-zinc-800/80">
                    <Calendar className="w-4 h-4 text-emerald-400" />
                    <h4 className="text-sm font-semibold text-white">{dayLabel}</h4>
                    <span className="text-xs text-zinc-400 ml-auto">
                      {dayExercises.length} {dayExercises.length === 1 ? "exercise" : "exercises"}
                    </span>
                  </div>

                  <div className="space-y-3">
                    {dayExercises.map((item, idx) => (
                      <div
                        key={item.id || idx}
                        className="rounded-lg bg-zinc-950/60 p-3 border border-zinc-800/50 flex flex-col gap-2"
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <span className="text-sm font-medium text-zinc-100">
                              {idx + 1}. {item.exercise.name}
                            </span>
                            <span className="ml-2 text-xs px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700/40">
                              {item.exercise.muscleGroup}
                            </span>
                          </div>
                          {item.exercise.equipment && (
                            <span className="text-xs text-zinc-400 shrink-0">
                              {item.exercise.equipment}
                            </span>
                          )}
                        </div>

                        {/* Exercise specifications */}
                        <div className="flex flex-wrap items-center gap-3 text-xs text-zinc-300 pt-1">
                          <span className="flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5 text-emerald-400" />
                            {item.targetSets} sets
                          </span>
                          <span className="flex items-center gap-1">
                            <Repeat className="w-3.5 h-3.5 text-emerald-400" />
                            {item.targetReps} reps
                          </span>
                          <span className="flex items-center gap-1">
                            <Weight className="w-3.5 h-3.5 text-emerald-400" />
                            {item.targetWeightKg ? `${item.targetWeightKg} kg` : "Bodyweight"}
                          </span>
                          <span className="flex items-center gap-1">
                            <Clock className="w-3.5 h-3.5 text-emerald-400" />
                            Rest {formatRest(item.restSeconds)}
                          </span>
                        </div>

                        {/* Per-set breakdown if configured */}
                        {Array.isArray(item.setDetails) && item.setDetails.length > 0 && (
                          <div className="mt-1.5 pt-1.5 border-t border-zinc-800/50 grid grid-cols-2 sm:grid-cols-4 gap-1.5 text-xs text-zinc-400">
                            {item.setDetails.map((s, sIdx) => (
                              <div
                                key={sIdx}
                                className="px-2 py-1 rounded bg-zinc-900 border border-zinc-800 text-center"
                              >
                                <span className="text-zinc-400">Set {s.set}: </span>
                                <strong className="text-zinc-200">{s.reps}r</strong>
                                {s.weight !== undefined && s.weight !== null && (
                                  <span className="text-emerald-400 ml-1 font-mono">
                                    {s.weight}kg
                                  </span>
                                )}
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              );
            })
          )}
        </div>

        <div className="p-4 border-t border-zinc-800 bg-zinc-900/40 flex justify-end shrink-0">
          <Button variant="outline" onClick={onClose}>
            Close
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
