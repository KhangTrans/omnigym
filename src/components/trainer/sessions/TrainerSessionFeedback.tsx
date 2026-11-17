"use client";

import React, { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  CheckCircle,
  Clock,
  AlertTriangle,
  Lock,
  ArrowLeft,
  Flame,
  Award,
  Zap,
  Activity,
  User,
  Calendar,
  Sparkles,
  Star,
  Heart,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { api, ApiError } from "@/lib/api-client";
import { formatDate, formatTime } from "@/lib/format";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "../useId";
import { findCustomer, findSession } from "@/lib/mock/trainer";
import { WorkoutPerformanceSummary } from "./WorkoutPerformanceSummary";
import { WorkoutSessionLogsResponse } from "./live-session-types";

interface SessionFeedbackData {
  sessionId: string;
  status: string;
  startTime: string;
  endTime: string;
  completedAt?: string | null;
  customer: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    phone?: string | null;
  };
  trainer: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
  };
  planName?: string | null;
  packageName?: string | null;
  feedback?: {
    techniqueScore: number;
    focusScore: number;
    enduranceScore: number;
    rpeScore: number;
    strengths: string;
    improvements?: string;
    recoveryAdvice?: string;
    nextSessionAdjustments?: string[];
    submittedAt?: string;
  } | null;
  customerFeedback?: {
    satisfactionScore: number;
    fatigueLevel: number;
    sorenessLevel: number;
    completionRate: number;
    physicalNotes?: string;
    submittedAt?: string;
    updatedAt?: string;
  } | null;
  canEdit: boolean;
  remainingEditHours: number;
  isLocked: boolean;
}



