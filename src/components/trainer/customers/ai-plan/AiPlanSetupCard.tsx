"use client";

import React from "react";
import {
  Dumbbell,
  Target,
  PackageCheck,
  Sparkles,
  Loader2,
  Activity,
  AlertTriangle,
  CheckCircle2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { CustomerProfile } from "./types";

interface AiPlanSetupCardProps {
  customerProfile: CustomerProfile | null;
  goal: string;
  setGoal: (g: string) => void;
  durationWeeks: number;
  setDurationWeeks: (w: number) => void;
  daysPerWeek: number;
  setDaysPerWeek: (d: number) => void;
  weightKg: number | string;
  setWeightKg: (w: number | string) => void;
  heightCm: number | string;
  setHeightCm: (h: number | string) => void;
  focusMuscleGroup: string;
  setFocusMuscleGroup: (f: string) => void;
  customNotes: string;
  setCustomNotes: (n: string) => void;
  loading: boolean;
  onGeneratePlan: () => void;
}

const DAY_LABELS_EN: Record<number, string> = {
  1: "Mon",
  2: "Tue",
  3: "Wed",
  4: "Thu",
  5: "Fri",
  6: "Sat",
  7: "Sun",
  0: "Sun",
};

const GOAL_ENGLISH_LABELS: Record<string, string> = {
  FAT_LOSS: "Fat Loss & Body Recomposition",
  MUSCLE_GAIN: "Hypertrophy & Muscle Building",
  STRENGTH: "Maximum Strength & Power",
  GENERAL_FITNESS: "General Fitness & Endurance",
};

export function AiPlanSetupCard({
  customerProfile,
  goal,
  setGoal,
  durationWeeks,
  setDurationWeeks,
  daysPerWeek,
  setDaysPerWeek,
  weightKg,
  setWeightKg,
  heightCm,
  setHeightCm,
  focusMuscleGroup,
  setFocusMuscleGroup,
  customNotes,
  setCustomNotes,
  loading,
  onGeneratePlan,
}: AiPlanSetupCardProps) {
  const currentGoalKey = customerProfile?.customerGoal || goal || "FAT_LOSS";
  const displayGoalLabel =
    GOAL_ENGLISH_LABELS[currentGoalKey] || "Fat Loss & Body Recomposition";

  const numWeight = Number(weightKg);
  const numHeight = Number(heightCm);
  const liveBmi =
    numWeight > 0 && numHeight > 0
      ? (numWeight / Math.pow(numHeight / 100, 2)).toFixed(1)
      : null;

  const remainingPtSessions = customerProfile?.activePackage?.remainingSessions;
  const optimalDaysPerWeek =
    remainingPtSessions !== undefined && remainingPtSessions > 0
      ? Math.max(
          1,
          Math.min(
            customerProfile?.availableDays?.length || 3,
            Math.ceil(remainingPtSessions / durationWeeks),
          ),
        )
      : customerProfile?.availableDays?.length
        ? Math.min(Math.max(customerProfile.availableDays.length, 2), 6)
        : 3;

  const totalPlannedSessions = daysPerWeek * durationWeeks;
  const isExceedingPackageQuota =
    remainingPtSessions !== undefined &&
    remainingPtSessions > 0 &&
    totalPlannedSessions > remainingPtSessions;

  return (
    <div className="card-surface p-4 sm:p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-3.5 sm:gap-4">
      {/* Card Header */}
      <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
        <Dumbbell className="size-4 text-emerald-400" />
        <h3 className="font-semibold text-white text-xs sm:text-sm">
          AI Parameter Configuration
        </h3>
      </div>

      {/* 0. Client Physical Biometrics (Height & Weight) */}
      <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-sky-400 uppercase tracking-wider flex items-center gap-1.5">
            <Activity className="size-3.5" /> Client Biometrics
          </span>
          {customerProfile?.weightKg && customerProfile?.heightCm ? (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
              InBody Verified
            </span>
          ) : (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 font-medium">
              Manual Input Required
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div>
            <label className="text-[11px] font-medium text-zinc-300 block mb-1">
              Height (cm) <span className="text-rose-400">*</span>
            </label>
            <Input
              type="number"
              placeholder="e.g. 172"
              value={heightCm}
              onChange={(e) => setHeightCm(e.target.value)}
              className="bg-[#111622] text-xs border-white/[0.08] rounded-lg text-white placeholder:text-zinc-600 h-9"
              min={100}
              max={250}
            />
          </div>
          <div>
            <label className="text-[11px] font-medium text-zinc-300 block mb-1">
              Weight (kg) <span className="text-rose-400">*</span>
            </label>
            <Input
              type="number"
              placeholder="e.g. 70"
              value={weightKg}
              onChange={(e) => setWeightKg(e.target.value)}
              className="bg-[#111622] text-xs border-white/[0.08] rounded-lg text-white placeholder:text-zinc-600 h-9"
              min={20}
              max={300}
              step="0.5"
            />
          </div>
        </div>

        {/* Live BMI Preview */}
        {liveBmi && (
          <div className="pt-1.5 border-t border-white/[0.06] flex items-center justify-between text-[11px]">
            <span className="text-zinc-400">Calculated BMI:</span>
            <span className="font-semibold text-emerald-400">
              {liveBmi}{" "}
              <span className="text-zinc-400 font-normal">
                {(() => {
                  const b = Number(liveBmi);
                  if (b < 18.5) return "(Underweight)";
                  if (b < 25.0) return "(Normal)";
                  if (b < 30.0) return "(Overweight)";
                  return "(Obese)";
                })()}
              </span>
            </span>
          </div>
        )}
      </div>

      {/* 1. Fitness Goal */}
      <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
            <Target className="size-3.5" /> Fitness Goal
          </span>
          <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
            {customerProfile?.hasAssessment ? "Client Assessment" : "Auto Extracted"}
          </span>
        </div>

        <div className="text-sm font-bold text-white">
          {displayGoalLabel}
        </div>

        {customerProfile?.rawGoalText ? (
          <p className="text-[11px] text-zinc-300 italic">
            Assessment: &ldquo;{customerProfile.rawGoalText}&rdquo;
            {customerProfile.targetWeightKg && (
              <span className="text-emerald-400 font-medium">
                {" "}
                • Target: {customerProfile.targetWeightKg} kg
              </span>
            )}
          </p>
        ) : (
          <p className="text-[11px] text-zinc-400">
            (Based on client biometrics and fitness profile)
          </p>
        )}

        <div className="mt-1 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <span className="text-[10px] text-zinc-400 shrink-0">Modify if needed:</span>
          <select
            value={goal}
            onChange={(e) => setGoal(e.target.value)}
            className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-2.5 py-1 text-xs text-white focus:border-white/20 focus:outline-none"
          >
            <option value="FAT_LOSS">Fat Loss &amp; Body Recomposition</option>
            <option value="MUSCLE_GAIN">Hypertrophy &amp; Muscle Building</option>
            <option value="STRENGTH">Maximum Strength &amp; Power</option>
            <option value="GENERAL_FITNESS">General Fitness &amp; Endurance</option>
          </select>
        </div>
      </div>

      {/* 2. Package & Duration */}
      <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2.5">
        <div className="flex items-center justify-between">
          <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
            <PackageCheck className="size-3.5" /> PT Package &amp; Duration
          </span>
          {customerProfile?.activePackage && (
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
              {customerProfile.activePackage.status === "ACTIVE" ? "Active" : "Pending"}
            </span>
          )}
        </div>

        {customerProfile?.activePackage ? (
          <div className="space-y-1 rounded-lg bg-[#111622] p-2.5 border border-white/[0.04]">
            <div className="text-xs font-bold text-white flex items-center justify-between">
              <span>{customerProfile.activePackage.packageName}</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-400">
                {customerProfile.activePackage.packageType}
              </span>
            </div>
            <div className="flex items-center gap-2 text-[11px] text-zinc-400 flex-wrap">
              <span>Total: <strong className="text-zinc-200">{customerProfile.activePackage.totalSessions} sessions</strong></span>
              <span>•</span>
              <span>Remaining: <strong className="text-emerald-400 font-semibold">{customerProfile.activePackage.remainingSessions} sessions</strong></span>
              <span>•</span>
              <span>Validity: <strong className="text-zinc-200">{customerProfile.activePackage.durationDays} days</strong></span>
            </div>
            <div className="text-[11px] text-emerald-400 font-medium pt-0.5 flex items-center gap-1">
              <span>✓ Package cycle:</span>
              <strong>{customerProfile.activePackage.packageWeeks} weeks</strong>
            </div>
          </div>
        ) : (
          <div className="text-[11px] text-zinc-400 italic">
            No dedicated PT package. Optimal duration suggested based on biometrics.
          </div>
        )}

        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
          <span className="text-[10px] text-zinc-400 shrink-0">Plan duration:</span>
          <select
            value={durationWeeks}
            onChange={(e) => {
              const newWeeks = Number(e.target.value);
              setDurationWeeks(newWeeks);
              if (remainingPtSessions && remainingPtSessions > 0) {
                const newOptimal = Math.max(
                  1,
                  Math.min(
                    customerProfile?.availableDays?.length || 3,
                    Math.ceil(remainingPtSessions / newWeeks),
                  ),
                );
                setDaysPerWeek(newOptimal);
              }
            }}
            className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-2.5 py-1 text-xs text-white focus:border-white/20 focus:outline-none"
          >
            <option value={1}>1 week (Short Intensive / Trial)</option>
            <option value={2}>2 weeks (Introductory Cycle)</option>
            <option value={4}>4 weeks (Standard 1 Month)</option>
            <option value={8}>8 weeks (2-Month Mesocycle)</option>
            <option value={12}>12 weeks (Full Transformation)</option>
          </select>
        </div>
      </div>

      {/* 3. Frequency */}
      <div>
        <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
          <span>Weekly frequency:</span>
          <span className="text-emerald-400 font-bold">{daysPerWeek} days/week</span>
        </label>
        <div className="mt-1.5">
          <select
            value={daysPerWeek}
            onChange={(e) => setDaysPerWeek(Number(e.target.value))}
            className="w-full rounded-lg border border-white/[0.08] bg-[#090d14] px-2.5 py-1.5 text-xs text-white focus:border-white/20 focus:outline-none"
          >
            {[1, 2, 3, 4, 5, 6].map((n) => {
              let label = `${n} days/week`;
              if (remainingPtSessions && remainingPtSessions > 0 && n === optimalDaysPerWeek) {
                label += ` (Recommended for PT package: ${remainingPtSessions} sessions / ${durationWeeks} weeks)`;
              } else if (
                customerProfile?.availableDays &&
                n === customerProfile.availableDays.length
              ) {
                label += ` (Matches 100% availability: ${customerProfile.availableDays
                  .map((d) => DAY_LABELS_EN[d.dayOfWeek] || d.dayLabel)
                  .join(", ")})`;
              }
              return (
                <option key={n} value={n}>
                  {label}
                </option>
              );
            })}
          </select>
        </div>

        {/* Quota feedback indicator */}
        {isExceedingPackageQuota ? (
          <div className="mt-2 p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-[11px] text-amber-300 flex items-start gap-2">
            <AlertTriangle className="size-3.5 shrink-0 mt-0.5 text-amber-400" />
            <span>
              Lưu ý gói PT: Gói còn <strong>{remainingPtSessions} buổi</strong>. Tần suất <strong>{daysPerWeek} buổi/tuần × {durationWeeks} tuần = {totalPlannedSessions} buổi</strong>. Khi xếp lịch, hệ thống sẽ dừng ngay khi đủ {remainingPtSessions} buổi.
            </span>
          </div>
        ) : remainingPtSessions !== undefined && remainingPtSessions > 0 ? (
          <div className="mt-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-[11px] text-emerald-300 flex items-center gap-1.5">
            <CheckCircle2 className="size-3.5 shrink-0 text-emerald-400" />
            <span>
              Khung tập <strong>{daysPerWeek} buổi/tuần</strong> vừa vặn với <strong>{remainingPtSessions} buổi</strong> còn lại trong {durationWeeks} tuần.
            </span>
          </div>
        ) : null}
      </div>

      {/* Muscle Focus */}
      <div>
        <label className="text-xs font-medium text-zinc-300">
          Priority Muscle Groups (Optional)
        </label>
        <Input
          placeholder="e.g., Upper Chest, Front Delts, Hamstrings..."
          value={focusMuscleGroup}
          onChange={(e) => setFocusMuscleGroup(e.target.value)}
          className="mt-1.5 bg-[#090d14] text-xs border-white/[0.08] rounded-lg text-white placeholder:text-zinc-600"
        />
      </div>

      {/* Notes */}
      <div>
        <label className="text-xs font-medium text-zinc-300">
          Additional Trainer Notes for AI
        </label>
        <Textarea
          rows={3}
          placeholder="e.g., Client experiences mild lower-back tightness, prioritize machines over heavy free barbell lifts..."
          value={customNotes}
          onChange={(e) => setCustomNotes(e.target.value)}
          className="mt-1.5 bg-[#090d14] text-xs border-white/[0.08] rounded-lg text-white placeholder:text-zinc-600"
        />
      </div>

      {/* Submit Button */}
      <Button
        onClick={onGeneratePlan}
        disabled={loading}
        className="mt-2 w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold sm:font-semibold py-3 sm:py-2.5 rounded-xl text-xs shadow-xs cursor-pointer transition-all active:scale-[0.98] h-11 sm:h-auto flex items-center justify-center"
      >
        {loading ? (
          <>
            <Loader2 className="mr-2 size-4 animate-spin" />
            AI is designing routine...
          </>
        ) : (
          <>
            <Sparkles className="mr-2 size-4 text-zinc-950" />
            Generate Smart Workout Plan
          </>
        )}
      </Button>
    </div>
  );
}
