"use client";

import React from "react";
import { Calendar, Clock, Dumbbell, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlanStructure, formatDayTitle, formatDayTabLabel } from "./types";

interface DailyScheduleTabsProps {
  plan: PlanStructure;
  activeDayIndex: number;
  setActiveDayIndex: (idx: number) => void;
  onOpenEditDayTitle: (dayIndex: number, currentTitle: string) => void;
  onOpenAddExercisePicker: (dayIndex: number) => void;
}

export function DailyScheduleTabs({
  plan,
  activeDayIndex,
  setActiveDayIndex,
  onOpenEditDayTitle,
  onOpenAddExercisePicker,
}: DailyScheduleTabsProps) {
  const activeDay = plan.schedule[activeDayIndex];

  return (
    <div className="space-y-4">
      {/* Plan Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
        <div className="flex items-center gap-2">
          <Calendar className="size-4 text-emerald-400" />
          <h3 className="font-semibold text-white text-xs sm:text-sm">
            {plan.planName}
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
            <Clock className="size-3 text-emerald-400" />
            {plan.durationWeeks} weeks • {plan.schedule.length} sessions/week
          </span>
        </div>
      </div>

      {/* Day Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:pb-0 scrollbar-none snap-x w-full min-w-0">
        {plan.schedule.map((day, idx) => {
          const tabLabel = formatDayTabLabel(day.dayTitle, idx);
          return (
            <button
              key={idx}
              type="button"
              onClick={() => setActiveDayIndex(idx)}
              className={cn(
                "px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer shrink-0 snap-start flex items-center gap-1.5",
                activeDayIndex === idx
                  ? "bg-emerald-500 text-zinc-950 font-semibold shadow-xs"
                  : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.08]"
              )}
            >
              <span>{tabLabel}</span>
              <span
                className={cn(
                  "px-1.5 py-0.2 rounded-full text-[10px] font-mono",
                  activeDayIndex === idx
                    ? "bg-zinc-950/20 text-zinc-950 font-bold"
                    : "bg-white/[0.08] text-zinc-400"
                )}
              >
                {day.exercises.length}
              </span>
            </button>
          );
        })}
      </div>

      {/* Active Day Title Bar */}
      {activeDay && (
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5 bg-[#090d14] p-3 sm:p-3.5 rounded-xl border border-white/[0.06] w-full min-w-0">
          {/* Left: Day Title and Edit Button */}
          <div className="flex items-center justify-between gap-2 min-w-0 w-full sm:w-auto flex-1">
            <div className="flex items-center gap-2 min-w-0 flex-1">
              <Dumbbell className="size-4 text-emerald-400 shrink-0" />
              <span className="text-xs sm:text-sm font-semibold text-emerald-400 truncate">
                {formatDayTitle(activeDay.dayTitle, activeDayIndex)}
              </span>
            </div>
            <button
              type="button"
              onClick={() =>
                onOpenEditDayTitle(
                  activeDayIndex,
                  formatDayTitle(activeDay.dayTitle, activeDayIndex)
                )
              }
              className="size-7 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.08] transition cursor-pointer flex items-center justify-center shrink-0 active:scale-95 border border-transparent hover:border-white/[0.08]"
              title="Edit session title"
              aria-label="Edit session title"
            >
              <Pencil className="size-3.5" />
            </button>
          </div>

          {/* Right: Add Exercise Button */}
          <div className="w-full sm:w-auto flex items-center shrink-0">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onOpenAddExercisePicker(activeDayIndex)}
              className="h-8.5 sm:h-7 text-xs sm:text-[11px] font-medium border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 active:scale-95 cursor-pointer w-full sm:w-auto"
            >
              <Plus className="size-3.5 sm:size-3 mr-1" />
              Add Exercise
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
