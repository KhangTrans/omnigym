"use client";

import React, { useState } from "react";
import { Search, Sparkles, CheckCircle2, Loader2 } from "lucide-react";
import { PlanOption } from "./types";

interface TemplatePlanPickerProps {
  plans: PlanOption[];
  loadingPlans: boolean;
  selectedPlanId: string;
  onSelectPlanId: (id: string) => void;
  onSwitchToCustom: () => void;
}

export function TemplatePlanPicker({
  plans,
  loadingPlans,
  selectedPlanId,
  onSelectPlanId,
  onSwitchToCustom,
}: TemplatePlanPickerProps) {
  const [planSearch, setPlanSearch] = useState("");

  const filteredPlans = plans.filter(
    (p) =>
      p.planName.toLowerCase().includes(planSearch.toLowerCase()) ||
      p.goal.toLowerCase().includes(planSearch.toLowerCase())
  );

  return (
    <div className="space-y-2.5">
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
        <input
          type="text"
          value={planSearch}
          onChange={(e) => setPlanSearch(e.target.value)}
          placeholder="Search templates by name or goal..."
          className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
        />
      </div>

      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        <div
          onClick={() => onSelectPlanId("")}
          className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
            selectedPlanId === ""
              ? "bg-emerald-500/15 border-emerald-500/60 ring-1 ring-emerald-500/30 text-white"
              : "bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <p className="font-bold text-xs">
                Open Session (Flexible Training)
              </p>
              <p className="text-[11px] text-zinc-400">
                No template assigned; trainer guides client directly.
              </p>
            </div>
          </div>
          {selectedPlanId === "" && (
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          )}
        </div>

        {loadingPlans && (
          <div className="py-6 text-center text-zinc-500 text-xs flex items-center justify-center gap-2">
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
            <span>Loading templates...</span>
          </div>
        )}

        {!loadingPlans && filteredPlans.length === 0 && (
          <div className="py-6 text-center text-zinc-500 text-xs">
            No matching templates found. Switch to{" "}
            <span
              className="text-emerald-400 font-semibold cursor-pointer"
              onClick={onSwitchToCustom}
            >
              "Custom Exercises"
            </span>{" "}
            to pick exercises directly.
          </div>
        )}

        {filteredPlans.map((plan) => {
          const isSelected = selectedPlanId === plan.id;
          return (
            <div
              key={plan.id}
              onClick={() => onSelectPlanId(plan.id)}
              className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                isSelected
                  ? "bg-emerald-500/15 border-emerald-500/60 ring-1 ring-emerald-500/30 text-white"
                  : "bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
              }`}
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 flex items-center justify-center font-bold text-xs uppercase">
                  {plan.planName.slice(0, 2)}
                </div>
                <div>
                  <p className="font-bold text-xs text-white">{plan.planName}</p>
                  <p className="text-[11px] text-zinc-400">
                    {plan.totalExercises
                      ? `${plan.totalExercises} Exercises`
                      : "Full routine"}{" "}
                    · {plan.durationWeeks} weeks · {plan.goal}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                  {plan.daysPerWeek} days/week
                </span>
                {isSelected && (
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
