"use client";

import React, { useMemo } from "react";
import {
  HeartPulse,
  Target,
  Activity,
  AlertTriangle,
  Edit2,
} from "lucide-react";
import { AssessmentFormData } from "../types";

interface AssessmentSummaryStepProps {
  formData: AssessmentFormData;
  onEditStep: (stepIndex: number) => void;
}

export default function AssessmentSummaryStep({
  formData,
  onEditStep,
}: AssessmentSummaryStepProps) {
  const { medicalHistory, fitnessGoals, lifestyleHabits, bodyMetrics } = formData;

  const bmi = useMemo(() => {
    if (!bodyMetrics.heightCm || !bodyMetrics.weightKg) return null;
    const heightM = bodyMetrics.heightCm / 100;
    if (heightM <= 0) return null;
    return Math.round((bodyMetrics.weightKg / (heightM * heightM)) * 10) / 10;
  }, [bodyMetrics.heightCm, bodyMetrics.weightKg]);

  const bmiClassification = useMemo(() => {
    if (!bmi) return "";
    if (bmi < 18.5) return "Underweight";
    if (bmi <= 24.9) return "Normal";
    if (bmi <= 29.9) return "Overweight";
    return "Obese";
  }, [bmi]);

  // Gastrointestinal / Digestive text formatted inline (comma-separated)
  const digestiveDisplay = useMemo(() => {
    const list = medicalHistory.digestiveConditions || [];
    const isNormal = list.every(
      (d) => d === "No digestive conditions" || d === "Không có bệnh lý tiêu hóa"
    );
    if (isNormal || list.length === 0) return "Normal";

    const formattedList = list.map((item) =>
      item === "Other" && medicalHistory.digestiveDetails
        ? `Other, ${medicalHistory.digestiveDetails}`
        : item
    );
    const baseText = formattedList.join(", ");

    if (
      medicalHistory.digestiveDetails &&
      !list.includes("Other") &&
      !baseText.includes(medicalHistory.digestiveDetails)
    ) {
      return `${baseText}, ${medicalHistory.digestiveDetails}`;
    }
    return baseText;
  }, [medicalHistory.digestiveConditions, medicalHistory.digestiveDetails]);

  // Food allergies text formatted inline (comma-separated)
  const allergiesDisplay = useMemo(() => {
    const list = lifestyleHabits.allergies || [];
    const isNone = list.every(
      (a) => a === "No food allergies" || a === "Không dị ứng thực phẩm"
    );
    if (isNone || list.length === 0) return "No allergies";

    const formattedList = list.map((item) =>
      item === "Other" && lifestyleHabits.allergiesOther
        ? `Other, ${lifestyleHabits.allergiesOther}`
        : item
    );
    const baseText = formattedList.join(", ");

    if (
      lifestyleHabits.allergiesOther &&
      !list.includes("Other") &&
      !baseText.includes(lifestyleHabits.allergiesOther)
    ) {
      return `${baseText}, ${lifestyleHabits.allergiesOther}`;
    }
    return baseText;
  }, [lifestyleHabits.allergies, lifestyleHabits.allergiesOther]);

  // Dietary regimen text formatted inline (comma-separated)
  const dietaryDisplay = useMemo(() => {
    const habit = lifestyleHabits.dietaryHabit || "Standard / Balanced";
    if (habit === "Other") {
      return lifestyleHabits.dietaryNotes
        ? `Other, ${lifestyleHabits.dietaryNotes}`
        : "Other";
    }
    return lifestyleHabits.dietaryNotes
      ? `${habit}, ${lifestyleHabits.dietaryNotes}`
      : habit;
  }, [lifestyleHabits.dietaryHabit, lifestyleHabits.dietaryNotes]);

  return (
    <div className="space-y-4">
      {/* Block 1: Medical History */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2.5">
            <HeartPulse className="h-4 w-4 text-rose-400" />
            <h4 className="text-sm font-semibold text-zinc-100">
              1. Medical History & Injuries
            </h4>
          </div>
          <button
            type="button"
            onClick={() => onEditStep(0)}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#090d14] px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            <Edit2 className="h-3 w-3" />
            Edit
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xs">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Cardiovascular & Circulatory:</span>
            <span
              className={`font-medium ${
                medicalHistory.hasCardiovascularIssues
                  ? "text-rose-400"
                  : "text-zinc-200"
              }`}
            >
              {medicalHistory.hasCardiovascularIssues
                ? "Has heart condition history"
                : "Normal"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Respiratory / Asthma:</span>
            <span
              className={`font-medium ${
                medicalHistory.hasAsthmaOrRespiratory
                  ? "text-amber-400"
                  : "text-zinc-200"
              }`}
            >
              {medicalHistory.hasAsthmaOrRespiratory
                ? "Has asthma / breathing difficulty"
                : "Normal"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Typical Blood Pressure:</span>
            <span
              className={`font-medium ${
                medicalHistory.bloodPressure === "NORMAL"
                  ? "text-zinc-200"
                  : medicalHistory.bloodPressure === "HIGH"
                  ? "text-rose-400"
                  : "text-amber-400"
              }`}
            >
              {medicalHistory.bloodPressure === "NORMAL"
                ? "Normal"
                : medicalHistory.bloodPressure === "HIGH"
                ? "High Blood Pressure"
                : "Low Blood Pressure"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Musculoskeletal / Joints:</span>
            <span
              className={`font-medium ${
                medicalHistory.hasSpineOrJointInjuries
                  ? "text-amber-400"
                  : "text-zinc-200"
              }`}
            >
              {medicalHistory.hasSpineOrJointInjuries
                ? medicalHistory.injuryDetails
                  ? `Has injury history, ${medicalHistory.injuryDetails}`
                  : "Has injury history"
                : "Healthy"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2 sm:col-span-2">
            <span className="text-zinc-400">Gastrointestinal / Digestion:</span>
            <span
              className={`font-medium ${
                medicalHistory.digestiveConditions?.some(
                  (d) => d !== "No digestive conditions" && d !== "Không có bệnh lý tiêu hóa"
                )
                  ? "text-amber-400"
                  : "text-zinc-200"
              }`}
            >
              {digestiveDisplay}
            </span>
          </div>
        </div>

        {medicalHistory.hasSevereInjury && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>
              <strong>Severe Injury Warning:</strong> The system will automatically exclude exercises placing heavy axial load on the spine (Heavy Squats/Deadlifts).
            </span>
          </div>
        )}
      </div>

      {/* Block 2: Fitness Goals & Baseline Metrics */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2.5">
            <Target className="h-4 w-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-zinc-100">
              2. Fitness Goals & Baseline Metrics
            </h4>
          </div>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#090d14] px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            <Edit2 className="h-3 w-3" />
            Edit
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xs">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Primary Goal:</span>
            <span className="font-semibold text-emerald-400">
              {fitnessGoals.primaryGoal === "Fat Loss"
                ? "Fat Loss & Toning"
                : fitnessGoals.primaryGoal === "Muscle Hypertrophy"
                ? "Muscle Hypertrophy & Physique"
                : fitnessGoals.primaryGoal === "Strength"
                ? "Strength & Power"
                : fitnessGoals.primaryGoal === "Endurance"
                ? "Cardiovascular & Stamina"
                : fitnessGoals.primaryGoal === "Rehabilitation"
                ? "Rehabilitation & Posture"
                : fitnessGoals.primaryGoal}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Target Weight:</span>
            <span className="font-medium text-zinc-200 tabular-nums">
              {fitnessGoals.targetWeightKg
                ? `${fitnessGoals.targetWeightKg} kg`
                : "Not specified"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2 sm:border-b-0 sm:pb-0">
            <span className="text-zinc-400">Height:</span>
            <span className="font-medium text-zinc-200 tabular-nums">
              {bodyMetrics.heightCm} cm
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Current Weight:</span>
            <span className="font-medium text-zinc-200 tabular-nums">
              {bodyMetrics.weightKg} kg{" "}
              {bmi && (
                <span className="text-zinc-400 font-normal">
                  (BMI: <strong className="text-zinc-200 tabular-nums">{bmi}</strong> — {bmiClassification})
                </span>
              )}
            </span>
          </div>
        </div>
      </div>

      {/* Block 3: Lifestyle Habits */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2.5">
            <Activity className="h-4 w-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-zinc-100">
              3. Lifestyle Habits & Activity
            </h4>
          </div>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#090d14] px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            <Edit2 className="h-3 w-3" />
            Edit
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xs">
          {/* Dietary Regimen */}
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2 sm:col-span-2">
            <span className="text-zinc-400">Dietary Regimen:</span>
            <span className="font-semibold text-emerald-400">
              {dietaryDisplay}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Activity Level:</span>
            <span className="font-medium text-zinc-200">
              {lifestyleHabits.activityLevel === "SEDENTARY"
                ? "Sedentary (Mostly sitting)"
                : lifestyleHabits.activityLevel === "LIGHT"
                ? "Light activity (1-2 sessions/week)"
                : lifestyleHabits.activityLevel === "MODERATE"
                ? "Moderate (3-5 sessions/week)"
                : "Very active (Daily)"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Sleep Duration:</span>
            <span className="font-medium text-zinc-200 tabular-nums">
              {lifestyleHabits.sleepHoursPerNight} hrs / night
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Daily Meals:</span>
            <span className="font-medium text-emerald-400 tabular-nums">
              {lifestyleHabits.mealsPerDay} meals / day
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Daily Budget:</span>
            <span className="font-medium text-amber-300">
              {lifestyleHabits.dailyBudget}
            </span>
          </div>

          {/* Food Allergies */}
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2 sm:col-span-2">
            <span className="text-zinc-400">Food Allergies:</span>
            <span
              className={`font-medium ${
                lifestyleHabits.allergies?.some(
                  (a) => a !== "No food allergies" && a !== "Không dị ứng thực phẩm"
                )
                  ? "text-rose-400"
                  : "text-zinc-200"
              }`}
            >
              {allergiesDisplay}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
