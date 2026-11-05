"use client";

import React from "react";
import { HeartPulse, Flame, AlertTriangle, ShieldCheck, Info } from "lucide-react";
import { AiResponseData } from "./types";

interface CustomerBiometricsInsightsProps {
  aiResult: AiResponseData;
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
            <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0">Age: <strong className="text-zinc-200">{customerSummary.age || 25}</strong></span>
            <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0">Height: <strong className="text-zinc-200">{customerSummary.heightCm || 170} cm</strong></span>
            <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0">Weight: <strong className="text-zinc-200">{customerSummary.weightKg || 70} kg</strong></span>
            <span className="bg-[#090d14] sm:bg-transparent px-2 py-1 sm:p-0 rounded-lg border border-white/[0.04] sm:border-0">BMI: <strong className="text-emerald-400">{customerSummary.bmi || 24.2}</strong></span>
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
              <li key={idx}>{caution}</li>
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
            {aiInsights.strategy}
          </p>
        </div>

        <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
          <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
            <Info className="size-3.5" />
            Nutrition &amp; Muscle Recovery Advice
          </span>
          <p className="text-zinc-300 text-[11px] leading-relaxed">
            {aiInsights.recoveryAdvice}
          </p>
        </div>
      </div>
    </div>
  );
}
