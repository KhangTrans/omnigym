"use client";

import React from "react";
import {
  Dumbbell,
  Calendar,
  Target,
  Sparkles,
  CheckCircle2,
  Clock,
  Award,
} from "lucide-react";
import { WorkoutRoadmap } from "./types";
import { cn } from "@/lib/utils";

interface RoadmapHeaderProps {
  roadmap: WorkoutRoadmap;
}

export function RoadmapHeader({ roadmap }: RoadmapHeaderProps) {
  const { planName, goal, durationWeeks, version, isAiGenerated, trainer, progress } = roadmap;

  // Protect against division by zero and NaN%
  const total = progress.totalSessions || 0;
  const completed = progress.completedSessions || 0;
  const percentage = total > 0 ? Math.min(100, Math.round((completed / total) * 100)) : 0;
  const remaining = Math.max(0, total - completed);

  return (
    <div className="w-full overflow-hidden rounded-2xl bg-zinc-900/90 border border-zinc-800/80 shadow-xl backdrop-blur-sm">
      {/* Top Banner Accent */}
      <div className="h-1.5 w-full bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-600" />

      <div className="p-5 sm:p-6 lg:p-7 space-y-6">
        {/* Main Info Row */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          {/* Left Column: Plan title, Goal & Badges */}
          <div className="space-y-3 min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Dumbbell className="w-3.5 h-3.5 shrink-0" />
                Active Roadmap
              </span>
              <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700/60">
                {version || "v1.0"}
              </span>
              {isAiGenerated && (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-xs font-medium bg-purple-500/10 text-purple-300 border border-purple-500/20">
                  <Sparkles className="w-3 h-3 shrink-0" />
                  AI Recommendation
                </span>
              )}
            </div>

            <h1
              className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight truncate"
              title={planName}
            >
              {planName}
            </h1>

            {/* Goal and Duration tags */}
            <div className="flex flex-wrap items-center gap-3 text-sm text-zinc-300">
              <div className="flex items-center gap-1.5 min-w-0">
                <Target className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-zinc-400">Goal:</span>
                <span className="font-medium text-zinc-100 truncate max-w-[280px]" title={goal}>
                  {goal}
                </span>
              </div>
              <span className="text-zinc-600 hidden sm:inline">•</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <Calendar className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-zinc-400">Duration:</span>
                <span className="font-medium text-zinc-100">
                  {durationWeeks} {durationWeeks > 1 ? "weeks" : "week"}
                </span>
              </div>
              <span className="text-zinc-600 hidden sm:inline">•</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
                <span className="text-zinc-400">Frequency:</span>
                <span className="font-medium text-zinc-100">
                  {roadmap.daysPerWeek} {roadmap.daysPerWeek > 1 ? "sessions" : "session"} / week
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Trainer Profile Card */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-xl bg-zinc-800/50 border border-zinc-800/80 shrink-0 max-w-full sm:max-w-xs">
            <div className="relative w-12 h-12 rounded-full overflow-hidden bg-emerald-950/40 border border-emerald-500/30 flex items-center justify-center shrink-0">
              {trainer.avatarUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={trainer.avatarUrl}
                  alt={trainer.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-emerald-400 font-bold text-base">
                  {trainer.fullName
                    .split(" ")
                    .slice(-2)
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase()}
                </span>
              )}
            </div>

            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-medium text-emerald-400 tracking-wide uppercase">
                  Assigned Coach
                </p>
                {trainer.trainerTier && (
                  <span className="px-1.5 py-0.2 rounded text-[10px] font-semibold bg-emerald-500/20 text-emerald-300">
                    {trainer.trainerTier}
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-white truncate" title={trainer.fullName}>
                {trainer.fullName}
              </p>
              {trainer.specialization && (
                <p
                  className="text-xs text-zinc-400 truncate max-w-[180px]"
                  title={trainer.specialization}
                >
                  {trainer.specialization}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Progress Section */}
        <div className="pt-4 border-t border-zinc-800/80 space-y-2.5">
          <div className="flex items-center justify-between text-xs sm:text-sm">
            <div className="flex items-center gap-2 min-w-0">
              <Award className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="font-semibold text-zinc-200 shrink-0">Training Progress</span>
              {progress.packageName && (
                <span
                  className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full truncate max-w-[160px] sm:max-w-[220px]"
                  title={progress.packageName}
                >
                  {progress.packageName}
                </span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <span className="text-xs text-zinc-400">
                <span className="font-bold text-emerald-400">{completed}</span>
                <span className="mx-1">/</span>
                <span>{total} sessions completed</span>
                {remaining > 0 && (
                  <span className="hidden sm:inline text-zinc-400 ml-1.5">
                    ({remaining} remaining in package)
                  </span>
                )}
              </span>
              <span className="text-base sm:text-lg font-bold text-emerald-400 min-w-[50px] text-right">
                {percentage}%
              </span>
            </div>
          </div>

          {/* Progress Bar Container */}
          <div className="w-full h-3 rounded-full bg-zinc-800/80 overflow-hidden p-0.5 border border-zinc-700/50">
            <div
              className={cn(
                "h-full rounded-full transition-all duration-700 ease-out bg-gradient-to-r from-emerald-500 to-teal-400 shadow-[0_0_12px_rgba(16,185,129,0.35)]"
              )}
              style={{ width: `${percentage}%` }}
            />
          </div>

          {total === 0 && (
            <p className="text-[11px] text-zinc-400 italic">
              Roadmap is currently synchronizing with your scheduled training sessions.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
