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
  AlertCircle,
  Loader2,
  FolderOpen,
  Sparkles,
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
import type { CustomerAvailabilitySlot, WorkoutSessionItem } from "./TrainerCustomerTrainingTab";

const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};

interface PlanOption {
  id: string;
  planName: string;
  goal: string;
  durationWeeks: number;
  daysPerWeek: number;
  totalExercises?: number;
  isAiGenerated?: boolean;
}

interface ExerciseLibraryItem {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  level: string | null;
  isCustom: boolean;
}

interface SelectedExerciseConfig {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  weightKg?: number;
  restSeconds: number;
}

export interface StandardSlot {
  slotNumber: number;
  name: string;
  startTime: string;
  endTime: string;
  period: "morning" | "afternoon" | "evening";
  periodLabel: string;
}

export const STANDARD_SLOTS: StandardSlot[] = [
  { slotNumber: 1, name: "Slot 1", startTime: "05:00", endTime: "06:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 2, name: "Slot 2", startTime: "07:00", endTime: "08:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 3, name: "Slot 3", startTime: "09:00", endTime: "10:30", period: "morning", periodLabel: "Morning" },
  { slotNumber: 4, name: "Slot 4", startTime: "11:00", endTime: "12:30", period: "afternoon", periodLabel: "Afternoon" },
  { slotNumber: 5, name: "Slot 5", startTime: "13:00", endTime: "14:30", period: "afternoon", periodLabel: "Afternoon" },
  { slotNumber: 6, name: "Slot 6", startTime: "15:00", endTime: "16:30", period: "afternoon", periodLabel: "Afternoon" },
  { slotNumber: 7, name: "Slot 7", startTime: "17:00", endTime: "18:30", period: "evening", periodLabel: "Evening" },
  { slotNumber: 8, name: "Slot 8", startTime: "19:00", endTime: "20:30", period: "evening", periodLabel: "Evening" },
];

interface ScheduleSingleSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  customerName?: string;
  selectedDate: string; // YYYY-MM-DD
  availabilities?: CustomerAvailabilitySlot[];
  existingSessions?: WorkoutSessionItem[];
  onSuccess?: () => void;
}

