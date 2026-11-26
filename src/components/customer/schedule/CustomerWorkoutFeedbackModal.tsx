"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Star,
  Zap,
  Activity,
  CheckCircle,
  Clock,
  AlertTriangle,
  Loader2,
  Dumbbell,
  Heart,
  MessageSquare,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { GymLoader } from "@/components/ui/gym-loader";
import { cn } from "@/lib/utils";
import { CustomerScheduleSession } from "./CustomerScheduleCalendar";

interface CustomerWorkoutFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: CustomerScheduleSession | null;
  onSuccess?: () => void;
}

export function CustomerWorkoutFeedbackModal({
  isOpen,
  onClose,
  session,
  onSuccess,
}: CustomerWorkoutFeedbackModalProps) {
  const [initialLoading, setInitialLoading] = useState<boolean>(true);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState<boolean>(false);

  // Form states
  const [satisfactionScore, setSatisfactionScore] = useState<number>(5);
  const [fatigueLevel, setFatigueLevel] = useState<number>(6);
  const [sorenessLevel, setSorenessLevel] = useState<number>(4);
  const [completionRate, setCompletionRate] = useState<number>(9);
  const [physicalNotes, setPhysicalNotes] = useState<string>("");

  // Metadata
  const [isLocked, setIsLocked] = useState<boolean>(false);
  const [submittedAt, setSubmittedAt] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !session) return;

    let isMounted = true;
    setInitialLoading(true);
    setErrorMessage(null);
    setIsSuccess(false);

    api
      .get<any>(`/api/workout-plans/sessions/${session.id}/customer-feedback`)
      .then((res) => {
        if (!isMounted) return;
        const result = res && "data" in res && (res as any).data ? (res as any).data : res;
        if (result?.customerFeedback) {
          const fb = result.customerFeedback;
          setSatisfactionScore(fb.satisfactionScore ?? 5);
          setFatigueLevel(fb.fatigueLevel ?? 6);
          setSorenessLevel(fb.sorenessLevel ?? 4);
          setCompletionRate(fb.completionRate ?? 9);
          setPhysicalNotes(fb.physicalNotes || "");
          setSubmittedAt(fb.submittedAt || null);
        } else {
          // Defaults for new feedback
          setSatisfactionScore(5);
          setFatigueLevel(6);
          setSorenessLevel(4);
          setCompletionRate(9);
          setPhysicalNotes("");
          setSubmittedAt(null);
        }
        setIsLocked(Boolean(result?.isLocked || result?.isSubmitted || result?.customerFeedback));
              })
      .catch(() => {
        if (!isMounted) return;
        // Fallback defaults
        setSatisfactionScore(5);
        setFatigueLevel(6);
        setSorenessLevel(4);
        setCompletionRate(9);
        setPhysicalNotes("");
      })
      .finally(() => {
        if (isMounted) setInitialLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, session]);

  if (!isOpen || !session) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isLocked || submitting) return;

    setSubmitting(true);
    setErrorMessage(null);

    try {
      await api.post(`/api/workout-plans/sessions/${session.id}/customer-feedback`, {
        satisfactionScore,
        fatigueLevel,
        sorenessLevel,
        completionRate,
        physicalNotes: physicalNotes.trim(),
      });

      setIsSuccess(true);
      if (onSuccess) {
        onSuccess();
      }
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        err?.message ||
        "Failed to submit workout feedback. Please try again.";
      setErrorMessage(Array.isArray(msg) ? msg[0] : msg);
    } finally {
      setSubmitting(false);
    }
  };

  // Helper text & colors
  const getFatigueMeta = (val: number) => {
    if (val <= 3) return { label: "Fresh & Light · Plenty of energy in the tank", color: "text-emerald-400" };
    if (val <= 6) return { label: "Just Right · Pleasantly tired, hit the sweet spot", color: "text-amber-400" };
    if (val <= 8) return { label: "Challenging · High exertion, heavy breathing", color: "text-orange-400" };
    return { label: "Exhausted · Pushed to the absolute maximum limit", color: "text-rose-400" };
  };

  const getSorenessMeta = (val: number) => {
    if (val <= 3) return { label: "Normal · No muscle soreness or stiffness", color: "text-emerald-400" };
    if (val <= 6) return { label: "Mild Ache · Good muscle pump & activation", color: "text-amber-400" };
    if (val <= 8) return { label: "Noticeably Sore · Stiff during movement & stairs", color: "text-orange-400" };
    return { label: "Severe Soreness · Intense DOMS, hard to move freely", color: "text-rose-400" };
  };

  const getCompletionMeta = (val: number) => {
    if (val <= 3) return { label: "Struggled · Missed multiple sets/exercises", color: "text-rose-400" };
    if (val <= 7) return { label: "Good Pace · Completed most planned sets", color: "text-amber-400" };
    return { label: "Crushed It! · 100% completed full prescribed workout", color: "text-emerald-400" };
  };

  const fatigueMeta = getFatigueMeta(fatigueLevel);
  const sorenessMeta = getSorenessMeta(sorenessLevel);
  const completionMeta = getCompletionMeta(completionRate);

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-fade-in"
      style={{ isolation: "isolate" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-3xl border border-white/[0.08] bg-[#0c1424] shadow-2xl text-white overflow-hidden text-left"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white z-10 transition cursor-pointer"
        >
          <X className="size-5" />
        </button>

        {/* Modal Header */}
        <div className="flex items-start gap-4 p-5 sm:p-6 border-b border-white/[0.07] bg-[#111622] shrink-0 pr-12">
          <div className="flex size-12 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0 shadow-lg shadow-emerald-500/10">
            <Heart className="size-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap mb-1">
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                {session.dayLabel} · {session.date}
              </span>
              <span className="text-[10px] font-mono font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md">
                {session.startTime} – {session.endTime}
              </span>
              {submittedAt ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                  <CheckCircle className="size-3" />
                  <span>Submitted ✓</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-md">
                  <Clock className="size-3" />
                  <span>Pending Feedback</span>
                </span>
              )}
            </div>
            <h2 className="text-lg font-black text-white tracking-tight">
              Post-Workout Bodily Feedback
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Share your bodily recovery and exertion with Coach{" "}
              <span className="text-emerald-400 font-semibold">{session.trainerName}</span>
            </p>
          </div>
        </div>

        {/* Form Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {initialLoading ? (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <GymLoader size="md" label="Loading your feedback profile..." />
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* Error Message */}
              {errorMessage && (
                <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="size-4 shrink-0 text-rose-400" />
                  <span>{errorMessage}</span>
                </div>
              )}

              {/* Success Banner */}
              {isSuccess && (
                <div className="p-3.5 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle className="size-4 shrink-0 text-emerald-400" />
                  <span>Feedback successfully sent to your Coach! Updating schedule...</span>
                </div>
              )}

              {/* Lock Warning */}
              {isLocked && (
                <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-xs flex items-center gap-2">
                  <CheckCircle className="size-4 shrink-0" />
                  <span>{submittedAt ? "You have already submitted feedback for this session." : "Feedback submission window has expired."} Viewing in read-only mode.</span>
                </div>
              )}

              {/* 1. Star Rating */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/[0.06] space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                    <Star className="size-3.5 text-amber-400 fill-amber-400" />
                    <span>1. Overall Session Satisfaction</span>
                  </label>
                  <span className="text-xs font-mono font-bold text-amber-400">
                    {satisfactionScore} / 5 Stars
                  </span>
                </div>
                <div className="flex items-center gap-2 pt-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      disabled={isLocked}
                      onClick={() => setSatisfactionScore(star)}
                      className={cn(
                        "size-10 rounded-xl flex items-center justify-center transition-all cursor-pointer border",
                        satisfactionScore >= star
                          ? "bg-amber-500/20 border-amber-500/40 text-amber-400 shadow-md shadow-amber-500/10 scale-105"
                          : "bg-zinc-800/60 border-zinc-700/60 text-zinc-500 hover:text-zinc-300 hover:border-zinc-600"
                      )}
                    >
                      <Star
                        className={cn(
                          "size-5",
                          satisfactionScore >= star ? "fill-amber-400 text-amber-400" : "text-zinc-500"
                        )}
                      />
                    </button>
                  ))}
                  <span className="text-xs text-zinc-400 pl-2 font-medium">
                    {satisfactionScore === 5
                      ? "Outstanding session!"
                      : satisfactionScore === 4
                      ? "Very good session"
                      : satisfactionScore === 3
                      ? "Moderate / Satisfactory"
                      : "Needs improvement"}
                  </span>
                </div>
              </div>

              {/* 2. Fatigue Level Slider */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                    <Zap className="size-3.5 text-cyan-400" />
                    <span>2. Energy & Fatigue Level</span>
                  </label>
                  <span className={cn("text-xs font-mono font-bold px-2 py-0.5 rounded-md border", fatigueMeta.color, "bg-white/[0.04] border-white/[0.08]")}>
                    {fatigueLevel} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  disabled={isLocked}
                  value={fatigueLevel}
                  onChange={(e) => setFatigueLevel(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-2 bg-zinc-800 rounded-lg cursor-pointer"
                />
                <p className={cn("text-xs font-semibold", fatigueMeta.color)}>
                  {fatigueMeta.label}
                </p>
              </div>

              {/* 3. Muscle Soreness Slider */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                    <Activity className="size-3.5 text-emerald-400" />
                    <span>3. Muscle Soreness & Tightness</span>
                  </label>
                  <span className={cn("text-xs font-mono font-bold px-2 py-0.5 rounded-md border", sorenessMeta.color, "bg-white/[0.04] border-white/[0.08]")}>
                    {sorenessLevel} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  disabled={isLocked}
                  value={sorenessLevel}
                  onChange={(e) => setSorenessLevel(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-2 bg-zinc-800 rounded-lg cursor-pointer"
                />
                <p className={cn("text-xs font-semibold", sorenessMeta.color)}>
                  {sorenessMeta.label}
                </p>
              </div>

              {/* 4. Workout Completion Slider */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/[0.06] space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                    <Dumbbell className="size-3.5 text-purple-400" />
                    <span>4. Workout Completion & Effort</span>
                  </label>
                  <span className={cn("text-xs font-mono font-bold px-2 py-0.5 rounded-md border", completionMeta.color, "bg-white/[0.04] border-white/[0.08]")}>
                    {completionRate} / 10
                  </span>
                </div>
                <input
                  type="range"
                  min={1}
                  max={10}
                  step={1}
                  disabled={isLocked}
                  value={completionRate}
                  onChange={(e) => setCompletionRate(Number(e.target.value))}
                  className="w-full accent-emerald-500 h-2 bg-zinc-800 rounded-lg cursor-pointer"
                />
                <p className={cn("text-xs font-semibold", completionMeta.color)}>
                  {completionMeta.label}
                </p>
              </div>

              {/* 5. Notes for Trainer (Bodily sensations, pain points, or preferences) */}
              <div className="p-4 rounded-2xl bg-zinc-900/60 border border-white/[0.06] space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                    <MessageSquare className="size-3.5 text-emerald-400" />
                    <span>5. Bodily Sensations & Notes for Coach (Optional)</span>
                  </label>
                  <span className="text-[10px] font-mono text-zinc-400">
                    {physicalNotes.length} / 1000
                  </span>
                </div>
                <textarea
                  rows={4}
                  disabled={isLocked}
                  maxLength={1000}
                  value={physicalNotes}
                  onChange={(e) => setPhysicalNotes(e.target.value)}
                  placeholder="Share how your body felt (e.g., knee felt slightly tight on squats, lower back was tired, or request more core work next time)..."
                  className="w-full rounded-xl bg-zinc-950/60 border border-zinc-700/80 p-3 text-xs text-zinc-100 placeholder:text-zinc-500 focus:outline-hidden focus:border-emerald-500/80 transition-colors resize-none leading-relaxed"
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex flex-col-reverse sm:flex-row items-stretch sm:items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl font-bold text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all cursor-pointer border border-zinc-700 whitespace-nowrap"
                >
                  Cancel
                </button>
                {!isLocked && (
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full sm:w-auto px-6 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-zinc-950 transition-all cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-50 whitespace-nowrap"
                  >
                    {submitting ? (
                      <>
                        <GymLoader size="sm" variant="plate" />
                        <span>Sending Feedback...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle className="size-4 shrink-0" />
                        <span>Send Feedback to Coach</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
