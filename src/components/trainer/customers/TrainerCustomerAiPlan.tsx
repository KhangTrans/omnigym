"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  ShieldCheck,
  Dumbbell,
  Loader2,
  Plus,
  Calendar,
  SlidersHorizontal,
  AlertTriangle,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { ButtonLink, OPage } from "@/components/ops/kit";
import { GymLoader } from "@/components/ui/gym-loader";
import { useId } from "../useId";
import { authFetch } from "@/app/AuthProvider";
import { cn } from "@/lib/utils";

import {
  CustomerProfile,
  PlanStructure,
  AiResponseData,
  LibraryExerciseItem,
  ExerciseItem,
  FALLBACK_EXERCISES,
  getApiUrl,
  AiPlanSetupCard,
  CustomerBiometricsInsights,
  PlanReviewToolbar,
  DailyScheduleTabs,
  ExerciseItemCard,
  EditExerciseModal,
  EditExerciseModalState,
  ExercisePickerModal,
  ExercisePickerModalState,
  EditPlanInfoModal,
  EditPlanInfoModalState,
  EditDayTitleModal,
  EditDayTitleModalState,
  ExerciseVideoModal,
  SavePlanFooter,
  formatDayTitle,
} from "./ai-plan";

// Re-export types for backward compatibility
export type {
  SetDetailItem,
  ExerciseItem,
  DaySchedule,
  AvailableDayItem,
  ActivePackageItem,
  CustomerProfile,
  PlanStructure,
  AiResponseData,
  LibraryExerciseItem,
} from "./ai-plan";

