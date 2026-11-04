"use client";

import React, { useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  Activity,
  AlertCircle,
  Calendar,
  CheckCircle2,
  ShieldAlert,
  Target,
  X,
} from "lucide-react";
import { Avatar } from "@/components/ops/kit";

const emptySubscribe = () => () => {};

interface TrainerAssessmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  customerName: string;
  avatarUrl?: string | null;
  assessment: any;
}

export function TrainerAssessmentDetailModal({
  isOpen,
  onClose,
  customerName,
  avatarUrl,
  assessment,
}: TrainerAssessmentDetailModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  React.useEffect(() => {
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen]);

  if (!isOpen || !assessment || !isClient) return null;

  const medical = assessment.medicalHistory || assessment.medical || {};
  const goals = assessment.fitnessGoals || assessment.goals || {};
  const lifestyle = assessment.lifestyleHabits || assessment.lifestyle || {};
  const metrics = assessment.bodyMetrics || {};

  const heightCm = metrics.heightCm;
  const weightKg = metrics.weightKg;
  let bmi: number | null = null;
  if (heightCm && weightKg) {
    const h = heightCm / 100;
    if (h > 0) {
      bmi = Math.round((weightKg / (h * h)) * 10) / 10;
    }
  }

  const getBmiCategory = (val: number | null) => {
    if (!val) return "";
    if (val < 18.5) return "Underweight";
    if (val <= 24.9) return "Normal";
    if (val <= 29.9) return "Overweight";
    return "Obese";
  };

  const submittedDate = assessment.submittedAt
    ? new Date(assessment.submittedAt).toLocaleDateString("en-US")
    : null;

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-2xl border border-white/[0.08] bg-[#111622] text-zinc-100 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col my-auto text-left"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 sm:px-6 py-4 bg-[#111622] shrink-0">
          <div className="flex items-center gap-3">
            <Avatar
              name={customerName}
              src={avatarUrl}
              className="size-10 text-xs border border-white/[0.08] shrink-0"
            />
            <div>
              <h3 className="text-base font-bold text-white">Initial Health & Fitness Assessment</h3>
              <p className="text-xs text-zinc-400">
                Client: <strong className="text-emerald-400">{customerName}</strong>
                {submittedDate && ` · Recorded on ${submittedDate}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="overflow-y-auto px-5 sm:px-6 py-5 space-y-4">
          {/* 1. Medical conditions & safety notices */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
              <ShieldAlert className="h-4 w-4" />
              <span>Medical History & Injury Warnings</span>
            </div>
            <div className="space-y-2 text-xs">
              <div className="flex items-start justify-between gap-3 border-b border-zinc-800/40 pb-2">
                <span className="text-zinc-400">Injuries / Musculoskeletal Issues:</span>
                <span className="font-semibold text-right text-zinc-200">
                  {medical.hasSevereInjury || medical.hasSpineOrJointInjuries ? (
                    <span className="text-rose-400 flex items-center gap-1 justify-end">
                      <AlertCircle className="size-3.5 shrink-0" />
                      {medical.injuryDetails || "Yes (Check training modifications)"}
                    </span>
                  ) : (
                    <span className="text-emerald-400 flex items-center gap-1 justify-end">
                      <CheckCircle2 className="size-3.5" /> None
                    </span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2">
                <span className="text-zinc-400">Cardiovascular History:</span>
                <span className="font-semibold text-zinc-200">
                  {medical.hasCardiovascularIssues ? (
                    <span className="text-rose-400">Yes</span>
                  ) : (
                    <span className="text-emerald-400">No</span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between border-b border-zinc-800/40 pb-2">
                <span className="text-zinc-400">Respiratory / Asthma:</span>
                <span className="font-semibold text-zinc-200">
                  {medical.hasAsthmaOrRespiratory || medical.hasAsthmaOrBreathingIssues ? (
                    <span className="text-amber-400">Yes</span>
                  ) : (
                    <span className="text-emerald-400">No</span>
                  )}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-zinc-400">Blood Pressure:</span>
                <span className="font-semibold text-zinc-200">
                  {medical.bloodPressure === "HIGH"
                    ? "High Blood Pressure"
                    : medical.bloodPressure === "LOW"
                    ? "Low Blood Pressure"
                    : "Normal"}
                </span>
              </div>
            </div>
          </div>

          {/* 2. Fitness Goals */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Target className="h-4 w-4" />
              <span>Training Goals</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Primary Goal:</span>
                <span className="font-semibold text-zinc-200">
                  {goals.primaryGoal || "General Fitness"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Target Weight:</span>
                <span className="font-semibold text-zinc-200">
                  {goals.targetWeightKg ? `${goals.targetWeightKg} kg` : "Not specified"}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Lifestyle */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Activity className="h-4 w-4" />
              <span>Lifestyle Habits</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Activity Level:</span>
                <span className="font-semibold text-zinc-200">
                  {lifestyle.activityLevel === "SEDENTARY"
                    ? "Sedentary (Desk bound)"
                    : lifestyle.activityLevel === "LIGHT"
                    ? "Light (1-2 days/week)"
                    : lifestyle.activityLevel === "MODERATE"
                    ? "Moderate (3-5 days/week)"
                    : lifestyle.activityLevel === "VERY_ACTIVE"
                    ? "Very Active (Daily)"
                    : lifestyle.activityLevel || "Moderate"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Sleep per Night:</span>
                <span className="font-semibold text-zinc-200">
                  {lifestyle.sleepHoursPerNight ? `${lifestyle.sleepHoursPerNight} hrs` : "7 hrs"}
                </span>
              </div>
            </div>
            {(lifestyle.dietaryHabit || lifestyle.dietType) && (
              <div className="rounded-lg bg-zinc-800/50 p-2.5 text-xs text-zinc-300">
                <span className="font-bold text-zinc-400">Dietary Habits:</span> {lifestyle.dietaryHabit || lifestyle.dietType}
              </div>
            )}
          </div>

          {/* 4. Baseline anthropometrics */}
          {heightCm && weightKg && (
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <Calendar className="h-4 w-4" />
                <span>Initial Baseline Metrics</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">Height</p>
                  <p className="text-sm font-bold text-white mt-0.5">{heightCm} cm</p>
                </div>
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">Initial Weight</p>
                  <p className="text-sm font-bold text-white mt-0.5">{weightKg} kg</p>
                </div>
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">Est. BMI</p>
                  <p className="text-sm font-bold text-emerald-400 mt-0.5">{bmi || "--"} ({getBmiCategory(bmi)})</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-white/[0.08] bg-[#111622] px-5 sm:px-6 py-3.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/[0.08] bg-[#090d14] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
