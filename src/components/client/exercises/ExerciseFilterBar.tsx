"use client";

import React from "react";
import {
  Search,
  X,
  Flame,
  Dumbbell,
  SlidersHorizontal,
  RotateCcw,
  Video,
} from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ExerciseFilters,
  MUSCLE_GROUPS,
  EQUIPMENTS,
  LEVEL_OPTIONS,
} from "./types";

interface ExerciseFilterBarProps {
  filters: ExerciseFilters;
  onFilterChange: (newFilters: ExerciseFilters) => void;
  onReset: () => void;
}

export function ExerciseFilterBar({
  filters,
  onFilterChange,
  onReset,
}: ExerciseFilterBarProps) {
  const hasActiveFilters =
    Boolean(filters.search.trim()) ||
    (filters.muscle_group !== "Tất cả" && filters.muscle_group !== "All") ||
    (filters.equipment !== "Tất cả" && filters.equipment !== "All") ||
    (filters.level !== "Tất cả" && filters.level !== "All") ||
    filters.hasVideoOnly;

  return (
    <div className="rounded-xl bg-[#111622] border border-white/[0.07] p-4 sm:p-5 space-y-4 shadow-xs">
      {/* Top row: Search input & Reset action */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={filters.search}
            onChange={(e) =>
              onFilterChange({ ...filters, search: e.target.value })
            }
            placeholder="Search exercises by name (Squat, Bench Press, Lat Pulldown...)..."
            className="w-full bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-lg pl-10 pr-9 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
          />
          {filters.search && (
            <button
              type="button"
              onClick={() => onFilterChange({ ...filters, search: "" })}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-0.5 cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        {/* Quick action: Reset button */}
        {hasActiveFilters && (
          <div className="flex items-center justify-end shrink-0">
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-zinc-300 bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5 text-zinc-400" />
              Reset Filters
            </button>
          </div>
        )}
      </div>

      {/* Muscle Group Quick Pills */}
      <div className="space-y-1.5">
        <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
          <Flame className="w-3.5 h-3.5 text-zinc-400" />
          <span>Target Muscle Group:</span>
        </div>
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1.5 scrollbar-thin">
          {MUSCLE_GROUPS.map((group) => {
            const isSelected =
              filters.muscle_group === group.value ||
              (group.value === "Tất cả" && filters.muscle_group === "All");
            return (
              <button
                key={group.value}
                type="button"
                onClick={() =>
                  onFilterChange({ ...filters, muscle_group: group.value })
                }
                className={`px-3 py-1 rounded-md text-xs font-medium transition-colors whitespace-nowrap cursor-pointer ${
                  isSelected
                    ? "bg-white/[0.1] text-white"
                    : "bg-white/[0.03] text-zinc-400 hover:text-zinc-200 border border-white/[0.06]"
                }`}
              >
                {group.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Secondary Dropdowns: Equipment, Level, Video filter */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-white/[0.07]">
        {/* Equipment Selector */}
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-zinc-400 flex items-center gap-1">
            <Dumbbell className="w-3 h-3 text-zinc-500" />
            Workout Equipment
          </label>
          <Select
            value={filters.equipment}
            onValueChange={(val) =>
              onFilterChange({ ...filters, equipment: val })
            }
          >
            <SelectTrigger className="w-full bg-[#090d14] border-white/[0.08] text-zinc-200 text-xs h-9 rounded-lg">
              <SelectValue placeholder="Select equipment" />
            </SelectTrigger>
            <SelectContent className="bg-[#111622] border-white/[0.08] text-zinc-200 text-xs">
              {EQUIPMENTS.map((eq) => (
                <SelectItem key={eq.value} value={eq.value} className="hover:bg-white/[0.05]">
                  {eq.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Level Selector */}
        <div className="space-y-1">
          <label className="text-[11px] font-medium text-zinc-400 flex items-center gap-1">
            <SlidersHorizontal className="w-3 h-3 text-zinc-500" />
            Difficulty / Level
          </label>
          <Select
            value={filters.level}
            onValueChange={(val) =>
              onFilterChange({ ...filters, level: val })
            }
          >
            <SelectTrigger className="w-full bg-[#090d14] border-white/[0.08] text-zinc-200 text-xs h-9 rounded-lg">
              <SelectValue placeholder="Select level" />
            </SelectTrigger>
            <SelectContent className="bg-[#111622] border-white/[0.08] text-zinc-200 text-xs">
              {LEVEL_OPTIONS.map((lv) => (
                <SelectItem key={lv.value} value={lv.value} className="hover:bg-white/[0.05]">
                  {lv.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {/* Has Video Toggle */}
        <div className="flex items-end">
          <button
            type="button"
            onClick={() =>
              onFilterChange({
                ...filters,
                hasVideoOnly: !filters.hasVideoOnly,
              })
            }
            className={`w-full h-9 px-3 rounded-lg text-xs font-medium flex items-center justify-center gap-2 border transition-colors cursor-pointer ${
              filters.hasVideoOnly
                ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                : "bg-[#090d14] hover:bg-white/[0.04] text-zinc-400 border-white/[0.08]"
            }`}
          >
            <Video className="w-3.5 h-3.5" />
            <span>Video Guide Available</span>
          </button>
        </div>
      </div>
    </div>
  );
}