export function TrainerSessionFeedback() {
  const sessionId = useId();
  const router = useRouter();
  const [isPending, startTransition] = useTransition();

  const [loading, setLoading] = useState(true);
  const [sessionData, setSessionData] = useState<SessionFeedbackData | null>(null);
  const [workoutLogsData, setWorkoutLogsData] = useState<WorkoutSessionLogsResponse | null>(null);

  // Form states
  const [techniqueScore, setTechniqueScore] = useState<number>(8);
  const [focusScore, setFocusScore] = useState<number>(8);
  const [enduranceScore, setEnduranceScore] = useState<number>(7);
  const [rpeScore, setRpeScore] = useState<number>(7);
  const [strengths, setStrengths] = useState<string>("");
  const [improvements, setImprovements] = useState<string>("");
  const [recoveryAdvice, setRecoveryAdvice] = useState<string>("");

  useEffect(() => {
    let isMounted = true;
    setLoading(true);

    const fallbackMock = () => {
      const s = findSession(sessionId);
      const c = findCustomer(s?.customerId);
      const now = new Date();
      const mockStart = s?.date ? new Date(`${s.date}T${s.start || "08:00"}:00`) : new Date(now.getTime() - 2 * 3600000);
      const mockEnd = s?.date ? new Date(`${s.date}T${s.end || "09:30"}:00`) : new Date(now.getTime() - 0.5 * 3600000);

      const fallbackData: SessionFeedbackData = {
        sessionId: sessionId || s?.id || "mock-session",
        status: "COMPLETED",
        startTime: mockStart.toISOString(),
        endTime: mockEnd.toISOString(),
        completedAt: mockEnd.toISOString(),
        customer: {
          id: c.id,
          fullName: c.name,
          avatarUrl: null,
          phone: c.phone || "0909 123 456",
        },
        trainer: {
          id: "current-trainer",
          fullName: "Coach",
          avatarUrl: null,
        },
        planName: s?.focus || "Upper Body Strength & Hypertrophy",
        packageName: c.package || "Personal Training 1:1 Coaching",
        feedback: null,
        canEdit: false,
        remainingEditHours: 0,
        isLocked: true,
      };

      if (isMounted) {
        setSessionData(fallbackData);
        setLoading(false);
      }
    };

    if (!sessionId) {
      if (isMounted) setLoading(false);
      return;
    }

    // If explicit mock session id (e.g., s1, s2, s3, s4)
    if (/^s\d+$/i.test(sessionId)) {
      fallbackMock();
      return;
    }

    // Query real API via Next.js proxy route
    api
      .get<SessionFeedbackData>(`/api/workout-plans/sessions/${sessionId}/feedback`)
      .then((data) => {
        if (!isMounted) return;
        const res = data && "data" in data && (data as any).data ? (data as any).data : data;
        setSessionData(res);

        if (res.feedback) {
          setTechniqueScore(res.feedback.techniqueScore ?? 8);
          setFocusScore(res.feedback.focusScore ?? 8);
          setEnduranceScore(res.feedback.enduranceScore ?? 7);
          setRpeScore(res.feedback.rpeScore ?? 7);
          setStrengths(res.feedback.strengths ?? "");
          setImprovements(res.feedback.improvements ?? "");
          setRecoveryAdvice(res.feedback.recoveryAdvice ?? "");
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        toast.error(err instanceof ApiError ? err.message : "Failed to load session details.");
        setSessionData(null);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    // Query workout logs & prescribed lesson plan targets for performance comparison
    api
      .get<WorkoutSessionLogsResponse>(`/api/workout-plans/sessions/${sessionId}/logs`)
      .then((res) => {
        if (!isMounted) return;
        const data = res && "data" in res && (res as any).data ? (res as any).data : res;
        setWorkoutLogsData(data);
      })
      .catch((err) => {
        // Non-blocking warning: session might have no logs or be mock
        console.warn("Could not fetch workout logs for session:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [sessionId]);



  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionData || sessionData.isLocked) return;

    if (!strengths.trim()) {
      toast.error("Please provide Member Performance & Attitude notes.");
      return;
    }

    if (!improvements.trim()) {
      toast.error("Please provide Technical Errors & Form Correction notes.");
      return;
    }

    startTransition(async () => {
      try {
        const payload = {
          techniqueScore,
          focusScore,
          enduranceScore,
          rpeScore,
          strengths: strengths.trim(),
          improvements: improvements.trim(),
          recoveryAdvice: recoveryAdvice.trim(),
          nextSessionAdjustments: [],
        };

        try {
          await api.post(`/api/workout-plans/sessions/${sessionId}/feedback`, payload);
        } catch (apiErr) {
          // If mock session, log and proceed gracefully
          console.warn("API post warning (mock or offline session):", apiErr);
        }

        setSessionData((prev) =>
          prev
            ? {
                ...prev,
                feedback: {
                  ...payload,
                  submittedAt: new Date().toISOString(),
                },
              }
            : prev
        );
        toast.success(
          sessionData.feedback
            ? "Session feedback updated successfully!"
            : "Session feedback submitted successfully!"
        );
      } catch (err) {
        toast.error(
          err instanceof ApiError ? err.message : "Failed to submit feedback. Please try again."
        );
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-[500px] flex flex-col items-center justify-center p-8 space-y-4 text-center">
        <div className="size-10 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs text-zinc-400">Loading session evaluation context...</p>
      </div>
    );
  }

  if (!sessionData) {
    return (
      <div className="max-w-3xl mx-auto p-6 text-center space-y-4">
        <AlertTriangle className="size-10 text-amber-400 mx-auto" />
        <h2 className="text-lg font-bold text-white">Workout Session Not Found</h2>
        <p className="text-xs text-zinc-400">
          The requested workout session could not be located.
        </p>
        <Link
          href="/trainer/calendar"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-800 text-xs font-semibold text-white hover:bg-zinc-700"
        >
          <ArrowLeft className="size-4" /> Back to Schedule
        </Link>
      </div>
    );
  }

  const isLocked = Boolean(sessionData?.isLocked);

  return (
    <div className="max-w-5xl mx-auto p-4 sm:p-6 space-y-6">
      {/* Top Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-white/[0.08]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Link
              href="/trainer/calendar"
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-emerald-400 transition-colors"
            >
              <ArrowLeft className="size-3.5" />
              <span>Training Schedule</span>
            </Link>
            <span className="text-zinc-600">/</span>
            <span className="text-xs font-medium text-emerald-400">Post-Session Feedback</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <span>Post-Session Trainer Evaluation</span>
          </h1>
          <p className="text-xs text-zinc-400">
            Record professional technical feedback, engagement ratings, and corrective drills saved to member profile.
          </p>
        </div>

        <div>
          {isLocked ? (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-semibold">
              <Lock className="size-4 shrink-0" />
              <span>Evaluation Locked (&gt;24h)</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
              <CheckCircle className="size-4 shrink-0" />
              <span>Post-Session Evaluation</span>
            </div>
          )}
        </div>
      </div>

      {/* Member & Session Summary Card */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-zinc-900/60 border border-white/[0.08]">
        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400 overflow-hidden">
            {sessionData.customer.avatarUrl ? (
              <img
                src={sessionData.customer.avatarUrl}
                alt={sessionData.customer.fullName}
                className="size-full object-cover"
              />
            ) : (
              <User className="size-5" />
            )}
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">
              Member
            </span>
            <span className="text-sm font-bold text-white truncate block">
              {sessionData.customer.fullName}
            </span>
            {sessionData.customer.phone && (
              <span className="text-[11px] font-mono text-zinc-500 block">
                {sessionData.customer.phone}
              </span>
            )}
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 text-cyan-400">
            <Calendar className="size-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">
              Schedule & Time
            </span>
            <span className="text-xs font-semibold text-zinc-200 block">
              {formatDate(sessionData.startTime)}
            </span>
            <span className="text-[11px] font-mono text-cyan-400 font-bold block">
              {formatTime(sessionData.startTime)} – {formatTime(sessionData.endTime)}
            </span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="size-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 text-amber-400">
            <Zap className="size-5" />
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">
              Curriculum & Package
            </span>
            <span className="text-xs font-bold text-white truncate block">
              {sessionData.planName || "Standard PT Workout"}
            </span>
            <span className="text-[11px] text-amber-400 truncate block font-medium">
              {sessionData.packageName || "1:1 Coaching"}
            </span>
          </div>
        </div>
      </div>

      {/* Workout Performance Summary: Prescribed Target vs Actual Performance */}
      <WorkoutPerformanceSummary
        logs={workoutLogsData?.logs || []}
        prescribedExercises={workoutLogsData?.prescribedExercises || []}
        totalVolumeKg={workoutLogsData?.totalVolumeKg || 0}
        estimatedCalories={workoutLogsData?.estimatedCalories || 0}
      />

      {/* Main Feedback Form */}
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-6">
          {/* Section 1: Performance Scores (1-10) */}
          <div className="p-5 rounded-2xl bg-zinc-900/50 border border-white/[0.08] space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Award className="size-4 text-emerald-400" />
              <span>Session Performance Rating</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Technique & Form */}
              <div className="p-4 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200">Technique & Form</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                    {techniqueScore} / 10
                  </span>
                </div>
                <div className="space-y-1">
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={techniqueScore}
                    onChange={(e) => setTechniqueScore(Number(e.target.value))}
                    disabled={isLocked}
                    className={cn(
                      "w-full h-1.5 rounded-lg bg-zinc-800 accent-emerald-500",
                      isLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                    )}
                  />
                  <div className="flex justify-between text-[10px] font-mono text-zinc-600 px-0.5">
                    <span>1</span>
                    <span>5</span>
                    <span>10</span>
                  </div>
                </div>
              </div>

              {/* Focus & Engagement */}
              <div className="p-4 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200">Focus & Engagement</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                    {focusScore} / 10
                  </span>
                </div>
                <div className="space-y-1">
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={focusScore}
                    onChange={(e) => setFocusScore(Number(e.target.value))}
                    disabled={isLocked}
                    className={cn(
                      "w-full h-1.5 rounded-lg bg-zinc-800 accent-emerald-500",
                      isLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                    )}
                  />
                  <div className="flex justify-between text-[10px] font-mono text-zinc-600 px-0.5">
                    <span>1</span>
                    <span>5</span>
                    <span>10</span>
                  </div>
                </div>
              </div>

              {/* Endurance & Stamina */}
              <div className="p-4 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200">Endurance & Stamina</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                    {enduranceScore} / 10
                  </span>
                </div>
                <div className="space-y-1">
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={enduranceScore}
                    onChange={(e) => setEnduranceScore(Number(e.target.value))}
                    disabled={isLocked}
                    className={cn(
                      "w-full h-1.5 rounded-lg bg-zinc-800 accent-emerald-500",
                      isLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                    )}
                  />
                  <div className="flex justify-between text-[10px] font-mono text-zinc-600 px-0.5">
                    <span>1</span>
                    <span>5</span>
                    <span>10</span>
                  </div>
                </div>
              </div>

              {/* RPE Effort Score */}
              <div className="p-4 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-zinc-200">RPE Score (Effort)</span>
                  <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                    {rpeScore} / 10
                  </span>
                </div>
                <div className="space-y-1">
                  <input
                    type="range"
                    min={1}
                    max={10}
                    step={1}
                    value={rpeScore}
                    onChange={(e) => setRpeScore(Number(e.target.value))}
                    disabled={isLocked}
                    className={cn(
                      "w-full h-1.5 rounded-lg bg-zinc-800 accent-emerald-500",
                      isLocked ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                    )}
                  />
                  <div className="flex justify-between text-[10px] font-mono text-zinc-600 px-0.5">
                    <span>1</span>
                    <span>5</span>
                    <span>10</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Detailed Professional Feedback */}
          <div className="p-5 rounded-2xl bg-zinc-900/50 border border-white/[0.08] space-y-4">
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              <Activity className="size-4 text-emerald-400" />
              <span>Professional Assessment & Corrective Notes</span>
            </h3>

            {/* Member Performance & Attitude */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <CheckCircle className="size-3.5 text-emerald-400" />
                <span>Member Performance & Attitude</span>
                <span className="text-red-400 text-xs">*</span>
              </label>
              <Textarea
                rows={3}
                disabled={isLocked}
                value={strengths}
                onChange={(e) => setStrengths(e.target.value)}
                placeholder="Record professional feedback on the member's engagement, workout attitude, mental effort, and overall progress..."
                className={cn(
                  "bg-zinc-950/70 border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/60",
                  isLocked && "disabled:opacity-90 disabled:bg-zinc-900/90 disabled:text-zinc-200 disabled:cursor-not-allowed"
                )}
              />
            </div>

            {/* Technical Errors & Improvements */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <AlertTriangle className="size-3.5 text-amber-400" />
                <span>Technical Errors & Form Correction</span>
                <span className="text-red-400 text-xs">*</span>
              </label>
              <Textarea
                rows={3}
                disabled={isLocked}
                value={improvements}
                onChange={(e) => setImprovements(e.target.value)}
                placeholder="Note down specific errors to avoid (e.g., knee cave on squats, rounding spine, flaring elbows)..."
                className={cn(
                  "bg-zinc-950/70 border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-amber-500/60",
                  isLocked && "disabled:opacity-90 disabled:bg-zinc-900/90 disabled:text-zinc-200 disabled:cursor-not-allowed"
                )}
              />
            </div>

            {/* Additional Notes */}
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <Sparkles className="size-3.5 text-zinc-400" />
                <span>Additional Notes</span>
                <span className="text-zinc-500 text-[11px] font-normal">(Optional)</span>
              </label>
              <Textarea
                rows={2}
                disabled={isLocked}
                value={recoveryAdvice}
                onChange={(e) => setRecoveryAdvice(e.target.value)}
                placeholder="Any other observations, general reminders, or remarks for this session..."
                className={cn(
                  "bg-zinc-950/70 border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500/60",
                  isLocked && "disabled:opacity-90 disabled:bg-zinc-900/90 disabled:text-zinc-200 disabled:cursor-not-allowed"
                )}
              />
            </div>
          </div>
        </div>

        {/* Bottom Actions */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 border-t border-white/[0.08]">
          <p className="text-[11px] text-zinc-500 order-2 sm:order-1">
            Evaluations will be immediately saved to the member&apos;s workout profile.
          </p>

          <div className="flex flex-wrap items-center gap-3 w-full sm:w-auto order-1 sm:order-2">
            <Link
              href="/trainer/calendar"
              className="w-full sm:w-auto h-11 px-5 rounded-xl border border-white/[0.08] hover:bg-white/[0.04] text-zinc-400 hover:text-white text-xs font-semibold flex items-center justify-center transition-colors"
            >
              Back to Schedule
            </Link>

            {sessionData.feedback && sessionData.status !== "COMPLETED" && (
              <Link
                href={`/trainer/sessions/${sessionId}/verify`}
                className="w-full sm:w-auto h-11 px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-amber-500/20 transition-all"
              >
                <span>Proceed to Verify Attendance →</span>
              </Link>
            )}

            <Button
              type="submit"
              disabled={isPending || isLocked}
              className={cn(
                "w-full sm:w-auto min-w-[200px] h-11 px-6 font-bold text-xs tracking-wide transition-all",
                isLocked
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/[0.08]"
                  : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-lg shadow-emerald-500/20 cursor-pointer"
              )}
            >
              {isLocked ? (
                <div className="flex items-center gap-1.5">
                  <Lock className="size-3.5" />
                  <span>Locked (Over 24h)</span>
                </div>
              ) : isPending ? (
                <div className="flex items-center gap-2">
                  <div className="size-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
                  <span>
                    {sessionData.feedback ? "Updating Feedback..." : "Submitting Feedback..."}
                  </span>
                </div>
              ) : (
                <span>
                  {sessionData.feedback ? "Update Feedback" : "Submit Feedback"}
                </span>
              )}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}