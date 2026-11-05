"use client";

import React from "react";
import { MetricSummary } from "./types";
import { kg, pct, cm, getBmiCategoryInfo } from "./body-metrics-utils";
import { StatCard } from "@/components/shared/StatCard";
import { Scale, HeartPulse, Activity, Flame, Dumbbell } from "lucide-react";

interface BodyMetricsOverviewProps {
  summary: MetricSummary | null;
}

export function BodyMetricsOverview({ summary }: BodyMetricsOverviewProps) {
  if (!summary) {
    return (
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-4">
        <StatCard
          label="Weight"
          value="Not measured"
          hint="No InBody test recorded"
          icon={Scale}
        />
        <StatCard
          label="BMI Index"
          value="--"
          hint="Calculated from InBody"
          icon={HeartPulse}
        />
        <StatCard
          label="Body Fat"
          value="--"
          hint="No test recorded"
          icon={Flame}
        />
        <StatCard
          label="Muscle Mass"
          value="--"
          hint="No test recorded"
          icon={Activity}
        />
      </div>
    );
  }

  const {
    weight,
    weightTrend,
    height,
    bmi,
    bmiCategory,
    bodyFat,
    bodyFatTrend,
    muscleMass,
    muscleMassTrend,
    completedSessions,
    totalSessions,
  } = summary;

  const bmiInfo = getBmiCategoryInfo(bmiCategory);

  // An toàn toán học chống NaN%: totalSessions > 0 ? (completedSessions / totalSessions) * 100 : 0
  const sessionProgressPct =
    totalSessions > 0
      ? Math.min(100, Math.round((completedSessions / totalSessions) * 100))
      : 0;

  return (
    <div className="space-y-4">
      {/* 4 Core InBody Metric Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5 sm:gap-4">
        {/* Card 1: Weight */}
        <StatCard
          label="Current Weight"
          value={kg(weight)}
          hint={height ? `Height: ${cm(height)}` : undefined}
          trend={
            weightTrend !== 0
              ? {
                  value: `${weightTrend > 0 ? "+" : ""}${kg(weightTrend)}`,
                  direction: weightTrend < 0 ? "down" : "up",
                }
              : undefined
          }
          icon={Scale}
        />

        {/* Card 2: BMI */}
        <StatCard
          label="BMI (Body Mass Index)"
          value={bmi ? Number(bmi).toFixed(1) : "--"}
          badge={
            <span
              className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium border ${bmiInfo.badgeClass}`}
            >
              <span className={`size-1.5 rounded-full ${bmiInfo.dotColor}`} />
              {bmiInfo.label}
            </span>
          }
          hint="Standard WHO classification"
          icon={HeartPulse}
        />

        {/* Card 3: Body Fat */}
        <StatCard
          label="Body Fat %"
          value={bodyFat !== null && bodyFat !== undefined ? pct(bodyFat) : "Not measured"}
          trend={
            bodyFatTrend !== null && bodyFatTrend !== undefined && bodyFatTrend !== 0
              ? {
                  value: `${bodyFatTrend > 0 ? "+" : ""}${pct(bodyFatTrend)}`,
                  direction: bodyFatTrend < 0 ? "down" : "up",
                }
              : undefined
          }
          hint={bodyFatTrend !== null ? "Total change vs initial" : "Measured by InBody"}
          icon={Flame}
        />

        {/* Card 4: Skeletal Muscle Mass */}
        <StatCard
          label="Muscle Mass"
          value={muscleMass !== null && muscleMass !== undefined ? kg(muscleMass) : "Not measured"}
          trend={
            muscleMassTrend !== null && muscleMassTrend !== undefined && muscleMassTrend !== 0
              ? {
                  value: `${muscleMassTrend > 0 ? "+" : ""}${kg(muscleMassTrend)}`,
                  direction: muscleMassTrend > 0 ? "up" : "down",
                }
              : undefined
          }
          hint={muscleMassTrend !== null ? "Total change vs initial" : "Measured by InBody"}
          icon={Activity}
        />
      </div>

      {/* PT Coaching Sessions Milestone Bar (if assigned to a package) */}
      {totalSessions > 0 && (
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="grid size-10 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Dumbbell className="size-5" />
            </span>
            <div>
              <h4 className="text-sm font-semibold text-white">
                Coaching Program Progress
              </h4>
              <p className="text-xs text-zinc-400">
                {completedSessions} of {totalSessions} 1:1 PT sessions completed
              </p>
            </div>
          </div>

          <div className="w-full sm:w-64 space-y-1.5">
            <div className="flex justify-between text-xs">
              <span className="text-zinc-400">Completion</span>
              <span className="font-semibold text-emerald-400 tabular-nums">
                {sessionProgressPct}%
              </span>
            </div>
            <div className="h-2 w-full bg-zinc-800 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full transition-all duration-500"
                style={{ width: `${sessionProgressPct}%` }}
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
