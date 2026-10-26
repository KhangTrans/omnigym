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
    if (bmi < 18.5) return "Thiếu cân";
    if (bmi <= 24.9) return "Cân đối";
    if (bmi <= 29.9) return "Thừa cân";
    return "Béo phì";
  }, [bmi]);

  return (
    <div className="space-y-4">
      {/* Khối 1: Tiền sử y tế */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2.5">
            <HeartPulse className="h-4 w-4 text-rose-400" />
            <h4 className="text-sm font-semibold text-zinc-100">
              1. Tiền sử bệnh lý & Chấn thương
            </h4>
          </div>
          <button
            type="button"
            onClick={() => onEditStep(0)}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#090d14] px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            <Edit2 className="h-3 w-3" />
            Chỉnh sửa
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xs">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Tim mạch & tuần hoàn:</span>
            <span
              className={`font-medium ${
                medicalHistory.hasCardiovascularIssues
                  ? "text-rose-400"
                  : "text-zinc-200"
              }`}
            >
              {medicalHistory.hasCardiovascularIssues
                ? "Có tiền sử bệnh tim"
                : "Bình thường"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Hô hấp / Hen suyễn:</span>
            <span
              className={`font-medium ${
                medicalHistory.hasAsthmaOrRespiratory
                  ? "text-amber-400"
                  : "text-zinc-200"
              }`}
            >
              {medicalHistory.hasAsthmaOrRespiratory
                ? "Có hen / khó thở"
                : "Bình thường"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Huyết áp thường ngày:</span>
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
                ? "Bình thường"
                : medicalHistory.bloodPressure === "HIGH"
                ? "Huyết áp cao"
                : "Huyết áp thấp"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Cơ xương khớp:</span>
            <span
              className={`font-medium ${
                medicalHistory.hasSpineOrJointInjuries
                  ? "text-amber-400"
                  : "text-zinc-200"
              }`}
            >
              {medicalHistory.hasSpineOrJointInjuries
                ? "Có tiền sử chấn thương"
                : "Khỏe mạnh"}
            </span>
          </div>
        </div>

        {medicalHistory.hasSpineOrJointInjuries && medicalHistory.injuryDetails && (
          <div className="mt-3 rounded-xl bg-[#090d14] border border-white/[0.08] px-3.5 py-2 text-xs text-zinc-300">
            <span className="font-medium text-amber-300">Vị trí chấn thương:</span>{" "}
            {medicalHistory.injuryDetails}
          </div>
        )}

        {medicalHistory.hasSevereInjury && (
          <div className="mt-3 flex items-center gap-2 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs text-rose-300">
            <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400" />
            <span>
              <strong>Cảnh báo chấn thương nặng:</strong> Hệ thống sẽ tự động loại bỏ các bài tập dồn lực lên cột sống (Squat/Deadlift nặng).
            </span>
          </div>
        )}
      </div>

      {/* Khối 2: Mục tiêu thể hình & Chỉ số thể trạng */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2.5">
            <Target className="h-4 w-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-zinc-100">
              2. Mục tiêu thể chất & Chỉ số ban đầu
            </h4>
          </div>
          <button
            type="button"
            onClick={() => onEditStep(1)}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#090d14] px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            <Edit2 className="h-3 w-3" />
            Chỉnh sửa
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xs">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Mục tiêu trọng tâm:</span>
            <span className="font-semibold text-emerald-400">
              {fitnessGoals.primaryGoal === "Fat Loss"
                ? "Giảm mỡ & Thon gọn"
                : fitnessGoals.primaryGoal === "Muscle Hypertrophy"
                ? "Tăng cơ & Cải thiện vóc dáng"
                : fitnessGoals.primaryGoal === "Strength"
                ? "Phát triển sức mạnh"
                : fitnessGoals.primaryGoal === "Endurance"
                ? "Sức bền & Tim mạch"
                : fitnessGoals.primaryGoal === "Rehabilitation"
                ? "Phục hồi chức năng & Tư thế"
                : fitnessGoals.primaryGoal}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Cân nặng mục tiêu:</span>
            <span className="font-medium text-zinc-200 tabular-nums">
              {fitnessGoals.targetWeightKg
                ? `${fitnessGoals.targetWeightKg} kg`
                : "Chưa đặt cụ thể"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2 sm:border-b-0 sm:pb-0">
            <span className="text-zinc-400">Chiều cao:</span>
            <span className="font-medium text-zinc-200 tabular-nums">
              {bodyMetrics.heightCm} cm
            </span>
          </div>

          <div className="flex items-center justify-between">
            <span className="text-zinc-400">Cân nặng hiện tại:</span>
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

      {/* Khối 3: Thói quen sinh hoạt */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-4 flex items-center justify-between border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2.5">
            <Activity className="h-4 w-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-zinc-100">
              3. Thói quen sinh hoạt & Vận động
            </h4>
          </div>
          <button
            type="button"
            onClick={() => onEditStep(2)}
            className="flex items-center gap-1.5 rounded-xl border border-white/[0.08] bg-[#090d14] px-2.5 py-1 text-xs font-medium text-zinc-300 transition hover:bg-white/[0.05] hover:text-white cursor-pointer"
          >
            <Edit2 className="h-3 w-3" />
            Chỉnh sửa
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-6 text-xs">
          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Mức độ vận động:</span>
            <span className="font-medium text-zinc-200">
              {lifestyleHabits.activityLevel === "SEDENTARY"
                ? "Ít vận động (Ngồi nhiều)"
                : lifestyleHabits.activityLevel === "LIGHT"
                ? "Vận động nhẹ (1-2 buổi/tuần)"
                : lifestyleHabits.activityLevel === "MODERATE"
                ? "Vừa phải (3-5 buổi/tuần)"
                : "Rất năng động (Hằng ngày)"}
            </span>
          </div>

          <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
            <span className="text-zinc-400">Thời lượng ngủ:</span>
            <span className="font-medium text-zinc-200 tabular-nums">
              {lifestyleHabits.sleepHoursPerNight} giờ / đêm
            </span>
          </div>
        </div>

        {lifestyleHabits.dietaryHabit && (
          <div className="mt-3 rounded-xl bg-[#090d14] border border-white/[0.08] px-3.5 py-2 text-xs text-zinc-300">
            <span className="font-medium text-zinc-400">Thói quen ăn uống:</span>{" "}
            {lifestyleHabits.dietaryHabit}
          </div>
        )}
      </div>
    </div>
  );
}
