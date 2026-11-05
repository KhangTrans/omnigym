"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  Calendar,
  Clock,
  CheckCircle2,
  Dumbbell,
  PlayCircle,
  Timer,
  Layers,
  Repeat,
  Weight,
  ChevronRight,
} from "lucide-react";
import { RoadmapDaySchedule, RoadmapExercise } from "./types";
import { cn } from "@/lib/utils";
import { formatDate } from "@/lib/format";

interface RoadmapScheduleListProps {
  schedule: RoadmapDaySchedule[];
  onSelectExercise: (exercise: RoadmapExercise) => void;
}

export function RoadmapScheduleList({
  schedule,
  onSelectExercise,
}: RoadmapScheduleListProps) {
  // Day filter (0: View all scheduled days)
  const [selectedDay, setSelectedDay] = useState<number>(0);

  if (!schedule || schedule.length === 0) {
    return (
      <div className="w-full rounded-2xl bg-zinc-900/60 border border-zinc-800 p-8 text-center space-y-3">
        <Dumbbell className="w-10 h-10 text-zinc-600 mx-auto" />
        <h3 className="text-base font-semibold text-zinc-300">
          No exercises scheduled yet
        </h3>
        <p className="text-sm text-zinc-500 max-w-md mx-auto">
          Your personal trainer is currently finalizing the workout routine for each training day.
        </p>
      </div>
    );
  }

  const filteredSchedule =
    selectedDay === 0
      ? schedule
      : schedule.filter((day) => day.dayOfWeek === selectedDay);

  return (
    <div className="w-full space-y-6">
      {/* Day Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-zinc-800/80">
        <div className="flex items-center gap-2">
          <CalendarDays className="w-5 h-5 text-emerald-400" />
          <h2 className="text-lg font-bold text-white tracking-tight">
            Weekly Workout Breakdown
          </h2>
        </div>

        {/* Filter Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
          <button
            type="button"
            onClick={() => setSelectedDay(0)}
            className={cn(
              "px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 cursor-pointer",
              selectedDay === 0
                ? "bg-emerald-500 text-zinc-950 font-semibold shadow-md shadow-emerald-500/20"
                : "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800 hover:text-white"
            )}
          >
            All Sessions ({schedule.length})
          </button>
          {schedule.map((day) => {
            let shortDate: string | null = null;
            if (day.sessionDate) {
              const parts = day.sessionDate.split("-");
              if (parts.length === 3) {
                shortDate = `${parts[2]}/${parts[1]}`;
              }
            }
            return (
              <button
                key={day.dayOfWeek}
                type="button"
                onClick={() => setSelectedDay(day.dayOfWeek)}
                className={cn(
                  "px-3 py-1.5 rounded-lg text-xs font-medium transition-all shrink-0 cursor-pointer flex items-center gap-1.5",
                  selectedDay === day.dayOfWeek
                    ? "bg-emerald-500 text-zinc-950 font-semibold shadow-md shadow-emerald-500/20"
                    : "bg-zinc-800/80 text-zinc-300 hover:bg-zinc-800 hover:text-white"
                )}
              >
                <span>{day.dayName}</span>
                {shortDate && (
                  <span
                    className={cn(
                      "text-[10px]",
                      selectedDay === day.dayOfWeek
                        ? "text-zinc-950 font-bold"
                        : "text-emerald-400 font-medium"
                    )}
                  >
                    ({shortDate})
                  </span>
                )}
                <span
                  className={cn(
                    "px-1.5 py-0.2 rounded-full text-[10px]",
                    selectedDay === day.dayOfWeek
                      ? "bg-zinc-950/30 text-zinc-950 font-bold"
                      : "bg-zinc-700/60 text-zinc-400"
                  )}
                >
                  {day.totalExercises}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Days List */}
      <div className="space-y-6">
        {filteredSchedule.map((day) => (
          <div
            key={day.dayOfWeek}
            className="w-full overflow-hidden rounded-2xl bg-zinc-900/70 border border-zinc-800/80 shadow-lg space-y-4 p-5 sm:p-6"
          >
            {/* Day Header */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-zinc-800/60">
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-sm flex items-center justify-center shrink-0">
                  {day.dayOfWeek === 8
                    ? "SUN"
                    : day.dayOfWeek === 2
                    ? "MON"
                    : day.dayOfWeek === 3
                    ? "TUE"
                    : day.dayOfWeek === 4
                    ? "WED"
                    : day.dayOfWeek === 5
                    ? "THU"
                    : day.dayOfWeek === 6
                    ? "FRI"
                    : "SAT"}
                </span>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-base sm:text-lg font-bold text-white">
                      {day.dayName}
                    </h3>
                    {day.sessionDate ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <Calendar className="w-3 h-3 shrink-0" />
                        {formatDate(day.sessionDate)}
                      </span>
                    ) : (
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-medium bg-zinc-800 text-zinc-400 border border-zinc-700/60">
                        No session scheduled
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-xs text-zinc-400 mt-1 flex-wrap">
                    {day.sessionTime && (
                      <span className="flex items-center gap-1 text-zinc-300 font-medium">
                        <Clock className="w-3 h-3 text-emerald-400" />
                        {day.sessionTime}
                      </span>
                    )}
                    {day.sessionTime && <span>•</span>}
                    <span>
                      {day.totalExercises} {day.totalExercises > 1 ? "exercises" : "exercise"}
                    </span>
                  </div>
                </div>
              </div>

              {/* Status Badge */}
              {day.sessionStatus && (
                <div className="shrink-0">
                  {day.sessionStatus === "COMPLETED" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      Completed
                    </span>
                  )}
                  {day.sessionStatus === "SCHEDULED" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-blue-500/15 text-blue-300 border border-blue-500/30">
                      <Clock className="w-3.5 h-3.5" />
                      Scheduled
                    </span>
                  )}
                  {day.sessionStatus === "IN_PROGRESS" && (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 animate-pulse">
                      In Progress
                    </span>
                  )}
                </div>
              )}
            </div>

            {/* Exercises Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
              {day.exercises.map((exercise, index) => {
                const hasVideo = !!exercise.videoUrl;
                const weightDisplay =
                  exercise.targetWeightKg && exercise.targetWeightKg > 0
                    ? `${exercise.targetWeightKg} kg`
                    : "Bodyweight";

                return (
                  <div
                    key={`${day.dayOfWeek}-${exercise.id}-${index}`}
                    onClick={() => onSelectExercise(exercise)}
                    className="group relative overflow-hidden rounded-xl bg-zinc-800/40 hover:bg-zinc-800/80 border border-zinc-700/50 hover:border-emerald-500/40 p-4 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:shadow-emerald-950/20"
                  >
                    {/* Top Row: Index + Exercise Name + Video Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex items-start gap-2.5 min-w-0 flex-1">
                        <span className="w-5 h-5 rounded-full bg-zinc-700/60 text-zinc-300 text-xs font-semibold flex items-center justify-center shrink-0 mt-0.5">
                          {index + 1}
                        </span>
                        <div className="min-w-0 flex-1">
                          <h4
                            className="text-sm font-semibold text-zinc-100 group-hover:text-emerald-300 transition-colors truncate"
                            title={exercise.name}
                          >
                            {exercise.name}
                          </h4>

                          {/* Muscle & Equipment Badges */}
                          <div className="flex flex-wrap gap-1.5 mt-1.5 min-w-0">
                            <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                              {exercise.muscleGroup}
                            </span>
                            {exercise.equipment && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-700/50 text-zinc-300 border border-zinc-600/40">
                                {exercise.equipment}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Video indicator icon */}
                      {hasVideo && (
                        <span
                          className="shrink-0 p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 group-hover:bg-emerald-500/20 transition-colors"
                          title="View technique guide video"
                        >
                          <PlayCircle className="w-4 h-4" />
                        </span>
                      )}
                    </div>

                    {/* Parameters Grid */}
                    <div className="grid grid-cols-4 gap-2 mt-3.5 pt-3 border-t border-zinc-700/40 text-center">
                      <div className="space-y-0.5">
                        <span className="text-[10px] uppercase tracking-wider text-zinc-400 flex items-center justify-center gap-0.5">
                          <Layers className="w-3 h-3 text-emerald-400" />
                          Sets
                        </span>
                        <p className="text-xs font-bold text-zinc-200">
                          {exercise.targetSets}
                        </p>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] uppercase tracking-wider text-zinc-400 flex items-center justify-center gap-0.5">
                          <Repeat className="w-3 h-3 text-emerald-400" />
                          Reps
                        </span>
                        <p className="text-xs font-bold text-zinc-200">
                          {exercise.targetReps}
                        </p>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] uppercase tracking-wider text-zinc-400 flex items-center justify-center gap-0.5">
                          <Weight className="w-3 h-3 text-emerald-400" />
                          Weight
                        </span>
                        <p className="text-xs font-bold text-zinc-200 truncate" title={weightDisplay}>
                          {weightDisplay}
                        </p>
                      </div>

                      <div className="space-y-0.5">
                        <span className="text-[10px] uppercase tracking-wider text-zinc-400 flex items-center justify-center gap-0.5">
                          <Timer className="w-3 h-3 text-emerald-400" />
                          Rest
                        </span>
                        <p className="text-xs font-bold text-zinc-200">
                          {exercise.restSeconds || 60}s
                        </p>
                      </div>
                    </div>

                    {/* Footer cue */}
                    <div className="mt-2.5 flex items-center justify-end text-[11px] text-zinc-400 group-hover:text-emerald-400 transition-colors">
                      <span>Exercise details</span>
                      <ChevronRight className="w-3.5 h-3.5 ml-0.5 group-hover:translate-x-0.5 transition-transform" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