export function ScheduleSingleSessionModal({
  open,
  onOpenChange,
  customerId,
  customerName,
  selectedDate,
  availabilities = [],
  existingSessions = [],
  onSuccess,
}: ScheduleSingleSessionModalProps) {
  const [workoutMode, setWorkoutMode] = useState<"template" | "custom">("template");

  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [planSearch, setPlanSearch] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");

  const [exerciseLibrary, setExerciseLibrary] = useState<ExerciseLibraryItem[]>([]);
  const [loadingExercises, setLoadingExercises] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [exerciseFilter, setExerciseFilter] = useState<"all" | "gym" | "mine">("all");

  const [customWorkoutTitle, setCustomWorkoutTitle] = useState("Chest & Triceps");
  const [selectedExercises, setSelectedExercises] = useState<SelectedExerciseConfig[]>([]);

  const [slotNumber, setSlotNumber] = useState<number>(1);
  const [startTime, setStartTime] = useState<string>("07:00");
  const [endTime, setEndTime] = useState<string>("08:30");
  const [sessionNotes, setSessionNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const getDayOfWeek = (dateStr: string): number => {
    if (!dateStr) return 2;
    const [y, m, d] = dateStr.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    const jsDay = date.getDay();
    return jsDay === 0 ? 8 : jsDay + 1;
  };

  const dayOfWeekNumber = getDayOfWeek(selectedDate);
  const dayNameMap: Record<number, string> = {
    2: "Monday",
    3: "Tuesday",
    4: "Wednesday",
    5: "Thursday",
    6: "Friday",
    7: "Saturday",
    8: "Sunday",
  };

  const matchingAvailabilities = availabilities.filter(
    (slot) => slot.dayOfWeek === dayOfWeekNumber
  );

  useEffect(() => {
    if (!open) return;

    async function fetchPlans() {
      try {
        setLoadingPlans(true);
        const res = await authFetch(getApiUrl("/workout-plans/my-plans?limit=100&isAiGenerated=false"));
        if (res.ok) {
          const json = await res.json();
          const planList: PlanOption[] = Array.isArray(json?.data)
            ? json.data
            : json?.data?.items || [];
          const nonAiPlans = planList.filter((p) => !p.isAiGenerated);
          setPlans(nonAiPlans);
          if (nonAiPlans.length > 0 && !selectedPlanId) {
            setSelectedPlanId(nonAiPlans[0].id);
          }
        }
      } catch (err) {
        console.error("Error loading workout plans:", err);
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
        console.error("Error loading exercises library:", err);
      } finally {
        setLoadingExercises(false);
      }
    }

    fetchExercises();
  }, [open]);

  const slotStatuses = useMemo(() => {
    const hasConfiguredAvailability = matchingAvailabilities.length > 0;

    return STANDARD_SLOTS.map((slot) => {
      const bookedSession = (existingSessions || []).find((s) => {
        if (s.status === "CANCELLED") return false;
        if (s.slotNumber && s.slotNumber === slot.slotNumber) {
          return true;
        }
        if (s.sessionNotes && s.sessionNotes.includes(`[Slot ${slot.slotNumber} `)) {
          return true;
        }
        const sStart = (s.startTime || "").slice(0, 5);
        const sEnd = (s.endTime || "").slice(0, 5);
        if (!sStart || !sEnd) return false;
        return (
          sStart === slot.startTime ||
          (sStart < slot.endTime && sEnd > slot.startTime)
        );
      });
      const isBooked = !!bookedSession;

      let isUnder12hNotice = false;
      if (selectedDate) {
        const [sy, sm, sd] = selectedDate.split("-").map(Number);
        const [sh, smin] = slot.startTime.split(":").map(Number);
        const slotStartDateTime = new Date(sy, sm - 1, sd, sh, smin, 0, 0);
        if (slotStartDateTime.getTime() - Date.now() < 12 * 60 * 60 * 1000) {
          isUnder12hNotice = true;
        }
      }

      let isAvailable = false;
      let isLockedBusy = false;
      let isOpen = false;

      if (!isBooked && !isUnder12hNotice) {
        if (hasConfiguredAvailability) {
          const matched = matchingAvailabilities.some((a) => {
            const aStart = (a.startTime || "").slice(0, 5);
            const aEnd = (a.endTime || "").slice(0, 5);
            return aStart <= slot.startTime && aEnd >= slot.endTime;
          });
          if (matched) {
            isAvailable = true;
          } else {
            isLockedBusy = true;
          }
        } else {
          isOpen = true;
        }
      }

      const isSelectable = !isBooked && !isUnder12hNotice && (isAvailable || isOpen);

      return {
        ...slot,
        isBooked,
        bookedSession,
        isUnder12hNotice,
        isAvailable,
        isLockedBusy,
        isOpen,
        isSelectable,
      };
    });
  }, [matchingAvailabilities, existingSessions, selectedDate]);

  useEffect(() => {
    if (!open) return;
    const currentValid = slotStatuses.find(
      (s) => s.slotNumber === slotNumber && s.isSelectable
    );
    if (!currentValid) {
      const firstSelectable = slotStatuses.find((s) => s.isSelectable);
      if (firstSelectable) {
        setSlotNumber(firstSelectable.slotNumber);
        setStartTime(firstSelectable.startTime);
        setEndTime(firstSelectable.endTime);
      }
    }
  }, [open, selectedDate, slotStatuses]);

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
      },
    ]);
  };

  const handleRemoveExercise = (exerciseId: string) => {
    setSelectedExercises((prev) =>
      prev.filter((item) => item.exerciseId !== exerciseId)
    );
  };

  const handleUpdateExerciseConfig = (
    exerciseId: string,
    field: keyof SelectedExerciseConfig,
    value: any
  ) => {
    setSelectedExercises((prev) =>
      prev.map((item) =>
        item.exerciseId === exerciseId ? { ...item, [field]: value } : item
      )
    );
  };

  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const isPastDate = selectedDate ? selectedDate < todayStr : false;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedDate) {
      toast.error("Please select a workout date.");
      return;
    }

    if (isPastDate) {
      toast.error("Cannot schedule a session on a date in the past.");
      return;
    }

    const currentSlotStatus = slotStatuses.find((s) => s.slotNumber === slotNumber);
    if (!currentSlotStatus || !currentSlotStatus.isSelectable) {
      if (currentSlotStatus?.isUnder12hNotice) {
        toast.error("This slot is within 12 hours. Sessions must be scheduled at least 12 hours in advance.");
      } else {
        toast.error("This slot is unavailable (already booked or client is busy). Please choose another slot.");
      }
      return;
    }

    if (!startTime || !endTime) {
      toast.error("Please provide both start and end times.");
      return;
    }

    if (startTime >= endTime) {
      toast.error("End time must be after start time.");
      return;
    }

    try {
      setSubmitting(true);

      const payload: any = {
        customerId,
        date: selectedDate,
        slotNumber: Number(slotNumber) || 1,
        startTime,
        endTime,
        sessionNotes: sessionNotes.trim() || undefined,
      };

      if (workoutMode === "template") {
        payload.planId = selectedPlanId || undefined;
      } else {
        payload.workoutTitle =
          customWorkoutTitle.trim() || `Workout on ${formatDate(selectedDate)}`;
        if (selectedExercises.length > 0) {
          payload.customExercises = selectedExercises.map((ex) => ({
            exerciseId: ex.exerciseId,
            sets: Number(ex.sets) || 3,
            reps: String(ex.reps || "10-12"),
            weightKg: ex.weightKg != null ? Number(ex.weightKg) : undefined,
            restSeconds: Number(ex.restSeconds) || 60,
          }));
        }
      }

      const res = await authFetch(
        getApiUrl("/workout-plans/schedule-single-session"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json?.message || "Failed to schedule this workout session."
        );
      }

      toast.success(
        json?.message || "Workout session scheduled successfully!"
      );
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Error scheduling workout session.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#111622] border border-white/[0.08] text-zinc-100 p-6 rounded-xl shadow-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <CalendarIcon className="w-4 h-4" />
            <span>Schedule Workout Session</span>
          </div>
          <DialogTitle className="text-lg font-bold text-white">
            Add Session for {customerName || "Client"}
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Choose an available time slot and assign an existing template or assemble custom exercises.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  {dayNameMap[dayOfWeekNumber] || "Day"}, {formatDate(selectedDate)}
                </p>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {selectedDate}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 w-fit">
              {matchingAvailabilities.length > 0
                ? `${matchingAvailabilities.length} availability slots`
                : "No fixed availability"}
            </span>
          </div>

          {isPastDate && (
            <div className="p-3 bg-red-950/40 border border-red-500/40 rounded-xl flex items-center gap-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>
                The selected date is in the past ({formatDate(selectedDate)}). The system does not allow scheduling sessions for past dates.
              </span>
            </div>
          )}

          {/* 8 STANDARD GYM SLOTS */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Select 1 of 8 standard gym time slots:</span>
              </label>
            </div>

            <div className="space-y-2.5">
              {[
                { period: "morning", label: "Morning (05:00 - 10:30)", slots: slotStatuses.filter((s) => s.period === "morning") },
                { period: "afternoon", label: "Afternoon (11:00 - 16:30)", slots: slotStatuses.filter((s) => s.period === "afternoon") },
                { period: "evening", label: "Evening (17:00 - 20:30)", slots: slotStatuses.filter((s) => s.period === "evening") },
              ].map((group) => (
                <div key={group.period} className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                    {group.label}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {group.slots.map((slot) => {
                      const isSelected = slotNumber === slot.slotNumber;

                      if (slot.isBooked) {
                        return (
                          <div
                            key={slot.slotNumber}
                            className="p-2.5 rounded-xl border border-amber-600/30 bg-amber-950/20 text-left opacity-85 flex flex-col justify-between min-h-[64px] cursor-not-allowed"
                            title={`Session already scheduled: ${slot.bookedSession?.planName || "Personal session"}`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs text-amber-400/90">{slot.name}</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                                Booked
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] mt-1 gap-1">
                              <span className="truncate max-w-[130px] text-zinc-300 font-semibold text-[10px]">
                                {slot.bookedSession?.planName || "Personal session"}
                              </span>
                              <span className="font-mono text-[10px] text-zinc-400 shrink-0">
                                {slot.startTime} - {slot.endTime}
                              </span>
                            </div>
                          </div>
                        );
                      }

                      if (slot.isUnder12hNotice) {
                        return (
                          <div
                            key={slot.slotNumber}
                            className="p-2.5 rounded-xl border border-zinc-900 bg-zinc-950/40 text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[64px]"
                            title="Sessions must be scheduled at least 12 hours in advance"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-zinc-500">{slot.name}</span>
                              <span className="text-[10px] font-semibold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                                Requires 12h notice
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 mt-1">
                              <span>{slot.startTime} - {slot.endTime}</span>
                              <span className="text-[10px]">90m</span>
                            </div>
                          </div>
                        );
                      }

                      if (slot.isLockedBusy) {
                        return (
                          <div
                            key={slot.slotNumber}
                            className="p-2.5 rounded-xl border border-zinc-900 bg-zinc-950/40 text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[64px]"
                            title="Client has configured availability and is busy in this slot"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-zinc-500">{slot.name}</span>
                              <span className="text-[10px] text-zinc-500">Client busy</span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 mt-1">
                              <span>{slot.startTime} - {slot.endTime}</span>
                              <span className="text-[10px]">90m</span>
                            </div>
                          </div>
                        );
                      }

                      if (slot.isAvailable) {
                        return (
                          <button
                            key={slot.slotNumber}
                            type="button"
                            onClick={() => {
                              setSlotNumber(slot.slotNumber);
                              setStartTime(slot.startTime);
                              setEndTime(slot.endTime);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[64px] ${
                              isSelected
                                ? "bg-emerald-500/20 border-emerald-500 text-white ring-2 ring-emerald-500 shadow-md shadow-emerald-500/10"
                                : "bg-emerald-950/20 border-emerald-500/35 text-zinc-200 hover:border-emerald-400 hover:bg-emerald-950/30"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-emerald-400">{slot.name}</span>
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5" /> Free
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-200 mt-1">
                              <span>{slot.startTime} - {slot.endTime}</span>
                              <span className="text-[10px] text-emerald-400 font-semibold">90m</span>
                            </div>
                          </button>
                        );
                      }

                      return (
                        <button
                          key={slot.slotNumber}
                          type="button"
                          onClick={() => {
                            setSlotNumber(slot.slotNumber);
                            setStartTime(slot.startTime);
                            setEndTime(slot.endTime);
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[64px] ${
                            isSelected
                              ? "bg-blue-600/25 border-blue-500 text-white ring-2 ring-blue-500 shadow-md shadow-blue-500/10"
                              : "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/80"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-zinc-200">{slot.name}</span>
                            <span className="text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">Open</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mt-1">
                            <span>{slot.startTime} - {slot.endTime}</span>
                            <span className="text-[10px] text-zinc-500">90m</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* WORKOUT CONTENT SECTION */}
          <div className="space-y-3 pt-2 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-blue-400" />
                <span>Workout Content for this Session:</span>
              </label>

              <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setWorkoutMode("template")}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                    workoutMode === "template"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <FolderOpen className="w-3 h-3" />
                  <span>Existing Template</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkoutMode("custom")}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                    workoutMode === "custom"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  <span>Custom Exercises</span>
                </button>
              </div>
            </div>

            {/* TAB 1: WORKOUT TEMPLATES */}
            {workoutMode === "template" && (
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
                  <input
                    type="text"
                    value={planSearch}
                    onChange={(e) => setPlanSearch(e.target.value)}
                    placeholder="Search templates by name or goal..."
                    className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  <div
                    onClick={() => setSelectedPlanId("")}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedPlanId === ""
                        ? "bg-blue-500/15 border-blue-500/60 ring-1 ring-blue-500/30 text-white"
                        : "bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-xs">
                          Open Session (Flexible Training)
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          No template assigned; trainer guides client directly.
                        </p>
                      </div>
                    </div>
                    {selectedPlanId === "" && (
                      <CheckCircle2 className="w-4 h-4 text-blue-400" />
                    )}
                  </div>

                  {loadingPlans && (
                    <div className="py-6 text-center text-zinc-500 text-xs flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                      <span>Loading templates...</span>
                    </div>
                  )}

                  {!loadingPlans && filteredPlans.length === 0 && (
                    <div className="py-6 text-center text-zinc-500 text-xs">
                      No matching templates found. Switch to{" "}
                      <span className="text-blue-400 font-semibold cursor-pointer" onClick={() => setWorkoutMode("custom")}>
                        "Custom Exercises"
                      </span>{" "}
                      to pick exercises directly.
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
                            ? "bg-blue-500/15 border-blue-500/60 ring-1 ring-blue-500/30 text-white"
                            : "bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold text-xs uppercase">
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
                            <CheckCircle2 className="w-4 h-4 text-blue-400" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* TAB 2: CUSTOM EXERCISES */}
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
                    placeholder="e.g., Chest & Triceps"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                {selectedExercises.length > 0 && (
                  <div className="space-y-2">
                    <label className="text-xs font-bold text-emerald-400 flex items-center justify-between">
                      <span>Selected Exercises ({selectedExercises.length}):</span>
                      <span className="text-[11px] text-zinc-400 font-normal">
                        Fill in sets / reps / weight / rest
                      </span>
                    </label>

                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                      {selectedExercises.map((item, idx) => (
                        <div
                          key={item.exerciseId}
                          className="p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl flex items-center justify-between gap-2"
                        >
                          <div className="flex items-center gap-2">
                            <span className="w-5 h-5 rounded bg-zinc-800 text-[10px] font-bold text-zinc-400 flex items-center justify-center">
                              {idx + 1}
                            </span>
                            <div>
                              <p className="text-xs font-bold text-white">
                                {item.exerciseName}
                              </p>
                              <span className="text-[10px] text-blue-400">
                                {item.muscleGroup}
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-2">
                            <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                              <span>Sets:</span>
                              <input
                                type="number"
                                min={1}
                                max={20}
                                value={item.sets}
                                onChange={(e) =>
                                  handleUpdateExerciseConfig(
                                    item.exerciseId,
                                    "sets",
                                    Number(e.target.value)
                                  )
                                }
                                className="w-12 px-1.5 py-0.5 bg-zinc-950 border border-zinc-700 rounded text-center text-xs text-white font-mono"
                              />
                            </div>

                            <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                              <span>Reps:</span>
                              <input
                                type="text"
                                value={item.reps}
                                onChange={(e) =>
                                  handleUpdateExerciseConfig(
                                    item.exerciseId,
                                    "reps",
                                    e.target.value
                                  )
                                }
                                className="w-14 px-1.5 py-0.5 bg-zinc-950 border border-zinc-700 rounded text-center text-xs text-white font-mono"
                              />
                            </div>

                            <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                              <span>Kg:</span>
                              <input
                                type="number"
                                value={item.weightKg ?? ""}
                                placeholder="0"
                                onChange={(e) =>
                                  handleUpdateExerciseConfig(
                                    item.exerciseId,
                                    "weightKg",
                                    e.target.value ? Number(e.target.value) : undefined
                                  )
                                }
                                className="w-12 px-1.5 py-0.5 bg-zinc-950 border border-zinc-700 rounded text-center text-xs text-white font-mono"
                              />
                            </div>

                            <div className="flex items-center gap-1 text-[11px] text-zinc-400">
                              <span>Rest(m):</span>
                              <input
                                type="number"
                                min={0}
                                max={10}
                                step={0.5}
                                value={item.restSeconds != null ? item.restSeconds / 60 : 1}
                                placeholder="1"
                                onChange={(e) => {
                                  const mins = parseFloat(e.target.value);
                                  const secs = isNaN(mins) || mins < 0 ? 60 : Math.round(mins * 60);
                                  handleUpdateExerciseConfig(
                                    item.exerciseId,
                                    "restSeconds",
                                    secs
                                  );
                                }}
                                className="w-14 px-1.5 py-0.5 bg-zinc-950 border border-zinc-700 rounded text-center text-xs text-white font-mono"
                              />
                            </div>

                            <button
                              type="button"
                              onClick={() => handleRemoveExercise(item.exerciseId)}
                              className="text-zinc-500 hover:text-red-400 p-1 transition-colors"
                              title="Remove exercise"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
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
                      className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {loadingExercises && (
                      <div className="col-span-2 py-4 text-center text-xs text-zinc-500">
                        <Loader2 className="w-4 h-4 animate-spin inline-block mr-1 text-blue-400" />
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
                              <span className="text-blue-400">{ex.muscle_group}</span>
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
                            onClick={() => handleAddExercise(ex)}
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
            )}
          </div>

          <div className="space-y-1.5 pt-2 border-t border-zinc-800">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <span>Session Notes (Instructions, physical focus):</span>
            </label>
            <textarea
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              rows={2}
              placeholder="e.g., Focus on squat depth and knee alignment..."
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          <div className="p-2.5 bg-blue-950/20 border border-blue-900/40 rounded-xl flex items-start gap-2 text-[11px] text-zinc-300">
            <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Sessions must be scheduled at least 12 hours in advance. The system automatically ensures quota is available and prevents scheduling conflicts with other bookings or approved leave.
            </p>
          </div>

          <DialogFooter className="pt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white text-xs h-9"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={submitting || isPastDate}
              className={`text-white font-bold text-xs h-9 px-4 flex items-center gap-1.5 shadow-lg ${
                isPastDate
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed shadow-none"
                  : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20"
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Scheduling...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Confirm Schedule</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
