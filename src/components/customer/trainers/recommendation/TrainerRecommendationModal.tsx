"use client";

import React, { useState } from "react";
import {
  X,
  Sparkles,
  Flame,
  Dumbbell,
  Zap,
  HeartPulse,
  ShieldPlus,
  Loader2,
  AlertCircle,
  RotateCcw,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import {
  FitnessGoalCode,
  RecommendedTrainerItem,
  RecommendTrainerResponse,
} from "./types";
import { GOAL_OPTIONS, BUDGET_PRESETS } from "./recommendation-utils";
import { TrainerRecommendationResultCard } from "./TrainerRecommendationResultCard";

interface TrainerRecommendationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToast: (msg: string) => void;
}

export function TrainerRecommendationModal({
  isOpen,
  onClose,
  onToast,
}: TrainerRecommendationModalProps) {
  const [selectedGoals, setSelectedGoals] = useState<FitnessGoalCode[]>([
    "FAT_LOSS",
  ]);
  const [maxBudget, setMaxBudget] = useState<number>(350000);

  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<RecommendedTrainerItem[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  if (!isOpen) return null;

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

      if (items.length === 0) {
        onToast("No trainers currently match your full criteria.");
      }
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "An error occurred while searching for matching trainers.";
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
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-zinc-950/80 backdrop-blur-md overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-2xl rounded-2xl sm:rounded-3xl border border-zinc-800 bg-zinc-950 p-5 sm:p-6 shadow-2xl shadow-emerald-950/30 overflow-hidden my-auto max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-start justify-between pb-4 border-b border-zinc-800/80 shrink-0">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                Trainer Recommendation Assistant
              </h3>
              <p className="text-xs text-zinc-400">
                Match trainers with your goals, budget, and weekly availability
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable content */}
        <div className="overflow-y-auto py-4 flex-1 pr-1 space-y-5">
          {errorMsg && (
            <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5 text-xs text-rose-300">
              <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Form Wizard before search */}
          {results === null ? (
            <>
              {/* Step 1: Goals */}
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2">
                  1. Primary Fitness Goals (Multi-select allowed)
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {GOAL_OPTIONS.map((g) => {
                    const isSelected = selectedGoals.includes(g.code);
                    return (
                      <button
                        key={g.code}
                        type="button"
                        onClick={() => toggleGoal(g.code)}
                        className={cn(
                          "flex items-start gap-3 rounded-xl border p-3 text-left transition-all cursor-pointer",
                          isSelected
                            ? "border-emerald-500 bg-emerald-500/10 text-white"
                            : "border-zinc-800/80 bg-zinc-900/50 text-zinc-400 hover:border-zinc-700"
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
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                    2. Maximum Budget Per Session
                  </label>
                  <span className="text-xs font-bold text-emerald-400">
                    {formatCurrency(maxBudget)} / session
                  </span>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 mb-2.5">
                  {BUDGET_PRESETS.map((preset) => (
                    <button
                      key={preset.value}
                      type="button"
                      onClick={() => setMaxBudget(preset.value)}
                      className={cn(
                        "rounded-xl border py-2 px-3 text-xs font-semibold transition cursor-pointer text-center",
                        maxBudget === preset.value
                          ? "border-emerald-500 bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20 font-bold"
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
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 pl-28 pr-14 py-2 text-xs text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none transition"
                  />
                  <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-semibold text-zinc-400">
                    VND
                  </div>
                </div>
              </div>

              {/* Safety notice */}
              <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-3 text-[11px] text-zinc-400 leading-relaxed">
                💡 <span className="text-zinc-300 font-semibold">Schedule Protection:</span> The system compares your registered weekly availability with trainer schedules. Suggested slots are estimates and are not reserved.
              </div>
            </>
          ) : (
            /* Results */
            <div className="space-y-4">
              <div className="flex items-center justify-between pb-1">
                <span className="text-xs font-semibold text-zinc-300">
                  Found {results.length} matching trainers:
                </span>
                <button
                  type="button"
                  onClick={handleReset}
                  className="flex items-center gap-1.5 text-xs font-medium text-emerald-400 hover:text-emerald-300 cursor-pointer"
                >
                  <RotateCcw className="h-3.5 w-3.5" />
                  <span>Change Criteria</span>
                </button>
              </div>

              {results.length === 0 ? (
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-8 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 mb-3">
                    <AlertCircle className="h-6 w-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white mb-1">
                    No matching trainers found
                  </h4>
                  <p className="text-xs text-zinc-400 max-w-md mx-auto mb-4 leading-relaxed">
                    Trainers in this specialty may be fully booked during your available slots, or the budget does not match active packages.
                  </p>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="rounded-xl bg-zinc-800 px-4 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition cursor-pointer"
                  >
                    Adjust Budget or Availability
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {results.map((candidate, idx) => (
                    <TrainerRecommendationResultCard
                      key={candidate.trainerId}
                      candidate={candidate}
                      rank={idx + 1}
                      onCloseModal={onClose}
                    />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {results === null && (
          <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="rounded-xl px-4 py-2 text-xs font-semibold text-zinc-400 hover:text-white transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleFindTrainers}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition cursor-pointer disabled:opacity-50 shadow-lg shadow-emerald-500/20"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>Calculating Recommendations...</span>
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  <span>Find Suitable Trainers</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
