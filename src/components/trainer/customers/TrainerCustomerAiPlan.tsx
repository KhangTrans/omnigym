"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  AlertTriangle,
  Flame,
  Dumbbell,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Save,
  RotateCcw,
  Loader2,
  Info,
  Clock,
  HeartPulse,
  Play,
  Video,
  ExternalLink,
  X,
  Target,
  Layers,
  PackageCheck,
  CalendarCheck,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { OPage } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useId } from "../useId";
import { authFetch } from "@/app/AuthProvider";
import {
  ExerciseVideoPlayer,
  ExerciseTechnicalGuidance,
} from "@/components/shared/ExerciseComponents";

const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};

export interface SetDetailItem {
  setNumber: number;
  reps: number | string;
  weightKg: number;
  note?: string;
}

interface ExerciseItem {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number;
  restSeconds?: number;
  notes?: string;
  videoUrl?: string;
  instruction?: string;
  setDetails?: SetDetailItem[];
}

interface DaySchedule {
  dayOfWeek: number;
  dayTitle: string;
  exercises: ExerciseItem[];
}

export interface AvailableDayItem {
  dayOfWeek: number;
  dayLabel: string;
  timeRange: string;
}

export interface ActivePackageItem {
  cpkgId: string;
  packageName: string;
  packageType: string;
  durationDays: number;
  totalSessions: number;
  remainingSessions: number;
  packageWeeks: number;
  status: string;
  startDate?: string;
  endDate?: string;
}

interface CustomerProfile {
  customerId: string;
  fullName: string;
  gender: string;
  age: number;
  weightKg: number;
  heightCm: number;
  bmi: number;
  bodyFatPercentage?: number;
  healthNotes?: string;
  customerGoal?: string;
  customerGoalLabel?: string;
  rawGoalText?: string;
  targetWeightKg?: number;
  hasAssessment?: boolean;
  availableDays: AvailableDayItem[];
  activePackage?: ActivePackageItem;
  recommendedDurationWeeks?: number;
  recommendedDurationReason?: string;
}

interface AiResponseData {
  success: boolean;
  message: string;
  customerSummary: {
    customerId: string;
    fullName: string;
    gender: string;
    age?: number;
    weightKg?: number;
    heightCm?: number;
    bmi?: number;
    bodyFatPercentage?: number;
    healthNotes?: string;
    availableDays?: AvailableDayItem[];
    activePackage?: ActivePackageItem;
    recommendedDurationWeeks?: number;
    recommendedDurationReason?: string;
  };
  aiInsights: {
    strategy: string;
    estimatedCaloriesBurnPerSession?: number;
    recoveryAdvice: string;
    safetyCautions: string[];
  };
  suggestedPlan: {
    planName: string;
    goal: string;
    durationWeeks: number;
    daysPerWeek: number;
    isAiGenerated: boolean;
    schedule: DaySchedule[];
  };
}

/**
 * Standardize and enrich set notes
 */
function getEnrichedSetNote(
  note?: string,
  isWarmup?: boolean,
  isMain?: boolean
): string {
  if (note && note.trim().length > 12) {
    return note.trim();
  }
  const clean = (note || "").toLowerCase().trim();
  if (isWarmup || clean.includes("khởi động") || clean.includes("warmup")) {
    return "Joint warmup & range-of-motion preparation";
  }
  if (clean.includes("nặng") || clean.includes("top")) {
    return "Top working set, maximum focus";
  }
  if (isMain || clean.includes("chính") || clean.includes("main")) {
    return "Main working set, strict form and target muscle contraction";
  }
  return "Feeder set, preparing for main working set";
}

