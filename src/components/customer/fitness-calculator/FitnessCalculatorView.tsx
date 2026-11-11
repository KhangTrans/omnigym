"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Activity,
  Flame,
  Zap,
  TrendingDown,
  TrendingUp,
  Minus,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  UserCheck,
  Sparkles,
  Loader2,
  HeartPulse,
  Utensils,
  Dumbbell,
  BookmarkCheck,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";

type ActivityLevelType =
  | "sedentary"
  | "lightly_active"
  | "moderately_active"
  | "very_active"
  | "extra_active";

interface FitnessResponse {
  bmi: number;
  bmiCategory: string;
  bmiCategoryKey: "underweight" | "normal" | "overweight" | "obese";
  bmr: number;
  tdee: number;
  activityMultiplier: number;
  caloriesTarget: {
    maintain: number;
    weightLoss: number;
    muscleGain: number;
  };
  macronutrients: {
    proteinGrams: number;
    carbGrams: number;
    fatGrams: number;
    ratio: string;
  };
  advice: {
    nutrition: string;
    workout: string;
    summary: string;
  };
  savedToProfile: boolean;
  metricId?: string;
  message: string;
}

export default function CalculateFitnessPage() {
  const { isSignedIn } = useAuth();

  // Form State: Khởi tạo giá trị tĩnh chuẩn SSR chống lỗi Hydration Mismatch
  const [gender, setGender] = useState<"male" | "female">("male");
  const [age, setAge] = useState<string>("");
  const [heightCm, setHeightCm] = useState<string>("");
  const [weightKg, setWeightKg] = useState<string>("");
  const [activityLevel, setActivityLevel] =
    useState<ActivityLevelType>("moderately_active");
  const [autoSaveToProfile, setAutoSaveToProfile] = useState<boolean>(true);

  // Request & Response State
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [hasSaved, setHasSaved] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [result, setResult] = useState<FitnessResponse | null>(null);

  // Đọc bộ nhớ tạm localStorage an toàn bên trong useEffect (Client-only, tránh hydration mismatch)
  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const raw = localStorage.getItem("omnigym_body_metrics");
        if (raw) {
          const cached = JSON.parse(raw);
          if (cached?.gender === "FEMALE" || cached?.gender === "female") {
            setGender("female");
          } else if (cached?.gender === "MALE" || cached?.gender === "male") {
            setGender("male");
          }
          if (cached?.age) setAge(String(cached.age));
          if (cached?.height) setHeightCm(String(cached.height));
          if (cached?.weight) setWeightKg(String(cached.weight));
        }
      } catch {}
    }, 0);
    return () => clearTimeout(timer);
  }, []);

  // Auto-load profile metrics for authenticated user
  useEffect(() => {
    async function loadUserProfile() {
      if (!isSignedIn) return;

      try {
        const data = await api.get<{
          profile?: {
            gender?: string;
            dob?: string;
            latestBodyMetric?: {
              heightCm?: number;
              weightKg?: number;
            };
          };
        }>("/api/auth/profile");
        const p = data?.profile;
        if (p) {
          if (p.gender === "FEMALE") {
            setGender("female");
          } else if (p.gender === "MALE") {
            setGender("male");
          }

          if (p.dob) {
            const birthYear = new Date(p.dob).getFullYear();
            const currentYear = new Date().getFullYear();
            const ageVal = String(Math.max(10, currentYear - birthYear));
            setAge(ageVal);
          }

          if (p.latestBodyMetric) {
            if (p.latestBodyMetric.heightCm) {
              setHeightCm(String(p.latestBodyMetric.heightCm));
            }
            if (p.latestBodyMetric.weightKg) {
              setWeightKg(String(p.latestBodyMetric.weightKg));
            }
          }
        }
      } catch (err) {
        console.error("Failed to load user profile metrics:", err);
      }
    }

    loadUserProfile();
  }, [isSignedIn]);

  // Activity level options
  const activityOptions = [
    {
      value: "sedentary",
      title: "Sedentary",
      desc: "Desk job, little or no physical exercise",
      multiplier: "1.2",
    },
    {
      value: "lightly_active",
      title: "Lightly Active",
      desc: "Light exercise or sports 1 - 3 days/week",
      multiplier: "1.375",
    },
    {
      value: "moderately_active",
      title: "Moderately Active",
      desc: "Moderate workout or sports 3 - 5 days/week",
      multiplier: "1.55",
    },
    {
      value: "very_active",
      title: "Very Active",
      desc: "Hard exercise or athletic training 6 - 7 days/week",
      multiplier: "1.725",
    },
    {
      value: "extra_active",
      title: "Extra Active",
      desc: "Very hard daily physical training or labor (2x/day)",
      multiplier: "1.9",
    },
  ];

  // Submit calculation form
  const handleCalculate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError(null);

    const numAge = Number(String(age).trim());
    const numHeight = Number(String(heightCm).replace(",", ".").trim());
    const numWeight = Number(String(weightKg).replace(",", ".").trim());

    if (!age || isNaN(numAge) || numAge < 10 || numAge > 120) {
      setFormError("Please enter a valid age between 10 and 120 years.");
      return;
    }
    if (!heightCm || isNaN(numHeight) || numHeight < 50 || numHeight > 250) {
      setFormError("Please enter a valid height between 50 and 250 cm.");
      return;
    }
    if (!weightKg || isNaN(numWeight) || numWeight < 20 || numWeight > 300) {
      setFormError("Please enter a valid weight between 20 and 300 kg.");
      return;
    }

    setIsCalculating(true);
    setHasSaved(false);

    try {
      const shouldSave = isSignedIn && autoSaveToProfile;
      const data = await api.post<FitnessResponse>("/api/fitness/calculate", {
        gender,
        age: numAge,
        heightCm: numHeight,
        weightKg: numWeight,
        activityLevel,
        saveToProfile: shouldSave,
      });

      setResult(data);
      if (data.savedToProfile) {
        setHasSaved(true);
        setSuccessToast("Calculated and updated your body metrics into your profile!");
        setTimeout(() => setSuccessToast(null), 4000);
      }

      setTimeout(() => {
        const resultSection = document.getElementById("ket-qua-tinh-toan");
        if (resultSection) {
          resultSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : "An error occurred during calculation.";
      setFormError(errorMsg);
    } finally {
      setIsCalculating(false);
    }
  };

  // Save results to user profile
  const handleSaveToProfile = async () => {
    if (!isSignedIn) return;
    if (hasSaved) return;

    setIsSaving(true);
    setFormError(null);

    try {
      const numAge = Number(age);
      const numHeight = Number(heightCm);
      const numWeight = Number(weightKg);

      const data = await api.post<FitnessResponse>("/api/fitness/calculate", {
        gender,
        age: numAge,
        heightCm: numHeight,
        weightKg: numWeight,
        activityLevel,
        saveToProfile: true,
      });

      setResult(data);
      if (data.savedToProfile) {
        setHasSaved(true);
        setSuccessToast("Body metrics saved to your profile successfully!");
        setTimeout(() => setSuccessToast(null), 4000);
      } else {
        setFormError(data.message || "Unable to save metrics at this time.");
      }
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Connection error when saving metrics.";
      setFormError(errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  // BMI indicator percentage
  const getBmiPositionPercent = (bmiVal: number) => {
    const minVal = 14;
    const maxVal = 36;
    const clamped = Math.max(minVal, Math.min(maxVal, bmiVal));
    return ((clamped - minVal) / (maxVal - minVal)) * 100;
  };

  // BMI category badge colors
  const getBmiCategoryBadge = (categoryKey: string) => {
    switch (categoryKey) {
      case "underweight":
        return {
          bg: "bg-sky-500/10 text-sky-400 border-sky-500/30",
          dot: "bg-sky-400",
          barColor: "text-sky-400",
        };
      case "normal":
        return {
          bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
          dot: "bg-emerald-400",
          barColor: "text-emerald-400",
        };
      case "overweight":
        return {
          bg: "bg-amber-500/10 text-amber-400 border-amber-500/30",
          dot: "bg-amber-400",
          barColor: "text-amber-400",
        };
      case "obese":
        return {
          bg: "bg-rose-500/10 text-rose-400 border-rose-500/30",
          dot: "bg-rose-400",
          barColor: "text-rose-400",
        };
      default:
        return {
          bg: "bg-zinc-800 text-zinc-300 border-zinc-700",
          dot: "bg-zinc-400",
          barColor: "text-zinc-400",
        };
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-7xl mx-auto">
      {/* Success Toast */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-emerald-500 text-zinc-950 font-bold px-5 py-3.5 rounded-2xl shadow-2xl shadow-emerald-500/30 border border-emerald-400 animate-slide-up">
          <BookmarkCheck className="w-5 h-5 shrink-0" />
          <span className="text-sm">{successToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-2xl bg-[#111622] border border-white/[0.07] p-6 md:p-8">
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-emerald-400 text-xs font-medium">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              Body Metrics Calculator
            </div>
            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight">
              Calculate Fitness Metrics & Nutrition
            </h1>
            <p className="text-sm text-zinc-400 leading-relaxed">
              Instantly calculate your Body Mass Index (BMI), Basal Metabolic Rate (BMR), and Total Daily Energy Expenditure (TDEE) based on the international Mifflin-St Jeor formula.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/trainers"
              className="px-4 py-2.5 rounded-xl bg-white/[0.05] hover:bg-white/[0.1] text-zinc-200 border border-white/[0.1] font-medium text-xs transition flex items-center justify-center gap-2"
            >
              <Dumbbell className="w-4 h-4 text-emerald-400" />
              Consult with a Trainer
            </Link>
          </div>
        </div>
      </div>

      {/* Grid: Input Form (Left) & Results Display (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Input Form */}
        <div className="lg:col-span-5 bg-[#111622] border border-white/[0.07] rounded-2xl p-6 md:p-7 space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-white/[0.06]">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-emerald-400">
                <HeartPulse className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-semibold text-white">Body Parameters</h2>
                <p className="text-xs text-zinc-400">
                  {isSignedIn
                    ? "Synced from your profile"
                    : "Enter your metrics to calculate"}
                </p>
              </div>
            </div>
            {isSignedIn && (
              <label className="flex items-center gap-1.5 cursor-pointer select-none text-[11px] text-zinc-400 hover:text-white bg-[#090d14] px-2.5 py-1.5 rounded-lg border border-white/[0.08] transition shrink-0">
                <input
                  type="checkbox"
                  checked={autoSaveToProfile}
                  onChange={(e) => setAutoSaveToProfile(e.target.checked)}
                  className="w-3.5 h-3.5 accent-emerald-500 rounded"
                />
                <span className="hidden sm:inline">Auto-save to profile</span>
                <span className="sm:hidden">Save</span>
              </label>
            )}
          </div>

          <form onSubmit={handleCalculate} className="space-y-5">
            {/* Gender */}
            <div className="space-y-2">
              <label className="block text-xs font-medium text-zinc-400">
                Gender
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`py-2.5 px-4 rounded-xl border text-xs font-semibold transition flex items-center justify-center gap-2 ${
                    gender === "male"
                      ? "bg-zinc-100 text-zinc-950 border-transparent shadow-xs"
                      : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:border-white/[0.15]"
                  }`}
                >
                  Male
                </button>
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`py-2.5 px-4 rounded-xl border text-xs font-semibold transition flex items-center justify-center gap-2 ${
                    gender === "female"
                      ? "bg-zinc-100 text-zinc-950 border-transparent shadow-xs"
                      : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:text-zinc-200 hover:border-white/[0.15]"
                  }`}
                >
                  Female
                </button>
              </div>
            </div>

            {/* Age, Height, Weight */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              {/* Age */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Age
                </label>
                <input
                  type="number"
                  min={10}
                  max={120}
                  value={age}
                  onChange={(e) => setAge(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-xl text-sm font-semibold text-white focus:outline-none transition tabular-nums"
                  placeholder="25"
                  required
                />
              </div>

              {/* Height */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Height (cm)
                </label>
                <input
                  type="number"
                  step="any"
                  min={50}
                  max={250}
                  value={heightCm}
                  onChange={(e) => setHeightCm(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-xl text-sm font-semibold text-white focus:outline-none transition tabular-nums"
                  placeholder="170"
                  required
                />
              </div>

              {/* Weight */}
              <div className="space-y-1.5">
                <label className="block text-xs font-medium text-zinc-400">
                  Weight (kg)
                </label>
                <input
                  type="number"
                  step="any"
                  min={20}
                  max={300}
                  value={weightKg}
                  onChange={(e) => setWeightKg(e.target.value)}
                  className="w-full px-3.5 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-xl text-sm font-semibold text-white focus:outline-none transition tabular-nums"
                  placeholder="65"
                  required
                />
              </div>
            </div>

            {/* Daily Activity Level */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-medium text-zinc-400">
                  Daily Activity Level
                </label>
                <span className="text-[11px] text-zinc-400">
                  TDEE Factor
                </span>
              </div>
              <div className="space-y-2">
                {activityOptions.map((opt) => (
                  <label
                    key={opt.value}
                    onClick={() =>
                      setActivityLevel(opt.value as ActivityLevelType)
                    }
                    className={`block p-3 rounded-xl border cursor-pointer transition text-left ${
                      activityLevel === opt.value
                        ? "bg-white/[0.05] border-white/20"
                        : "bg-[#090d14] border-white/[0.06] hover:border-white/[0.12]"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                            activityLevel === opt.value
                              ? "border-emerald-400 bg-emerald-400"
                              : "border-zinc-600 bg-transparent"
                          }`}
                        >
                          {activityLevel === opt.value && (
                            <div className="w-1.5 h-1.5 bg-zinc-950 rounded-full" />
                          )}
                        </div>
                        <div>
                          <p
                            className={`text-xs font-medium ${
                              activityLevel === opt.value
                                ? "text-white"
                                : "text-zinc-300"
                            }`}
                          >
                            {opt.title}
                          </p>
                          <p className="text-[11px] text-zinc-400">{opt.desc}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-semibold text-emerald-400/90 ml-2 tabular-nums">
                        x{opt.multiplier}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Error Message */}
            {formError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isCalculating}
              className="w-full py-3 px-5 rounded-xl bg-zinc-100 hover:bg-white active:scale-[0.99] text-zinc-950 font-semibold text-sm transition shadow-xs flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isCalculating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Calculating metrics...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4 text-zinc-900" />
                  <span>
                    {isSignedIn && autoSaveToProfile
                      ? "Calculate & Update Profile"
                      : "Calculate Fitness Metrics"}
                  </span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Results Block */}
        <div id="ket-qua-tinh-toan" className="lg:col-span-7 space-y-6">
          {result ? (
            <div className="space-y-6 animate-fade-in">
              {/* Primary Score Cards: BMI, BMR, TDEE */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {/* BMI Card */}
                <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-zinc-400">
                      BMI Score
                    </span>
                    <span
                      className={`text-[11px] font-medium px-2 py-0.5 rounded-md border ${
                        getBmiCategoryBadge(result.bmiCategoryKey).bg
                      }`}
                    >
                      {result.bmiCategory}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-bold text-white tabular-nums">
                      {result.bmi}
                    </span>
                    <span className="text-xs text-zinc-400">kg/m²</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 line-clamp-2">
                    {result.advice.summary}
                  </p>
                </div>

                {/* BMR Card */}
                <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-zinc-400">
                      BMR Rate
                    </span>
                    <Flame className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-bold text-amber-400 tabular-nums">
                      {result.bmr.toLocaleString()}
                    </span>
                    <span className="text-xs text-zinc-400">kcal/day</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Basal metabolic rate at rest
                  </p>
                </div>

                {/* TDEE Card */}
                <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-4 sm:p-5 space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-medium text-zinc-400">
                      TDEE Rate
                    </span>
                    <Zap className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-2xl sm:text-3xl font-bold text-emerald-400 tabular-nums">
                      {result.tdee.toLocaleString()}
                    </span>
                    <span className="text-xs text-zinc-400">kcal/day</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Total daily calorie expenditure
                  </p>
                </div>
              </div>

              {/* BMI Scale */}
              <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-semibold text-zinc-300">
                    Body Mass Index (BMI) Scale
                  </h3>
                  <span className="text-xs text-zinc-400">
                    Current:{" "}
                    <strong className="text-white tabular-nums">{result.bmi}</strong>
                  </span>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <div className="relative pt-6 pb-2">
                    {/* Position pointer */}
                    <div
                      className="absolute top-0 transform -translate-x-1/2 flex flex-col items-center transition-all duration-500"
                      style={{
                        left: `${getBmiPositionPercent(result.bmi)}%`,
                      }}
                    >
                      <span className="px-2 py-0.5 rounded bg-white text-zinc-950 font-bold text-[10px] tabular-nums shadow-sm">
                        {result.bmi}
                      </span>
                      <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-white mt-0.5" />
                    </div>

                    {/* 4 Category Bars */}
                    <div className="h-2 rounded-full flex overflow-hidden w-full bg-zinc-800">
                      <div
                        className="bg-sky-400/80 h-full transition-all"
                        style={{ width: "20.45%" }}
                        title="Underweight (< 18.5)"
                      />
                      <div
                        className="bg-emerald-500/80 h-full transition-all"
                        style={{ width: "29.1%" }}
                        title="Normal (18.5 - 24.9)"
                      />
                      <div
                        className="bg-amber-400/80 h-full transition-all"
                        style={{ width: "22.7%" }}
                        title="Overweight (25.0 - 29.9)"
                      />
                      <div
                        className="bg-rose-500/80 h-full transition-all"
                        style={{ width: "27.75%" }}
                        title="Obese (≥ 30.0)"
                      />
                    </div>
                  </div>

                  {/* 4 Category Labels */}
                  <div className="grid grid-cols-4 text-center text-[10px] font-medium">
                    <div className="text-sky-400">
                      Underweight
                      <span className="block text-[9px] text-zinc-500 tabular-nums">
                        &lt; 18.5
                      </span>
                    </div>
                    <div className="text-emerald-400">
                      Normal
                      <span className="block text-[9px] text-zinc-500 tabular-nums">
                        18.5 - 24.9
                      </span>
                    </div>
                    <div className="text-amber-400">
                      Overweight
                      <span className="block text-[9px] text-zinc-500 tabular-nums">
                        25.0 - 29.9
                      </span>
                    </div>
                    <div className="text-rose-400">
                      Obese
                      <span className="block text-[9px] text-zinc-500 tabular-nums">
                        ≥ 30.0
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Target Calories */}
              <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-semibold text-zinc-300">
                    Daily Calorie Nutrition Targets
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {/* Maintain */}
                  <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.06] space-y-1">
                    <div className="flex items-center justify-between text-zinc-400 text-xs">
                      <span>Maintain Weight</span>
                      <Minus className="w-3.5 h-3.5 text-zinc-500" />
                    </div>
                    <div className="text-lg font-bold text-white tabular-nums">
                      {result.caloriesTarget.maintain.toLocaleString()}{" "}
                      <span className="text-xs text-zinc-400 font-normal">
                        kcal
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      Balancing intake and expenditure
                    </p>
                  </div>

                  {/* Weight Loss */}
                  <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.06] space-y-1">
                    <div className="flex items-center justify-between text-amber-400 text-xs">
                      <span>Safe Fat Loss</span>
                      <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <div className="text-lg font-bold text-amber-400 tabular-nums">
                      {result.caloriesTarget.weightLoss.toLocaleString()}{" "}
                      <span className="text-xs text-zinc-400 font-normal">
                        kcal
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      500 kcal/day deficit for fat loss
                    </p>
                  </div>

                  {/* Muscle Gain */}
                  <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.06] space-y-1">
                    <div className="flex items-center justify-between text-emerald-400 text-xs">
                      <span>Lean Muscle Gain</span>
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <div className="text-lg font-bold text-emerald-400 tabular-nums">
                      {result.caloriesTarget.muscleGain.toLocaleString()}{" "}
                      <span className="text-xs text-zinc-400 font-normal">
                        kcal
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400">
                      300 kcal/day surplus for muscle hypertrophy
                    </p>
                  </div>
                </div>

                {/* Macronutrients Ratio */}
                <div className="pt-3 border-t border-white/[0.06] space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-zinc-400">
                      Recommended Macro Distribution ({result.macronutrients.ratio})
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-2.5 rounded-xl bg-[#090d14] border border-white/[0.06]">
                      <span className="block text-[10px] text-zinc-400 font-medium">
                        Protein
                      </span>
                      <span className="text-sm font-bold text-white tabular-nums">
                        {result.macronutrients.proteinGrams}g
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#090d14] border border-white/[0.06]">
                      <span className="block text-[10px] text-zinc-400 font-medium">
                        Carbs
                      </span>
                      <span className="text-sm font-bold text-white tabular-nums">
                        {result.macronutrients.carbGrams}g
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-[#090d14] border border-white/[0.06]">
                      <span className="block text-[10px] text-zinc-400 font-medium">
                        Fat
                      </span>
                      <span className="text-sm font-bold text-white tabular-nums">
                        {result.macronutrients.fatGrams}g
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Expert Advice */}
              <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-5 sm:p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-semibold text-zinc-300">
                    Professional Guidance
                  </h3>
                </div>

                <div className="space-y-3">
                  {/* Nutrition */}
                  <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.06] space-y-1">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                      <Utensils className="w-3.5 h-3.5" />
                      <span>Nutrition Strategy</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {result.advice.nutrition}
                    </p>
                  </div>

                  {/* Workout */}
                  <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.06] space-y-1">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-semibold">
                      <Dumbbell className="w-3.5 h-3.5" />
                      <span>Training Recommendations</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {result.advice.workout}
                    </p>
                  </div>
                </div>
              </div>

              {/* Permissions & Actions (Guest vs User) */}
              {!isSignedIn ? (
                /* Guest: Register CTA */
                <div className="p-6 rounded-2xl bg-[#111622] border border-white/[0.07] space-y-4">
                  <div className="flex items-start gap-3.5">
                    <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-emerald-400 shrink-0">
                      <UserCheck className="w-4 h-4" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-semibold text-white">
                        Save your fitness journey to your personal profile
                      </h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Register for an OmniGym account to automatically save your biometrics, track body composition changes over time, and receive personalized coaching plans from certified trainers.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-1">
                    <Link
                      href="/register"
                      className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition flex items-center justify-center gap-2 shadow-xs"
                    >
                      <span>Sign Up for Free</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/login"
                      className="px-4 py-2.5 rounded-xl border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.04] text-zinc-300 font-medium text-xs transition flex items-center justify-center gap-2"
                    >
                      <span>Already have an account? Sign In</span>
                    </Link>
                  </div>
                </div>
              ) : (
                /* Customer: Save to Profile Button */
                <div className="p-5 rounded-2xl bg-[#111622] border border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-0.5 text-center sm:text-left">
                    <h4 className="text-sm font-semibold text-white flex items-center justify-center sm:justify-start gap-2">
                      <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                      Save to Personal Profile
                    </h4>
                    <p className="text-xs text-zinc-400">
                      Record these metrics into your fitness history to track your transformation progress and assist your coach.
                    </p>
                  </div>

                  <button
                    onClick={handleSaveToProfile}
                    disabled={isSaving || hasSaved}
                    className={`px-5 py-2.5 rounded-xl font-semibold text-xs transition flex items-center justify-center gap-2 shrink-0 cursor-pointer ${
                      hasSaved
                        ? "bg-white/[0.05] text-emerald-400 border border-emerald-500/20 cursor-default"
                        : "bg-zinc-100 hover:bg-white text-zinc-950 shadow-xs active:scale-95"
                    }`}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving...</span>
                      </>
                    ) : hasSaved ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Saved to profile</span>
                      </>
                    ) : (
                      <>
                        <BookmarkCheck className="w-4 h-4" />
                        <span>Save to profile</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Initial state */
            <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-8 md:p-12 text-center space-y-4">
              <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-emerald-400 mx-auto">
                <Activity className="w-6 h-6" />
              </div>
              <div className="space-y-1.5 max-w-md mx-auto">
                <h3 className="text-base font-semibold text-white">
                  Ready to Measure Your Biometrics
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Enter your gender, age, height, weight, and activity level in the form, then click <strong>&ldquo;Calculate Fitness Metrics&rdquo;</strong> to view your detailed transformation report.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto pt-2 text-left">
                <div className="p-3 rounded-xl bg-[#090d14] border border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-emerald-400">Standardized BMI</p>
                  <p className="text-[10px] text-zinc-400">Assesses underweight, normal, or overweight</p>
                </div>
                <div className="p-3 rounded-xl bg-[#090d14] border border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-amber-400">Biological BMR</p>
                  <p className="text-[10px] text-zinc-400">Energy consumed at basal resting state</p>
                </div>
                <div className="p-3 rounded-xl bg-[#090d14] border border-white/[0.06]">
                  <p className="text-[11px] font-semibold text-sky-400">Dynamic TDEE</p>
                  <p className="text-[10px] text-zinc-400">Total calories required daily</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
