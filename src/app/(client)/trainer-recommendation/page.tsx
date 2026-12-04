"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Flame,
  Dumbbell,
  Zap,
  HeartPulse,
  ShieldPlus,
  Loader2,
  AlertCircle,
  RotateCcw,
  Clock,
  ArrowLeft,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import {
  FitnessGoalCode,
  RecommendedTrainerItem,
  RecommendTrainerResponse,
} from "@/components/customer/trainers/recommendation/types";
import {
  GOAL_OPTIONS,
  BUDGET_PRESETS,
} from "@/components/customer/trainers/recommendation/recommendation-utils";
import { TrainerRecommendationResultCard } from "@/components/customer/trainers/recommendation/TrainerRecommendationResultCard";

export default function TrainerRecommendationPage() {
  const [selectedGoals, setSelectedGoals] = useState<FitnessGoalCode[]>([
    "FAT_LOSS",
  ]);
  const [maxBudget, setMaxBudget] = useState<number>(350000);

  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<RecommendedTrainerItem[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [pkgId, setPkgId] = useState<string | null>(null);

  useEffect(() => {
    if (typeof window !== "undefined") {
      const id = new URLSearchParams(window.location.search).get("pkgId");
      if (id) setPkgId(id);
    }
  }, []);

  const toggleGoal = (code: FitnessGoalCode) => {
    setSelectedGoals((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const renderGoalIcon = (iconName: string) => {
    switch (iconName) {
      case "Flame":
        return <Flame className="h-4 w-4" />;
      case "Dumbbell":
        return <Dumbbell className="h-4 w-4" />;
      case "Zap":
        return <Zap className="h-4 w-4" />;
      case "HeartPulse":
        return <HeartPulse className="h-4 w-4" />;
      case "ShieldPlus":
      default:
        return <ShieldPlus className="h-4 w-4" />;
    }
  };

  const handleFindTrainers = async () => {
    if (maxBudget < 10000) {
      setErrorMsg("Please enter a minimum budget of 10,000 VND.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.post<RecommendTrainerResponse>(
        "/api/trainers/recommendations",
        {
          goals: selectedGoals,
          maxBudgetPerSession: Number(maxBudget),
        }
      );

      const items = res?.data || [];
      setResults(items);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "An error occurred while searching for matching personal trainers.";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setErrorMsg(null);
  };

  return (
    <div
      className={cn(
        "space-y-6 animate-fade-in text-zinc-300 mx-auto pb-16 transition-all duration-300",
        results === null ? "max-w-3xl" : "max-w-7xl"
      )}
    >
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#1f232b] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Personal Trainer Recommendation
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Analyze your fitness goals, budget, and fixed weekly available slots to recommend the top 3 optimal personal trainers.
          </p>
        </div>

        <Link
          href={pkgId ? `/packages?pkgId=${pkgId}` : "/trainers"}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#12151b] hover:bg-[#171b22] border border-[#1f232b] text-zinc-300 text-xs font-medium transition shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>{pkgId ? "Back to Selected Package" : "All Trainers"}</span>
        </Link>
      </div>

      {/* Error message */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5">Unable to complete recommendation:</span>
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* 2. Form Wizard */}
      {results === null ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-5 sm:p-7 shadow-xl space-y-6">
          {/* Step 1: Goals */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2.5">
              1. Primary Fitness Goals (Multi-select allowed)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GOAL_OPTIONS.map((g) => {
                const isSelected = selectedGoals.includes(g.code);
                return (
                  <button
                    key={g.code}
                    type="button"
                    onClick={() => toggleGoal(g.code)}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                      isSelected
                        ? "border-emerald-500 bg-emerald-500/10 text-white shadow-md shadow-emerald-500/10"
                        : "border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/60"
                    )}
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                        isSelected
                          ? "bg-emerald-500 text-zinc-950"
                          : "bg-zinc-800 text-zinc-400"
                      )}
                    >
                      {renderGoalIcon(g.iconName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold leading-snug">
                        {g.label}
                      </div>
                      <div className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                        {g.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 2: Budget */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                2. Maximum Budget Per 1-on-1 Session
              </label>
              <span className="text-sm font-bold text-emerald-400">
                {formatCurrency(maxBudget)} / session
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-2.5">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setMaxBudget(preset.value)}
                  className={cn(
                    "rounded-xl border py-2.5 px-3 text-xs font-semibold transition cursor-pointer text-center",
                    maxBudget === preset.value
                      ? "border-emerald-500 bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20"
                      : "border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Custom budget input */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-xs text-zinc-500">
                Or custom:
              </div>
              <input
                type="number"
                min={10000}
                step={10000}
                value={maxBudget > 0 ? maxBudget : ""}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : 0;
                  setMaxBudget(val);
                }}
                placeholder="Enter custom budget (e.g., 400000)"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 pl-28 pr-14 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none transition"
              />
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-semibold text-zinc-400">
                VND
              </div>
            </div>
          </div>

          {/* Safety note */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 text-xs text-zinc-400 leading-relaxed flex items-start gap-2.5">
            <Clock className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-zinc-200">Schedule Protection:</strong> The system compares your registered weekly availability with trainer schedules. Suggested slots are estimates and are not reserved.
            </span>
          </div>

          {/* Action button */}
          <button
            type="button"
            onClick={handleFindTrainers}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 px-5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 cursor-pointer disabled:opacity-50 shadow-lg shadow-emerald-500/20"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Analyzing and matching trainer schedules...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Find Matching Trainers</span>
              </>
            )}
          </button>
        </div>
      ) : (
        /* Results */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-zinc-800/80">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Top {results.length} Recommended Trainers</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                  1-on-1 PT Optimized
                </span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Ranked by schedule compatibility, Bayesian review score, and price efficiency
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-zinc-700 bg-zinc-800 text-xs font-semibold text-zinc-200 hover:text-white hover:bg-zinc-700 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
              <span>Change Criteria</span>
            </button>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-10 text-center max-w-xl mx-auto">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 mb-3.5">
                <AlertCircle className="h-7 w-7" />
              </div>
              <h4 className="text-base font-bold text-white mb-1.5">
                No matching trainers found
              </h4>
              <p className="text-xs text-zinc-400 max-w-md mx-auto mb-5 leading-relaxed">
                Trainers in this specialty may be fully booked during your preferred slots, or the budget does not match active packages.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition cursor-pointer shadow-md shadow-emerald-500/10"
              >
                Adjust Budget or Criteria
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap justify-center gap-5 sm:gap-6 items-stretch">
              {results.map((candidate, idx) => (
                <div
                  key={candidate.trainerId}
                  className="w-full sm:w-[340px] md:w-[350px] lg:w-[360px] xl:w-[380px] flex shrink-0"
                >
                  <TrainerRecommendationResultCard
                    candidate={candidate}
                    rank={idx + 1}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
