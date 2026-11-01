"use client";

import React, { useState } from "react";
import {
  Search,
  ArrowUp,
  ArrowDown,
  Trash2,
  Plus,
  Loader2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ExerciseLibraryItem, SelectedExerciseConfig } from "./types";

interface CustomWorkoutBuilderProps {
  customWorkoutTitle: string;
  setCustomWorkoutTitle: (title: string) => void;
  selectedExercises: SelectedExerciseConfig[];
  onAddExercise: (ex: ExerciseLibraryItem) => void;
  onRemoveExercise: (exerciseId: string) => void;
  onMoveExercise: (index: number, direction: -1 | 1) => void;
  onUpdateExerciseRest: (exerciseIndex: number, restSeconds: number) => void;
  onAddSet: (exerciseIndex: number) => void;
  onRemoveSet: (exerciseIndex: number, setIndex: number) => void;
  onUpdateSet: (
    exerciseIndex: number,
    setIndex: number,
    field: "reps" | "weight",
    value: any
  ) => void;
  exerciseLibrary: ExerciseLibraryItem[];
  loadingExercises: boolean;
}

export function CustomWorkoutBuilder({
  customWorkoutTitle,
  setCustomWorkoutTitle,
  selectedExercises,
  onAddExercise,
  onRemoveExercise,
  onMoveExercise,
  onUpdateExerciseRest,
  onAddSet,
  onRemoveSet,
  onUpdateSet,
  exerciseLibrary,
  loadingExercises,
}: CustomWorkoutBuilderProps) {
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [exerciseFilter, setExerciseFilter] = useState<"all" | "gym" | "mine">(
    "all"
  );

  const filteredExercises = exerciseLibrary.filter((ex) => {
    if (exerciseFilter === "gym" && ex.isCustom) return false;
    if (exerciseFilter === "mine" && !ex.isCustom) return false;
    if (!exerciseSearch.trim()) return true;
    const q = exerciseSearch.toLowerCase();
    return (
      ex.name.toLowerCase().includes(q) ||
      ex.muscle_group.toLowerCase().includes(q) ||
      (ex.equipment && ex.equipment.toLowerCase().includes(q))
    );
  });

  return (
    <div className="space-y-3">
      <div>
        <label className="block text-xs font-semibold text-zinc-300 mb-1">
          Session Title:
        </label>
        <input
          type="text"
          value={customWorkoutTitle}
          onChange={(e) => setCustomWorkoutTitle(e.target.value)}
          required
          placeholder="e.g., Chest & Triceps"
          className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
        />
      </div>

      {/* Session exercises with multi-set configuration */}
      {selectedExercises.length > 0 && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs font-bold">
            <span className="text-emerald-400">
              Selected Exercises ({selectedExercises.length}):
            </span>
            <span className="text-[11px] text-zinc-400 font-normal">
              Each exercise can configure multiple individual sets
            </span>
          </div>

          <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
            {selectedExercises.map((item, i) => (
              <div
                key={item.exerciseId + "-" + i}
                className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3 space-y-2.5 hover:border-zinc-700/80 transition-all shadow-sm"
              >
                {/* Exercise Header */}
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-5 h-5 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                      {i + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-white truncate">
                        {item.exerciseName}
                      </p>
                      <span className="text-[10px] text-emerald-400 font-medium">
                        {item.muscleGroup}
                      </span>
                    </div>
                  </div>

                  {/* Move Up / Down / Remove buttons */}
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      disabled={i === 0}
                      onClick={() => onMoveExercise(i, -1)}
                      className={`p-1 rounded text-zinc-400 hover:text-white transition-colors ${
                        i === 0
                          ? "opacity-30 cursor-not-allowed"
                          : "cursor-pointer hover:bg-zinc-800"
                      }`}
                      title="Move up"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled={i === selectedExercises.length - 1}
                      onClick={() => onMoveExercise(i, 1)}
                      className={`p-1 rounded text-zinc-400 hover:text-white transition-colors ${
                        i === selectedExercises.length - 1
                          ? "opacity-30 cursor-not-allowed"
                          : "cursor-pointer hover:bg-zinc-800"
                      }`}
                      title="Move down"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveExercise(item.exerciseId)}
                      className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer ml-0.5"
                      title="Remove exercise"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Exercise Toolbar: Rest between sets & Add set */}
                <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-800/60 flex-wrap">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] text-zinc-400 font-medium whitespace-nowrap">
                      Rest interval:
                    </span>
                    <div className="flex items-center gap-1 w-24">
                      <input
                        type="number"
                        step={0.5}
                        min={0}
                        max={10}
                        value={
                          item.restSeconds != null
                            ? Number((item.restSeconds / 60).toFixed(1))
                            : 1
                        }
                        placeholder="1"
                        onChange={(e) => {
                          const mins = parseFloat(e.target.value);
                          const secs =
                            isNaN(mins) || mins < 0 ? 60 : Math.round(mins * 60);
                          onUpdateExerciseRest(i, secs);
                        }}
                        className="h-6 w-14 px-1.5 text-xs font-medium text-center bg-zinc-950 border border-zinc-800 rounded text-white font-mono focus:outline-none focus:border-emerald-500"
                      />
                      <span className="text-[10px] text-zinc-400">min</span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAddSet(i)}
                    className="h-6 px-2 text-[11px] font-medium border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/50 rounded-lg cursor-pointer flex items-center gap-1 transition-colors"
                  >
                    <Plus className="w-3 h-3" />
                    <span>Add Set</span>
                  </button>
                </div>

                {/* Sets table */}
                <div className="space-y-1.5 pt-1">
                  <div className="grid grid-cols-[70px_1fr_1fr_32px] gap-2 px-1 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
                    <span>Set</span>
                    <span>Reps *</span>
                    <span>Weight (kg)</span>
                    <span className="text-center">Delete</span>
                  </div>

                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {(item.setDetails || []).map((s, sIdx) => {
                      const canDelete = (item.setDetails || []).length > 1;
                      return (
                        <div
                          key={sIdx}
                          className="grid grid-cols-[70px_1fr_1fr_32px] gap-2 items-center bg-zinc-950/60 border border-zinc-800/60 rounded-xl px-2 py-1 hover:border-zinc-700/60 transition-colors"
                        >
                          <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700/50 whitespace-nowrap">
                            Set {s.set}
                          </span>

                          <input
                            type="text"
                            value={s.reps}
                            placeholder="10-12"
                            onChange={(e) =>
                              onUpdateSet(i, sIdx, "reps", e.target.value)
                            }
                            className="h-6 text-xs px-2 font-medium bg-zinc-900 border border-zinc-800 rounded focus:outline-none focus:border-emerald-500 text-white font-mono text-center"
                          />

                          <input
                            type="number"
                            min={0}
                            step={0.5}
                            placeholder="Free"
                            value={
                              s.weight !== undefined && s.weight !== null
                                ? s.weight
                                : ""
                            }
                            onChange={(e) =>
                              onUpdateSet(
                                i,
                                sIdx,
                                "weight",
                                e.target.value === "" ? undefined : e.target.value
                              )
                            }
                            className="h-6 text-xs px-2 font-medium bg-zinc-900 border border-zinc-800 rounded focus:outline-none focus:border-emerald-500 text-white font-mono text-center"
                          />

                          <div className="flex justify-center">
                            <button
                              type="button"
                              disabled={!canDelete}
                              onClick={() => onRemoveSet(i, sIdx)}
                              className={`h-6 w-6 rounded flex items-center justify-center transition-colors ${
                                canDelete
                                  ? "text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                  : "text-zinc-700 opacity-30 cursor-not-allowed"
                              }`}
                              title={
                                canDelete
                                  ? "Delete this set"
                                  : "Minimum 1 set required"
                              }
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="space-y-2 pt-2 border-t border-zinc-800">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-[11px]">
            <button
              type="button"
              onClick={() => setExerciseFilter("all")}
              className={`px-2 py-0.5 rounded ${
                exerciseFilter === "all"
                  ? "bg-zinc-800 text-white font-bold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              All
            </button>
            <button
              type="button"
              onClick={() => setExerciseFilter("gym")}
              className={`px-2 py-0.5 rounded ${
                exerciseFilter === "gym"
                  ? "bg-zinc-800 text-white font-bold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Gym Library
            </button>
            <button
              type="button"
              onClick={() => setExerciseFilter("mine")}
              className={`px-2 py-0.5 rounded ${
                exerciseFilter === "mine"
                  ? "bg-zinc-800 text-white font-bold"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Custom
            </button>
          </div>
        </div>

        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
          <input
            type="text"
            value={exerciseSearch}
            onChange={(e) => setExerciseSearch(e.target.value)}
            placeholder="Search exercises by name (e.g., Bench Press, Squat) or muscle..."
            className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
          {loadingExercises && (
            <div className="col-span-2 py-4 text-center text-xs text-zinc-500">
              <Loader2 className="w-4 h-4 animate-spin inline-block mr-1 text-emerald-400" />
              Loading exercises...
            </div>
          )}
          {filteredExercises.slice(0, 30).map((ex) => {
            const isAdded = selectedExercises.some(
              (item) => item.exerciseId === ex.id
            );
            return (
              <div
                key={ex.id}
                className="p-2 bg-zinc-900/70 border border-zinc-800 rounded-xl flex items-center justify-between text-xs hover:border-zinc-700 transition-colors"
              >
                <div className="min-w-0 pr-2">
                  <p className="font-semibold text-white truncate text-xs">
                    {ex.name}
                  </p>
                  <div className="flex items-center gap-1.5 text-[10px] text-zinc-400">
                    <span className="text-emerald-400">{ex.muscle_group}</span>
                    {ex.equipment && <span>· {ex.equipment}</span>}
                    {ex.isCustom && (
                      <span className="px-1 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                        Custom
                      </span>
                    )}
                  </div>
                </div>

                <Button
                  type="button"
                  size="sm"
                  disabled={isAdded}
                  onClick={() => onAddExercise(ex)}
                  className={`h-7 px-2.5 text-[11px] font-bold rounded-lg shrink-0 ${
                    isAdded
                      ? "bg-zinc-800 text-zinc-500"
                      : "bg-blue-600 hover:bg-blue-500 text-white"
                  }`}
                >
                  {isAdded ? "Added" : "+ Add"}
                </Button>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
