"use client";

import React, { useMemo } from "react";
import { createPortal } from "react-dom";
import { Search, X, Check } from "lucide-react";
import { GymLoader } from "@/components/ui/gym-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { LibraryExerciseItem } from "./types";

export interface ExercisePickerModalState {
  isOpen: boolean;
  mode: "replace" | "add";
  dayIndex: number;
  exerciseIndex?: number;
}

interface ExercisePickerModalProps {
  pickerModal: ExercisePickerModalState;
  exerciseLibrary: LibraryExerciseItem[];
  loadingLibrary: boolean;
  onClose: () => void;
  onSelectExercise: (exercise: LibraryExerciseItem) => void;
}

const CATEGORIES = [
  { id: "ALL", label: "All Categories" },
  { id: "chest", label: "Chest" },
  { id: "back", label: "Back / Lats" },
  { id: "leg", label: "Legs & Glutes" },
  { id: "shoulder", label: "Shoulders" },
  { id: "arm", label: "Arms" },
  { id: "core", label: "Core & Abs" },
  { id: "cardio", label: "Cardio" },
];

export function ExercisePickerModal({
  pickerModal,
  exerciseLibrary,
  loadingLibrary,
  onClose,
  onSelectExercise,
}: ExercisePickerModalProps) {
  const [searchTerm, setSearchTerm] = React.useState<string>("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("ALL");

  const filteredExercises = useMemo(() => {
    return exerciseLibrary.filter((ex) => {
      // Category filter
      if (selectedCategory !== "ALL") {
        const cat = selectedCategory.toLowerCase();
        const mg = (ex.muscle_group || "").toLowerCase();
        if (!mg.includes(cat)) return false;
      }

      // Keyword search
      if (!searchTerm.trim()) return true;
      const term = searchTerm.toLowerCase().trim();
      return (
        ex.name.toLowerCase().includes(term) ||
        (ex.muscle_group || "").toLowerCase().includes(term) ||
        (ex.equipment || "").toLowerCase().includes(term)
      );
    });
  }, [exerciseLibrary, searchTerm, selectedCategory]);

  if (!pickerModal.isOpen || typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto overscroll-contain">
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      <div className="relative w-full max-w-2xl rounded-t-2xl sm:rounded-2xl bg-[#111622] border border-white/[0.1] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[94vh] sm:max-h-[88vh] my-0 sm:my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20 shrink-0">
          <div className="space-y-0.5 min-w-0 pr-2">
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                OmniGym Library
              </span>
              <span className="text-zinc-400 text-xs font-mono">
                ({filteredExercises.length})
              </span>
            </div>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight truncate">
              {pickerModal.mode === "replace"
                ? "Select Replacement Exercise"
                : "Add New Exercise to Session"}
            </h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="size-9 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-400 hover:text-white transition cursor-pointer flex items-center justify-center shrink-0"
            aria-label="Close dialog"
          >
            <X className="size-4" />
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="p-3.5 sm:p-4 border-b border-white/[0.06] bg-[#0c1018] space-y-2.5 sm:space-y-3 shrink-0">
          <div className="relative">
            <Search className="absolute left-3 top-3 sm:top-2.5 size-4 text-zinc-500" />
            <Input
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search by name, muscle, equipment..."
              className="pl-9 bg-[#111622] border-white/[0.08] text-xs h-10 sm:h-9 text-white placeholder:text-zinc-500 rounded-xl"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-2.5 top-2.5 size-7 text-zinc-400 hover:text-white cursor-pointer flex items-center justify-center"
              >
                <X className="size-4" />
              </button>
            )}
          </div>

          {/* Muscle Group Filter Pills */}
          <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={cn(
                  "px-3 py-1.5 rounded-lg whitespace-nowrap transition cursor-pointer font-medium active:scale-95",
                  selectedCategory === cat.id
                    ? "bg-emerald-500 text-zinc-950 font-bold shadow-xs"
                    : "bg-[#111622] text-zinc-400 hover:text-white border border-white/[0.06]"
                )}
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Exercise List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[50vh]">
          {loadingLibrary ? (
            <div className="py-12 flex flex-col items-center justify-center text-zinc-400">
              <GymLoader size="md" label="Loading exercise catalogue..." />
            </div>
          ) : filteredExercises.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 text-xs">
              No matching exercises found. Try adjusting your search query.
            </div>
          ) : (
            filteredExercises.map((ex) => (
              <div
                key={ex.id}
                className="p-3 rounded-xl bg-[#090d14] border border-white/[0.06] hover:border-white/[0.14] flex items-center justify-between gap-3 transition"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-bold text-white truncate">
                      {ex.name}
                    </span>
                    <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      {ex.muscle_group}
                    </span>
                    {ex.equipment && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-white/[0.04] text-zinc-400 border border-white/[0.06]">
                        {ex.equipment}
                      </span>
                    )}
                    {ex.isCustom && (
                      <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
                        Custom
                      </span>
                    )}
                  </div>
                  {ex.instruction && (
                    <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">
                      {ex.instruction}
                    </p>
                  )}
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => onSelectExercise(ex)}
                  className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold shrink-0 cursor-pointer h-8 active:scale-[0.98]"
                >
                  <Check className="size-3.5 mr-1" />
                  {pickerModal.mode === "replace" ? "Select" : "Add"}
                </Button>
              </div>
            ))
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 sm:px-5 sm:py-3 border-t border-white/[0.08] bg-[#0c1018] flex items-center justify-end shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto text-xs border-white/[0.08] bg-[#111622] text-zinc-300 h-10 sm:h-8 active:scale-95"
          >
            Close
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
