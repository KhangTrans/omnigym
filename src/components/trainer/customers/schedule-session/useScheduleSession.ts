"use client";

import { useState, useEffect, useMemo, useCallback } from "react";
import { authFetch } from "@/app/AuthProvider";
import { toast } from "@/lib/toast";
import { formatDate } from "@/lib/format";
import type {
  CustomerAvailabilitySlot,
  WorkoutSessionItem,
} from "../TrainerCustomerTrainingTab";
import {
  PlanOption,
  ExerciseLibraryItem,
  SetDetailItem,
  SelectedExerciseConfig,
  STANDARD_SLOTS,
} from "./types";
import { SlotStatusItem } from "./SlotPickerSection";

const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};

export const DAY_NAME_MAP: Record<number, string> = {
  2: "Monday",
  3: "Tuesday",
  4: "Wednesday",
  5: "Thursday",
  6: "Friday",
  7: "Saturday",
  8: "Sunday",
};

export function getDayOfWeekNumber(dateStr: string): number {
  if (!dateStr) return 2;
  const [y, m, d] = dateStr.split("-").map(Number);
  const date = new Date(y, m - 1, d);
  const jsDay = date.getDay();
  return jsDay === 0 ? 8 : jsDay + 1;
}

interface UseScheduleSessionProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  selectedDate: string;
  availabilities?: CustomerAvailabilitySlot[];
  existingSessions?: WorkoutSessionItem[];
  onSuccess?: () => void;
}

