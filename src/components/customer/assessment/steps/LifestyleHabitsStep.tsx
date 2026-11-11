"use client";

import React, { useMemo } from "react";
import {
  Activity,
  Moon,
  Utensils,
  CheckCircle2,
  Wallet,
  AlertTriangle,
  Clock,
} from "lucide-react";
import {
  LifestyleHabitsData,
  ActivityLevelType,
  ACTIVITY_LEVELS,
  DIETARY_OPTIONS,
  MEAL_OPTIONS,
  BUDGET_OPTIONS,
  ALLERGY_OPTIONS,
  STANDARD_BUDGET_IDS,
} from "../types";

interface LifestyleHabitsStepProps {
  data: LifestyleHabitsData;
  onChange: (data: LifestyleHabitsData) => void;
}

export default function LifestyleHabitsStep({
  data,
  onChange,
}: LifestyleHabitsStepProps) {
  const handleToggleAllergy = (optionId: string) => {
    let current = Array.isArray(data.allergies) ? [...data.allergies] : [];
    if (optionId === "No food allergies") {
      updateField("allergies", ["No food allergies"]);
      return;
    }

    current = current.filter((id) => id !== "No food allergies");
    if (current.includes(optionId)) {
      current = current.filter((id) => id !== optionId);
    } else {
      current.push(optionId);
    }

    if (current.length === 0) {
      current = ["No food allergies"];
    }
    updateField("allergies", current);
  };

  const updateField = <K extends keyof LifestyleHabitsData>(field: K, value: LifestyleHabitsData[K]) => {
    onChange({ ...data, [field]: value });
  };

  const sleepEvaluation = useMemo(() => {
    const hours = data.sleepHoursPerNight;
    if (hours < 6) return { text: "Sleep deprived, prone to fatigue and reduced recovery", color: "text-rose-400" };
    if (hours <= 6.5) return { text: "Minimum threshold, recommend extra 30-60 mins", color: "text-amber-400" };
    if (hours <= 9) return { text: "Optimal window for peak muscle recovery", color: "text-emerald-400" };
    return { text: "Long sleep duration, suitable after intense training", color: "text-sky-400" };
  }, [data.sleepHoursPerNight]);

  const isCustomBudget = !STANDARD_BUDGET_IDS.includes(data.dailyBudget);
  const isOtherDiet = data.dietaryHabit === "Other";
  const hasOtherAllergy = data.allergies?.includes("Other");

  return (
    <div className="space-y-6">
      {/* 1. Daily Physical Activity Level */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-indigo-400" />
          <h3 className="text-base font-semibold text-zinc-100">
            1. Daily Physical Activity Level
          </h3>
        </div>
        <p className="text-xs text-zinc-400">
          Select the option that best reflects your current daily routine and work nature:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {ACTIVITY_LEVELS.map((level) => {
            const isSelected = data.activityLevel === level.id;
            return (
              <button
                key={level.id}
                type="button"
                onClick={() => updateField("activityLevel", level.id)}
                className={`relative flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? "border-emerald-400 bg-white/[0.05]"
                    : "border-white/[0.08] bg-[#090d14] hover:border-white/20"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-zinc-100">
                      {level.title}
                    </span>
                    {isSelected && <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />}
                  </div>
                  <span className="block text-xs font-medium text-emerald-400/80">
                    {level.subtitle}
                  </span>
                  <p className="mt-1 text-xs text-zinc-400">{level.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Sleep duration */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-indigo-400">
            <Moon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              2. Nightly Sleep Duration
            </h3>
            <p className="text-xs text-zinc-400">
              Sleep plays a vital role in muscle recovery and hormonal balance
            </p>
          </div>
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>Under 5 hours (Deficit)</span>
            <span className="text-sm font-semibold text-indigo-300 tabular-nums">
              {data.sleepHoursPerNight} hrs / night
            </span>
            <span>Over 9 hours</span>
          </div>

          <input
            type="range"
            min={4}
            max={12}
            step={0.5}
            value={data.sleepHoursPerNight}
            onChange={(e) => updateField("sleepHoursPerNight", Number(e.target.value))}
            className="w-full accent-emerald-500 cursor-pointer"
          />

          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#090d14] border border-white/[0.08] px-4 py-2 text-xs">
            <span className="text-zinc-400">Recovery Quality Assessment:</span>
            <span className={`font-semibold ${sleepEvaluation.color}`}>{sleepEvaluation.text}</span>
          </div>
        </div>
      </div>

      {/* 3. Dietary Regimen & Eating Habit */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400">
            <Utensils className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
              3. Dietary Regimen & Nutrition Pattern
              <span className="text-rose-400 text-xs">*</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Select your eating regimen (Required - Standard, Eat Clean, Vegetarian...)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2.5 pt-2">
          {DIETARY_OPTIONS.map((item) => {
            const isSelected = item.id === "Other" ? isOtherDiet : data.dietaryHabit === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => updateField("dietaryHabit", item.id)}
                className={`flex flex-col items-start rounded-xl border p-3 text-left transition cursor-pointer ${
                  isSelected
                    ? "border-emerald-400 bg-white/[0.05]"
                    : "border-white/[0.08] bg-[#090d14] hover:border-white/20"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className={`text-xs font-semibold ${isSelected ? "text-emerald-300" : "text-zinc-200"}`}>
                    {item.label}
                  </span>
                  {isSelected && <CheckCircle2 className="h-4 w-4 text-emerald-400 shrink-0" />}
                </div>
                <span className="mt-1 text-[11px] text-zinc-400 line-clamp-2">{item.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Additional input for custom diet / preferences */}
        <div className="mt-3.5 space-y-1.5">
          <label className={`block text-[11px] font-medium ${isOtherDiet ? "text-emerald-300" : "text-zinc-300"}`}>
            {isOtherDiet ? (
              <>
                Specify your custom dietary regimen: <span className="text-rose-400">*</span>
              </>
            ) : (
              "Additional dietary notes or preferences (Optional):"
            )}
          </label>
          <input
            type="text"
            value={data.dietaryNotes || ""}
            onChange={(e) => updateField("dietaryNotes", e.target.value)}
            placeholder={
              isOtherDiet
                ? "e.g. Strict vegan, pescatarian, eating per doctor's prescription..."
                : "e.g. Usually drink 1 coffee in the morning, intermittent fasting 16/8, limit refined sugar..."
            }
            className={`w-full rounded-xl border bg-[#090d14] px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition ${
              isOtherDiet ? "border-emerald-500/40 focus:border-emerald-400" : "border-white/[0.08] focus:border-emerald-400"
            }`}
          />
        </div>
      </div>

      {/* 4. Daily Meal Frequency */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-amber-400">
            <Clock className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
              4. Daily Meal Frequency
              <span className="text-rose-400 text-xs">*</span>
            </h3>
            <p className="text-xs text-zinc-400">
              How many meals do you consume per day? (Required)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {MEAL_OPTIONS.map((item) => {
            const isSelected = data.mealsPerDay === item.val;
            return (
              <button
                key={item.val}
                type="button"
                onClick={() => updateField("mealsPerDay", item.val)}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  isSelected
                    ? "border-emerald-400 bg-white/[0.05]"
                    : "border-white/[0.08] bg-[#090d14] hover:border-white/20"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className={`text-xs font-semibold ${isSelected ? "text-emerald-300" : "text-zinc-200"}`}>{item.label}</span>
                  {isSelected && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                </div>
                <span className="mt-1 text-[11px] text-zinc-400">{item.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 5. Daily Food Budget */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400">
            <Wallet className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
              5. Daily Food Budget
              <span className="text-rose-400 text-xs">*</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Estimated budget for daily meals (Required - helps tailor realistic meal suggestions)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {BUDGET_OPTIONS.map((item) => {
            const isSelected =
              item.id === "Other"
                ? isCustomBudget
                : data.dailyBudget === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  if (item.id === "Other") {
                    if (!isCustomBudget) updateField("dailyBudget", "Other");
                  } else {
                    updateField("dailyBudget", item.id);
                  }
                }}
                className={`flex flex-col items-start rounded-xl border p-3.5 text-left transition cursor-pointer ${
                  isSelected
                    ? "border-emerald-400 bg-white/[0.05]"
                    : "border-white/[0.08] bg-[#090d14] hover:border-white/20"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className={`text-xs font-semibold ${isSelected ? "text-emerald-300" : "text-zinc-200"}`}>
                    {item.label}
                  </span>
                  {isSelected && <CheckCircle2 className="h-4 w-4 text-emerald-400" />}
                </div>
                <span className="mt-1 text-[11px] text-zinc-400">{item.desc}</span>
              </button>
            );
          })}
        </div>

        {/* Custom budget input */}
        {isCustomBudget && (
          <div className="mt-3.5 space-y-1.5">
            <label className="block text-[11px] font-medium text-emerald-300">
              Specify your daily meal budget: <span className="text-rose-400">*</span>
            </label>
            <input
              type="text"
              value={data.dailyBudget === "Other" ? "" : data.dailyBudget}
              onChange={(e) => updateField("dailyBudget", e.target.value || "Other")}
              placeholder="e.g. 80,000 VND / day or 250,000 VND / day..."
              className="w-full rounded-xl border border-emerald-500/30 bg-[#090d14] px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-emerald-400"
            />
          </div>
        )}
      </div>

      {/* 6. Food Allergies */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-rose-400">
            <AlertTriangle className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
              6. Food Allergies & Intolerances
              <span className="text-rose-400 text-xs">*</span>
            </h3>
            <p className="text-xs text-zinc-400">
              Select any foods causing allergies or intolerance (Required - critical for nutrition safety)
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
          {ALLERGY_OPTIONS.map((item) => {
            const isSelected = data.allergies?.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToggleAllergy(item.id)}
                className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer text-xs font-medium ${
                  isSelected
                    ? item.id === "No food allergies"
                      ? "border-emerald-400 bg-white/[0.05] text-white"
                      : "border-rose-500 bg-rose-500/10 text-rose-200"
                    : "border-white/[0.08] bg-[#090d14] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                }`}
              >
                <span>{item.label}</span>
                {isSelected && (
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      item.id === "No food allergies"
                        ? "text-emerald-400"
                        : "text-rose-400"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Additional input for other allergies */}
        <div className="mt-3.5 space-y-1.5">
          <label className={`block text-[11px] font-medium ${hasOtherAllergy ? "text-rose-300" : "text-zinc-300"}`}>
            {hasOtherAllergy ? (
              <>
                Specify your other food allergies: <span className="text-rose-400">*</span>
              </>
            ) : (
              "Additional allergy details or specify other foods (Optional):"
            )}
          </label>
          <input
            type="text"
            value={data.allergiesOther || ""}
            onChange={(e) => updateField("allergiesOther", e.target.value)}
            placeholder={
              hasOtherAllergy
                ? "e.g. Pineapple, kiwi, mango, bee pollen, specific spices..."
                : "e.g. Mild allergy to pineapple, kiwi, or bee pollen..."
            }
            className={`w-full rounded-xl border bg-[#090d14] px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition ${
              hasOtherAllergy ? "border-rose-500/40 focus:border-rose-400" : "border-white/[0.08] focus:border-rose-400"
            }`}
          />
        </div>
      </div>
    </div>
  );
}
