"use client";

import React from "react";
import {
  Activity,
  Moon,
  Utensils,
  Coffee,
  CheckCircle2,
} from "lucide-react";
import { LifestyleHabitsData, ActivityLevelType } from "../types";

interface LifestyleHabitsStepProps {
  data: LifestyleHabitsData;
  onChange: (data: LifestyleHabitsData) => void;
}

const ACTIVITY_LEVELS: {
  id: ActivityLevelType;
  title: string;
  subtitle: string;
  desc: string;
}[] = [
  {
    id: "SEDENTARY",
    title: "Sedentary",
    subtitle: "Sedentary",
    desc: "Desk job, seated at computer all day, rarely engages in sports or workouts.",
  },
  {
    id: "LIGHT",
    title: "Light Activity",
    subtitle: "Light Activity",
    desc: "Gentle walking, house chores, or light exercise 1-2 sessions/week.",
  },
  {
    id: "MODERATE",
    title: "Moderate Activity",
    subtitle: "Moderate Activity",
    desc: "Regular workouts 3-5 sessions/week or job requiring substantial movement.",
  },
  {
    id: "VERY_ACTIVE",
    title: "Very Active",
    subtitle: "Very Active",
    desc: "Heavy physical labor or high-intensity training 6-7 sessions/week.",
  },
];

export default function LifestyleHabitsStep({
  data,
  onChange,
}: LifestyleHabitsStepProps) {
  const updateField = <K extends keyof LifestyleHabitsData>(
    field: K,
    value: LifestyleHabitsData[K]
  ) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  const sleepEvaluation = React.useMemo(() => {
    const hours = data.sleepHoursPerNight;
    if (hours < 6) {
      return {
        text: "Sleep deprived, prone to fatigue and reduced muscle recovery",
        color: "text-rose-400",
      };
    }
    if (hours <= 6.5) {
      return {
        text: "Minimum threshold, recommend an extra 30-60 mins for better recovery",
        color: "text-amber-400",
      };
    }
    if (hours <= 9) {
      return {
        text: "Optimal window for peak muscle recovery and energy restoration",
        color: "text-emerald-400",
      };
    }
    return {
      text: "Long sleep duration, suitable after intense training days",
      color: "text-sky-400",
    };
  }, [data.sleepHoursPerNight]);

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
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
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
            onChange={(e) =>
              updateField("sleepHoursPerNight", Number(e.target.value))
            }
            className="w-full accent-emerald-500 cursor-pointer"
          />

          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#090d14] border border-white/[0.08] px-4 py-2 text-xs">
            <span className="text-zinc-400">Recovery Quality Assessment:</span>
            <span className={`font-semibold ${sleepEvaluation.color}`}>
              {sleepEvaluation.text}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Nutrition & habits */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400">
            <Utensils className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              3. Dietary Habits & Lifestyle Stimulants
            </h3>
            <p className="text-xs text-zinc-400">
              Share dietary patterns (vegetarian, keto, skipping breakfast) or stimulants like coffee, alcohol...
            </p>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <textarea
            rows={3}
            value={data.dietaryHabit || ""}
            onChange={(e) => updateField("dietaryHabit", e.target.value)}
            placeholder="e.g. Usually drink 2 cups of coffee in the morning, 3 meals a day but few vegetables, occasional drinks on weekends..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#090d14] px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-white/25"
          />
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Coffee className="h-3.5 w-3.5 text-zinc-500" />
            <span>This helps personal trainers provide realistic and tailored nutritional guidance.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