export function TrainerCustomerAiPlan() {
  const rawId = useId();
  const id = rawId ? rawId.replace(/^\$/, "") : "";

  // AI configuration parameters
  const [goal, setGoal] = useState<string>("FAT_LOSS");
  const [durationWeeks, setDurationWeeks] = useState<number>(4);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(4);
  const [weightKg, setWeightKg] = useState<number | string>("");
  const [heightCm, setHeightCm] = useState<number | string>("");
  const [focusMuscleGroup, setFocusMuscleGroup] = useState<string>("");
  const [customNotes, setCustomNotes] = useState<string>("");

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [, setLoadingProfile] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // Raw AI response data and interactive editable plan state
  const [aiResult, setAiResult] = useState<AiResponseData | null>(null);
  const [editablePlan, setEditablePlan] = useState<PlanStructure | null>(null);
  const [originalAiPlan, setOriginalAiPlan] = useState<PlanStructure | null>(null);

  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);
  const [mobileViewTab, setMobileViewTab] = useState<"plan" | "params">("plan");
  const [selectedExerciseForVideo, setSelectedExerciseForVideo] =
    useState<ExerciseItem | null>(null);

  // Exercise Library state for replacing/adding exercises
  const [exerciseLibrary, setExerciseLibrary] = useState<LibraryExerciseItem[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState<boolean>(false);

  // Dialog states for Trainer Manual Editing
  const [pickerModal, setPickerModal] = useState<ExercisePickerModalState | null>(null);
  const [editExerciseModal, setEditExerciseModal] = useState<EditExerciseModalState | null>(null);
  const [editPlanModal, setEditPlanModal] = useState<EditPlanInfoModalState | null>(null);
  const [editDayTitleModal, setEditDayTitleModal] = useState<EditDayTitleModalState | null>(null);

  // Load customer profile
  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    async function fetchCustomerProfile() {
      try {
        setLoadingProfile(true);
        const res = await authFetch(getApiUrl(`/trainers/customers/${id}/ai-profile`));
        if (res.ok) {
          const data: CustomerProfile = await res.json();
          if (isMounted) {
            setCustomerProfile(data);
            if (data.weightKg) {
              setWeightKg(data.weightKg);
            }
            if (data.heightCm) {
              setHeightCm(data.heightCm);
            }
            if (data.customerGoal) {
              setGoal(data.customerGoal);
            }
            if (data.activePackage && data.activePackage.packageWeeks) {
              setDurationWeeks(data.activePackage.packageWeeks);
            } else if (data.recommendedDurationWeeks) {
              setDurationWeeks(data.recommendedDurationWeeks);
            }
            if (data.recommendedDaysPerWeek) {
              setDaysPerWeek(data.recommendedDaysPerWeek);
            } else if (data.availableDays && data.availableDays.length > 0) {
              setDaysPerWeek(Math.min(Math.max(data.availableDays.length, 2), 6));
            }
          }
        }
      } catch (err) {
        console.error("Error loading client availability:", err);
      } finally {
        if (isMounted) setLoadingProfile(false);
      }
    }
    fetchCustomerProfile();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Load exercise library for manual swap/add
  useEffect(() => {
    async function loadExerciseLibrary() {
      try {
        setLoadingLibrary(true);
        const res = await authFetch(getApiUrl("/exercises?limit=250"));
        if (res.ok) {
          const json = await res.json();
          const items: LibraryExerciseItem[] = Array.isArray(json?.data)
            ? json.data
            : json?.data?.items || [];
          if (items.length > 0) {
            setExerciseLibrary(items);
            return;
          }
        }
      } catch (err) {
        console.warn("Failed to load backend exercises, using fallback library:", err);
      } finally {
        setLoadingLibrary(false);
      }
      setExerciseLibrary(FALLBACK_EXERCISES);
    }
    loadExerciseLibrary();
  }, []);

  // Generate Plan via Gemini AI
  const handleGeneratePlan = async () => {
    if (!id) {
      toast.error("Valid client ID not found.");
      return;
    }

    const numWeight = Number(weightKg);
    const numHeight = Number(heightCm);

    if (!numWeight || numWeight <= 0 || !numHeight || numHeight <= 0) {
      toast.error("Please enter a valid height and weight for the member before generating a plan.");
      return;
    }

    setLoading(true);
    try {
      const res = await authFetch(
        getApiUrl(`/trainers/customers/${id}/ai-suggest-plan`),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            goal,
            durationWeeks: Number(durationWeeks),
            daysPerWeek: Number(daysPerWeek),
            weightKg: numWeight,
            heightCm: numHeight,
            focusMuscleGroup: focusMuscleGroup || undefined,
            customNotes: customNotes || undefined,
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          errorData.message || "Unable to connect to AI Copilot service."
        );
      }

      const data: AiResponseData = await res.json();
      setAiResult(data);
      // Clone deep copy for trainer manual editing
      const clonedPlan: PlanStructure = JSON.parse(
        JSON.stringify(data.suggestedPlan)
      );
      // Normalize all session titles to standard English
      clonedPlan.schedule = clonedPlan.schedule.map((day, idx) => ({
        ...day,
        dayTitle: formatDayTitle(day.dayTitle, idx),
      }));
      setEditablePlan(clonedPlan);
      setOriginalAiPlan(JSON.parse(JSON.stringify(clonedPlan)));
      setActiveDayIndex(0);
      setMobileViewTab("plan");
      toast.success(
        "Google Gemini AI successfully analyzed client profile and generated personalized workout plan!"
      );
    } catch (err: unknown) {
      let msg =
        err instanceof Error
          ? err.message
          : "An error occurred while generating workout plan with AI.";
      if (msg === "Internal server error") {
        msg = "The AI service is currently busy. Please try again in a moment.";
      }
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Revert all manual changes back to original AI suggestion
  const handleResetToAiOriginal = () => {
    if (!originalAiPlan) return;
    setEditablePlan(JSON.parse(JSON.stringify(originalAiPlan)));
    toast.info("Reverted back to original AI suggested workout plan.");
  };

  // Move exercise up or down in current session
  const handleMoveExercise = (
    dayIndex: number,
    exerciseIndex: number,
    direction: -1 | 1
  ) => {
    if (!editablePlan) return;
    const targetSchedule = [...editablePlan.schedule];
    const currentExercises = [...targetSchedule[dayIndex].exercises];
    const newIndex = exerciseIndex + direction;

    if (newIndex < 0 || newIndex >= currentExercises.length) return;

    const [moved] = currentExercises.splice(exerciseIndex, 1);
    currentExercises.splice(newIndex, 0, moved);

    targetSchedule[dayIndex] = {
      ...targetSchedule[dayIndex],
      exercises: currentExercises,
    };

    setEditablePlan({
      ...editablePlan,
      schedule: targetSchedule,
    });
    toast.success(`Exercise moved to position ${newIndex + 1}.`);
  };

  // Delete exercise from day
  const handleDeleteExercise = (dayIndex: number, exerciseIndex: number) => {
    if (!editablePlan) return;
    const currentExercises = editablePlan.schedule[dayIndex].exercises;
    if (currentExercises.length <= 1) {
      toast.error("Each training session must keep at least 1 exercise.");
      return;
    }

    const removedEx = currentExercises[exerciseIndex];
    const updated = currentExercises.filter((_, idx) => idx !== exerciseIndex);

    const targetSchedule = [...editablePlan.schedule];
    targetSchedule[dayIndex] = {
      ...targetSchedule[dayIndex],
      exercises: updated,
    };

    setEditablePlan({
      ...editablePlan,
      schedule: targetSchedule,
    });
    toast.info(`Removed "${removedEx.exerciseName}" from this session.`);
  };

  // Open Exercise Picker Modal
  const openExercisePicker = (
    mode: "replace" | "add",
    dayIndex: number,
    exerciseIndex?: number
  ) => {
    setPickerModal({
      isOpen: true,
      mode,
      dayIndex,
      exerciseIndex,
    });
  };

  // Handle Select Exercise from Library
  const handleSelectFromLibrary = (selectedEx: LibraryExerciseItem) => {
    if (!pickerModal || !editablePlan) return;

    const { mode, dayIndex, exerciseIndex } = pickerModal;
    const targetSchedule = [...editablePlan.schedule];
    const currentDay = targetSchedule[dayIndex];

    if (mode === "replace" && exerciseIndex !== undefined) {
      const prevEx = currentDay.exercises[exerciseIndex];
      const updatedExercises = [...currentDay.exercises];
      updatedExercises[exerciseIndex] = {
        ...prevEx,
        exerciseId: selectedEx.id,
        exerciseName: selectedEx.name,
        muscleGroup: selectedEx.muscle_group,
        videoUrl: selectedEx.videoUrl || undefined,
        instruction: selectedEx.instruction || undefined,
        isCustomized: true,
        isReplaced: true,
        originalExerciseName: prevEx.isReplaced
          ? prevEx.originalExerciseName
          : prevEx.exerciseName,
      };
      targetSchedule[dayIndex] = {
        ...currentDay,
        exercises: updatedExercises,
      };
      toast.success(
        `Swapped exercise to "${selectedEx.name}" (Replaced ${prevEx.exerciseName}).`
      );
    } else if (mode === "add") {
      const newEx: ExerciseItem = {
        exerciseId: selectedEx.id,
        exerciseName: selectedEx.name,
        muscleGroup: selectedEx.muscle_group,
        targetSets: 3,
        targetReps: "10-12",
        targetWeightKg: 0,
        restSeconds: 60,
        notes: "Strict technical form, deliberate muscular contraction.",
        videoUrl: selectedEx.videoUrl || undefined,
        instruction: selectedEx.instruction || undefined,
        setDetails: [
          {
            setNumber: 1,
            reps: 12,
            weightKg: 0,
            note: "Warm-up set: joint movement prep",
          },
          {
            setNumber: 2,
            reps: 10,
            weightKg: 0,
            note: "Working set: progressive load",
          },
          {
            setNumber: 3,
            reps: 10,
            weightKg: 0,
            note: "Working set: peak contraction",
          },
        ],
        isCustomized: true,
        isCustomAdded: true,
      };
      targetSchedule[dayIndex] = {
        ...currentDay,
        exercises: [...currentDay.exercises, newEx],
      };
      toast.success(`Added "${selectedEx.name}" to session.`);
    }

    setEditablePlan({
      ...editablePlan,
      schedule: targetSchedule,
    });
    setPickerModal(null);
  };

  // Open Edit Parameters Modal
  const openEditExerciseModal = (dayIndex: number, exerciseIndex: number) => {
    if (!editablePlan) return;
    const ex = editablePlan.schedule[dayIndex].exercises[exerciseIndex];
    const initialSets =
      ex.setDetails && ex.setDetails.length > 0
        ? JSON.parse(JSON.stringify(ex.setDetails))
        : Array.from({ length: ex.targetSets || 3 }, (_, i) => ({
            setNumber: i + 1,
            reps: ex.targetReps || "10-12",
            weightKg: ex.targetWeightKg || 0,
            note: i === 0 ? "Warm-up set" : "Working set",
          }));

    setEditExerciseModal({
      isOpen: true,
      dayIndex,
      exerciseIndex,
      form: {
        targetSets: ex.targetSets || initialSets.length,
        targetReps: ex.targetReps || "10-12",
        targetWeightKg: ex.targetWeightKg || 0,
        restSeconds: ex.restSeconds || 60,
        notes: ex.notes || "",
        setDetails: initialSets,
      },
    });
  };

  // Save changes from Edit Parameters Modal
  const handleSaveExerciseParameters = () => {
    if (!editExerciseModal || !editablePlan) return;
    const { dayIndex, exerciseIndex, form } = editExerciseModal;

    const targetSchedule = [...editablePlan.schedule];
    const currentExercises = [...targetSchedule[dayIndex].exercises];
    const targetEx = currentExercises[exerciseIndex];

    currentExercises[exerciseIndex] = {
      ...targetEx,
      targetSets: Number(form.targetSets),
      targetReps: form.targetReps.trim() || "10",
      targetWeightKg: Number(form.targetWeightKg) || 0,
      restSeconds: Number(form.restSeconds) || 60,
      notes: form.notes.trim() || undefined,
      setDetails: form.setDetails,
      isCustomized: true,
    };

    targetSchedule[dayIndex] = {
      ...targetSchedule[dayIndex],
      exercises: currentExercises,
    };

    setEditablePlan({
      ...editablePlan,
      schedule: targetSchedule,
    });
    setEditExerciseModal(null);
    toast.success(
      `Updated parameters and prescription for "${targetEx.exerciseName}".`
    );
  };

  // Save Plan to Backend Database
  const handleSavePlan = async (activateImmediately: boolean) => {
    if (!editablePlan) return;
    if (!id) {
      toast.error("Valid client ID not found.");
      return;
    }
    setSaving(true);
    try {
      const res = await authFetch(
        getApiUrl(`/trainers/customers/${id}/save-ai-plan`),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            planName: editablePlan.planName,
            goal: editablePlan.goal,
            durationWeeks: editablePlan.durationWeeks,
            activateImmediately,
            schedule: editablePlan.schedule.map((day) => ({
              dayOfWeek: day.dayOfWeek,
              dayTitle: day.dayTitle,
              exercises: day.exercises.map((ex) => ({
                exerciseId: ex.exerciseId,
                targetSets: Number(ex.targetSets),
                targetReps: String(ex.targetReps),
                targetWeightKg: ex.targetWeightKg ? Number(ex.targetWeightKg) : undefined,
                restSeconds: ex.restSeconds ? Number(ex.restSeconds) : 60,
                notes: ex.notes || undefined,
                setDetails:
                  ex.setDetails && ex.setDetails.length > 0
                    ? ex.setDetails
                    : undefined,
              })),
            })),
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Failed to save workout plan.");
      }

      toast.success(
        activateImmediately
          ? "Successfully saved and activated verified workout plan for client!"
          : "Saved workout plan as draft!"
      );
    } catch (err: unknown) {
      let msg =
        err instanceof Error ? err.message : "Error saving workout plan.";
      if (msg === "Internal server error") {
        msg = "The server is currently busy. Please try again shortly.";
      }
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Count modifications compared to original AI suggestion
  const totalModifications = useMemo(() => {
    if (!editablePlan || !originalAiPlan) return 0;
    let count = 0;
    if (editablePlan.planName !== originalAiPlan.planName) count++;
    if (editablePlan.goal !== originalAiPlan.goal) count++;
    if (editablePlan.durationWeeks !== originalAiPlan.durationWeeks) count++;

    editablePlan.schedule.forEach((day, dIdx) => {
      const origDay = originalAiPlan.schedule[dIdx];
      if (!origDay || day.dayTitle !== origDay.dayTitle) count++;
      day.exercises.forEach((ex) => {
        if (ex.isCustomized || ex.isCustomAdded || ex.isReplaced) {
          count++;
        }
      });
    });
    return count;
  }, [editablePlan, originalAiPlan]);

  const hasCompletedAssessment = customerProfile
    ? customerProfile.hasCompletedAssessment !== false
    : true;

  if (customerProfile && !hasCompletedAssessment) {
    return (
      <OPage
        area="trainer"
        title="AI Workout Plan Assistant (AI Copilot)"
        parent={{
          label: customerProfile.fullName || "Client Profile",
          to: `/trainer/customers/${id}`,
        }}
      >
        <div className="flex flex-col items-center justify-center py-16 px-4 text-center max-w-lg mx-auto">
          <div className="w-12 h-12 rounded-full bg-amber-500/10 border border-amber-500/25 flex items-center justify-center mb-4 text-amber-400">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">
            Health Assessment Pending
          </h2>
          <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
            {customerProfile.fullName || "This member"} has not completed their initial health assessment yet. AI workout plan generation is locked until they submit their medical history and fitness goals.
          </p>
          <ButtonLink
            to="/trainer/customers/$id"
            params={{ id }}
            variant="outline"
            className="text-sm"
          >
            Back to Client Profile
          </ButtonLink>
        </div>
      </OPage>
    );
  }

  return (
    <OPage
      area="trainer"
      title="AI Workout Plan Assistant (AI Copilot)"
      parent={{
        label:
          aiResult?.customerSummary?.fullName ||
          customerProfile?.fullName ||
          "Client Profile",
        to: `/trainer/customers/${id}`,
      }}
    >
      {/* HEADER BANNER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 sm:gap-4 rounded-xl border border-white/[0.08] bg-[#111622] p-4 sm:px-5 sm:py-4">
        <div>
          <h2 className="font-bold sm:font-semibold text-white text-xs sm:text-sm tracking-tight flex items-center gap-2">
            <span>Personalized Routine with Manual Trainer Control</span>
          </h2>
          <p className="text-zinc-400 text-[11px] sm:text-xs mt-1 leading-relaxed">
            AI evaluates biometrics and goals. Trainers retain full autonomy to inspect, replace exercises, or calibrate sets, reps, and weights prior to activation.
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="inline-flex items-center gap-1.5 rounded-lg bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 text-[11px] text-zinc-300">
            <ShieldCheck className="size-3.5 text-emerald-400" />
            Safety &amp; Injury Prevention
          </span>
        </div>
      </div>

      {/* Mobile Segmented Switcher when plan exists */}
      {editablePlan && (
        <div className="flex lg:hidden items-center p-1 rounded-xl bg-[#111622] border border-white/[0.08] mt-3">
          <button
            type="button"
            onClick={() => setMobileViewTab("plan")}
            className={cn(
              "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95",
              mobileViewTab === "plan"
                ? "bg-emerald-500 text-zinc-950 shadow-xs"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <Calendar className="size-3.5" />
            <span>Routine ({editablePlan.schedule.length} Sessions)</span>
          </button>
          <button
            type="button"
            onClick={() => setMobileViewTab("params")}
            className={cn(
              "flex-1 py-2 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-95",
              mobileViewTab === "params"
                ? "bg-emerald-500 text-zinc-950 shadow-xs"
                : "text-zinc-400 hover:text-white"
            )}
          >
            <SlidersHorizontal className="size-3.5" />
            <span>AI Setup</span>
          </button>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 mt-3 sm:mt-4 items-start">
        {/* LEFT COLUMN: PARAMETER SETUP */}
        <div
          className={cn(
            "lg:col-span-4 min-w-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto pr-1 flex-col gap-5",
            editablePlan && mobileViewTab !== "params" ? "hidden lg:flex" : "flex"
          )}
        >
          <AiPlanSetupCard
            customerProfile={customerProfile}
            goal={goal}
            setGoal={setGoal}
            durationWeeks={durationWeeks}
            setDurationWeeks={setDurationWeeks}
            daysPerWeek={daysPerWeek}
            setDaysPerWeek={setDaysPerWeek}
            weightKg={weightKg}
            setWeightKg={setWeightKg}
            heightCm={heightCm}
            setHeightCm={setHeightCm}
            focusMuscleGroup={focusMuscleGroup}
            setFocusMuscleGroup={setFocusMuscleGroup}
            customNotes={customNotes}
            setCustomNotes={setCustomNotes}
            loading={loading}
            onGeneratePlan={handleGeneratePlan}
          />
        </div>

        {/* RIGHT COLUMN: AI RESULTS & EDITABLE BREAKDOWN */}
        <div
          className={cn(
            "lg:col-span-8 min-w-0 flex-col gap-5",
            editablePlan && mobileViewTab !== "plan" ? "hidden lg:flex" : "flex"
          )}
        >
          {!editablePlan && !loading && (
            <div className="card-surface p-12 bg-[#111622] border border-dashed border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <div className="size-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <Dumbbell className="size-6" />
              </div>
              <h3 className="font-semibold text-white text-sm">
                No Workout Plan Drafted Yet
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400 max-w-md">
                Configure your target parameters on the left and click{" "}
                <span className="text-emerald-400 font-medium">
                  &quot;Generate Smart Workout Plan&quot;
                </span>{" "}
                to let AI design a customized routine with set-by-set progression.
              </p>
            </div>
          )}

          {loading && (
            <div className="card-surface p-12 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <GymLoader
                size="lg"
                variant="bars"
                label="Google Gemini AI is synthesizing & structuring routine..."
                sublabel="Evaluating BMI, movement restrictions, and matching with OmniGym exercise catalog..."
              />
            </div>
          )}

          {editablePlan && !loading && (
            <>
              {/* Biometrics card */}
              {aiResult && <CustomerBiometricsInsights aiResult={aiResult} />}

              {/* TRAINER REVIEW & MANUAL EDITING TOOLBAR */}
              <PlanReviewToolbar
                totalModifications={totalModifications}
                onResetToAiOriginal={handleResetToAiOriginal}
                onOpenEditPlanModal={() =>
                  setEditPlanModal({
                    isOpen: true,
                    planName: editablePlan.planName,
                    goal: editablePlan.goal,
                    durationWeeks: editablePlan.durationWeeks,
                  })
                }
              />

              {/* DETAILED DAILY SCHEDULE WITH EDITING CONTROLS */}
              <div className="card-surface p-3.5 sm:p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4 min-w-0 overflow-hidden">
                <DailyScheduleTabs
                  plan={editablePlan}
                  activeDayIndex={activeDayIndex}
                  setActiveDayIndex={setActiveDayIndex}
                  onOpenEditDayTitle={(dayIdx, currentTitle) =>
                    setEditDayTitleModal({
                      isOpen: true,
                      dayIndex: dayIdx,
                      dayTitle: formatDayTitle(currentTitle, dayIdx),
                    })
                  }
                  onOpenAddExercisePicker={(dayIdx) =>
                    openExercisePicker("add", dayIdx)
                  }
                />

                {/* Exercises list for Active Day */}
                {editablePlan.schedule[activeDayIndex] && (
                  <div className="flex flex-col gap-3.5">
                    <div className="space-y-3.5">
                      {editablePlan.schedule[activeDayIndex].exercises.map(
                        (ex, eIdx) => (
                          <ExerciseItemCard
                            key={ex.exerciseId + "-" + eIdx}
                            exercise={ex}
                            exerciseIndex={eIdx}
                            dayIndex={activeDayIndex}
                            totalExercises={
                              editablePlan.schedule[activeDayIndex].exercises
                                .length
                            }
                            onOpenVideo={(exercise) =>
                              setSelectedExerciseForVideo(exercise)
                            }
                            onSwapExercise={(dayIdx, exIdx) =>
                              openExercisePicker("replace", dayIdx, exIdx)
                            }
                            onEditParameters={(dayIdx, exIdx) =>
                              openEditExerciseModal(dayIdx, exIdx)
                            }
                            onMoveExercise={handleMoveExercise}
                            onDeleteExercise={handleDeleteExercise}
                          />
                        )
                      )}
                    </div>

                    {/* Button to add supplementary exercise */}
                    <button
                      type="button"
                      onClick={() => openExercisePicker("add", activeDayIndex)}
                      className="w-full py-3.5 px-4 rounded-xl border border-dashed border-white/[0.12] bg-[#090d14]/60 hover:bg-[#090d14] hover:border-emerald-500/40 text-zinc-400 hover:text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Plus className="size-4" />
                      <span>
                        Add supplementary exercise to{" "}
                        {editablePlan.schedule[activeDayIndex].dayTitle
                          .replace(/^buổi\s+/i, "Session ")
                          .replace(/^ngày\s+/i, "Day ")
                          .split(":")[0]}
                      </span>
                    </button>
                  </div>
                )}

                {/* Bottom Save & Activate Actions */}
                <SavePlanFooter
                  loading={loading}
                  saving={saving}
                  onRegenerate={handleGeneratePlan}
                  onSavePlan={handleSavePlan}
                />
              </div>
            </>
          )}
        </div>
      </div>

      {/* 1. MODAL: EXERCISE PICKER / SWAP DIALOG */}
      {pickerModal && (
        <ExercisePickerModal
          pickerModal={pickerModal}
          exerciseLibrary={exerciseLibrary}
          loadingLibrary={loadingLibrary}
          onClose={() => setPickerModal(null)}
          onSelectExercise={handleSelectFromLibrary}
        />
      )}

      {/* 2. MODAL: EDIT EXERCISE PARAMETERS & SETS */}
      {editExerciseModal && (
        <EditExerciseModal
          modalState={editExerciseModal}
          exercise={
            editablePlan?.schedule[editExerciseModal.dayIndex]?.exercises[
              editExerciseModal.exerciseIndex
            ] || null
          }
          onClose={() => setEditExerciseModal(null)}
          onSave={handleSaveExerciseParameters}
          setModalState={setEditExerciseModal}
        />
      )}

      {/* 3. MODAL: EDIT PLAN GENERAL INFO */}
      {editPlanModal && (
        <EditPlanInfoModal
          modalState={editPlanModal}
          onClose={() => setEditPlanModal(null)}
          onSave={(updated) => {
            if (!editablePlan) return;
            setEditablePlan({
              ...editablePlan,
              planName: updated.planName.trim() || editablePlan.planName,
              goal: updated.goal,
              durationWeeks: Number(updated.durationWeeks) || 4,
            });
            setEditPlanModal(null);
            toast.success("Updated workout plan overview details.");
          }}
        />
      )}

      {/* 4. MODAL: EDIT DAY TITLE */}
      {editDayTitleModal && (
        <EditDayTitleModal
          modalState={editDayTitleModal}
          onClose={() => setEditDayTitleModal(null)}
          onSave={(dayIdx, newTitle) => {
            if (!editablePlan) return;
            const targetSchedule = [...editablePlan.schedule];
            targetSchedule[dayIdx] = {
              ...targetSchedule[dayIdx],
              dayTitle:
                newTitle.trim() || targetSchedule[dayIdx].dayTitle,
            };
            setEditablePlan({
              ...editablePlan,
              schedule: targetSchedule,
            });
            setEditDayTitleModal(null);
            toast.success("Session title updated successfully.");
          }}
        />
      )}

      {/* 5. VIDEO DEMO MODAL */}
      <ExerciseVideoModal
        exercise={selectedExerciseForVideo}
        onClose={() => setSelectedExerciseForVideo(null)}
      />
    </OPage>
  );
}

export const TrainerAiPlan = TrainerCustomerAiPlan;
