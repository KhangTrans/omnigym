"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Award,
  Star,
  Heart,
  CheckCircle,
  Clock,
  AlertTriangle,
  Calendar,
  Zap,
  Activity,
  Loader2,
  Info,
} from "lucide-react";
import { Avatar } from "@/components/ops/kit";
import { api } from "@/lib/api-client";
import { GymLoader } from "@/components/ui/gym-loader";
import { CustomerScheduleSession } from "./CustomerScheduleCalendar";

export interface SessionFeedbackResponse {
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

interface CustomerSessionFeedbackModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: CustomerScheduleSession | null;
  onOpenCustomerFeedback?: (session: CustomerScheduleSession) => void;
}

export function CustomerSessionFeedbackModal({
  isOpen,
  onClose,
  session,
  onOpenCustomerFeedback,
}: CustomerSessionFeedbackModalProps) {
  const [loading, setLoading] = useState<boolean>(true);
  const [data, setData] = useState<SessionFeedbackResponse | null>(null);

  useEffect(() => {
    if (!isOpen || !session) return;

    let isMounted = true;
    setLoading(true);

    api
      .get<SessionFeedbackResponse>(`/api/workout-plans/sessions/${session.id}/feedback`)
      .then((res) => {
        if (!isMounted) return;
        const result = res && "data" in res && (res as any).data ? (res as any).data : res;
        setData(result);
      })
      .catch(() => {
        if (!isMounted) return;
        let localFeedback: any = null;
        if (session.sessionNotes) {
          try {
            const parsed = JSON.parse(session.sessionNotes);
            if (parsed && typeof parsed === "object" && parsed.strengths) {
              localFeedback = parsed;
            }
          } catch {
            // plain text fallback
          }
        }

        const fallback: SessionFeedbackResponse = {
          sessionId: session.id,
          status: session.status,
          startTime: `${session.date}T${session.startTime}:00`,
          endTime: `${session.date}T${session.endTime}:00`,
          completedAt: session.completedAt,
          customer: {
            id: "me",
            fullName: "You",
          },
          trainer: {
            id: session.trainer.id,
            fullName: session.trainerName,
            avatarUrl: session.trainer.avatarUrl,
            phone: session.trainer.phone,
          },
          planName: session.planName,
          packageName: session.packageName,
          feedback: localFeedback,
          canEdit: false,
          remainingEditHours: 0,
          isLocked: true,
        };
        setData(fallback);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [isOpen, session]);

  if (!isOpen || !session) return null;

  const hasFeedback = Boolean(data?.feedback && data.feedback.strengths);
  const feedback = data?.feedback;

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-sm animate-fade-in"
      style={{ isolation: "isolate" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl border border-white/[0.08] bg-[#0c1424] shadow-2xl text-white overflow-hidden text-left"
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
            <Award className="size-6" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-wider bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                {session.dayLabel} · {session.date}
              </span>
              <span className="text-[10px] font-mono font-semibold text-cyan-300 bg-cyan-500/10 border border-cyan-500/20 px-2 py-0.5 rounded-md">
                {session.startTime} – {session.endTime}
              </span>
              {hasFeedback ? (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-md">
                  <CheckCircle className="size-3" />
                  <span>Evaluated ✓</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-md">
                  <Clock className="size-3" />
                  <span>Awaiting Review</span>
                </span>
              )}
            </div>
            <h3 className="text-xl font-black text-white mt-1.5 tracking-tight">
              Post-Session Trainer Evaluation
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Professional feedback and technique evaluation recorded by Coach {session.trainerName}
            </p>
          </div>
        </div>

        {/* Modal Body */}
        <div
          style={{ colorScheme: "dark" }}
          className="flex-1 overflow-y-auto min-h-0 p-5 sm:p-6 space-y-6 overscroll-contain custom-scrollbar"
        >
          {/* Member & Session Summary Card (Identical to Trainer view) */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 rounded-2xl bg-zinc-900/60 border border-white/[0.08]">
            {/* Trainer Info */}
            <div className="flex items-center gap-3">
              <Avatar
                name={session.trainerName}
                src={session.trainer?.avatarUrl || undefined}
                className="size-11 border-2 border-emerald-500/30 shrink-0 shadow-sm"
              />
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">
                  Trainer
                </span>
                <span className="text-sm font-bold text-white truncate block">
                  {session.trainerName}
                </span>
                {session.trainer?.phone && (
                  <span className="text-[11px] font-mono text-zinc-500 block">
                    {session.trainer.phone}
                  </span>
                )}
              </div>
            </div>

            {/* Schedule & Time */}
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center shrink-0 text-cyan-400">
                <Calendar className="size-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">
                  Schedule & Time
                </span>
                <span className="text-xs font-semibold text-zinc-200 block">
                  {session.date} ({session.dayLabel})
                </span>
                <span className="text-[11px] font-mono text-cyan-400 font-bold block">
                  {session.startTime} – {session.endTime}
                </span>
              </div>
            </div>

            {/* Curriculum & Package */}
            <div className="flex items-center gap-3">
              <div className="size-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0 text-amber-400">
                <Zap className="size-5" />
              </div>
              <div className="min-w-0">
                <span className="text-[10px] uppercase font-bold text-zinc-400 tracking-wider block">
                  Curriculum & Package
                </span>
                <span className="text-xs font-bold text-white truncate block" title={session.planName}>
                  {session.planName}
                </span>
                <span className="text-[11px] text-amber-400 truncate block font-medium">
                  {session.packageName}
                </span>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading && (
            <div className="py-12 flex flex-col items-center justify-center text-center">
              <GymLoader size="md" label="Loading evaluation from Coach..." />
            </div>
          )}

          {/* CASE 1: AWAITING TRAINER REVIEW (NOTIFICATION STATE) */}
          {!loading && !hasFeedback && (
            <div className="py-12 px-6 sm:px-8 rounded-2xl bg-zinc-900/50 border border-dashed border-amber-500/30 text-center space-y-3.5 shadow-lg">
              <div className="size-14 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 flex items-center justify-center mx-auto shadow-md shadow-amber-500/10">
                <Clock className="size-7" />
              </div>

              <div className="space-y-1.5 max-w-sm mx-auto">
                <h4 className="text-base font-bold text-white tracking-tight">
                  Awaiting Trainer Evaluation
                </h4>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Coach <span className="text-emerald-400 font-semibold">{session.trainerName}</span> is preparing your post-session evaluation.
                </p>
              </div>
            </div>
          )}

          {/* CASE 2: EVALUATION COMPLETED (FULL TRAINER REVIEW VIEW) */}
          {!loading && hasFeedback && feedback && (
            <div className="space-y-6">
              {/* Section 1: Performance Scores (1-10) - Uniform Emerald Green Styling */}
              <div className="p-5 rounded-2xl bg-zinc-900/50 border border-white/[0.08] space-y-4">
                <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                  <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                    <Award className="size-4 text-emerald-400" />
                    <span>Session Performance Rating</span>
                  </h3>
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md uppercase">
                    Trainer Rated
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Technique & Form */}
                  <div className="p-4 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-semibold text-zinc-200">Technique & Form</span>
                      <span className="text-xs font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md">
                        {feedback.techniqueScore ?? 8} / 10
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(10, ((feedback.techniqueScore ?? 8) / 10) * 100))}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500 px-0.5">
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
                        {feedback.focusScore ?? 8} / 10
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(10, ((feedback.focusScore ?? 8) / 10) * 100))}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500 px-0.5">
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
                        {feedback.enduranceScore ?? 7} / 10
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(10, ((feedback.enduranceScore ?? 7) / 10) * 100))}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500 px-0.5">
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
                        {feedback.rpeScore ?? 7} / 10
                      </span>
                    </div>
                    <div className="space-y-1.5">
                      <div className="w-full h-2 rounded-full bg-zinc-800 overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                          style={{ width: `${Math.min(100, Math.max(10, ((feedback.rpeScore ?? 7) / 10) * 100))}%` }}
                        />
                      </div>
                      <div className="flex justify-between text-[10px] font-mono text-zinc-500 px-0.5">
                        <span>1</span>
                        <span>5</span>
                        <span>10</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Section 2: Detailed Professional Feedback (Identical to Trainer view) */}
              <div className="p-5 rounded-2xl bg-zinc-900/60 border border-white/[0.08] space-y-4">
                <h4 className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-2 border-b border-white/[0.06] pb-3">
                  <Activity className="size-4 text-emerald-400" />
                  <span>Professional Assessment & Corrective Notes</span>
                </h4>

                {/* 1. Member Performance & Attitude */}
                <div className="p-4 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-1.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
                    <CheckCircle className="size-3.5" />
                    <span>Member Performance & Attitude</span>
                  </label>
                  <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
                    {feedback.strengths}
                  </p>
                </div>

                {/* 2. Technical Errors & Form Correction */}
                {feedback.improvements && (
                  <div className="p-4 rounded-xl bg-amber-500/5 border border-amber-500/20 space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-amber-400 flex items-center gap-1.5">
                      <AlertTriangle className="size-3.5" />
                      <span>Technical Errors & Form Correction</span>
                    </label>
                    <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
                      {feedback.improvements}
                    </p>
                  </div>
                )}

                {/* 3. Additional Notes */}
                {feedback.recoveryAdvice && (
                  <div className="p-4 rounded-xl bg-white/[0.03] border border-white/[0.08] space-y-1.5">
                    <label className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                      <span>Additional Notes</span>
                    </label>
                    <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
                      {feedback.recoveryAdvice}
                    </p>
                  </div>
                )}

                {/* Next Session Adjustments */}
                {Array.isArray(feedback.nextSessionAdjustments) && feedback.nextSessionAdjustments.length > 0 && (
                  <div className="pt-2">
                    <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block mb-2">
                      Strategic adjustments for upcoming sessions:
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {feedback.nextSessionAdjustments.map((adj, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-emerald-500/10 border border-emerald-500/20 text-emerald-300"
                        >
                          ✓ {adj}
                        </span>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* SECTION: CUSTOMER RECOVERY & BODILY SENSATION (UC-31) */}
          {!loading && (
            <div className="p-5 rounded-2xl bg-zinc-900/50 border border-white/[0.08] space-y-4">
              <div className="flex items-center justify-between border-b border-white/[0.06] pb-3">
                <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                  <Heart className="size-4 text-emerald-400" />
                  <span>Your Recovery & Bodily Feedback</span>
                </h3>
                {data?.customerFeedback ? (
                  <span className="text-[10px] font-mono font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-md uppercase">
                    Member Feedback Sent ✓
                  </span>
                ) : (
                  <span className="text-[10px] font-mono font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-md uppercase">
                    Not Submitted Yet
                  </span>
                )}
              </div>

              {data?.customerFeedback ? (
                <div className="space-y-4">
                  {/* Rating & Metric chips */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    <div className="p-3 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                        Satisfaction
                      </span>
                      <div className="flex items-center gap-1 text-amber-400 font-bold text-sm">
                        <Star className="size-4 fill-amber-400" />
                        <span>{data.customerFeedback.satisfactionScore} / 5</span>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                        Fatigue Level
                      </span>
                      <span className="text-cyan-400 font-mono font-bold text-sm block">
                        {data.customerFeedback.fatigueLevel} / 10
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                        Muscle Soreness
                      </span>
                      <span className="text-emerald-400 font-mono font-bold text-sm block">
                        {data.customerFeedback.sorenessLevel} / 10
                      </span>
                    </div>

                    <div className="p-3 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                        Completion Rate
                      </span>
                      <span className="text-purple-400 font-mono font-bold text-sm block">
                        {data.customerFeedback.completionRate} / 10
                      </span>
                    </div>
                  </div>



                  {/* Physical notes */}
                  {data.customerFeedback.physicalNotes && (
                    <div className="p-3.5 rounded-xl bg-zinc-950/40 border border-white/[0.06] space-y-1">
                      <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">
                        Your notes for Coach:
                      </span>
                      <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
                        {data.customerFeedback.physicalNotes}
                      </p>
                    </div>
                  )}


                </div>
              ) : (
                <div className="p-4 rounded-xl bg-zinc-950/40 border border-white/[0.06] flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                  <div>
                    <h4 className="text-xs font-bold text-white">How did your body feel after this workout?</h4>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      Share your energy level, muscle soreness, and any discomfort to help Coach adjust next session.
                    </p>
                  </div>
                  {onOpenCustomerFeedback && (
                    <button
                      type="button"
                      onClick={() => {
                        onClose();
                        onOpenCustomerFeedback(session);
                      }}
                      className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition cursor-pointer shadow-md shadow-emerald-500/20 whitespace-nowrap shrink-0"
                    >
                      Feedback →
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="p-4 sm:p-5 border-t border-white/[0.07] bg-[#111622] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5">
          {onOpenCustomerFeedback ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCustomerFeedback(session);
              }}
              className="w-full sm:w-auto px-4 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl font-bold text-xs bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/40 text-emerald-300 hover:text-emerald-200 transition-all cursor-pointer flex items-center justify-center gap-1.5 whitespace-nowrap"
            >
              <Heart className="size-3.5 shrink-0" />
              <span>{data?.customerFeedback ? "Edit Your Feedback" : "Feedback"}</span>
            </button>
          ) : (
            <div className="hidden sm:block" />
          )}
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto px-5 py-2.5 min-h-[44px] sm:min-h-0 rounded-xl font-bold text-xs bg-zinc-800 hover:bg-zinc-700 text-white transition-all cursor-pointer border border-zinc-700 shadow-sm whitespace-nowrap"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}
