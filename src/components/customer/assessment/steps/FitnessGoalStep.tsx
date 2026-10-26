"use client";

import React, { useMemo } from "react";
import {
  Target,
  Flame,
  Dumbbell,
  Zap,
  HeartPulse,
  Sparkles,
  Scale,
  Ruler,
  CheckCircle2,
} from "lucide-react";
import { FitnessGoalsData, BodyMetricsData } from "../types";

interface FitnessGoalStepProps {
  goals: FitnessGoalsData;
  bodyMetrics: BodyMetricsData;
  onGoalsChange: (goals: FitnessGoalsData) => void;
  onBodyMetricsChange: (metrics: BodyMetricsData) => void;
}

const FITNESS_GOALS = [
  {
    id: "Fat Loss",
    title: "Giảm mỡ & Thon gọn",
    subtitle: "Fat Loss & Conditioning",
    desc: "Đốt mỡ thừa, siết eo thon gọn, kết hợp kháng lực nhẹ và cardio tối ưu calo.",
    icon: Flame,
    color: "from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400",
  },
  {
    id: "Muscle Hypertrophy",
    title: "Tăng cơ & Cải thiện vóc dáng",
    subtitle: "Muscle Hypertrophy",
    desc: "Tối ưu hóa phì đại cơ bắp, săn chắc thể hình, tăng khối lượng cơ nạc toàn thân.",
    icon: Dumbbell,
    color: "from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-400",
  },
  {
    id: "Strength",
    title: "Phát triển sức mạnh",
    subtitle: "Strength & Power",
    desc: "Nâng cao mức tạ tối đa, tăng cường độ chịu tải của xương và mật độ sợi cơ.",
    icon: Zap,
    color: "from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-400",
  },
  {
    id: "Endurance",
    title: "Sức bền & Tim mạch",
    subtitle: "Cardiovascular & Stamina",
    desc: "Tăng dung tích phổi, tim khỏe mạnh, rèn luyện độ bền dẻo dai hàng ngày.",
    icon: HeartPulse,
    color: "from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400",
  },
  {
    id: "Rehabilitation",
    title: "Phục hồi & Cải thiện tư thế",
    subtitle: "Rehabilitation & Posture",
    desc: "Điều chỉnh gù lưng, tăng độ linh hoạt khớp và hồi phục an toàn sau chấn thương.",
    icon: Sparkles,
    color: "from-cyan-500/20 to-sky-500/10 border-cyan-500/30 text-cyan-400",
  },
];

