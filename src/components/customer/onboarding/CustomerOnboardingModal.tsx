"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  HeartPulse,
  Sparkles,
  X,
} from "lucide-react";
import { api } from "@/lib/api-client";
import AssessmentWizard from "@/components/customer/assessment/AssessmentWizard";
import {
  QuickAvailabilityPicker,
  type SavedAvailabilitySlot,
} from "./QuickAvailabilityPicker";

interface CustomerOnboardingModalProps {
  userId?: string;
  userName?: string;
  isSignedIn: boolean;
  isCustomer: boolean;
}

const SKIP_PATHS = [
  "/health-assessment",
  "/login",
  "/register",
  "/verify-email",
  "/forgot-password",
];

/**
 * Prompts newly signed-in members who haven't completed their Health Assessment
 * or Weekly Availability to fill them in early so trainer booking works smoothly.
 */
export function CustomerOnboardingModal({
  userId,
  userName,
  isSignedIn,
  isCustomer,
}: CustomerOnboardingModalProps) {
  const pathname = usePathname();

  const [open, setOpen] = useState(false);
  const [showAssessmentWizard, setShowAssessmentWizard] = useState(false);
  const [assessmentSuccessMsg, setAssessmentSuccessMsg] = useState<string | null>(null);
  const [assessmentDone, setAssessmentDone] = useState(true);
  const [availabilityCount, setAvailabilityCount] = useState(0);
  const [checkedUserId, setCheckedUserId] = useState<string | null>(null);

  const isSkippedRoute = SKIP_PATHS.some(
    (p) => pathname === p || pathname.startsWith(p + "/")
  );

  useEffect(() => {
    if (!isSignedIn || !isCustomer || !userId) {
      setCheckedUserId(null);
      setOpen(false);
      return;
    }
    if (isSkippedRoute) return;
    if (checkedUserId === userId) return;

    const dismissKey = `omnigym_onboarding_dismissed_${userId}`;
    if (typeof window !== "undefined" && sessionStorage.getItem(dismissKey) === "1") {
      setCheckedUserId(userId);
      return;
    }

    let cancelled = false;

    async function checkOnboardingStatus() {
      try {
        const [assessRes, availRes] = await Promise.all([
          api.get<{ data?: { isCompleted?: boolean } }>("/api/customers/me/assessment").catch(() => null),
          api.get<{ data?: SavedAvailabilitySlot[] }>("/api/customer-availabilities/my-availability").catch(() => null),
        ]);

        if (cancelled) return;

        const hasAssessment = Boolean(assessRes?.data?.isCompleted);
        const slots = Array.isArray(availRes?.data) ? availRes.data : [];

        setAssessmentDone(hasAssessment);
        setAvailabilityCount(slots.length);
        setCheckedUserId(userId ?? null);

        if (!hasAssessment || slots.length === 0) {
          setOpen(true);
        }
      } catch {
        // Silently ignore background onboarding check errors
      }
    }

    checkOnboardingStatus();

    return () => {
      cancelled = true;
    };
  }, [isSignedIn, isCustomer, userId, isSkippedRoute, checkedUserId]);

  const handleDismiss = () => {
    if (userId && typeof window !== "undefined") {
      sessionStorage.setItem(`omnigym_onboarding_dismissed_${userId}`, "1");
    }
    setOpen(false);
  };

  if (!open || isSkippedRoute) return null;

  const allCompleted = assessmentDone && availabilityCount > 0;

  if (showAssessmentWizard) {
    return (
      <div className="fixed inset-0 z-[75] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-xs animate-in fade-in duration-200">
        <div className="max-w-4xl w-full bg-[#090d14] border border-[#1f232b] rounded-2xl shadow-2xl relative max-h-[92vh] overflow-y-auto">
          <div className="sticky top-0 z-10 flex items-center justify-between gap-3 px-5 py-3.5 bg-[#12151b]/95 backdrop-blur-xs border-b border-[#1f232b]">
            <button
              type="button"
              onClick={() => setShowAssessmentWizard(false)}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-300 hover:text-white transition cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Profile Setup</span>
            </button>
            <button
              type="button"
              onClick={() => setShowAssessmentWizard(false)}
              aria-label="Close health assessment"
              className="text-zinc-400 hover:text-white transition cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="p-4 sm:p-6">
            <AssessmentWizard
              onSuccess={() => {
                setAssessmentDone(true);
                setShowAssessmentWizard(false);
                setAssessmentSuccessMsg("Health & Fitness Assessment saved successfully!");
              }}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
      <div className="max-w-lg w-full bg-[#12151b] border border-[#1f232b] rounded-2xl p-5 sm:p-6 shadow-2xl space-y-5 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Close onboarding modal"
          className="absolute top-4 right-4 text-zinc-400 hover:text-white transition cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="flex items-start gap-3.5 pr-6">
          <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">
              Complete Your Training Profile{userName ? `, ${userName}` : ""}
            </h2>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Set up your health baseline and weekly availability once so you can book trainers and get matched without interruptions.
            </p>
          </div>
        </div>

        {assessmentSuccessMsg && (
          <div className="flex items-center gap-2 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-xs font-medium text-emerald-300">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>{assessmentSuccessMsg}</span>
          </div>
        )}

        {/* Step 1: Health Assessment */}
        <div className="rounded-xl border border-[#1f232b] bg-[#0b0d11] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <HeartPulse className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <h3 className="text-xs font-bold text-white">1. Health & Fitness Assessment</h3>
                <p className="text-[11px] text-zinc-400">
                  Height, weight, fitness goals, and injury history.
                </p>
              </div>
            </div>
            {assessmentDone ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                Completed
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400 shrink-0">
                Required
              </span>
            )}
          </div>

          {!assessmentDone && (
            <button
              type="button"
              onClick={() => {
                setAssessmentSuccessMsg(null);
                setShowAssessmentWizard(true);
              }}
              className="w-full py-2.5 px-4 rounded-xl bg-zinc-800/90 hover:bg-zinc-800 border border-zinc-700 text-white font-semibold text-xs transition-all active:scale-[0.98] flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <span>Complete Health Assessment</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Step 2: Weekly Availability */}
        <div className="rounded-xl border border-[#1f232b] bg-[#0b0d11] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <CalendarClock className="w-4 h-4 text-emerald-400 shrink-0" />
              <div>
                <h3 className="text-xs font-bold text-white">2. Weekly Available Hours</h3>
                <p className="text-[11px] text-zinc-400">
                  Used to match your schedule with Personal Trainers.
                </p>
              </div>
            </div>
            {availabilityCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-400 shrink-0">
                <CheckCircle2 className="w-3 h-3" />
                <span className="font-mono">{availabilityCount}</span> slots
              </span>
            ) : (
              <span className="inline-flex items-center rounded-full bg-amber-500/10 border border-amber-500/30 px-2.5 py-0.5 text-[11px] font-semibold text-amber-400 shrink-0">
                Not set
              </span>
            )}
          </div>

          {availabilityCount === 0 && (
            <QuickAvailabilityPicker
              compact
              submitLabel="Save Available Hours"
              onSaved={(slots) => {
                setAvailabilityCount(slots.length);
              }}
            />
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-2 pt-1">
          <button
            type="button"
            onClick={handleDismiss}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all active:scale-[0.98] cursor-pointer ${
              allCompleted
                ? "bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
                : "bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 hover:text-white border border-zinc-700"
            }`}
          >
            {allCompleted ? "Done" : "Remind Me Later"}
          </button>
        </div>
      </div>
    </div>
  );
}
