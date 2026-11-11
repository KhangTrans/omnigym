"use client";

import React from "react";
import { HeartPulse, Flame, AlertTriangle, ShieldCheck, Info } from "lucide-react";
import { AiResponseData } from "./types";

interface CustomerBiometricsInsightsProps {
  aiResult: AiResponseData;
}

/**
 * Normalizes and translates AI insight texts to polished, professional English
 */
function translateInsightText(text?: string): string {
  if (!text) return "";
  const s = text.trim();

  // Known strategy phrases
  if (s.includes("Tối đa hóa kích thích phì đại") || s.includes("phì đại cơ bắp")) {
    return "Maximize muscular hypertrophy within the 8-12 rep range, emphasizing controlled eccentric tempos and progressive weekly overload.";
  }
  if (s.includes("Tối ưu hóa đốt mỡ") || s.includes("thâm hụt calo thông qua")) {
    return "Maximize calorie deficit and fat oxidation through high-volume training density, 12-15 reps per set, and concise rest intervals.";
  }
  if (s.includes("sức mạnh cực đại") || s.includes("Phát triển sức mạnh")) {
    return "Develop maximal neuromuscular strength through compound multi-joint movements at 80-85% 1RM (4-6 reps) with comprehensive neural recovery intervals.";
  }
  if (s.includes("Cân bằng toàn diện") || s.includes("sức bền tim mạch")) {
    return "Achieve balanced cardiovascular endurance, functional joint mobility, and overall muscular stamina.";
  }

  // Known recovery advice phrases
  if (s.includes("Ăn dư thừa calo") || s.includes("ngủ đủ 7-8 tiếng")) {
    return "Maintain a slight caloric surplus (+200-300 kcal/day), consume 2.0g protein/kg body weight, and get 7-8 hours of sleep for optimal muscle protein synthesis.";
  }
  if (s.includes("thâm hụt calo từ 300-500") || s.includes("bổ sung đủ nước")) {
    return "Maintain a daily caloric deficit of 300-500 kcal, hydrate with 2.5-3L water daily, and consume at least 1.8g protein/kg body weight to preserve lean muscle.";
  }
  if (s.includes("Creatine 5g/ngày") || s.includes("Carb phức")) {
    return "Supplement with 5g Creatine monohydrate daily, consume complex carbohydrates pre-workout, and allow at least 48 hours between training the same major muscle groups.";
  }
  if (s.includes("Eat Clean") || s.includes("khởi động kỹ 10 phút")) {
    return "Follow a wholesome clean diet, dedicate 10 minutes to dynamic warm-up before training, and 10 minutes to static cool-down mobility post-workout.";
  }

  return s;
}

/**
 * Normalizes injury warnings & safety cautions to English
 */
function translateCaution(caution: string): string {
  const c = caution.trim();

  if (c.includes("đau lưng") || c.includes("cột sống") || c.includes("Deadlift nặng")) {
    return "Lower back / spine pain history detected: Restrict heavy deadlifts and unsupported free barbell rows.";
  }
  if (c.includes("kéo lưng có đệm đỡ") || c.includes("Chest-Supported Row")) {
    return "Prioritize chest-supported rows (Chest-Supported Row, Lat Pulldown) and core stabilization work (Plank).";
  }
  if (c.includes("khớp gối") || c.includes("Squat tạ nặng")) {
    return "Knee sensitivity / injury history detected: Exclude heavy barbell squats or high-impact jump squats.";
  }
  if (c.includes("Leg Extension") || c.includes("Glute Bridge") || c.includes("Thay thế bằng")) {
    return "Substitute with moderate-load leg extensions, bodyweight glute bridges, or upper-body emphasis.";
  }
  if (c.includes("vùng vai") || c.includes("Behind-The-Neck")) {
    return "Shoulder discomfort noted: Avoid behind-the-neck presses and excessively heavy lateral raises.";
  }
  if (c.includes("an toàn") && c.includes("vận động")) {
    return "Client biometrics are optimal. Cleared for standard progressive training loads.";
  }

  return c;
}

export function CustomerBiometricsInsights({
  aiResult,
}: CustomerBiometricsInsightsProps) {
  const { customerSummary, aiInsights } = aiResult;

  return (
    <div className="card-surface p-4 sm:p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-3.5 sm:gap-4">
      {/* Top Bar: Biometrics & Calories */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.08] pb-3">
        <div>
          <h3 className="font-semibold text-white text-xs sm:text-sm flex items-center gap-2">
            <HeartPulse className="size-4 text-emerald-400 shrink-0" />
            <span>Biometrics: {customerSummary.fullName}</span>
          </h3>
          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 sm:gap-3 mt-2 text-[11px] text-zinc-400 tabular-nums">
            <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0">Age: <strong className="text-zinc-200">{customerSummary.age || "N/A"}</strong></span>
            <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0">Height: <strong className="text-zinc-200">{customerSummary.heightCm ?? "N/A"} cm</strong></span>
            <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0">Weight: <strong className="text-zinc-200">{customerSummary.weightKg ?? "N/A"} kg</strong></span>
            <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0">BMI: <strong className="text-emerald-400">{customerSummary.bmi ?? "N/A"}</strong></span>
            {customerSummary.bodyFatPercentage && (
              <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0 col-span-2 sm:col-span-1">Body Fat: <strong className="text-emerald-400">{customerSummary.bodyFatPercentage}%</strong></span>
            )}
          </div>
        </div>
        <div className="flex items-center gap-2 self-start sm:self-center">
          <span className="flex items-center gap-1 rounded-full bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 text-xs font-medium text-orange-400 tabular-nums">
            <Flame className="size-3.5" />
            ~{aiInsights.estimatedCaloriesBurnPerSession || 350} kcal/session
          </span>
        </div>
      </div>

      {/* Safety Alerts */}
      {aiInsights.safetyCautions && aiInsights.safetyCautions.length > 0 && (
        <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs">
          <div className="flex items-center gap-2 font-semibold text-amber-300">
            <AlertTriangle className="size-4 shrink-0" />
            Safety Alerts &amp; Injury Prevention Guidelines
          </div>
          <ul className="mt-2 list-disc list-inside space-y-1 text-zinc-300 pl-1 text-[11px]">
            {aiInsights.safetyCautions.map((caution, idx) => (
              <li key={idx}>{translateCaution(caution)}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Strategy & Recovery Advice */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
        <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
          <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
            <ShieldCheck className="size-3.5" />
            AI Training Strategy
          </span>
          <p className="text-zinc-300 text-[11px] leading-relaxed">
            {translateInsightText(aiInsights.strategy)}
          </p>
        </div>

        <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
          <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
            <Info className="size-3.5" />
            Nutrition &amp; Muscle Recovery Advice
          </span>
          <p className="text-zinc-300 text-[11px] leading-relaxed">
            {translateInsightText(aiInsights.recoveryAdvice)}
          </p>
        </div>
      </div>
    </div>
  );
}
