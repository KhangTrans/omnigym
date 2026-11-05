"use client";

import React, { useState, useEffect, useCallback, useTransition } from "react";
import {
  QrCode,
  RefreshCw,
  Loader2,
  Clock,
  CheckCircle2,
  Sparkles,
  Award,
  Activity,
  AlertTriangle,
  Lock,
  CheckCircle,
} from "lucide-react";
import QRCode from "qrcode";
import { toast } from "@/lib/toast";

import { ButtonLink, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { formatDate, formatTime } from "@/lib/format";
import { api, ApiError } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useId } from "../useId";

interface VerificationData {
  sessionId: string;
  otp: string;
  qrPayload: string;
  expiresInSeconds: number;
  customerName: string;
  planName: string;
  startTime: string;
  endTime: string;
}

interface SessionFeedbackResponse {
  sessionId: string;
  status: string;
  startTime: string;
  endTime: string;
  completedAt?: string | null;
  customer?: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    phone?: string | null;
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
    submittedAt?: string;
  } | null;
  canEdit: boolean;
  remainingEditHours: number;
  isLocked: boolean;
}

export function TrainerSessionVerify() {
  const sessionId = useId();
  const [isPending, startTransition] = useTransition();

  // Verification & Status States
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<VerificationData | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);
  const [completedAt, setCompletedAt] = useState<string | null>(null);
  const [verifyMethod, setVerifyMethod] = useState<string | null>(null);
  const [hasFeedback, setHasFeedback] = useState<boolean | null>(null);

  // Feedback Form States
  const [isFeedbackLoading, setIsFeedbackLoading] = useState(true);
  const [isFeedbackLocked, setIsFeedbackLocked] = useState(false);
  const [feedbackSubmittedAt, setFeedbackSubmittedAt] = useState<string | null>(null);
  const [techniqueScore, setTechniqueScore] = useState<number>(8);
  const [focusScore, setFocusScore] = useState<number>(8);
  const [enduranceScore, setEnduranceScore] = useState<number>(7);
  const [rpeScore, setRpeScore] = useState<number>(7);
  const [strengths, setStrengths] = useState<string>("");
  const [improvements, setImprovements] = useState<string>("");
  const [recoveryAdvice, setRecoveryAdvice] = useState<string>("");

  // Generate OTP and dynamic QR verification code (UC-40.3)
  const handleInitiateCompletion = useCallback(async (quiet = false) => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const res = await api.post<any>(
        `/api/workout-plans/sessions/${sessionId}/initiate-completion`
      );
      const payload = (
        res && typeof res === "object" && "data" in res && res.data
          ? res.data
          : res
      ) as VerificationData;
      setData(payload);
      setTimeLeft(payload.expiresInSeconds || 600);

      if (payload.qrPayload) {
        const url = await QRCode.toDataURL(payload.qrPayload, {
          width: 240,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
        });
        setQrImageUrl(url);
      }
      if (!quiet) {
        toast.success("Verification code generated successfully.");
      }
    } catch (err: any) {
      if (!quiet) {
        toast.error(err?.message || "Failed to initiate session verification.");
      }
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  // Check initial session status and feedback context on mount
  useEffect(() => {
    if (!sessionId) return;
    const currentSessionId = sessionId;
    let isMounted = true;

    async function fetchSessionContext() {
      setIsFeedbackLoading(true);
      try {
        // Fetch status
        const statusRes = await api.get<any>(
          `/api/workout-plans/sessions/${currentSessionId}/status`
        );
        const statusPayload = (
          statusRes && typeof statusRes === "object" && "data" in statusRes && statusRes.data
            ? statusRes.data
            : statusRes
        ) as any;

        if (isMounted && statusPayload) {
          if (statusPayload.hasFeedback !== undefined) {
            setHasFeedback(Boolean(statusPayload.hasFeedback));
          }
          if (statusPayload.isCompleted) {
            setIsCompleted(true);
            setCompletedAt(statusPayload.completedAt);
            setVerifyMethod(statusPayload.verifyMethod);
          }
          setData((prev) =>
            prev
              ? prev
              : {
                  sessionId: currentSessionId,
                  otp: "",
                  qrPayload: "",
                  expiresInSeconds: 0,
                  customerName: statusPayload.customerName || "Member",
                  planName: statusPayload.planName || "Personal Training Session",
                  startTime: new Date().toISOString(),
                  endTime: new Date().toISOString(),
                }
          );
        }

        // Fetch feedback details
        const fbRes = await api.get<SessionFeedbackResponse>(
          `/api/workout-plans/sessions/${currentSessionId}/feedback`
        );
        const fbPayload = (
          fbRes && typeof fbRes === "object" && "data" in fbRes && (fbRes as any).data
            ? (fbRes as any).data
            : fbRes
        ) as SessionFeedbackResponse;

        if (isMounted && fbPayload) {
          if (fbPayload.feedback) {
            setHasFeedback(true);
            setTechniqueScore(fbPayload.feedback.techniqueScore ?? 8);
            setFocusScore(fbPayload.feedback.focusScore ?? 8);
            setEnduranceScore(fbPayload.feedback.enduranceScore ?? 7);
            setRpeScore(fbPayload.feedback.rpeScore ?? 7);
            setStrengths(fbPayload.feedback.strengths ?? "");
            setImprovements(fbPayload.feedback.improvements ?? "");
            setRecoveryAdvice(fbPayload.feedback.recoveryAdvice ?? "");
            setFeedbackSubmittedAt(fbPayload.feedback.submittedAt ?? null);
          } else {
            setHasFeedback(false);
          }
          setIsFeedbackLocked(Boolean(fbPayload.isLocked));

          if (fbPayload.startTime && fbPayload.endTime) {
            setData((prev) =>
              prev
                ? {
                    ...prev,
                    customerName: fbPayload.customer?.fullName || prev.customerName,
                    planName: fbPayload.planName || prev.planName,
                    startTime: fbPayload.startTime,
                    endTime: fbPayload.endTime,
                  }
                : null
            );
          }
        }
      } catch {
        // Silently continue if session context is loading or mock
      } finally {
        if (isMounted) setIsFeedbackLoading(false);
      }
    }

    fetchSessionContext();
    return () => {
      isMounted = false;
    };
  }, [sessionId]);

  // Poll session status every 3 seconds to auto-detect student completion (UC-32 / BR-041)
  useEffect(() => {
    if (!sessionId || isCompleted) return;

    let isMounted = true;

    const checkStatus = async () => {
      try {
        const res = await api.get<any>(
          `/api/workout-plans/sessions/${sessionId}/status`
        );
        const payload = (
          res && typeof res === "object" && "data" in res && res.data
            ? res.data
            : res
        ) as any;

        if (isMounted && payload && payload.isCompleted) {
          setIsCompleted(true);
          setCompletedAt(payload.completedAt || new Date().toISOString());
          setVerifyMethod(payload.verifyMethod || "OTP");
          toast.success("Member has verified attendance successfully!");
        }
      } catch {
        // Network blip ignored
      }
    };

    checkStatus();
    const interval = setInterval(checkStatus, 3000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [sessionId, isCompleted]);

  // Countdown timer for 10-minute expiration window (BR-041)
  useEffect(() => {
    if (!data || timeLeft <= 0 || isCompleted) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [data, timeLeft, isCompleted]);

  // Handle Feedback Submission & Automatic Code Generation
  const handleSaveFeedback = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sessionId || isFeedbackLocked) return;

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

        await api.post(`/api/workout-plans/sessions/${sessionId}/feedback`, payload);

        setHasFeedback(true);
        setFeedbackSubmittedAt(new Date().toISOString());
        toast.success(
          hasFeedback
            ? "Session evaluation updated successfully!"
            : "Session evaluation saved! Unlocking attendance verification..."
        );

        // Auto-generate verification QR & OTP ONLY on initial feedback submission when code is not yet generated
        const isFirstTimeFeedback = !hasFeedback;
        const codeNotYetGenerated = !qrImageUrl || !data?.otp;
        if (!isCompleted && isFirstTimeFeedback && codeNotYetGenerated) {
          await handleInitiateCompletion(true);
        }
      } catch (err) {
        toast.error(
          err instanceof ApiError
            ? err.message
            : "Failed to save evaluation. Please try again."
        );
      }
    });
  };

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const isExpired = data !== null && timeLeft <= 0 && !isCompleted;

  return (
    <OPage
      area="trainer"
      title="Verify Session Completion"
      parent={{ label: "Training Schedule", to: "/trainer/calendar" }}
      description={
        data
          ? `${data.customerName} · ${data.planName} · ${formatDate(data.startTime)}`
          : "Complete post-session evaluation and initiate attendance sign-off."
      }
    >
      <div className="grid gap-6 lg:grid-cols-12">
        {/* =========================================================================
            LEFT COLUMN (7 COLS): Post-Session Evaluation Form (Step 1 - Prerequisite)
           ========================================================================= */}
        <div className="lg:col-span-7 space-y-6">
          <Panel
            title="1. Post-Session Evaluation"
            action={
              hasFeedback ? (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400 text-xs font-semibold">
                  <CheckCircle className="size-3.5" />
                  <span>Evaluated ✓</span>
                </div>
              ) : (
                <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 text-xs font-semibold">
                  <Sparkles className="size-3.5" />
                  <span>Required Step *</span>
                </div>
              )
            }
          >
            {isFeedbackLoading ? (
              <div className="min-h-[300px] flex flex-col items-center justify-center p-6 space-y-3 text-center">
                <Loader2 className="size-8 text-emerald-500 animate-spin" />
                <p className="text-xs text-zinc-400">Loading evaluation data...</p>
              </div>
            ) : (
              <form onSubmit={handleSaveFeedback} className="space-y-5">
                {/* Notice banner */}
                <div className="p-3.5 rounded-xl bg-zinc-900/60 border border-white/[0.08] flex items-start gap-3">
                  <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                    <Activity className="size-4" />
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-white">
                      Trainer Clinical & Technical Assessment
                    </p>
                    <p className="text-[11px] text-zinc-400 leading-relaxed">
                      Rate performance dimensions and provide technical guidance. Saving this evaluation unlocks the attendance QR and OTP code on the right.
                    </p>
                  </div>
                </div>

                {/* Performance Metric Sliders (1 - 10) */}
                <div className="p-4 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="size-4 text-emerald-400" />
                      Performance Ratings (1-10)
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {/* Technique */}
                    <div className="p-3 rounded-lg bg-zinc-900/60 border border-white/[0.04] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-zinc-300">Technique & Form</span>
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                          {techniqueScore} / 10
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={techniqueScore}
                        onChange={(e) => setTechniqueScore(Number(e.target.value))}
                        disabled={isFeedbackLocked || isCompleted}
                        className={cn(
                          "w-full h-1.5 rounded-lg bg-zinc-800 accent-emerald-500",
                          isFeedbackLocked || isCompleted ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                        )}
                      />
                      <div className="flex justify-between text-[10px] font-mono text-zinc-600">
                        <span>1</span>
                        <span>5</span>
                        <span>10</span>
                      </div>
                    </div>

                    {/* Focus */}
                    <div className="p-3 rounded-lg bg-zinc-900/60 border border-white/[0.04] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-zinc-300">Focus & Engagement</span>
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                          {focusScore} / 10
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={focusScore}
                        onChange={(e) => setFocusScore(Number(e.target.value))}
                        disabled={isFeedbackLocked || isCompleted}
                        className={cn(
                          "w-full h-1.5 rounded-lg bg-zinc-800 accent-emerald-500",
                          isFeedbackLocked || isCompleted ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                        )}
                      />
                      <div className="flex justify-between text-[10px] font-mono text-zinc-600">
                        <span>1</span>
                        <span>5</span>
                        <span>10</span>
                      </div>
                    </div>

                    {/* Endurance */}
                    <div className="p-3 rounded-lg bg-zinc-900/60 border border-white/[0.04] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-zinc-300">Endurance & Stamina</span>
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                          {enduranceScore} / 10
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={enduranceScore}
                        onChange={(e) => setEnduranceScore(Number(e.target.value))}
                        disabled={isFeedbackLocked || isCompleted}
                        className={cn(
                          "w-full h-1.5 rounded-lg bg-zinc-800 accent-emerald-500",
                          isFeedbackLocked || isCompleted ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                        )}
                      />
                      <div className="flex justify-between text-[10px] font-mono text-zinc-600">
                        <span>1</span>
                        <span>5</span>
                        <span>10</span>
                      </div>
                    </div>

                    {/* RPE Effort */}
                    <div className="p-3 rounded-lg bg-zinc-900/60 border border-white/[0.04] space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-medium text-zinc-300">RPE Score (Effort)</span>
                        <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                          {rpeScore} / 10
                        </span>
                      </div>
                      <input
                        type="range"
                        min={1}
                        max={10}
                        step={1}
                        value={rpeScore}
                        onChange={(e) => setRpeScore(Number(e.target.value))}
                        disabled={isFeedbackLocked || isCompleted}
                        className={cn(
                          "w-full h-1.5 rounded-lg bg-zinc-800 accent-emerald-500",
                          isFeedbackLocked || isCompleted ? "cursor-not-allowed opacity-60" : "cursor-pointer"
                        )}
                      />
                      <div className="flex justify-between text-[10px] font-mono text-zinc-600">
                        <span>1</span>
                        <span>5</span>
                        <span>10</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Qualitative Feedback Textareas */}
                <div className="space-y-4">
                  {/* Member Performance & Attitude */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                      <CheckCircle2 className="size-3.5 text-emerald-400" />
                      <span>Member Performance & Attitude</span>
                      <span className="text-red-400 text-xs">*</span>
                    </label>
                    <Textarea
                      rows={3}
                      disabled={isFeedbackLocked}
                      value={strengths}
                      onChange={(e) => setStrengths(e.target.value)}
                      placeholder="Feedback on member engagement, workout attitude, mental effort, progress..."
                      className={cn(
                        "bg-zinc-950/70 border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-emerald-500/60",
                        isFeedbackLocked && "disabled:opacity-90 disabled:bg-zinc-900/90 disabled:text-zinc-200 disabled:cursor-not-allowed"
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
                      disabled={isFeedbackLocked}
                      value={improvements}
                      onChange={(e) => setImprovements(e.target.value)}
                      placeholder="Note specific errors to correct (knee cave, rounded back, elbow positioning)..."
                      className={cn(
                        "bg-zinc-950/70 border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-amber-500/60",
                        isFeedbackLocked && "disabled:opacity-90 disabled:bg-zinc-900/90 disabled:text-zinc-200 disabled:cursor-not-allowed"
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
                      disabled={isFeedbackLocked}
                      value={recoveryAdvice}
                      onChange={(e) => setRecoveryAdvice(e.target.value)}
                      placeholder="Other observations, recovery tips, or remarks for this session..."
                      className={cn(
                        "bg-zinc-950/70 border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-600 focus:border-zinc-500/60",
                        isFeedbackLocked && "disabled:opacity-90 disabled:bg-zinc-900/90 disabled:text-zinc-200 disabled:cursor-not-allowed"
                      )}
                    />
                  </div>
                </div>

                {/* Form Footer Action */}
                <div className="pt-2 flex items-center justify-between border-t border-white/[0.08]">
                  <p className="text-[11px] text-zinc-500">
                    {feedbackSubmittedAt
                      ? `Last updated: ${formatDate(feedbackSubmittedAt)} ${formatTime(feedbackSubmittedAt)}`
                      : "Saves directly to member's workout history"}
                  </p>

                  <Button
                    type="submit"
                    disabled={isPending || isFeedbackLocked}
                    className={cn(
                      "font-bold text-xs px-5 h-10 transition-all",
                      isFeedbackLocked
                        ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                        : "bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-md shadow-emerald-500/20"
                    )}
                  >
                    {isFeedbackLocked ? (
                      <span className="flex items-center gap-1.5">
                        <Lock className="size-3.5" /> Locked (&gt;48h)
                      </span>
                    ) : isPending ? (
                      <span className="flex items-center gap-2">
                        <Loader2 className="size-3.5 animate-spin" /> Saving...
                      </span>
                    ) : hasFeedback ? (
                      "Update Evaluation"
                    ) : (
                      "Save Evaluation & Unlock QR Sign-Off"
                    )}
                  </Button>
                </div>
              </form>
            )}
          </Panel>
        </div>

        {/* =========================================================================
            RIGHT COLUMN (5 COLS): Attendance Sign-off & Session Context
           ========================================================================= */}
        <div className="lg:col-span-5 space-y-6">
          {/* Panel: Attendance Verification (Step 2 - QR / OTP) */}
          <Panel title="2. Attendance Verification">
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 p-6 text-center min-h-[360px]">
              {isCompleted ? (
                /* COMPLETED SUCCESS STATE (Auto-detected from student verification) */
                <div className="flex flex-col items-center space-y-4 py-4 animate-fade-in">
                  <div className="size-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/10">
                    <CheckCircle2 className="size-10" />
                  </div>
                  <div className="space-y-1.5">
                    <h3 className="text-xl font-bold text-white">
                      Workout Session Verified!
                    </h3>
                    <p className="text-xs text-zinc-300 max-w-sm mx-auto leading-relaxed">
                      Member{" "}
                      <span className="font-semibold text-emerald-400">
                        {data?.customerName || "Student"}
                      </span>{" "}
                      has confirmed attendance via{" "}
                      <span className="font-semibold text-white">
                        {verifyMethod === "QR_SCAN" ? "QR Scanner" : "OTP Code"}
                      </span>
                      .
                    </p>
                    {completedAt && (
                      <p className="text-[11px] text-zinc-400 font-mono">
                        Completed at: {formatDate(completedAt)} {formatTime(completedAt)}
                      </p>
                    )}
                  </div>
                  <div className="pt-3">
                    <ButtonLink
                      variant="outline"
                      to="/trainer/calendar"
                      className="text-xs font-semibold px-5"
                    >
                      Back to Schedule
                    </ButtonLink>
                  </div>
                </div>
              ) : !hasFeedback ? (
                /* PREREQUISITE WARNING: Evaluation required before sign-off code generation */
                <div className="space-y-4 max-w-xs mx-auto py-6 animate-fade-in">
                  <div className="mx-auto flex size-16 items-center justify-center rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 shadow-md">
                    <Sparkles className="size-8" />
                  </div>
                  <div className="space-y-1.5">
                    <p className="font-bold text-white text-sm">
                      Evaluation Required First
                    </p>
                    <p className="text-xs text-zinc-400 leading-relaxed">
                      Complete and save the post-session evaluation on the left to generate the dynamic QR code and OTP for member sign-off.
                    </p>
                  </div>
                  <div className="pt-1">
                    <span className="inline-block text-[11px] text-amber-400/80 bg-amber-500/5 border border-amber-500/20 rounded-lg px-3 py-1 font-medium">
                      Step 1 on left must be completed first
                    </span>
                  </div>
                </div>
              ) : data && qrImageUrl ? (
                /* ACTIVE QR & OTP VERIFICATION DISPLAY */
                <div className="flex flex-col items-center space-y-4 animate-fade-in">
                  <div className="rounded-xl overflow-hidden bg-white p-2 shadow-lg border border-zinc-200">
                    <img
                      src={qrImageUrl}
                      alt="Session Verification QR Code"
                      className="w-44 h-44 object-contain"
                    />
                  </div>

                  <div className="space-y-1">
                    <p className="text-xs uppercase font-semibold text-zinc-400 tracking-wider">
                      One-Time Verification OTP
                    </p>
                    <p className="font-mono text-3xl font-extrabold tracking-widest text-emerald-400">
                      {data.otp}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                    <Clock className="size-3.5 text-zinc-400" />
                    <span>
                      {isExpired ? (
                        <span className="text-red-400 font-semibold">
                          Verification code expired
                        </span>
                      ) : (
                        <>
                          Expires in:{" "}
                          <span className="text-zinc-200 font-mono font-bold">
                            {formatCountdown(timeLeft)}
                          </span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-400 max-w-xs pt-1 leading-relaxed">
                    Instruct member <span className="text-white font-medium">{data.customerName}</span> to scan this QR code or input the 6-digit OTP in their mobile app to confirm attendance.
                  </p>

                  {isExpired && (
                    <Button
                      onClick={() => handleInitiateCompletion()}
                      disabled={loading}
                      className="mt-2 text-xs"
                      variant="outline"
                    >
                      <RefreshCw className="size-3.5 mr-1.5" />
                      Regenerate Verification Code
                    </Button>
                  )}
                </div>
              ) : (
                /* FEEDBACK READY -> GENERATE CODE BUTTON */
                <div className="space-y-4 py-6 animate-fade-in">
                  <div className="mx-auto flex size-20 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/25 text-emerald-400">
                    <QrCode className="size-10" />
                  </div>
                  <div>
                    <p className="font-bold text-white text-base">
                      Ready for Member Sign-Off
                    </p>
                    <p className="mt-1 text-xs text-zinc-400 max-w-xs mx-auto leading-relaxed">
                      Evaluation is saved. Generate the QR code and OTP for member attendance verification.
                    </p>
                  </div>
                  <Button
                    onClick={() => handleInitiateCompletion()}
                    disabled={loading}
                    className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="size-3.5 mr-2 animate-spin" />
                        Generating Code...
                      </>
                    ) : (
                      "Generate Verification Code"
                    )}
                  </Button>
                </div>
              )}
            </div>
          </Panel>

          {/* Panel: Session Information */}
          <Panel title="Session Information">
            <div className="space-y-4">
              <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Status:</span>
                  <span
                    className={cn(
                      "text-xs font-semibold px-2.5 py-0.5 rounded-full border",
                      isCompleted
                        ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/30"
                        : "text-amber-400 bg-amber-500/10 border-amber-500/30"
                    )}
                  >
                    {isCompleted ? "COMPLETED" : "Awaiting Member Sign-off"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Workout Plan:</span>
                  <span className="font-semibold text-white truncate max-w-[200px] text-right">
                    {data?.planName || "Personal Training Session"}
                  </span>
                </div>
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Assigned Member:</span>
                  <span className="font-semibold text-white">
                    {data?.customerName || "Member"}
                  </span>
                </div>
                {data && data.startTime && (
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-zinc-400">Scheduled Time:</span>
                    <span className="font-medium text-emerald-400 text-xs">
                      {formatDate(data.startTime)} · {formatTime(data.startTime)}{" "}
                      - {formatTime(data.endTime)}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-2 flex flex-wrap gap-3">
                <ButtonLink variant="outline" to="/trainer/calendar" className="text-xs">
                  Back to Schedule
                </ButtonLink>
                {data && !isExpired && !isCompleted && qrImageUrl && (
                  <Button
                    variant="outline"
                    onClick={() => handleInitiateCompletion()}
                    disabled={loading}
                    className="text-xs"
                  >
                    <RefreshCw className="size-3.5 mr-1.5" />
                    Regenerate Code
                  </Button>
                )}
              </div>
            </div>
          </Panel>
        </div>
      </div>
    </OPage>
  );
}
