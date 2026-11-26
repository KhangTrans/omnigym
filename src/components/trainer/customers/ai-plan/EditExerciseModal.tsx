"use client";

import React from "react";
import { createPortal } from "react-dom";
import { X, Layers, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { ExerciseItem, SetDetailItem } from "./types";

export interface EditExerciseModalState {
  isOpen: boolean;
  dayIndex: number;
  exerciseIndex: number;
  form: {
    targetSets: number;
    targetReps: string;
    targetWeightKg: number;
    restSeconds: number;
    notes: string;
    setDetails: SetDetailItem[];
  };
}

interface EditExerciseModalProps {
  modalState: EditExerciseModalState;
  exercise: ExerciseItem | null;
  onClose: () => void;
  onSave: () => void;
  setModalState: React.Dispatch<React.SetStateAction<EditExerciseModalState | null>>;
}

export function EditExerciseModal({
  modalState,
  exercise,
  onClose,
  onSave,
  setModalState,
}: EditExerciseModalProps) {
  if (!modalState.isOpen || !exercise) return null;

  const handleUpdateReps = (sIdx: number, val: string) => {
    setModalState((prev) => {
      if (!prev) return null;
      const sets = [...prev.form.setDetails];
      sets[sIdx] = { ...sets[sIdx], reps: val };
      return {
        ...prev,
        form: { ...prev.form, setDetails: sets },
      };
    });
  };

  const handleUpdateWeight = (sIdx: number, val: number) => {
    setModalState((prev) => {
      if (!prev) return null;
      const sets = [...prev.form.setDetails];
      sets[sIdx] = { ...sets[sIdx], weightKg: val };
      return {
        ...prev,
        form: { ...prev.form, setDetails: sets },
      };
    });
  };

  const handleUpdateNote = (sIdx: number, val: string) => {
    setModalState((prev) => {
      if (!prev) return null;
      const sets = [...prev.form.setDetails];
      sets[sIdx] = { ...sets[sIdx], note: val };
      return {
        ...prev,
        form: { ...prev.form, setDetails: sets },
      };
    });
  };

  const handleDeleteSet = (sIdx: number) => {
    setModalState((prev) => {
      if (!prev) return null;
      const sets = prev.form.setDetails.filter((_, idx) => idx !== sIdx);
      const renumbered = sets.map((item, idx) => ({
        ...item,
        setNumber: idx + 1,
      }));
      return {
        ...prev,
        form: {
          ...prev.form,
          targetSets: renumbered.length,
          setDetails: renumbered,
        },
      };
    });
  };

  const handleAddSet = () => {
    setModalState((prev) => {
      if (!prev) return null;
      const sets = [...prev.form.setDetails];
      sets.push({
        setNumber: sets.length + 1,
        reps: prev.form.targetReps || "10",
        weightKg: prev.form.targetWeightKg || 0,
        note: "Working set",
      });
      return {
        ...prev,
        form: {
          ...prev.form,
          targetSets: sets.length,
          setDetails: sets,
        },
      };
    });
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 md:p-6 overflow-y-auto overscroll-contain">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-4xl rounded-t-2xl sm:rounded-2xl bg-[#111622] border border-white/[0.1] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[94vh] sm:max-h-[92vh] my-0 sm:my-auto">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-4 py-3 sm:px-5 sm:py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20 shrink-0">
          <div className="min-w-0 pr-2">
            <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Manual Trainer Calibration
            </span>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-tight mt-0.5 flex items-center gap-2 truncate">
              <span className="truncate">{exercise.exerciseName}</span>
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08] shrink-0">
                {exercise.muscleGroup}
              </span>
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

        {/* Modal Body (Scrollable) */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* General inputs (4 top metrics) */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 sm:gap-3 bg-[#090d14] p-3 sm:p-3.5 rounded-xl border border-white/[0.06]">
            <div>
              <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                Total Sets
              </label>
              <Input
                type="number"
                min={1}
                max={10}
                value={modalState.form.targetSets}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setModalState((prev) => {
                    if (!prev) return null;
                    const currentSets = [...prev.form.setDetails];
                    if (val > currentSets.length) {
                      for (let i = currentSets.length; i < val; i++) {
                        currentSets.push({
                          setNumber: i + 1,
                          reps: prev.form.targetReps || "10",
                          weightKg: prev.form.targetWeightKg || 0,
                          note: "Working set",
                        });
                      }
                    } else if (val < currentSets.length && val >= 1) {
                      currentSets.splice(val);
                    }
                    return {
                      ...prev,
                      form: {
                        ...prev.form,
                        targetSets: val,
                        setDetails: currentSets,
                      },
                    };
                  });
                }}
                className="h-10 sm:h-9 bg-[#111622] border-white/[0.08] text-xs font-mono text-center font-bold text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                Target Reps
              </label>
              <Input
                type="text"
                value={modalState.form.targetReps}
                onChange={(e) =>
                  setModalState((prev) =>
                    prev
                      ? {
                          ...prev,
                          form: {
                            ...prev.form,
                            targetReps: e.target.value,
                          },
                        }
                      : null
                  )
                }
                placeholder="8-12"
                className="h-10 sm:h-9 bg-[#111622] border-white/[0.08] text-xs font-mono text-center font-bold text-white"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                Target Weight (kg)
              </label>
              <Input
                type="number"
                step={2.5}
                min={0}
                value={modalState.form.targetWeightKg}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setModalState((prev) =>
                    prev
                      ? {
                          ...prev,
                          form: {
                            ...prev.form,
                            targetWeightKg: val,
                          },
                        }
                      : null
                  );
                }}
                className="h-10 sm:h-9 bg-[#111622] border-white/[0.08] text-xs font-mono text-center font-bold text-amber-400"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                Rest Between Sets (s)
              </label>
              <Input
                type="number"
                step={15}
                min={15}
                max={300}
                value={modalState.form.restSeconds}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setModalState((prev) =>
                    prev
                      ? {
                          ...prev,
                          form: {
                            ...prev.form,
                            restSeconds: val,
                          },
                        }
                      : null
                  );
                }}
                className="h-10 sm:h-9 bg-[#111622] border-white/[0.08] text-xs font-mono text-center font-bold text-white"
              />
            </div>
          </div>

          {/* Quick Rest presets */}
          <div className="flex items-center gap-1.5 sm:gap-2 flex-wrap">
            <span className="text-[11px] text-zinc-400 font-medium shrink-0">Quick Rest:</span>
            {[30, 45, 60, 90, 120].map((s) => (
              <button
                key={s}
                type="button"
                onClick={() =>
                  setModalState((prev) =>
                    prev
                      ? {
                          ...prev,
                          form: { ...prev.form, restSeconds: s },
                        }
                      : null
                  )
                }
                className={cn(
                  "px-2.5 py-1 rounded-lg text-xs font-mono transition cursor-pointer active:scale-95",
                  modalState.form.restSeconds === s
                    ? "bg-emerald-500 text-zinc-950 font-bold shadow-xs"
                    : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.06]"
                )}
              >
                {s}s
              </button>
            ))}
          </div>

          {/* Set-by-Set detail table & Mobile cards */}
          <div className="space-y-3 pt-2 border-t border-white/[0.08]">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Layers className="size-3.5 text-emerald-400" />
                Set-by-Set Breakdown (Progressive Overload)
              </span>

              <div className="flex items-center gap-2 flex-wrap w-full sm:w-auto">
                {/* Sync weight button */}
                <button
                  type="button"
                  onClick={() => {
                    setModalState((prev) => {
                      if (!prev) return null;
                      const targetWeight = prev.form.targetWeightKg || 0;
                      const sets = prev.form.setDetails.map((s) => ({
                        ...s,
                        weightKg: targetWeight,
                      }));
                      return {
                        ...prev,
                        form: { ...prev.form, setDetails: sets },
                      };
                    });
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition cursor-pointer active:scale-95"
                  title="Apply suggested weight above to all sets"
                >
                  Sync ({modalState.form.targetWeightKg || 0}kg)
                </button>

                {/* Auto-Pyramid Weight Distribution */}
                <button
                  type="button"
                  onClick={() => {
                    setModalState((prev) => {
                      if (!prev) return null;
                      const base = prev.form.targetWeightKg || 30;
                      const count = prev.form.setDetails.length;
                      const sets = prev.form.setDetails.map((s, idx) => {
                        let ratio = 1;
                        let roleNote = "Working set";
                        if (count === 1) {
                          ratio = 1;
                        } else if (idx === 0) {
                          ratio = 0.55;
                          roleNote = "Warm-up set: movement prep";
                        } else if (idx === 1 && count > 2) {
                          ratio = 0.75;
                          roleNote = "Feeder set: acclimating load";
                        } else if (idx === count - 1) {
                          ratio = 1.0;
                          roleNote = "Top working set (Peak Overload)";
                        } else {
                          ratio = 0.85 + (idx / count) * 0.1;
                          roleNote = `Working set ${idx}`;
                        }
                        const computedWeight = Math.round((base * ratio) / 2.5) * 2.5;
                        return {
                          ...s,
                          weightKg: computedWeight,
                          note: roleNote,
                        };
                      });
                      return {
                        ...prev,
                        form: { ...prev.form, setDetails: sets },
                      };
                    });
                  }}
                  className="px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition cursor-pointer active:scale-95"
                  title="Automatically calculate progressive pyramid weight distribution"
                >
                  Auto-Pyramid
                </button>

                {/* Add Set Button */}
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAddSet}
                  className="h-8 text-[11px] border-white/[0.08] bg-[#090d14] text-emerald-400 hover:bg-white/[0.06] cursor-pointer ml-auto sm:ml-0 active:scale-95"
                >
                  <Plus className="size-3 mr-1" />
                  Add Set
                </Button>
              </div>
            </div>

            {/* 1. MOBILE VIEW (CARDS): Perfectly fitted, no horizontal scroll */}
            <div className="block sm:hidden space-y-2.5">
              {modalState.form.setDetails.map((set, sIdx) => (
                <div
                  key={sIdx}
                  className="p-3 rounded-xl bg-[#090d14] border border-white/[0.08] space-y-2.5"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="inline-flex size-6 items-center justify-center rounded-md bg-[#111622] border border-white/[0.1] text-xs font-mono font-bold text-emerald-400">
                        {set.setNumber}
                      </span>
                      <span className="text-xs font-bold text-white">
                        Set {set.setNumber}
                      </span>
                    </div>

                    {modalState.form.setDetails.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteSet(sIdx)}
                        className="size-8 rounded-lg text-rose-400 hover:bg-rose-500/10 active:scale-95 transition cursor-pointer flex items-center justify-center border border-rose-500/20"
                        title="Delete this set"
                      >
                        <Trash2 className="size-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="text-[10px] font-semibold text-zinc-400 block mb-1">
                        Reps
                      </label>
                      <Input
                        value={set.reps}
                        onChange={(e) => handleUpdateReps(sIdx, e.target.value)}
                        className="h-9 bg-[#111622] border-white/[0.08] text-xs font-mono font-bold text-center text-white"
                        placeholder="10"
                      />
                    </div>
                    <div>
                      <label className="text-[10px] font-semibold text-zinc-400 block mb-1">
                        Weight (kg)
                      </label>
                      <Input
                        type="number"
                        step={2.5}
                        min={0}
                        value={set.weightKg}
                        onChange={(e) => handleUpdateWeight(sIdx, Number(e.target.value))}
                        className="h-9 bg-[#111622] border-white/[0.08] text-xs font-mono font-bold text-center text-amber-400"
                        placeholder="0"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-semibold text-zinc-400 block mb-1">
                      Target &amp; Instructions
                    </label>
                    <Input
                      placeholder="e.g. Warm-up, Peak working set..."
                      value={set.note || ""}
                      onChange={(e) => handleUpdateNote(sIdx, e.target.value)}
                      className="h-9 text-xs bg-[#111622] border-white/[0.08] text-zinc-200"
                    />
                    <div className="flex items-center gap-1.5 mt-2">
                      <button
                        type="button"
                        onClick={() => handleUpdateNote(sIdx, "Warm-up set: movement prep")}
                        className="px-2 py-1 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 active:scale-95 transition cursor-pointer"
                      >
                        Warm-up
                      </button>
                      <button
                        type="button"
                        onClick={() => handleUpdateNote(sIdx, "Working set: peak contraction")}
                        className="px-2 py-1 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 active:scale-95 transition cursor-pointer"
                      >
                        Working Set
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* 2. DESKTOP VIEW (TABLE): Clean structured layout */}
            <div className="hidden sm:block rounded-xl border border-white/[0.08] bg-[#090d14] overflow-hidden">
              <div className="overflow-x-auto scrollbar-thin">
                <table className="w-full text-xs text-left min-w-[640px]">
                  <thead>
                    <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      <th className="py-2.5 px-3 text-center w-14">Set</th>
                      <th className="py-2.5 px-3 text-center w-28">Reps</th>
                      <th className="py-2.5 px-3 text-center w-32">Weight (kg)</th>
                      <th className="py-2.5 px-3 min-w-[280px]">Target &amp; Instructions</th>
                      <th className="py-2.5 px-3 text-center w-14">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.04]">
                    {modalState.form.setDetails.map((set, sIdx) => (
                      <tr
                        key={sIdx}
                        className="hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="py-2.5 px-3 text-center">
                          <span className="inline-flex size-6 items-center justify-center rounded-md bg-[#111622] border border-white/[0.08] text-xs font-mono font-bold text-zinc-300">
                            {set.setNumber}
                          </span>
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          <Input
                            value={set.reps}
                            onChange={(e) => handleUpdateReps(sIdx, e.target.value)}
                            className="h-8 w-20 mx-auto text-xs font-mono font-bold text-center bg-[#111622] border-white/[0.08] text-white focus:border-emerald-500/50"
                            placeholder="10"
                          />
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          <Input
                            type="number"
                            step={2.5}
                            min={0}
                            value={set.weightKg}
                            onChange={(e) => handleUpdateWeight(sIdx, Number(e.target.value))}
                            className="h-8 w-24 mx-auto text-xs font-mono font-bold text-center bg-[#111622] border-white/[0.08] text-amber-400 focus:border-amber-500/50"
                            placeholder="0"
                          />
                        </td>

                        <td className="py-2.5 px-3">
                          <div className="flex items-center gap-1.5">
                            <Input
                              placeholder="e.g., Warm-up, Progressive Load, Peak Working Set..."
                              value={set.note || ""}
                              onChange={(e) => handleUpdateNote(sIdx, e.target.value)}
                              className="h-8 text-xs bg-[#111622] border-white/[0.08] text-zinc-200 focus:border-emerald-500/50 flex-1 min-w-[120px]"
                            />

                            {/* Quick Role Tags */}
                            <div className="hidden md:flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleUpdateNote(sIdx, "Warm-up set: movement prep")}
                                className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition cursor-pointer"
                              >
                                Warm-up
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUpdateNote(sIdx, "Working set: peak contraction")}
                                className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition cursor-pointer"
                              >
                                Working Set
                              </button>
                            </div>
                          </div>
                        </td>

                        <td className="py-2.5 px-3 text-center">
                          {modalState.form.setDetails.length > 1 ? (
                            <button
                              type="button"
                              onClick={() => handleDeleteSet(sIdx)}
                              className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition cursor-pointer inline-flex items-center justify-center"
                              title="Delete this set"
                            >
                              <Trash2 className="size-4" />
                            </button>
                          ) : (
                            <span className="text-zinc-600 text-xs">—</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>

          {/* Trainer notes */}
          <div>
            <label className="text-[11px] font-semibold text-zinc-300 block mb-1">
              Trainer&apos;s Custom Coaching Notes for this Exercise
            </label>
            <Textarea
              rows={2}
              value={modalState.form.notes}
              onChange={(e) =>
                setModalState((prev) =>
                  prev
                    ? {
                        ...prev,
                        form: { ...prev.form, notes: e.target.value },
                      }
                    : null
                )
              }
              placeholder="e.g., 3-second eccentric tempo, explosive drive, keep shoulder blades retracted..."
              className="bg-[#090d14] border-white/[0.08] text-xs text-zinc-200 rounded-lg placeholder:text-zinc-600"
            />
          </div>
        </div>

        {/* Modal Footer */}
        <div className="px-4 py-3 sm:px-5 sm:py-3 border-t border-white/[0.08] bg-[#0c1018] flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2 shrink-0">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="w-full sm:w-auto text-xs border-white/[0.08] bg-[#111622] text-zinc-300 h-10 sm:h-8"
          >
            Cancel
          </Button>
          <Button
            type="button"
            size="sm"
            onClick={onSave}
            className="w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold cursor-pointer active:scale-[0.98] h-10 sm:h-8"
          >
            Save Exercise Changes
          </Button>
        </div>
      </div>
    </div>,
    document.body
  );
}
