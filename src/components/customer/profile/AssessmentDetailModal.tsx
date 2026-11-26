"use client";

import React from "react";
import { useRouter } from "next/navigation";
import {
  X,
  HeartPulse,
  Target,
  Activity,
  AlertTriangle,
  Edit2,
  Calendar,
} from "lucide-react";

interface AssessmentDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  assessment: any;
  latestBodyMetric?: any;
}

export default function AssessmentDetailModal({
  isOpen,
  onClose,
  assessment,
  latestBodyMetric,
}: AssessmentDetailModalProps) {
  const router = useRouter();

  // Lock scroll background when modal is open
  React.useEffect(() => {
    if (isOpen) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow || "unset";
      };
    }
  }, [isOpen]);

  if (!isOpen || !assessment) return null;

  const medical = assessment.medicalHistory || {};
  const goals = assessment.fitnessGoals || {};
  const lifestyle = assessment.lifestyleHabits || {};
  const metrics = latestBodyMetric || assessment.bodyMetrics || {};

  const heightCm = metrics.heightCm;
  const weightKg = metrics.weightKg;
  let bmi = metrics.bmi ? Number(metrics.bmi) : null;
  if (!bmi && heightCm && weightKg) {
    const heightM = heightCm / 100;
    if (heightM > 0) {
      bmi = Math.round((weightKg / (heightM * heightM)) * 10) / 10;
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/75 backdrop-blur-sm transition-opacity"
        onClick={onClose}
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-2xl rounded-xl border border-white/[0.08] bg-[#111622] text-zinc-100 shadow-2xl overflow-hidden animate-scale-up">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4 bg-[#111622]">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-500/10 text-emerald-400">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-white">
                Initial Physical Assessment Profile
              </h3>
              {submittedDate && (
                <div className="flex items-center gap-1.5 text-xs text-zinc-400 mt-0.5">
                  <Calendar className="h-3 w-3 text-zinc-500" />
                  <span>Recorded on: {submittedDate}</span>
                </div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body content */}
        <div className="max-h-[70vh] overflow-y-auto p-6 space-y-4">
          {/* Group 1: Medical History */}
          <div className="rounded-lg border border-white/[0.08] bg-[#090d14] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-rose-400">
              <HeartPulse className="h-4 w-4" />
              <span>Medical History & Injuries</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Cardiovascular:</span>
                <span
                  className={`font-semibold ${
                    medical.hasCardiovascularIssues ? "text-rose-400" : "text-zinc-200"
                  }`}
                >
                  {medical.hasCardiovascularIssues ? "History of heart condition" : "Normal"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Respiratory / Asthma:</span>
                <span
                  className={`font-semibold ${
                    medical.hasAsthmaOrRespiratory ? "text-amber-400" : "text-zinc-200"
                  }`}
                >
                  {medical.hasAsthmaOrRespiratory ? "Asthma / Shortness of breath" : "Normal"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Blood Pressure:</span>
                <span className="font-semibold text-zinc-200">
                  {medical.bloodPressure === "NORMAL"
                    ? "Normal"
                    : medical.bloodPressure === "HIGH"
                    ? "High Blood Pressure"
                    : "Low Blood Pressure"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Bones & Joints:</span>
                <span
                  className={`font-semibold ${
                    medical.hasSpineOrJointInjuries ? "text-amber-400" : "text-zinc-200"
                  }`}
                >
                  {medical.hasSpineOrJointInjuries ? "History of injury" : "Healthy"}
                </span>
              </div>
            </div>

            {medical.hasSpineOrJointInjuries && medical.injuryDetails && (
              <div className="rounded-lg bg-[#111622] border border-white/[0.06] p-2.5 text-xs text-zinc-300">
                <span className="font-medium text-amber-300">Injury details:</span>{" "}
                {medical.injuryDetails}
              </div>
            )}

            {medical.hasSevereInjury && (
              <div className="flex items-center gap-2 rounded-lg border border-rose-500/20 bg-rose-500/10 p-2 text-xs text-rose-300">
                <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
                <span>Severe injury warning: Limit heavy spinal loading exercises.</span>
              </div>
            )}
          </div>

          {/* Group 2: Goals & Metrics */}
          <div className="rounded-lg border border-white/[0.08] bg-[#090d14] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-emerald-400">
              <Target className="h-4 w-4" />
              <span>Fitness Goals & Body Metrics</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Primary Goal:</span>
                <span className="font-semibold text-emerald-400">
                  {goals.primaryGoal === "Fat Loss"
                    ? "Fat Loss & Toning"
                    : goals.primaryGoal === "Muscle Hypertrophy"
                    ? "Muscle Hypertrophy & Sculpting"
                    : goals.primaryGoal === "Strength"
                    ? "Strength Development"
                    : goals.primaryGoal === "Endurance"
                    ? "Cardio & Endurance"
                    : goals.primaryGoal === "Rehabilitation"
                    ? "Posture & Joint Rehabilitation"
                    : goals.primaryGoal || "Not selected"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Target Weight:</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {goals.targetWeightKg ? `${goals.targetWeightKg} kg` : "Not set"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Height:</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {heightCm ? `${heightCm} cm` : "Not recorded"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Current Weight:</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {weightKg ? `${weightKg} kg` : "Not recorded"}{" "}
                  {bmi && (
                    <span className="font-normal text-zinc-400 tabular-nums">
                      (BMI: {bmi} — {getBmiCategory(bmi)})
                    </span>
                  )}
                </span>
              </div>
            </div>
          </div>

          {/* Group 3: Lifestyle Habits */}
          <div className="rounded-lg border border-white/[0.08] bg-[#090d14] p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-indigo-400">
              <Activity className="h-4 w-4" />
              <span>Lifestyle & Daily Activity</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Activity Level:</span>
                <span className="font-semibold text-zinc-200">
                  {lifestyle.activityLevel === "SEDENTARY"
                    ? "Sedentary (Mostly sitting)"
                    : lifestyle.activityLevel === "LIGHT"
                    ? "Lightly active (1-2 times/week)"
                    : lifestyle.activityLevel === "MODERATE"
                    ? "Moderately active (3-5 times/week)"
                    : "Very active (Daily training)"}
                </span>
              </div>

              <div className="flex justify-between border-b border-white/[0.05] pb-1.5">
                <span className="text-zinc-400">Sleep per night:</span>
                <span className="font-semibold text-zinc-200 tabular-nums">
                  {lifestyle.sleepHoursPerNight ? `${lifestyle.sleepHoursPerNight} hours` : "7 hours"}
                </span>
              </div>
            </div>

            {lifestyle.dietaryHabit && (
              <div className="rounded-lg bg-[#111622] border border-white/[0.06] p-2.5 text-xs text-zinc-300">
                <span className="font-medium text-zinc-400">Dietary habits:</span>{" "}
                {lifestyle.dietaryHabit}
              </div>
            )}
          </div>
        </div>

        {/* Footer actions */}
        <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-2.5 border-t border-white/[0.08] bg-[#111622] px-4 sm:px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 rounded-lg border border-white/[0.08] bg-[#090d14] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white transition-colors cursor-pointer whitespace-nowrap"
          >
            Close
          </button>

          <button
            type="button"
            onClick={() => {
              onClose();
              router.push("/health-assessment");
            }}
            className="w-full sm:w-auto min-h-[44px] sm:min-h-0 flex items-center justify-center gap-1.5 rounded-lg bg-zinc-100 hover:bg-white px-5 py-2 text-xs font-semibold text-zinc-950 transition-colors shadow-xs cursor-pointer whitespace-nowrap"
          >
            <Edit2 className="h-3.5 w-3.5 shrink-0" />
            Retake Assessment
          </button>
        </div>
      </div>
    </div>
  );
}
