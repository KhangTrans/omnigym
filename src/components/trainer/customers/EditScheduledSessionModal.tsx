"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Dumbbell,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  FolderOpen,
  Info,
  ShieldCheck,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/app/AuthProvider";
import { toast } from "@/lib/toast";
import { formatDate } from "@/lib/format";
import type { WorkoutSessionItem } from "./TrainerCustomerTrainingTab";

const getApiUrl = (path: string) => {
  return `/api${path.startsWith("/") ? path : `/${path}`}`;
};

interface PlanOption {
  id: string;
  planName: string;
  goal: string;
  durationWeeks: number;
  daysPerWeek: number;
  totalExercises?: number;
}

interface ExerciseLibraryItem {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  level: string | null;
  isCustom: boolean;
}

export interface SetDetailItem {
  set: number;
  reps: string;
  weight?: number;
}

interface SelectedExerciseConfig {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  weightKg?: number;
  restSeconds: number;
  setDetails?: SetDetailItem[];
}

interface EditScheduledSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: WorkoutSessionItem | null;
  customerName?: string;
  onSuccess?: () => void;
  onDelete?: () => void;
}

export function EditScheduledSessionModal({
  open,
  onOpenChange,
  session,
  customerName,
  onSuccess,
  onDelete,
}: EditScheduledSessionModalProps) {
  const [workoutMode, setWorkoutMode] = useState<"template" | "custom">("custom");

  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [planSearch, setPlanSearch] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");

  const [exerciseLibrary, setExerciseLibrary] = useState<ExerciseLibraryItem[]>([]);
  const [loadingExercises, setLoadingExercises] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [exerciseFilter, setExerciseFilter] = useState<"all" | "gym" | "mine">("all");

  const [customWorkoutTitle, setCustomWorkoutTitle] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<SelectedExerciseConfig[]>([]);

  const [sessionNotes, setSessionNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!open || !session) return;

    setCustomWorkoutTitle(session.planName || "Personal Workout Session");

    const rawNotes = session.sessionNotes || "";
    const cleanNotes = rawNotes.replace(/^\[Slot\s+\d+\s*\|[^\]]+\]\s*/i, "").trim();
    setSessionNotes(cleanNotes);

    if (session.exercises && session.exercises.length > 0) {
      setWorkoutMode("custom");
      setSelectedExercises(
        session.exercises.map((e) => {
          let setsList: SetDetailItem[] = [];
          if (Array.isArray(e.setDetails) && e.setDetails.length > 0) {
            setsList = e.setDetails.map((s: any, idx: number) => ({
              set: idx + 1,
              reps: String(s.reps || e.reps || "10-12"),
              weight:
                s.weight !== undefined && s.weight !== null
                  ? Number(s.weight)
                  : e.weightKg != null
                  ? Number(e.weightKg)
                  : undefined,
            }));
          } else {
            const count = e.sets || 3;
            for (let sIdx = 1; sIdx <= count; sIdx++) {
              setsList.push({
                set: sIdx,
                reps: e.reps || "10-12",
                weight: e.weightKg != null ? Number(e.weightKg) : undefined,
              });
            }
          }

          return {
            exerciseId: e.id,
            exerciseName: e.name,
            muscleGroup: e.muscleGroup,
            sets: setsList.length,
            reps: e.reps || "10-12",
            weightKg: e.weightKg != null ? Number(e.weightKg) : undefined,
            restSeconds: e.restSeconds || 60,
            setDetails: setsList,
          };
        })
      );
    } else {
      setSelectedPlanId(session.planId || "");
      setSelectedExercises([]);
      setWorkoutMode(session.planId ? "template" : "custom");
    }
  }, [open, session]);

  useEffect(() => {
    if (!open) return;

    async function fetchPlans() {
      try {
        setLoadingPlans(true);
        const res = await authFetch(getApiUrl("/workout-plans/my-plans?limit=50"));
        if (res.ok) {
          const json = await res.json();
          const planList = Array.isArray(json?.data)
            ? json.data
            : json?.data?.items || [];
          setPlans(planList);
        }
      } catch (err) {
        console.error("Error loading plans:", err);
      } finally {
        setLoadingPlans(false);
      }
    }

    fetchPlans();
  }, [open]);

  useEffect(() => {
    if (!open) return;

    async function fetchExercises() {
      try {
        setLoadingExercises(true);
        const res = await authFetch(getApiUrl("/exercises?limit=100"));
        if (res.ok) {
          const json = await res.json();
          const items = Array.isArray(json?.data)
            ? json.data
            : json?.data?.items || [];
          setExerciseLibrary(items);
        }
      } catch (err) {
        console.error("Error loading exercise library:", err);
      } finally {
        setLoadingExercises(false);
      }
    }

    fetchExercises();
  }, [open]);

  const filteredPlans = useMemo(() => {
    if (!planSearch.trim()) return plans;
    const term = planSearch.toLowerCase();
    return plans.filter(
      (p) =>
        p.planName?.toLowerCase().includes(term) ||
        p.goal?.toLowerCase().includes(term)
    );
  }, [plans, planSearch]);

  const filteredExercises = useMemo(() => {
    return exerciseLibrary.filter((ex) => {
      if (exerciseFilter === "gym" && ex.isCustom) return false;
      if (exerciseFilter === "mine" && !ex.isCustom) return false;
      if (!exerciseSearch.trim()) return true;
      const term = exerciseSearch.toLowerCase();
      return (
        ex.name?.toLowerCase().includes(term) ||
        ex.muscle_group?.toLowerCase().includes(term)
      );
    });
  }, [exerciseLibrary, exerciseFilter, exerciseSearch]);

  const handleAddExercise = (ex: ExerciseLibraryItem) => {
    if (selectedExercises.some((item) => item.exerciseId === ex.id)) {
      toast.info(`Exercise "${ex.name}" is already in the list.`);
      return;
    }

    const defaultSets: SetDetailItem[] = [
      { set: 1, reps: "10-12", weight: undefined },
      { set: 2, reps: "10-12", weight: undefined },
      { set: 3, reps: "10-12", weight: undefined },
    ];

    setSelectedExercises((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        exerciseName: ex.name,
        muscleGroup: ex.muscle_group,
        sets: 3,
        reps: "10-12",
        weightKg: undefined,
        restSeconds: 60,
        setDetails: defaultSets,
      },
    ]);
  };

  const handleRemoveExercise = (exerciseId: string) => {
    setSelectedExercises((prev) =>
      prev.filter((item) => item.exerciseId !== exerciseId)
    );
  };

  // Add set to exercise
  const addSetToExercise = (exerciseIndex: number) => {
    setSelectedExercises((prev) =>
      prev.map((item, idx) => {
        if (idx !== exerciseIndex) return item;
        const currentSets = item.setDetails || [];
        const lastSet = currentSets[currentSets.length - 1];
        const newSetNumber = currentSets.length + 1;
        const newSet: SetDetailItem = {
          set: newSetNumber,
          reps: lastSet?.reps ? lastSet.reps : "10-12",
          weight: lastSet?.weight !== undefined ? lastSet.weight : undefined,
        };
        const nextSets = [...currentSets, newSet];
        return {
          ...item,
          sets: nextSets.length,
          setDetails: nextSets,
        };
      })
    );
  };

  // Remove set from exercise
  const removeSetFromExercise = (exerciseIndex: number, setIndex: number) => {
    setSelectedExercises((prev) =>
      prev.map((item, idx) => {
        if (idx !== exerciseIndex) return item;
        const currentSets = item.setDetails || [];
        if (currentSets.length <= 1) {
          toast.error("Each exercise must have at least 1 set");
          return item;
        }
        const updated = currentSets
          .filter((_, sIdx) => sIdx !== setIndex)
          .map((s, sIdx) => ({ ...s, set: sIdx + 1 }));
        return {
          ...item,
          sets: updated.length,
          setDetails: updated,
        };
      })
    );
  };

  // Update set parameters (reps or weight)
  const updateSetInExercise = (
    exerciseIndex: number,
    setIndex: number,
    field: "reps" | "weight",
    value: string | number | undefined
  ) => {
    setSelectedExercises((prev) =>
      prev.map((item, idx) => {
        if (idx !== exerciseIndex) return item;
        const currentSets = [...(item.setDetails || [])];
        if (!currentSets[setIndex]) return item;

        if (field === "reps") {
          currentSets[setIndex] = {
            ...currentSets[setIndex],
            reps: String(value ?? ""),
          };
        } else if (field === "weight") {
          currentSets[setIndex] = {
            ...currentSets[setIndex],
            weight:
              value === "" || value === undefined ? undefined : Number(value),
          };
        }
        return {
          ...item,
          reps: currentSets[0]?.reps || item.reps,
          weightKg: currentSets[0]?.weight ?? item.weightKg,
          setDetails: currentSets,
        };
      })
    );
  };

  // Update exercise rest seconds
  const updateExerciseRest = (exerciseIndex: number, restSeconds: number) => {
    setSelectedExercises((prev) =>
      prev.map((item, idx) =>
        idx === exerciseIndex ? { ...item, restSeconds } : item
      )
    );
  };

  // Reorder exercises up/down
  const moveExercise = (exerciseIndex: number, direction: -1 | 1) => {
    setSelectedExercises((prev) => {
      const targetIndex = exerciseIndex + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[exerciseIndex];
      copy[exerciseIndex] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session) return;

    if (session.status === "COMPLETED") {
      toast.error("Completed sessions cannot be modified.");
      return;
    }

    try {
      setSubmitting(true);

      const payload: any = {
        sessionNotes: sessionNotes.trim() || undefined,
      };

      if (workoutMode === "template") {
        if (!selectedPlanId) {
          toast.error("Please select a workout template.");
          return;
        }
        payload.planId = selectedPlanId;
      } else {
        payload.workoutTitle = customWorkoutTitle.trim() || "Personal Workout Session";
        if (selectedExercises.length > 0) {
          payload.customExercises = selectedExercises.map((ex) => ({
            exerciseId: ex.exerciseId,
            sets: ex.setDetails?.length || Number(ex.sets) || 3,
            reps: String(ex.setDetails?.[0]?.reps || ex.reps || "10-12"),
            weightKg:
              ex.setDetails?.[0]?.weight !== undefined
                ? Number(ex.setDetails[0].weight)
                : ex.weightKg != null && !isNaN(Number(ex.weightKg))
                ? Number(ex.weightKg)
                : undefined,
            restSeconds: Number(ex.restSeconds) || 60,
            setDetails: (ex.setDetails || []).map((s, idx) => ({
              set: idx + 1,
              reps: String(s.reps || "10-12").trim(),
              weight:
                s.weight !== undefined && s.weight !== null && !isNaN(Number(s.weight))
                  ? Number(s.weight)
                  : undefined,
            })),
          }));
        }
      }

      const res = await authFetch(
        getApiUrl(`/workout-plans/sessions/${session.id}`),
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const rawText = await res.text();
      let json: any = null;
      if (rawText) {
        try {
          json = JSON.parse(rawText);
        } catch {
          json = null;
        }
      }

      if (!res.ok) {
        throw new Error(
          json?.message || `Unable to update this session (${res.status}).`
        );
      }

      toast.success(json?.message || "Session updated successfully!");
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Error updating session.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!session) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#111622] border border-white/[0.08] text-zinc-100 p-5 sm:p-6 rounded-2xl shadow-2xl max-h-[88vh] overflow-y-auto min-h-0 overscroll-contain custom-scrollbar">
        <DialogHeader>
          <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Dumbbell className="w-4 h-4" />
            <span>Edit Workout Session</span>
          </div>
          <DialogTitle className="text-lg font-bold text-white flex items-center justify-between">
            <span>Update Session for {customerName || "Client"}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Adjust exercises, sets, reps, weights, rest periods, or switch workout templates.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-2.5 pt-1">
          <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  {session.dayLabel}, {formatDate(session.date)}
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-mono mt-0.5">
                  <Clock className="w-3 h-3 text-emerald-400" />
                  <span>
                    {session.startTime} - {session.endTime}
                  </span>
                  {session.slotNumber && (
                    <span className="px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300 text-[10px]">
                      Slot {session.slotNumber}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {session.status === "COMPLETED" ? "Completed" : "Scheduled"}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                <ShieldCheck className="w-3 h-3" />
                Flexible Session Editing
              </span>
            </div>
          </div>

          <div className="p-2.5 bg-emerald-950/20 border border-emerald-500/25 rounded-xl flex items-start gap-2 text-xs text-emerald-300/90 leading-relaxed">
            <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              Trainers can flexibly adjust exercises, change weight, or modify plans at any time to adapt to client fitness levels or goals.
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="space-y-3 pt-2 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                <span>Updated Workout Content:</span>
              </label>

              <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setWorkoutMode("template")}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                    workoutMode === "template"
                      ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <FolderOpen className="w-3 h-3" />
                  <span>Workout Template</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkoutMode("custom")}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                    workoutMode === "custom"
                      ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  <span>Custom Exercises</span>
                </button>
              </div>
            </div>

            {workoutMode === "custom" && (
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
                    placeholder="e.g., Chest & Triceps Hypertrophy"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                {/* Session exercises with multi-set configuration */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-emerald-400">
                      Session Exercises ({selectedExercises.length}):
                    </span>
                    <span className="text-[11px] text-zinc-400 font-normal">
                      Each exercise can configure multiple individual sets
                    </span>
                  </div>

                  {selectedExercises.length === 0 ? (
                    <div className="p-4 rounded-xl bg-zinc-900/50 border border-dashed border-zinc-800 text-center text-xs text-zinc-400">
                      No exercises added yet. Select exercises from the library below.
                    </div>
                  ) : (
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

                            {/* Move Up / Down / Delete Buttons */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={i === 0}
                                onClick={() => moveExercise(i, -1)}
                                className={`p-1 rounded text-zinc-400 hover:text-white transition-colors ${
                                  i === 0 ? "opacity-30 cursor-not-allowed" : "cursor-pointer hover:bg-zinc-800"
                                }`}
                                title="Move up"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={i === selectedExercises.length - 1}
                                onClick={() => moveExercise(i, 1)}
                                className={`p-1 rounded text-zinc-400 hover:text-white transition-colors ${
                                  i === selectedExercises.length - 1 ? "opacity-30 cursor-not-allowed" : "cursor-pointer hover:bg-zinc-800"
                                }`}
                                title="Move down"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveExercise(item.exerciseId)}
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
                                    updateExerciseRest(i, secs);
                                  }}
                                  className="h-6 w-14 px-1.5 text-xs font-medium text-center bg-zinc-950 border border-zinc-800 rounded text-white font-mono focus:outline-none focus:border-emerald-500"
                                />
                                <span className="text-[10px] text-zinc-400">min</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => addSetToExercise(i)}
                              className="h-6 px-2 text-[11px] font-medium border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/50 rounded-lg cursor-pointer flex items-center gap-1 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Add Set</span>
                            </button>
                          </div>

                          {/* Sets detail table */}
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
                                        updateSetInExercise(i, sIdx, "reps", e.target.value)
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
                                        updateSetInExercise(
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
                                        onClick={() => removeSetFromExercise(i, sIdx)}
                                        className={`h-6 w-6 rounded flex items-center justify-center transition-colors ${
                                          canDelete
                                            ? "text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                            : "text-zinc-700 opacity-30 cursor-not-allowed"
                                        }`}
                                        title={canDelete ? "Delete this set" : "Minimum 1 set required"}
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
                  )}
                </div>

                <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5 text-emerald-400" />
                      <span>Add from Library:</span>
                    </label>

                    <div className="flex items-center gap-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setExerciseFilter("all")}
                        className={`px-2 py-0.5 rounded ${
                          exerciseFilter === "all"
                            ? "bg-zinc-700 text-white font-bold"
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
                            ? "bg-zinc-700 text-white font-bold"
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
                            ? "bg-zinc-700 text-white font-bold"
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
                      placeholder="Search exercises by name or muscle group (Chest, Back, Legs...)"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  {loadingExercises && (
                    <div className="py-3 text-center text-zinc-500 text-xs flex items-center justify-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                      <span>Loading exercises...</span>
                    </div>
                  )}

                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {filteredExercises.slice(0, 15).map((ex) => {
                      const isAdded = selectedExercises.some(
                        (item) => item.exerciseId === ex.id
                      );
                      return (
                        <div
                          key={ex.id}
                          className="flex items-center justify-between p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 hover:bg-zinc-800/60 transition-colors text-xs"
                        >
                          <div>
                            <span className="font-semibold text-white block">
                              {ex.name}
                            </span>
                            <span className="text-[10px] text-zinc-400">
                              {ex.muscle_group} {ex.isCustom ? "· Custom" : ""}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={isAdded}
                            onClick={() => handleAddExercise(ex)}
                            className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                              isAdded
                                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                                : "bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500 hover:text-zinc-950 font-bold"
                            }`}
                          >
                            {isAdded ? "Added" : "+ Add"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {workoutMode === "template" && (
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
                  <input
                    type="text"
                    value={planSearch}
                    onChange={(e) => setPlanSearch(e.target.value)}
                    placeholder="Search templates by name or goal..."
                    className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {loadingPlans && (
                    <div className="py-6 text-center text-zinc-500 text-xs flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                      <span>Loading workout templates...</span>
                    </div>
                  )}

                  {!loadingPlans && filteredPlans.length === 0 && (
                    <div className="py-6 text-center text-zinc-500 text-xs">
                      No matching templates found. Switch to{" "}
                      <span
                        className="text-emerald-400 font-semibold cursor-pointer"
                        onClick={() => setWorkoutMode("custom")}
                      >
                        "Custom Exercises"
                      </span>{" "}
                      to edit workout directly.
                    </div>
                  )}

                  {filteredPlans.map((plan) => {
                    const isSelected = selectedPlanId === plan.id;
                    return (
                      <div
                        key={plan.id}
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? "bg-emerald-500/15 border-emerald-500/60 ring-1 ring-emerald-500/30 text-white"
                            : "bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase">
                            {plan.planName.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-xs text-white">
                              {plan.planName}
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {plan.totalExercises ? `${plan.totalExercises} Exercises` : "Full routine"} · {plan.durationWeeks} weeks · {plan.goal}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                            {plan.daysPerWeek} days/week
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-zinc-800">
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Session Notes / Instructions:
            </label>
            <textarea
              rows={2}
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="e.g., Client has slight shoulder fatigue, switch to machine Pec Fly with back support..."
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
            />
          </div>

          <DialogFooter className="pt-3 border-t border-zinc-800 flex items-center justify-between gap-2 sm:justify-between w-full">
            {onDelete ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={onDelete}
                className="text-xs border-rose-500/30 text-rose-400 hover:bg-rose-500/10 hover:text-rose-300 flex items-center gap-1"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Cancel this session</span>
              </Button>
            ) : <div />}

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                disabled={submitting}
                onClick={() => onOpenChange(false)}
                className="text-xs"
              >
                Close
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs px-4"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