export default function FitnessGoalStep({
  goals,
  bodyMetrics,
  onGoalsChange,
  onBodyMetricsChange,
}: FitnessGoalStepProps) {
  // Tính toán BMI tức thời để phản hồi trực quan
  const calculatedBmi = useMemo(() => {
    if (!bodyMetrics.heightCm || !bodyMetrics.weightKg) return null;
    const heightM = bodyMetrics.heightCm / 100;
    if (heightM <= 0) return null;
    const bmiVal = bodyMetrics.weightKg / (heightM * heightM);
    return Math.round(bmiVal * 10) / 10;
  }, [bodyMetrics.heightCm, bodyMetrics.weightKg]);

  const bmiClassification = useMemo(() => {
    if (!calculatedBmi) return null;
    if (calculatedBmi < 18.5) {
      return { text: "Thể trạng gầy (Thiếu cân)", color: "text-sky-400 bg-sky-500/10 border-sky-500/30" };
    }
    if (calculatedBmi <= 24.9) {
      return { text: "Thể trạng chuẩn (Cân đối)", color: "text-emerald-400 bg-emerald-500/10 border-emerald-500/30" };
    }
    if (calculatedBmi <= 29.9) {
      return { text: "Thừa cân (Nên ưu tiên giảm mỡ)", color: "text-amber-400 bg-amber-500/10 border-amber-500/30" };
    }
    return { text: "Béo phì (Cần lộ trình đặc biệt)", color: "text-rose-400 bg-rose-500/10 border-rose-500/30" };
  }, [calculatedBmi]);

  // Gợi ý tương thích giữa Mục tiêu thể hình và Cân nặng kỳ vọng (Soft Validation)
  const targetWeightHint = useMemo(() => {
    if (!goals.targetWeightKg || !bodyMetrics.weightKg) return null;
    const diff = goals.targetWeightKg - bodyMetrics.weightKg;

    if (goals.primaryGoal === "Fat Loss" && diff > 0) {
      return {
        text: `Gợi ý: Bạn đang chọn mục tiêu Giảm mỡ nhưng cân nặng kỳ vọng (${goals.targetWeightKg} kg) lại cao hơn cân nặng hiện tại (${bodyMetrics.weightKg} kg). Hãy chắc chắn bạn đã nhập đúng số đo nhé.`,
        color: "text-amber-400 bg-amber-500/10 border-amber-500/30",
      };
    }

    if (goals.primaryGoal === "Muscle Hypertrophy" && diff < -3) {
      return {
        text: `Gợi ý: Mục tiêu Tăng cơ thường đi kèm việc duy trì hoặc tăng nhẹ thể trọng để tích lũy khối lượng cơ nạc.`,
        color: "text-sky-400 bg-sky-500/10 border-sky-500/30",
      };
    }

    return null;
  }, [goals.primaryGoal, goals.targetWeightKg, bodyMetrics.weightKg]);

  return (
    <div className="space-y-6">
      {/* 1. Chọn mục tiêu chính */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Target className="h-5 w-5 text-emerald-400" />
          <h3 className="text-base font-semibold text-zinc-100">
            1. Mục tiêu thể hình ưu tiên hàng đầu của bạn
          </h3>
        </div>
        <p className="text-xs text-zinc-400">
          Hãy chọn 1 mục tiêu cốt lõi mà bạn mong muốn đạt được nhất trong thời gian tới:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {FITNESS_GOALS.map((goal) => {
            const isSelected = goals.primaryGoal === goal.id;
            const IconComponent = goal.icon;
            return (
              <button
                key={goal.id}
                type="button"
                onClick={() => onGoalsChange({ ...goals, primaryGoal: goal.id })}
                className={`relative flex items-start gap-4 rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? "border-emerald-400 bg-white/[0.05]"
                    : "border-white/[0.08] bg-[#090d14] hover:border-white/20"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border bg-white/[0.04] border-white/[0.08] text-emerald-400`}
                >
                  <IconComponent className="h-5 w-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-zinc-100">
                      {goal.title}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                  </div>
                  <span className="block text-xs font-medium text-emerald-400/80">
                    {goal.subtitle}
                  </span>
                  <p className="mt-1 text-xs leading-relaxed text-zinc-400 line-clamp-2">
                    {goal.desc}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Chỉ số chiều cao, cân nặng hiện tại & Cân nặng kỳ vọng */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <h3 className="mb-1 text-sm font-semibold text-zinc-100">
          2. Chỉ số cơ thể hiện tại & Cân nặng kỳ vọng
        </h3>
        <p className="mb-4 text-xs text-zinc-400">
          Các chỉ số này là mốc chuẩn (baseline) để theo dõi tiến trình thay đổi của cơ thể qua từng tuần:
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Chiều cao */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
              <Ruler className="h-3.5 w-3.5 text-sky-400" />
              Chiều cao hiện tại (cm) <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="heightCmInput"
                type="number"
                min={50}
                max={250}
                step={0.5}
                value={bodyMetrics.heightCm || ""}
                onChange={(e) =>
                  onBodyMetricsChange({
                    ...bodyMetrics,
                    heightCm: Number(e.target.value) || 0,
                  })
                }
                placeholder="170"
                className="w-full rounded-xl border border-white/[0.08] bg-[#090d14] pl-3.5 pr-10 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-white/25 tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="pointer-events-none absolute right-3 top-2.5 text-xs text-zinc-400">
                cm
              </span>
            </div>
          </div>

          {/* Cân nặng */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
              <Scale className="h-3.5 w-3.5 text-emerald-400" />
              Cân nặng hiện tại (kg) <span className="text-rose-400">*</span>
            </label>
            <div className="relative">
              <input
                id="weightKgInput"
                type="number"
                min={20}
                max={300}
                step={0.5}
                value={bodyMetrics.weightKg || ""}
                onChange={(e) =>
                  onBodyMetricsChange({
                    ...bodyMetrics,
                    weightKg: Number(e.target.value) || 0,
                  })
                }
                placeholder="65"
                className="w-full rounded-xl border border-white/[0.08] bg-[#090d14] pl-3.5 pr-10 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-white/25 tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="pointer-events-none absolute right-3 top-2.5 text-xs text-zinc-400">
                kg
              </span>
            </div>
          </div>

          {/* Cân nặng mục tiêu */}
          <div className="space-y-1.5">
            <label className="flex items-center gap-1.5 text-xs font-medium text-zinc-300">
              <Target className="h-3.5 w-3.5 text-amber-400" />
              Cân nặng mục tiêu (kg)
            </label>
            <div className="relative">
              <input
                type="number"
                min={20}
                max={300}
                step={0.5}
                value={goals.targetWeightKg ?? ""}
                onChange={(e) =>
                  onGoalsChange({
                    ...goals,
                    targetWeightKg: e.target.value
                      ? Number(e.target.value)
                      : undefined,
                  })
                }
                placeholder="Ví dụ: 60"
                className="w-full rounded-xl border border-white/[0.08] bg-[#090d14] pl-3.5 pr-10 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-white/25 tabular-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="pointer-events-none absolute right-3 top-2.5 text-xs text-zinc-400">
                kg
              </span>
            </div>
          </div>
        </div>

        {/* Gợi ý tương thích mục tiêu & cân nặng (nếu có) */}
        {targetWeightHint && (
          <div
            className={`mt-3 rounded-xl border px-3.5 py-2 text-xs leading-relaxed ${targetWeightHint.color}`}
          >
            {targetWeightHint.text}
          </div>
        )}

        {/* Phản hồi chỉ số BMI ước tính */}
        {calculatedBmi && bmiClassification && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-[#090d14] p-3 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-zinc-400">Chỉ số BMI ước tính ban đầu:</span>
              <span className="text-sm font-semibold text-zinc-100 tabular-nums">
                {calculatedBmi}
              </span>
            </div>
            <div
              className={`rounded-full border px-3 py-1 font-medium ${bmiClassification.color}`}
            >
              {bmiClassification.text}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