export function useScheduleSession({
  open,
  onOpenChange,
  customerId,
  selectedDate,
  availabilities = [],
  existingSessions = [],
  onSuccess,
}: UseScheduleSessionProps) {
  const [workoutMode, setWorkoutMode] = useState<"template" | "custom">(
    "template"
  );

  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");

  const [exerciseLibrary, setExerciseLibrary] = useState<
    ExerciseLibraryItem[]
  >([]);
  const [loadingExercises, setLoadingExercises] = useState(false);

  const [customWorkoutTitle, setCustomWorkoutTitle] =
    useState("Chest & Triceps");
  const [selectedExercises, setSelectedExercises] = useState<
    SelectedExerciseConfig[]
  >([]);

  // Trainer schedule and time off state
  const [trainerBusySessions, setTrainerBusySessions] = useState<any[]>([]);
  const [trainerHasDayOff, setTrainerHasDayOff] = useState<boolean>(false);
  const [slotNumber, setSlotNumber] = useState<number>(1);
  const [startTime, setStartTime] = useState<string>("07:00");
  const [endTime, setEndTime] = useState<string>("08:30");
  const [sessionNotes, setSessionNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  const dayOfWeekNumber = useMemo(
    () => getDayOfWeekNumber(selectedDate),
    [selectedDate]
  );

  const matchingAvailabilities = useMemo(
    () => availabilities.filter((slot) => slot.dayOfWeek === dayOfWeekNumber),
    [availabilities, dayOfWeekNumber]
  );

  useEffect(() => {
    if (!open) return;

    async function fetchPlans() {
      try {
        setLoadingPlans(true);
        const res = await authFetch(
          getApiUrl("/workout-plans/my-plans?limit=100&isAiGenerated=false")
        );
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
  }, [open, selectedPlanId]);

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
          setExerciseLibrary(
            items.map((it: any) => ({
              id: it.id,
              name: it.name,
              muscle_group: it.muscle_group,
              equipment: it.equipment,
              level: it.level,
              isCustom: it.is_custom || false,
            }))
          );
        }
      } catch (err) {
        console.error("Error loading exercise library:", err);
      } finally {
        setLoadingExercises(false);
      }
    }

    fetchExercises();
  }, [open]);

  useEffect(() => {
    if (!open || !selectedDate) return;

    async function fetchTrainerScheduleAndDayOff() {
      try {
        const calRes = await authFetch(
          getApiUrl(
            `/trainers/me/schedules?startDate=${selectedDate}&endDate=${selectedDate}`
          )
        );

        if (calRes.ok) {
          const calJson = await calRes.json();
          const sessions = Array.isArray(calJson?.data?.sessions)
            ? calJson.data.sessions
            : Array.isArray(calJson?.data)
              ? calJson.data
              : [];
          const otherClientSessions = sessions.filter(
            (s: any) => s.customer?.id !== customerId && s.customerId !== customerId
          );
          setTrainerBusySessions(otherClientSessions);

          const dayOffs = Array.isArray(calJson?.data?.dayOffs)
            ? calJson.data.dayOffs
            : [];
          let isOff = dayOffs.some((d: any) => {
            if (d.status && d.status !== "APPROVED") return false;
            const offDateStr = d.offDate ? String(d.offDate).slice(0, 10) : "";
            return offDateStr === selectedDate;
          });

          if (!isOff) {
            try {
              const resDaysOff = await authFetch(getApiUrl("/trainers/me/days-off"));
              if (resDaysOff.ok) {
                const daysOffData = await resDaysOff.json();
                const history = daysOffData?.data?.daysOffHistory || daysOffData?.data?.upcomingDayOffs || [];
                isOff = history.some((d: any) => {
                  if (d.status && d.status !== "APPROVED") return false;
                  const offDateStr = d.offDate ? String(d.offDate).slice(0, 10) : "";
                  return offDateStr === selectedDate;
                });
              }
            } catch {
              // fallback ignore
            }
          }
          setTrainerHasDayOff(isOff);
        }
      } catch (err) {
        console.error("Error fetching trainer calendar / day off:", err);
      }
    }

    fetchTrainerScheduleAndDayOff();
  }, [open, selectedDate, customerId]);

  const slotStatuses: SlotStatusItem[] = useMemo(() => {
    const hasConfiguredAvailability = matchingAvailabilities.length > 0;

    return STANDARD_SLOTS.map((slot) => {
      const bookedSession = existingSessions.find((s) => {
        if (s.slotNumber === slot.slotNumber) {
          return true;
        }
        if (
          s.sessionNotes &&
          s.sessionNotes.includes(`[Slot ${slot.slotNumber} `)
        ) {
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

      const trainerBusySess = (trainerBusySessions || []).find((s: any) => {
        const sStart = new Date(s.startTime).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        const sEnd = new Date(s.endTime).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        return sStart < slot.endTime && sEnd > slot.startTime;
      });
      const isTrainerBusy = !!trainerBusySess;
      const isTrainerDayOff = trainerHasDayOff;
      const hasTrainerConflict = isTrainerBusy || isTrainerDayOff;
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

      const isSelectable =
        !isBooked &&
        !isUnder12hNotice &&
        !hasTrainerConflict &&
        (isAvailable || isOpen);

      return {
        ...slot,
        isBooked,
        bookedSession,
        isUnder12hNotice,
        isTrainerBusy,
        trainerBusySess,
        isTrainerDayOff,
        isAvailable,
        isLockedBusy,
        isOpen,
        isSelectable,
      };
    });
  }, [
    matchingAvailabilities,
    existingSessions,
    selectedDate,
    trainerBusySessions,
    trainerHasDayOff,
  ]);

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
  }, [open, selectedDate, slotStatuses, slotNumber]);

  const handleAddExercise = useCallback((ex: ExerciseLibraryItem) => {
    setSelectedExercises((prev) => {
      if (prev.some((item) => item.exerciseId === ex.id)) {
        toast.info(`Exercise "${ex.name}" is already in the list.`);
        return prev;
      }

      const defaultSets: SetDetailItem[] = [
        { set: 1, reps: "10-12", weight: undefined },
        { set: 2, reps: "10-12", weight: undefined },
        { set: 3, reps: "10-12", weight: undefined },
      ];

      return [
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
      ];
    });
  }, []);

  const handleRemoveExercise = useCallback((exerciseId: string) => {
    setSelectedExercises((prev) =>
      prev.filter((item) => item.exerciseId !== exerciseId)
    );
  }, []);

  const addSetToExercise = useCallback((exerciseIndex: number) => {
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
  }, []);

  const removeSetFromExercise = useCallback(
    (exerciseIndex: number, setIndex: number) => {
      setSelectedExercises((prev) =>
        prev.map((item, idx) => {
          if (idx !== exerciseIndex) return item;
          const currentSets = item.setDetails || [];
          if (currentSets.length <= 1) return item;
          const nextSets = currentSets
            .filter((_, sIdx) => sIdx !== setIndex)
            .map((s, sIdx) => ({ ...s, set: sIdx + 1 }));
          return {
            ...item,
            sets: nextSets.length,
            setDetails: nextSets,
          };
        })
      );
    },
    []
  );

  const updateSetInExercise = useCallback(
    (
      exerciseIndex: number,
      setIndex: number,
      field: "reps" | "weight",
      value: any
    ) => {
      setSelectedExercises((prev) =>
        prev.map((item, idx) => {
          if (idx !== exerciseIndex) return item;
          const nextSets = (item.setDetails || []).map((s, sIdx) => {
            if (sIdx !== setIndex) return s;
            if (field === "reps") {
              return { ...s, reps: String(value) };
            }
            const numWeight =
              value === "" || value === undefined ? undefined : Number(value);
            return { ...s, weight: numWeight };
          });
          return {
            ...item,
            setDetails: nextSets,
          };
        })
      );
    },
    []
  );

  const updateExerciseRest = useCallback(
    (exerciseIndex: number, restSeconds: number) => {
      setSelectedExercises((prev) =>
        prev.map((item, idx) =>
          idx === exerciseIndex ? { ...item, restSeconds } : item
        )
      );
    },
    []
  );

  const moveExercise = useCallback(
    (exerciseIndex: number, direction: -1 | 1) => {
      setSelectedExercises((prev) => {
        const targetIndex = exerciseIndex + direction;
        if (targetIndex < 0 || targetIndex >= prev.length) return prev;
        const copy = [...prev];
        const temp = copy[exerciseIndex];
        copy[exerciseIndex] = copy[targetIndex];
        copy[targetIndex] = temp;
        return copy;
      });
    },
    []
  );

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

    const currentSlotStatus = slotStatuses.find(
      (s) => s.slotNumber === slotNumber
    );
    if (!currentSlotStatus || !currentSlotStatus.isSelectable) {
      if (currentSlotStatus?.isTrainerBusy) {
        toast.error(
          "You already have a session scheduled with another client during this time slot. Please choose another slot."
        );
      } else if (currentSlotStatus?.isTrainerDayOff) {
        toast.error(
          "This time slot falls on your approved time off. Please select another date or slot."
        );
      } else if (currentSlotStatus?.isUnder12hNotice) {
        toast.error(
          "Sessions must be scheduled at least 12 hours in advance. Please choose another slot."
        );
      } else {
        toast.error(
          "This slot is unavailable (already booked or client is busy). Please choose another slot."
        );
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
            sets: ex.setDetails?.length || Number(ex.sets) || 3,
            reps: String(ex.setDetails?.[0]?.reps || ex.reps || "10-12"),
            weightKg:
              ex.setDetails?.[0]?.weight !== undefined
                ? Number(ex.setDetails[0].weight)
                : ex.weightKg != null
                  ? Number(ex.weightKg)
                  : undefined,
            restSeconds: Number(ex.restSeconds) || 60,
            setDetails: (ex.setDetails || []).map((s, idx) => ({
              set: idx + 1,
              reps: String(s.reps || "10-12").trim(),
              weight:
                s.weight !== undefined &&
                s.weight !== null &&
                !isNaN(Number(s.weight))
                  ? Number(s.weight)
                  : undefined,
            })),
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
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Error scheduling workout session.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return {
    workoutMode,
    setWorkoutMode,
    plans,
    loadingPlans,
    selectedPlanId,
    setSelectedPlanId,
    exerciseLibrary,
    loadingExercises,
    customWorkoutTitle,
    setCustomWorkoutTitle,
    selectedExercises,
    handleAddExercise,
    handleRemoveExercise,
    addSetToExercise,
    removeSetFromExercise,
    updateSetInExercise,
    updateExerciseRest,
    moveExercise,
    slotNumber,
    setSlotNumber,
    startTime,
    setStartTime,
    endTime,
    setEndTime,
    slotStatuses,
    sessionNotes,
    setSessionNotes,
    submitting,
    dayOfWeekNumber,
    matchingAvailabilities,
    isPastDate,
    handleSubmit,
  };
}
