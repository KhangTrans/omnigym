"use client";

import React from "react";
import { Calendar, Clock, Dumbbell, Pencil, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { PlanStructure } from "./types";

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
      <div className="flex gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:pb-0 scrollbar-none snap-x">
        {plan.schedule.map((day, idx) => {
          const cleanDayTitle = day.dayTitle
            .replace(/^buổi\s+/i, "Session ")
            .replace(/^ngày\s+/i, "Day ");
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
              <span>{cleanDayTitle.split(":")[0] || `Session ${idx + 1}`}</span>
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
        <div className="flex items-center justify-between bg-[#090d14] p-3 rounded-lg border border-white/[0.06]">
          <div className="flex items-center gap-2">
            <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
              <Dumbbell className="size-3.5" />
              {activeDay.dayTitle
                .replace(/^buổi\s+/i, "Session ")
                .replace(/^ngày\s+/i, "Day ")}
            </div>
            <button
              type="button"
              onClick={() => onOpenEditDayTitle(activeDayIndex, activeDay.dayTitle)}
              className="p-1 rounded text-zinc-500 hover:text-zinc-200 transition cursor-pointer"
              title="Edit session title"
            >
              <Pencil className="size-3" />
            </button>
          </div>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => onOpenAddExercisePicker(activeDayIndex)}
              className="h-7 text-[11px] border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
            >
              <Plus className="size-3 mr-1" />
              Add Exercise
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