export function TrainerCustomerAiPlan() {
  const rawId = useId();
  const id = rawId ? rawId.replace(/^\$/, "") : "";

  // AI configuration parameters
  const [goal, setGoal] = useState<string>("FAT_LOSS");
  const [durationWeeks, setDurationWeeks] = useState<number>(4);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(4);
  const [focusMuscleGroup, setFocusMuscleGroup] = useState<string>("");
  const [customNotes, setCustomNotes] = useState<string>("");

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);
  const [aiResult, setAiResult] = useState<AiResponseData | null>(null);
  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);
  const [selectedExerciseForVideo, setSelectedExerciseForVideo] =
    useState<ExerciseItem | null>(null);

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
            if (data.customerGoal) {
              setGoal(data.customerGoal);
            }
            if (data.activePackage && data.activePackage.packageWeeks) {
              setDurationWeeks(data.activePackage.packageWeeks);
            } else if (data.recommendedDurationWeeks) {
              setDurationWeeks(data.recommendedDurationWeeks);
            }
            if (data.availableDays && data.availableDays.length > 0) {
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

  const handleGeneratePlan = async () => {
    if (!id) {
      toast.error("Valid client ID not found.");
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
            focusMuscleGroup: focusMuscleGroup || undefined,
            customNotes: customNotes || undefined,
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          errorData.message || "Cannot connect to AI Copilot Server."
        );
      }

      const data: AiResponseData = await res.json();
      setAiResult(data);
      setActiveDayIndex(0);
      toast.success("Google Gemini AI analyzed the profile and generated the workout plan successfully!");
    } catch (err: unknown) {
      let msg =
        err instanceof Error ? err.message : "Error requesting AI generation.";
      if (msg === "Internal server error") {
        msg = "AI server is busy or overloaded. Please try again in a moment.";
      }
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleSavePlan = async (activateImmediately: boolean) => {
    if (!aiResult) return;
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
            planName: aiResult.suggestedPlan.planName,
            goal: aiResult.suggestedPlan.goal,
            durationWeeks: aiResult.suggestedPlan.durationWeeks,
            activateImmediately,
            schedule: aiResult.suggestedPlan.schedule.map((day) => ({
              dayOfWeek: day.dayOfWeek,
              exercises: day.exercises.map((ex) => ({
                exerciseId: ex.exerciseId,
                targetSets: ex.targetSets,
                targetReps: ex.targetReps,
                targetWeightKg: ex.targetWeightKg,
                restSeconds: ex.restSeconds,
              })),
            })),
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Error saving workout plan.");
      }

      toast.success(
        activateImmediately
          ? "Workout plan saved and activated for client successfully!"
          : "Workout plan saved to drafts!"
      );
    } catch (err: unknown) {
      let msg =
        err instanceof Error ? err.message : "Error saving workout plan.";
      if (msg === "Internal server error") {
        msg = "Storage server is busy. Please try again shortly.";
      }
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  return (
    <OPage
      area="trainer"
      title="AI Copilot Workout Planner"
      parent={{
        label: aiResult?.customerSummary?.fullName || customerProfile?.fullName || "Client Profile",
        to: `/trainer/customers/${id}`,
      }}
    >
      <div className="flex items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111622] px-5 py-4">
        <div>
          <h2 className="font-semibold text-white text-sm tracking-tight flex items-center gap-2">
            Personalized Routine Design
          </h2>
          <p className="text-zinc-400 text-xs mt-0.5">
            Synthesizes biometrics, injury history, and fitness goals to optimize training regimens.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 text-xs text-zinc-300">
            <ShieldCheck className="size-3.5 text-emerald-400" />
            Injury Prevention
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2 items-start">
        {/* LEFT COLUMN: PARAMETER SETUP */}
        <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto pr-1 flex flex-col gap-5">
          <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
              <Dumbbell className="size-4 text-emerald-400" />
              <h3 className="font-semibold text-white text-xs">Routine Configuration</h3>
            </div>

            {/* 1. Fitness Goal */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="size-3.5" /> Fitness Goal
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                  {customerProfile?.hasAssessment ? "From Survey" : "Auto-extracted"}
                </span>
              </div>
              <div className="text-sm font-bold text-white">
                {customerProfile?.customerGoalLabel || "Fat Loss & Definition"}
              </div>
              {customerProfile?.rawGoalText ? (
                <p className="text-[11px] text-zinc-300 italic">
                  Survey: &ldquo;{customerProfile.rawGoalText}&rdquo;
                  {customerProfile.targetWeightKg && (
                    <span className="text-emerald-400 font-medium">
                      {" "}
                      • Target: {customerProfile.targetWeightKg} kg
                    </span>
                  )}
                </p>
              ) : (
                <p className="text-[11px] text-zinc-400">
                  (Auto-extracted based on client biometric profile)
                </p>
              )}
              <div className="mt-1 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-[10px] text-zinc-400 shrink-0">Change if needed:</span>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-2.5 py-1 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  <option value="FAT_LOSS">Fat Loss & Definition (Fat Loss)</option>
                  <option value="MUSCLE_GAIN">Muscle Hypertrophy (Hypertrophy)</option>
                  <option value="STRENGTH">Max Strength (Strength)</option>
                  <option value="GENERAL_FITNESS">General Fitness & Conditioning</option>
                </select>
              </div>
            </div>

            {/* 2. Package & Duration */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <PackageCheck className="size-3.5" /> PT Package &amp; Duration
                </span>
                {customerProfile?.activePackage && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                    {customerProfile.activePackage.status === "ACTIVE" ? "Active" : "Pending Activation"}
                  </span>
                )}
              </div>

              {customerProfile?.activePackage ? (
                <div className="space-y-1 rounded-lg bg-[#111622] p-2.5 border border-white/[0.04]">
                  <div className="text-xs font-bold text-white flex items-center justify-between">
                    <span>{customerProfile.activePackage.packageName}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-400">
                      {customerProfile.activePackage.packageType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400 flex-wrap">
                    <span>Total: <strong className="text-zinc-200">{customerProfile.activePackage.totalSessions} sessions</strong></span>
                    <span>•</span>
                    <span>Remaining: <strong className="text-emerald-400 font-semibold">{customerProfile.activePackage.remainingSessions} sessions</strong></span>
                    <span>•</span>
                    <span>Duration: <strong className="text-zinc-200">{customerProfile.activePackage.durationDays} days</strong></span>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-medium pt-0.5 flex items-center gap-1">
                    <span>✓ Package Duration:</span>
                    <strong>{customerProfile.activePackage.packageWeeks} weeks</strong>
                  </div>
                </div>
              ) : (
                <div className="text-[11px] text-zinc-400 italic">
                  No active PT package found. Applying scientifically recommended duration.
                </div>
              )}

              {customerProfile?.recommendedDurationWeeks && (
                <div className="p-2.5 rounded-lg bg-blue-500/10 border border-blue-500/20 text-[11px] text-zinc-300 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-blue-400 flex items-center gap-1">
                      <Info className="size-3" /> Optimal recommendation: {customerProfile.recommendedDurationWeeks} weeks
                    </span>
                    {durationWeeks !== customerProfile.recommendedDurationWeeks && (
                      <button
                        type="button"
                        onClick={() => setDurationWeeks(customerProfile.recommendedDurationWeeks!)}
                        className="text-[10px] text-blue-400 hover:text-blue-300 underline font-medium cursor-pointer"
                      >
                        Apply Recommendation
                      </button>
                    )}
                  </div>
                  <p className="text-[10px] text-zinc-400 leading-tight">
                    {customerProfile.recommendedDurationReason}
                  </p>
                </div>
              )}

              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-zinc-300">Routine Duration</label>
                  <span className="text-[10px] text-zinc-500">Weeks</span>
                </div>
                <select
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-3 py-2 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  {customerProfile?.activePackage && (
                    <option value={customerProfile.activePackage.packageWeeks}>
                      {customerProfile.activePackage.packageWeeks} Weeks (Per package {customerProfile.activePackage.packageName})
                    </option>
                  )}
                  {customerProfile?.recommendedDurationWeeks &&
                    customerProfile.recommendedDurationWeeks !== customerProfile?.activePackage?.packageWeeks && (
                      <option value={customerProfile.recommendedDurationWeeks}>
                        {customerProfile.recommendedDurationWeeks} Weeks (Recommended for goal)
                      </option>
                  )}
                  <option value={4}>4 Weeks (1-Month Adaptation Cycle)</option>
                  <option value={6}>6 Weeks (1.5-Month Conditioning Cycle)</option>
                  <option value={8}>8 Weeks (2-Month Transformation Cycle)</option>
                  <option value={12}>12 Weeks (3-Month Hypertrophy Cycle)</option>
                </select>
              </div>
            </div>

            {/* 3. Client Availability */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <CalendarCheck className="size-3.5" /> Client Availability
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/[0.04] text-zinc-400 border border-white/[0.08]">
                  {loadingProfile
                    ? "Loading..."
                    : customerProfile?.availableDays && customerProfile.availableDays.length > 0
                    ? `${customerProfile.availableDays.length} available days`
                    : "Not configured"}
                </span>
              </div>

              {customerProfile?.availableDays && customerProfile.availableDays.length > 0 ? (
                <div className="space-y-1.5">
                  <div className="flex flex-wrap gap-1.5">
                    {customerProfile.availableDays.map((d, idx) => (
                      <div
                        key={idx}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#111622] border border-white/[0.08] text-[11px]"
                      >
                        <span className="font-bold text-emerald-400">{d.dayLabel}</span>
                        <span className="text-zinc-400 text-[10px]">{d.timeRange}</span>
                      </div>
                    ))}
                  </div>
                  <p className="text-[10px] text-zinc-400 pt-0.5">
                    ✓ Routine automatically aligns with these free days.
                  </p>
                </div>
              ) : (
                <div className="text-[11px] text-zinc-400 italic">
                  Client has not set fixed availability. Routine will distribute across alternating days (Mon, Wed, Fri...).
                </div>
              )}

              <div className="space-y-1 pt-1">
                <div className="flex items-center justify-between text-xs">
                  <label className="font-medium text-zinc-300">Training Frequency</label>
                  <span className="text-[10px] text-zinc-500">Days/Week</span>
                </div>
                <select
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-3 py-2 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  {customerProfile?.availableDays && customerProfile.availableDays.length > 0 ? (
                    <>
                      <option value={customerProfile.availableDays.length}>
                        {customerProfile.availableDays.length} days/week (Matches 100% availability: {customerProfile.availableDays.map(d => d.dayLabel).join(', ')})
                      </option>
                      {[2, 3, 4, 5, 6].filter(n => n !== customerProfile.availableDays.length).map(n => (
                        <option key={n} value={n}>
                          {n} days/week {n < customerProfile.availableDays.length ? "(Selected days)" : "(Additional days)"}
                        </option>
                      ))}
                    </>
                  ) : (
                    <>
                      <option value={2}>2 days/week</option>
                      <option value={3}>3 days/week (Standard)</option>
                      <option value={4}>4 days/week (Advanced)</option>
                      <option value={5}>5 days/week</option>
                      <option value={6}>6 days/week</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Muscle Focus */}
            <div>
              <label className="text-xs font-medium text-zinc-300">
                Priority Muscle Groups (Optional)
              </label>
              <Input
                placeholder="e.g., Upper Chest, Lats, Hamstrings..."
                value={focusMuscleGroup}
                onChange={(e) => setFocusMuscleGroup(e.target.value)}
                className="mt-1.5 bg-[#090d14] text-xs border-white/[0.08] rounded-lg"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="text-xs font-medium text-zinc-300">
                Additional Trainer Notes
              </label>
              <Textarea
                rows={3}
                placeholder="e.g., Prior knee sensitivity during squats, prefers dumbbells over machines..."
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                className="mt-1.5 bg-[#090d14] text-xs border-white/[0.08] rounded-lg"
              />
            </div>

            <Button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="mt-2 w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold py-2.5 rounded-lg text-xs shadow-xs cursor-pointer transition-all"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  Designing Routine...
                </>
              ) : (
                <>
                  <Dumbbell className="mr-2 size-4 text-zinc-950" />
                  Generate Recommended Plan
                </>
              )}
            </Button>
          </div>
        </div>

        {/* RIGHT COLUMN: AI RESULTS & ROUTINE BREAKDOWN */}
        <div className="lg:col-span-8 min-w-0 flex flex-col gap-5">
          {!aiResult && !loading && (
            <div className="card-surface p-12 bg-[#111622] border border-dashed border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <div className="size-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <Dumbbell className="size-6" />
              </div>
              <h3 className="font-semibold text-white text-sm">
                No Workout Draft Generated
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400 max-w-md">
                Review client target metrics on the left panel and click{" "}
                <span className="text-emerald-400 font-medium">
                  &quot;Generate Recommended Plan&quot;
                </span>{" "}
                to build set-by-set routines and progression targets.
              </p>
            </div>
          )}

          {loading && (
            <div className="card-surface p-12 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <Loader2 className="size-8 animate-spin text-emerald-400 mb-3" />
              <h3 className="font-semibold text-white text-sm">
                Calculating &amp; Designing Detailed Workout Routine...
              </h3>
              <p className="mt-2 text-xs text-zinc-400 max-w-md">
                Cross-referencing BMI, analyzing injury risk, and mapping against the OmniGym exercise catalog...
              </p>
            </div>
          )}

          {aiResult && !loading && (
            <>
              {/* Biometrics card */}
              <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                  <div>
                    <h3 className="font-semibold text-white text-xs flex items-center gap-2">
                      <HeartPulse className="size-4 text-emerald-400" />
                      Biometric Analysis: {aiResult.customerSummary.fullName}
                    </h3>
                    <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-zinc-400 tabular-nums">
                      <span>Age: <strong className="text-zinc-200">{aiResult.customerSummary.age || 25}</strong></span>
                      <span>Height: <strong className="text-zinc-200">{aiResult.customerSummary.heightCm || 170} cm</strong></span>
                      <span>Weight: <strong className="text-zinc-200">{aiResult.customerSummary.weightKg || 70} kg</strong></span>
                      <span>BMI: <strong className="text-emerald-400">{aiResult.customerSummary.bmi || 24.2}</strong></span>
                      {aiResult.customerSummary.bodyFatPercentage && (
                        <span>Body Fat: <strong className="text-emerald-400">{aiResult.customerSummary.bodyFatPercentage}%</strong></span>
                      )}
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {aiResult.customerSummary.activePackage && (
                      <span className="flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 text-xs font-medium text-emerald-400">
                        <PackageCheck className="size-3.5" />
                        {aiResult.customerSummary.activePackage.packageName} ({aiResult.customerSummary.activePackage.packageWeeks} weeks)
                      </span>
                    )}
                    <span className="flex items-center gap-1 rounded-full bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 text-xs font-medium text-orange-400 tabular-nums">
                      <Flame className="size-3.5" />
                      {aiResult.aiInsights.estimatedCaloriesBurnPerSession || 350} kcal/session
                    </span>
                  </div>
                </div>

                {/* Safety cautions */}
                {aiResult.aiInsights.safetyCautions && aiResult.aiInsights.safetyCautions.length > 0 && (
                  <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs">
                    <div className="flex items-center gap-2 font-semibold text-amber-300">
                      <AlertTriangle className="size-4 shrink-0" />
                      Safety Cautions &amp; Injury Prevention
                    </div>
                    <ul className="mt-2 list-disc list-inside space-y-1 text-zinc-300 pl-1 text-[11px]">
                      {aiResult.aiInsights.safetyCautions.map((caution, idx) => (
                        <li key={idx}>{caution}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Strategy & Recovery */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                  <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
                    <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
                      <ShieldCheck className="size-3.5" />
                      Training Strategy
                    </span>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      {aiResult.aiInsights.strategy}
                    </p>
                  </div>

                  <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
                    <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
                      <Info className="size-3.5" />
                      Nutrition &amp; Recovery
                    </span>
                    <p className="text-zinc-300 text-[11px] leading-relaxed">
                      {aiResult.aiInsights.recoveryAdvice}
                    </p>
                  </div>
                </div>
              </div>

              {/* DETAILED DAILY SCHEDULE */}
              <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-emerald-400" />
                    <h3 className="font-semibold text-white text-xs">
                      {aiResult.suggestedPlan.planName}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                      <Clock className="size-3 text-emerald-400" />
                      {aiResult.suggestedPlan.durationWeeks} weeks • {aiResult.suggestedPlan.daysPerWeek} days/week
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      Recommended Routine
                    </span>
                  </div>
                </div>

                {/* Day tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:pb-0 scrollbar-none snap-x">
                  {aiResult.suggestedPlan.schedule.map((day, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveDayIndex(idx)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer shrink-0 snap-start",
                        activeDayIndex === idx
                          ? "bg-emerald-500 text-zinc-950 font-semibold shadow-xs"
                          : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.08]"
                      )}
                    >
                      {day.dayTitle.split(":")[0] || `Session ${idx + 1}`}
                    </button>
                  ))}
                </div>

                {/* Exercises list */}
                {aiResult.suggestedPlan.schedule[activeDayIndex] && (
                  <div className="flex flex-col gap-3.5">
                    <div className="flex items-center justify-between">
                      <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                        <Dumbbell className="size-3.5" />
                        {aiResult.suggestedPlan.schedule[activeDayIndex].dayTitle}
                      </div>
                      <span className="text-[11px] text-zinc-400">
                        {aiResult.suggestedPlan.schedule[activeDayIndex].exercises.length} exercises
                      </span>
                    </div>

                    <div className="space-y-3.5">
                      {aiResult.suggestedPlan.schedule[activeDayIndex].exercises.map(
                        (ex, eIdx) => (
                          <div
                            key={eIdx}
                            className="rounded-xl bg-[#090d14] border border-white/[0.08] overflow-hidden transition-all hover:border-white/[0.14]"
                          >
                            <div className="p-3.5 bg-[#111622]/70 border-b border-white/[0.06] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                              <div className="flex items-start sm:items-center gap-3 min-w-0">
                                <span className="flex items-center justify-center size-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs shrink-0 mt-0.5 sm:mt-0">
                                  {String(eIdx + 1).padStart(2, "0")}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="font-bold text-xs sm:text-sm text-white">
                                      {ex.exerciseName}
                                    </h4>
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                                      {ex.muscleGroup}
                                    </span>
                                  </div>
                                  <div className="flex items-center gap-2.5 mt-1 text-[11px] text-zinc-400 flex-wrap">
                                    <span className="flex items-center gap-1">
                                      <Clock className="size-3 text-zinc-500" />
                                      Rest: <strong className="text-zinc-300 font-medium">{ex.restSeconds || 60}s</strong>
                                    </span>
                                    <span>•</span>
                                    <span>
                                      Total: <strong className="text-emerald-400 font-medium">{ex.targetSets} sets</strong>
                                    </span>
                                  </div>
                                </div>
                              </div>

                              {ex.videoUrl ? (
                                <div className="flex items-center gap-1.5 self-start sm:self-auto shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => setSelectedExerciseForVideo(ex)}
                                    className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition cursor-pointer whitespace-nowrap shrink-0"
                                  >
                                    <Play className="size-3 fill-emerald-400 text-emerald-400 shrink-0" />
                                    <span className="whitespace-nowrap">Technique Video</span>
                                  </button>
                                  <a
                                    href={ex.videoUrl}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-white/[0.04] transition shrink-0"
                                    title="Open video link"
                                  >
                                    <ExternalLink className="size-3 shrink-0" />
                                  </a>
                                </div>
                              ) : (
                                <span className="text-[11px] text-zinc-500 italic self-start sm:self-auto shrink-0 whitespace-nowrap">
                                  No video
                                </span>
                              )}
                            </div>

                            {/* Desktop Table View */}
                            <div className="hidden sm:block overflow-x-auto scrollbar-thin">
                              <table className="w-full min-w-[620px] text-left text-xs table-auto">
                                <thead>
                                  <tr className="bg-[#0b101b] text-zinc-400 uppercase text-[10px] font-semibold tracking-wider border-b border-white/[0.04]">
                                    <th className="py-2.5 px-3.5 w-16 text-center whitespace-nowrap">Set</th>
                                    <th className="py-2.5 px-3.5 w-28 whitespace-nowrap">Phase</th>
                                    <th className="py-2.5 px-3.5 w-32 text-center whitespace-nowrap">Reps</th>
                                    <th className="py-2.5 px-3.5 w-36 text-center whitespace-nowrap">Target Weight</th>
                                    <th className="py-2.5 px-3.5 min-w-[220px] whitespace-nowrap">Set Target &amp; Guidance</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.04]">
                                  {ex.setDetails && ex.setDetails.length > 0 ? (
                                    ex.setDetails.map((s, sIdx) => {
                                      const isWarmup =
                                        s.note?.toLowerCase().includes("khởi động") ||
                                        s.note?.toLowerCase().includes("warmup") ||
                                        (sIdx === 0 && ex.setDetails!.length > 2);
                                      const isMain =
                                        s.note?.toLowerCase().includes("chính") ||
                                        s.note?.toLowerCase().includes("main") ||
                                        s.note?.toLowerCase().includes("nặng") ||
                                        sIdx === ex.setDetails!.length - 1;
                                      return (
                                        <tr
                                          key={sIdx}
                                          className="hover:bg-white/[0.02] transition-colors"
                                        >
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] font-semibold text-zinc-200">
                                              {s.setNumber}
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 whitespace-nowrap">
                                            {isWarmup ? (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                                                Warm-up
                                              </span>
                                            ) : isMain ? (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                                Main Set
                                              </span>
                                            ) : (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                                                Feeder Set
                                              </span>
                                            )}
                                          </td>
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="text-zinc-100 font-semibold text-xs tabular-nums">
                                              {s.reps}
                                            </span>
                                            <span className="text-zinc-500 text-[10px] ml-1">
                                              reps
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="text-amber-400 font-bold text-xs tabular-nums">
                                              {s.weightKg > 0 ? `${s.weightKg} kg` : "Bodyweight"}
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 text-zinc-300 text-[11px] leading-relaxed">
                                            {getEnrichedSetNote(s.note, isWarmup, isMain)}
                                          </td>
                                        </tr>
                                      );
                                    })
                                  ) : (
                                    <tr className="hover:bg-white/[0.02]">
                                      <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                        <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] text-[11px] font-semibold text-zinc-200">
                                          {ex.targetSets}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                          Standard
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3.5 text-center font-semibold text-zinc-100 text-xs whitespace-nowrap">
                                        {ex.targetReps}
                                      </td>
                                      <td className="py-2.5 px-3.5 text-center text-amber-400 font-bold text-xs whitespace-nowrap">
                                        {ex.targetWeightKg
                                          ? `${ex.targetWeightKg} kg`
                                          : "Bodyweight"}
                                      </td>
                                      <td className="py-2.5 px-3.5 text-zinc-300 text-[11px] leading-relaxed">
                                        {ex.notes || "Control breathing, squeeze target muscles"}
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>

                            {/* Mobile View */}
                            <div className="block sm:hidden divide-y divide-white/[0.04] p-3 space-y-2.5">
                              {ex.setDetails && ex.setDetails.length > 0 ? (
                                ex.setDetails.map((s, sIdx) => {
                                  const isWarmup =
                                    s.note?.toLowerCase().includes("khởi động") ||
                                    s.note?.toLowerCase().includes("warmup") ||
                                    (sIdx === 0 && ex.setDetails!.length > 2);
                                  const isMain =
                                    s.note?.toLowerCase().includes("chính") ||
                                    s.note?.toLowerCase().includes("main") ||
                                    s.note?.toLowerCase().includes("nặng") ||
                                    sIdx === ex.setDetails!.length - 1;
                                  return (
                                    <div
                                      key={sIdx}
                                      className="pt-2.5 first:pt-0 flex flex-col gap-1.5"
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] font-semibold text-zinc-200">
                                            {s.setNumber}
                                          </span>
                                          {isWarmup ? (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                                              Warm-up
                                            </span>
                                          ) : isMain ? (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                              Main Set
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                                              Feeder Set
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex items-center gap-2 font-semibold text-xs tabular-nums">
                                          <span className="text-zinc-100">{s.reps} reps</span>
                                          <span className="text-zinc-600">×</span>
                                          <span className="text-amber-400 font-bold">
                                            {s.weightKg > 0 ? `${s.weightKg} kg` : "Bodyweight"}
                                          </span>
                                        </div>
                                      </div>
                                      <p className="text-[11px] text-zinc-400 pl-7 leading-relaxed">
                                        {getEnrichedSetNote(s.note, isWarmup, isMain)}
                                      </p>
                                    </div>
                                  );
                                })
                              ) : (
                                <div className="flex items-center justify-between text-xs py-1">
                                  <span className="text-zinc-300">
                                    {ex.targetSets} sets × {ex.targetReps}
                                  </span>
                                  <span className="text-amber-400 font-bold">
                                    {ex.targetWeightKg ? `${ex.targetWeightKg} kg` : "Bodyweight"}
                                  </span>
                                </div>
                              )}
                            </div>

                            {ex.notes && (
                              <div className="px-3.5 py-2 bg-[#0c121e] border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-zinc-400">
                                <Info className="size-3 text-emerald-400 shrink-0" />
                                <span>
                                  <strong className="text-zinc-300">Trainer Note:</strong> {ex.notes}
                                </span>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>
                  </div>
                )}

                {/* Bottom actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-white/[0.08] mt-2">
                  <div className="flex items-center gap-2 order-2 sm:order-1 flex-wrap">
                    <Button
                      variant="outline"
                      onClick={handleGeneratePlan}
                      disabled={loading}
                      className="flex-1 sm:flex-none text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="mr-1.5 size-3.5 shrink-0" />
                      Regenerate Plan
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => handleSavePlan(false)}
                      disabled={saving}
                      className="flex-1 sm:flex-none text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0"
                    >
                      <Save className="mr-1.5 size-3.5 shrink-0" />
                      Save as Draft
                    </Button>
                  </div>

                  <Button
                    onClick={() => handleSavePlan(true)}
                    disabled={saving}
                    className="order-1 sm:order-2 w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 font-semibold text-zinc-950 text-xs shadow-xs rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0 px-4"
                  >
                    <CheckCircle2 className="mr-1.5 size-4 shrink-0" />
                    <span>Activate for Client</span>
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* VIDEO MODAL */}
      {selectedExerciseForVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto overscroll-contain">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity overscroll-contain"
            onClick={() => setSelectedExerciseForVideo(null)}
          />

          <div className="relative w-full max-w-3xl rounded-xl bg-[#111622] border border-white/[0.08] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[92vh] sm:max-h-[90vh] my-auto overscroll-contain">
            <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20">
              <div className="space-y-1 pr-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-[#090d14] text-zinc-300 border border-white/[0.08]">
                    <Flame className="w-3 h-3 text-orange-400" />
                    {selectedExerciseForVideo.muscleGroup}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Video className="w-3 h-3 text-emerald-400" />
                    OmniGym Video Demo
                  </span>
                </div>
                <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight">
                  {selectedExerciseForVideo.exerciseName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedExerciseForVideo(null)}
                className="p-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-400 hover:text-white transition flex-shrink-0 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 overscroll-contain">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <span>Visual Movement Demonstration</span>
                  </h4>
                  {selectedExerciseForVideo.videoUrl && (
                    <a
                      href={selectedExerciseForVideo.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                    >
                      Open video link <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
                <ExerciseVideoPlayer
                  videoUrl={selectedExerciseForVideo.videoUrl}
                  exerciseName={selectedExerciseForVideo.exerciseName}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 p-3 sm:p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs tabular-nums">
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Muscle Group</span>
                  <span className="font-semibold text-white mt-0.5 block text-xs">
                    {selectedExerciseForVideo.muscleGroup}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Target Volume</span>
                  <span className="font-semibold text-emerald-400 mt-0.5 block text-xs">
                    {selectedExerciseForVideo.targetSets} sets × {selectedExerciseForVideo.targetReps}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Target Weight</span>
                  <span className="font-semibold text-amber-400 mt-0.5 block text-xs">
                    {selectedExerciseForVideo.targetWeightKg ? `${selectedExerciseForVideo.targetWeightKg} kg` : "Bodyweight"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Rest Interval</span>
                  <span className="font-semibold text-zinc-300 mt-0.5 block text-xs">
                    {selectedExerciseForVideo.restSeconds || 60} seconds
                  </span>
                </div>
              </div>

              {selectedExerciseForVideo.setDetails && selectedExerciseForVideo.setDetails.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-emerald-400" />
                    <span>Set-by-Set Progression (Progressive Overload)</span>
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-2.5">
                    {selectedExerciseForVideo.setDetails.map((set, sIdx) => (
                      <div
                        key={sIdx}
                        className="p-2.5 sm:p-3 rounded-lg bg-[#090d14] border border-white/[0.08] flex flex-col gap-1"
                      >
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-bold text-emerald-400 text-xs">Set {set.setNumber}</span>
                          <span className="text-[9px] sm:text-[10px] px-1.5 py-0.5 rounded bg-white/[0.04] text-zinc-400 line-clamp-1">
                            {set.note || `Set ${set.setNumber}`}
                          </span>
                        </div>
                        <div className="flex items-baseline gap-1 mt-0.5 sm:mt-1">
                          <span className="text-base sm:text-lg font-black text-white">{set.reps}</span>
                          <span className="text-[10px] sm:text-xs text-zinc-400">reps</span>
                        </div>
                        <div className="text-xs font-semibold text-amber-400">
                          {set.weightKg > 0 ? `${set.weightKg} kg` : "Bodyweight"}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedExerciseForVideo.instruction && (
                <div className="space-y-2 pt-1 sm:pt-2">
                  <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <Info className="w-4 h-4 text-emerald-400" />
                    <span>Movement Technique &amp; Breathing Cues</span>
                  </h4>
                  <div className="p-3 sm:p-4 rounded-lg bg-[#090d14] border border-white/[0.08]">
                    <ExerciseTechnicalGuidance instruction={selectedExerciseForVideo.instruction} />
                  </div>
                </div>
              )}
            </div>

            <div className="px-4 py-3 sm:px-6 sm:py-3.5 border-t border-white/[0.08] bg-[#111622] flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-[11px] sm:text-xs text-zinc-500">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span className="line-clamp-1">OmniGym Standard Technique</span>
              </div>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedExerciseForVideo(null)}
                className="text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer"
              >
                Close
              </Button>
            </div>
          </div>
        </div>
      )}
    </OPage>
  );
}

// Backward compatibility alias
export const TrainerAiPlan = TrainerCustomerAiPlan;
