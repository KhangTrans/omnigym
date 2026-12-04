"use client";

import React, { useState } from "react";
import { HeartPulse, Loader2, ShieldCheck } from "lucide-react";
import { api } from "@/lib/api-client";
import {
  ACTIVITY_LEVELS,
  ALLERGY_OPTIONS,
  BUDGET_OPTIONS,
  DIETARY_OPTIONS,
  MEAL_OPTIONS,
} from "@/components/customer/assessment/types";

interface QuickHealthAssessmentFormProps {
  onCompleted: () => void;
  compact?: boolean;
}

const FITNESS_GOALS = [
  "Fat Loss",
  "Muscle Hypertrophy",
  "Strength",
  "Endurance",
  "Rehabilitation",
];

const DIGESTIVE_OPTIONS = [
  "No digestive conditions",
  "Gastritis / Stomach ulcer",
  "Acid reflux / GERD",
  "Irritable bowel / Bloating",
  "Lactose intolerance",
];

export function QuickHealthAssessmentForm({
  onCompleted,
  compact = false,
}: QuickHealthAssessmentFormProps) {
  // Body metrics & goal
  const [heightCm, setHeightCm] = useState<string>("170");
  const [weightKg, setWeightKg] = useState<string>("65");
  const [targetWeightKg, setTargetWeightKg] = useState<string>("");
  const [primaryGoal, setPrimaryGoal] = useState("Fat Loss");

  // Medical history
  const [hasCardiovascularIssues, setHasCardiovascularIssues] = useState(false);
  const [hasAsthmaOrRespiratory, setHasAsthmaOrRespiratory] = useState(false);
  const [hasSpineOrJointInjuries, setHasSpineOrJointInjuries] = useState(false);
  const [hasSevereInjury, setHasSevereInjury] = useState(false);
  const [injuryDetails, setInjuryDetails] = useState("");
  const [bloodPressure, setBloodPressure] = useState<"NORMAL" | "HIGH" | "LOW">("NORMAL");
  const [digestiveConditions, setDigestiveConditions] = useState<string[]>([
    "No digestive conditions",
  ]);
  const [digestiveDetails, setDigestiveDetails] = useState("");

  // Lifestyle & nutrition
  const [activityLevel, setActivityLevel] = useState<
    "SEDENTARY" | "LIGHT" | "MODERATE" | "VERY_ACTIVE"
  >("MODERATE");
  const [sleepHoursPerNight, setSleepHoursPerNight] = useState<string>("7");
  const [mealsPerDay, setMealsPerDay] = useState<number>(3);
  const [dailyBudget, setDailyBudget] = useState<string>(
    "100,000 - 150,000 VND / day"
  );
  const [customBudget, setCustomBudget] = useState<string>("");
  const [dietaryHabit, setDietaryHabit] = useState<string>("Standard / Balanced");
  const [dietaryNotes, setDietaryNotes] = useState<string>("");
  const [allergies, setAllergies] = useState<string[]>(["No food allergies"]);
  const [allergiesOther, setAllergiesOther] = useState<string>("");

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleMultiOption = (
    current: string[],
    setter: (next: string[]) => void,
    item: string,
    noneOption: string
  ) => {
    if (item === noneOption) {
      setter([noneOption]);
      return;
    }
    const withoutNone = current.filter((x) => x !== noneOption);
    if (withoutNone.includes(item)) {
      const next = withoutNone.filter((x) => x !== item);
      setter(next.length > 0 ? next : [noneOption]);
    } else {
      setter([...withoutNone, item]);
    }
  };

  const handleSubmit = async () => {
    const h = Number(heightCm);
    const w = Number(weightKg);
    const sleep = Number(sleepHoursPerNight);
    const tw = targetWeightKg.trim() ? Number(targetWeightKg) : undefined;

    if (!h || h < 50 || h > 250) {
      setError("Height must be between 50 and 250 cm.");
      return;
    }
    if (!w || w < 20 || w > 300) {
      setError("Weight must be between 20 and 300 kg.");
      return;
    }
    if (tw !== undefined && (isNaN(tw) || tw < 20 || tw > 300)) {
      setError("Target weight must be between 20 and 300 kg.");
      return;
    }
    if (!sleep || sleep < 1 || sleep > 24) {
      setError("Sleep duration must be between 1 and 24 hours.");
      return;
    }

    const finalBudget =
      dailyBudget === "Other"
        ? customBudget.trim() || "Custom budget"
        : dailyBudget;

    setSubmitting(true);
    setError(null);
    try {
      await api.post("/api/customers/me/assessment", {
        medicalHistory: {
          hasCardiovascularIssues,
          hasAsthmaOrRespiratory,
          bloodPressure,
          hasSpineOrJointInjuries,
          injuryDetails: injuryDetails.trim() || undefined,
          hasSevereInjury,
          digestiveConditions,
          digestiveDetails: digestiveDetails.trim() || undefined,
        },
        fitnessGoals: {
          primaryGoal,
          targetWeightKg: tw,
        },
        lifestyleHabits: {
          activityLevel,
          sleepHoursPerNight: sleep,
          mealsPerDay,
          dailyBudget: finalBudget,
          allergies,
          allergiesOther: allergiesOther.trim() || undefined,
          dietaryHabit,
          dietaryNotes: dietaryNotes.trim() || undefined,
        },
        bodyMetrics: {
          heightCm: h,
          weightKg: w,
        },
      });
      onCompleted();
    } catch (err: any) {
      const msg = Array.isArray(err?.data?.message)
        ? err.data.message.join(", ")
        : err?.data?.message || err?.message || "Unable to save health assessment.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className={`rounded-xl border border-emerald-500/20 bg-[#0b0d11] ${
        compact ? "p-3.5 space-y-3" : "p-4 space-y-4"
      } text-left`}
    >
      <div className="flex items-start gap-2.5 pb-2 border-b border-white/[0.06]">
        <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
          <HeartPulse className="w-4 h-4" />
        </div>
        <div>
          <h4 className="text-xs font-bold text-white">
            Step 1: Health & Fitness Assessment
          </h4>
          <p className="text-[11px] text-zinc-400">
            Saved directly to your training profile for your coach.
          </p>
        </div>
      </div>

      {/* 1. Body Metrics */}
      <div className="grid grid-cols-3 gap-2">
        <div className="space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Height (cm)
          </label>
          <input
            type="number"
            value={heightCm}
            onChange={(e) => setHeightCm(e.target.value)}
            min={50}
            max={250}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Weight (kg)
          </label>
          <input
            type="number"
            value={weightKg}
            onChange={(e) => setWeightKg(e.target.value)}
            min={20}
            max={300}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          />
        </div>
        <div className="space-y-1">
          <label className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Target (kg)
          </label>
          <input
            type="number"
            value={targetWeightKg}
            onChange={(e) => setTargetWeightKg(e.target.value)}
            placeholder="Optional"
            min={20}
            max={300}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white placeholder:text-zinc-600 focus:outline-none focus:border-emerald-500/50"
          />
        </div>
      </div>

      {/* 2. Primary Goal */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Primary Fitness Goal
        </span>
        <div className="flex flex-wrap gap-1.5">
          {FITNESS_GOALS.map((goal) => (
            <button
              key={goal}
              type="button"
              onClick={() => setPrimaryGoal(goal)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium transition cursor-pointer ${
                primaryGoal === goal
                  ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                  : "bg-[#111622] border-zinc-800 text-zinc-400 hover:border-zinc-700"
              }`}
            >
              {goal}
            </button>
          ))}
        </div>
      </div>

      {/* 3. Activity, Sleep, Meals & Blood Pressure */}
      <div className="grid grid-cols-2 gap-2">
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Activity Level
          </span>
          <select
            value={activityLevel}
            onChange={(e) => setActivityLevel(e.target.value as any)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          >
            {ACTIVITY_LEVELS.map((lvl) => (
              <option key={lvl.id} value={lvl.id}>
                {lvl.title}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Blood Pressure
          </span>
          <select
            value={bloodPressure}
            onChange={(e) => setBloodPressure(e.target.value as any)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          >
            <option value="NORMAL">Normal</option>
            <option value="HIGH">High</option>
            <option value="LOW">Low</option>
          </select>
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Sleep (hrs/night)
          </span>
          <input
            type="number"
            step="0.5"
            min={1}
            max={24}
            value={sleepHoursPerNight}
            onChange={(e) => setSleepHoursPerNight(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          />
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Meals / Day
          </span>
          <select
            value={mealsPerDay}
            onChange={(e) => setMealsPerDay(Number(e.target.value))}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          >
            {MEAL_OPTIONS.map((m) => (
              <option key={m.val} value={m.val}>
                {m.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 4. Diet & Budget */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Dietary Preference
          </span>
          <select
            value={dietaryHabit}
            onChange={(e) => setDietaryHabit(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          >
            {DIETARY_OPTIONS.map((d) => (
              <option key={d.id} value={d.id}>
                {d.label}
              </option>
            ))}
          </select>
        </div>
        <div className="space-y-1">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
            Daily Food Budget
          </span>
          <select
            value={dailyBudget}
            onChange={(e) => setDailyBudget(e.target.value)}
            className="w-full px-2.5 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white focus:outline-none focus:border-emerald-500/50"
          >
            {BUDGET_OPTIONS.map((b) => (
              <option key={b.id} value={b.id}>
                {b.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {dailyBudget === "Other" && (
        <input
          type="text"
          value={customBudget}
          onChange={(e) => setCustomBudget(e.target.value)}
          placeholder="Enter your custom daily food budget..."
          className="w-full px-3 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
        />
      )}

      {dietaryHabit === "Other" && (
        <input
          type="text"
          value={dietaryNotes}
          onChange={(e) => setDietaryNotes(e.target.value)}
          placeholder="Describe your dietary preference..."
          className="w-full px-3 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
        />
      )}

      {/* 5. Medical & Injury Screening */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Medical & Injury Screening
        </span>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px]">
          <label className="flex items-center gap-2 p-2 rounded-lg bg-[#111622] border border-zinc-800 cursor-pointer text-zinc-300">
            <input
              type="checkbox"
              checked={hasCardiovascularIssues}
              onChange={(e) => setHasCardiovascularIssues(e.target.checked)}
              className="accent-emerald-500"
            />
            <span>Cardiovascular / Heart issues</span>
          </label>
          <label className="flex items-center gap-2 p-2 rounded-lg bg-[#111622] border border-zinc-800 cursor-pointer text-zinc-300">
            <input
              type="checkbox"
              checked={hasAsthmaOrRespiratory}
              onChange={(e) => setHasAsthmaOrRespiratory(e.target.checked)}
              className="accent-emerald-500"
            />
            <span>Asthma / Respiratory issues</span>
          </label>
          <label className="flex items-center gap-2 p-2 rounded-lg bg-[#111622] border border-zinc-800 cursor-pointer text-zinc-300">
            <input
              type="checkbox"
              checked={hasSpineOrJointInjuries}
              onChange={(e) => setHasSpineOrJointInjuries(e.target.checked)}
              className="accent-emerald-500"
            />
            <span>Spine / Joint / Knee injury</span>
          </label>
          <label className="flex items-center gap-2 p-2 rounded-lg bg-[#111622] border border-zinc-800 cursor-pointer text-zinc-300">
            <input
              type="checkbox"
              checked={hasSevereInjury}
              onChange={(e) => setHasSevereInjury(e.target.checked)}
              className="accent-emerald-500"
            />
            <span>Severe injury / Disc herniation</span>
          </label>
        </div>
      </div>

      {(hasSpineOrJointInjuries || hasSevereInjury) && (
        <input
          type="text"
          value={injuryDetails}
          onChange={(e) => setInjuryDetails(e.target.value)}
          placeholder="Brief injury details (e.g., mild lower back pain)..."
          className="w-full px-3 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
        />
      )}

      {/* 6. Digestive Conditions */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Digestive Conditions
        </span>
        <div className="flex flex-wrap gap-1.5">
          {DIGESTIVE_OPTIONS.map((item) => {
            const active = digestiveConditions.includes(item);
            return (
              <button
                key={item}
                type="button"
                onClick={() =>
                  toggleMultiOption(
                    digestiveConditions,
                    setDigestiveConditions,
                    item,
                    "No digestive conditions"
                  )
                }
                className={`px-2 py-1 rounded-lg border text-[10px] font-medium transition cursor-pointer ${
                  active
                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                    : "bg-[#111622] border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                {item}
              </button>
            );
          })}
        </div>
        {!digestiveConditions.includes("No digestive conditions") && (
          <input
            type="text"
            value={digestiveDetails}
            onChange={(e) => setDigestiveDetails(e.target.value)}
            placeholder="Additional digestive notes (optional)..."
            className="w-full px-3 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
          />
        )}
      </div>

      {/* 7. Food Allergies */}
      <div className="space-y-1.5">
        <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
          Food Allergies
        </span>
        <div className="flex flex-wrap gap-1.5">
          {ALLERGY_OPTIONS.map((item) => {
            const active = allergies.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  toggleMultiOption(
                    allergies,
                    setAllergies,
                    item.id,
                    "No food allergies"
                  )
                }
                className={`px-2 py-1 rounded-lg border text-[10px] font-medium transition cursor-pointer ${
                  active
                    ? "bg-emerald-500/15 border-emerald-500/50 text-emerald-300"
                    : "bg-[#111622] border-zinc-800 text-zinc-400 hover:border-zinc-700"
                }`}
              >
                {item.label}
              </button>
            );
          })}
        </div>
        {allergies.includes("Other") && (
          <input
            type="text"
            value={allergiesOther}
            onChange={(e) => setAllergiesOther(e.target.value)}
            placeholder="Specify other food allergies..."
            className="w-full px-3 py-1.5 rounded-lg bg-[#111622] border border-zinc-800 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/50"
          />
        )}
      </div>

      {error && <p className="text-[11px] text-rose-400">{error}</p>}

      <button
        type="button"
        disabled={submitting}
        onClick={handleSubmit}
        className="w-full py-2.5 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 text-zinc-950 font-semibold text-xs transition flex items-center justify-center gap-1.5 cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Saving Health Profile...</span>
          </>
        ) : (
          <>
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Save Health Profile & Continue to Availability</span>
          </>
        )}
      </button>
    </div>
  );
}
