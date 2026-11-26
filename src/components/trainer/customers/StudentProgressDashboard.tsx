"use client";

import React, { useState } from "react";
import useSWR from "swr";
import {
  TrendingUp,
  Flame,
  Zap,
  Activity,
  Dumbbell,
  CheckCircle2,
  Loader2,
  BarChart3,
  Layers,
} from "lucide-react";
import { GymLoader } from "@/components/ui/gym-loader";

import { Panel, Grid } from "@/components/ops/kit";
import { StatCard } from "@/components/shared/StatCard";
import { SimpleLineChart, SimpleDonutChart } from "@/components/shared/charts";
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
} from "recharts";
import { cn } from "@/lib/utils";

export interface ProgressiveOverloadPoint {
  date: string;
  formattedDate: string;
  sessionNumber: number;
  sessionId: string;
  sessionTitle: string;
  volumeKg: number;
  estimatedCalories: number;
  completedSets: number;
  rpeScore?: number | null;
}

export interface WorkoutFrequencyPoint {
  period: string;
  completedCount: number;
  targetCount: number;
  adherenceRate: number;
}

export interface OneRepMaxHistoryItem {
  date: string;
  formattedDate: string;
  weightKg: number;
  reps: number;
  calculated1Rm: number;
  isPr: boolean;
}

export interface ExerciseProgression {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  current1Rm: number;
  baseline1Rm: number;
  growthPercentage: number;
  history: OneRepMaxHistoryItem[];
}

export interface PersonalRecord {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  max1RmKg: number;
  actualWeightKg: number;
  actualReps: number;
  achievedDate: string;
  formattedAchievedDate: string;
  verified: boolean;
}

export interface MuscleGroupDistribution {
  muscleGroup: string;
  volumeKg: number;
  percentage: number;
  setCount: number;
}

export interface TrainingProgressData {
  customer: {
    id: string;
    fullName: string;
    avatarUrl?: string | null;
    phone: string;
    packageName: string;
    completedSessions: number;
    totalSessions: number;
    remainingSessions: number;
  };
  kpis: {
    cumulativeVolumeKg: number;
    totalCaloriesBurned: number;
    completedSessionsCount: number;
    weeklyFrequency: number;
    totalPrsCount: number;
    overallProgressionRate: number;
  };
  progressiveOverload: ProgressiveOverloadPoint[];
  workoutFrequency: WorkoutFrequencyPoint[];
  exerciseProgressions: ExerciseProgression[];
  personalRecords: PersonalRecord[];
  muscleGroupDistribution: MuscleGroupDistribution[];
  availableExercises: { id: string; name: string; muscleGroup: string }[];
}

interface StudentProgressDashboardProps {
  customerId?: string;
  customerName?: string;
  compactHeader?: boolean;
  isCustomerSelf?: boolean;
}

// Helper to translate Vietnamese muscle group names to English
const MUSCLE_GROUP_EN: Record<string, string> = {
  Ngực: "Chest",
  Lưng: "Back",
  Chân: "Legs",
  Đùi: "Legs",
  Mông: "Glutes",
  Vai: "Shoulders",
  Tay: "Arms",
  "Tay trước": "Biceps",
  "Tay sau": "Triceps",
  Bụng: "Core",
  Core: "Core",
  Chung: "Full Body",
};

const formatMuscleGroup = (mg?: string | null): string => {
  if (!mg) return "General";
  return MUSCLE_GROUP_EN[mg] || mg;
};

const CustomVolumeTooltip = ({ active, payload }: any) => {
  if (!active || !payload || !payload.length) return null;
  const d = payload[0].payload;
  return (
    <div className="bg-[#090d14]/95 backdrop-blur-md border border-white/[0.15] rounded-xl p-3.5 shadow-2xl text-xs space-y-2.5 min-w-[240px] max-w-[320px] pointer-events-none">
      <div className="pb-2 border-b border-white/[0.08] space-y-1">
        <div className="flex items-center justify-between gap-3">
          <span className="font-bold text-white text-sm tracking-wide">{d.name}</span>
          <span className="text-[10px] text-emerald-400 font-semibold bg-emerald-500/10 px-2 py-0.5 rounded-full border border-emerald-500/20">
            Session #{d.sessionNumber ?? 1}
          </span>
        </div>
        {d.title && (
          <p className="text-[11px] text-zinc-400 font-normal leading-snug truncate" title={d.title}>
            {d.title}
          </p>
        )}
      </div>
      <div className="space-y-1.5">
        <div className="flex items-center justify-between">
          <span className="text-zinc-400 flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-emerald-400" />
            Volume Load:
          </span>
          <span className="font-black text-emerald-400 text-xs">
            {d.volume.toLocaleString()} kg ({d.volumeFormatted})
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-zinc-400 flex items-center gap-1.5">
            <span className="size-2 rounded-full bg-amber-400" />
            Caloric Burn:
          </span>
          <span className="font-bold text-amber-400">
            {d.calories} kcal
          </span>
        </div>
        <div className="flex items-center justify-between">
          <span className="text-zinc-400">Completed Sets:</span>
          <span className="font-semibold text-zinc-200">{d.sets} sets</span>
        </div>
        {d.growth !== 0 && (
          <div className="flex items-center justify-between pt-1 border-t border-white/[0.06]">
            <span className="text-zinc-400">Progressive Overload:</span>
            <span className={cn("font-bold text-xs", d.growth > 0 ? "text-emerald-400" : "text-rose-400")}>
              {d.growth > 0 ? `+${d.growth}%` : `${d.growth}%`} ({d.growthDiffKg > 0 ? `+${d.growthDiffKg}` : d.growthDiffKg} kg)
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export function StudentProgressDashboard({
  customerId,
  customerName,
  compactHeader = false,
  isCustomerSelf = false,
}: StudentProgressDashboardProps) {
  const [timeRange, setTimeRange] = useState<string>("3months");

  const swrUrl = isCustomerSelf
    ? `/api/customers/me/training-progress?timeRange=${timeRange}`
    : customerId
    ? `/api/trainers/me/customers/${customerId}/training-progress?timeRange=${timeRange}`
    : null;

  const { data, isLoading, error, isValidating } = useSWR<TrainingProgressData>(
    swrUrl,
    {
      revalidateOnFocus: false,
      keepPreviousData: true,
    }
  );

  if (isLoading && !data) {
    return (
      <div className="flex flex-col items-center justify-center py-20 text-zinc-400 text-sm">
        <GymLoader size="md" label="Loading training metrics..." />
      </div>
    );
  }

  if (error && !data) {
    return (
      <div className="p-8 text-center rounded-2xl border border-white/[0.08] bg-[#111622] space-y-3">
        <Activity className="size-10 text-amber-400 mx-auto" />
        <h3 className="font-bold text-white text-base">Progress Data Unavailable</h3>
        <p className="text-xs text-zinc-400 max-w-md mx-auto">
          {error?.message ||
            "Unable to calculate training metrics for this student. Ensure sessions have completed workout logs."}
        </p>
      </div>
    );
  }

  if (!data) return null;

  const {
    kpis,
    progressiveOverload,
    workoutFrequency,
    exerciseProgressions,
    personalRecords,
    muscleGroupDistribution,
    availableExercises,
  } = data;

  // Transform overload data for detailed line chart
  const overloadChartData = progressiveOverload.map((p, idx, arr) => {
    const prevVol = idx > 0 ? arr[idx - 1].volumeKg : 0;
    const diff = prevVol > 0 ? p.volumeKg - prevVol : 0;
    const growth = prevVol > 0 ? Math.round((diff / prevVol) * 1000) / 10 : 0;

    const volTons = (p.volumeKg / 1000).toFixed(2);
    const volumeLabel =
      idx === 0
        ? `${volTons}t`
        : `${volTons}t (${growth >= 0 ? "+" : ""}${growth}%)`;

    return {
      name: p.formattedDate,
      date: p.date,
      sessionNumber: p.sessionNumber ?? idx + 1,
      title: p.sessionTitle,
      volume: p.volumeKg,
      volumeFormatted: `${volTons} tons`,
      volumeLabel,
      calories: p.estimatedCalories,
      caloriesLabel: `${p.estimatedCalories} kcal`,
      sets: p.completedSets,
      growth,
      growthDiffKg: diff,
    };
  });

  const latestOverload =
    overloadChartData.length > 1
      ? overloadChartData[overloadChartData.length - 1].growth
      : 0;

  // Transform frequency data for bar chart
  const frequencyChartData = workoutFrequency.map((f) => ({
    name: f.period.replace(/Tuần \d+ \((.*)\)/, "$1"),
    completed: f.completedCount,
    target: f.targetCount,
  }));

  // Transform donut data for muscle groups
  const donutData = muscleGroupDistribution.map((m) => ({
    name: formatMuscleGroup(m.muscleGroup),
    value: Math.round(m.volumeKg),
  }));

  return (
    <div className="space-y-6">
      {/* HEADER CONTROLS: Filter Time Range & Client Info */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-2xl bg-zinc-900/60 border border-white/[0.08]">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <TrendingUp className="size-4 text-emerald-400" />
            <h3 className="font-bold text-white text-base">
              {isCustomerSelf || compactHeader
                ? "Training Progress & Performance Metrics"
                : `${data.customer.fullName || customerName || "Student"} - Training Progress`}
            </h3>
          </div>
          <p className="text-xs text-zinc-400">
            {isCustomerSelf || compactHeader
              ? "Comprehensive performance analytics: Progressive volume load and muscle group distribution."
              : `${data.customer.packageName} · ${data.customer.completedSessions}/${data.customer.totalSessions} sessions completed`}
          </p>
        </div>

        {/* Time range selector chips */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-950/60 border border-white/[0.06] text-xs">
          {isValidating && (
            <Loader2 className="size-3.5 animate-spin text-emerald-400 mx-1.5" />
          )}
          {[
            { key: "1month", label: "1 Month" },
            { key: "3months", label: "3 Months" },
            { key: "6months", label: "6 Months" },
            { key: "all", label: "All Time" },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setTimeRange(t.key)}
              className={cn(
                "px-3 py-1.5 rounded-lg font-medium transition-all cursor-pointer",
                timeRange === t.key
                  ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm"
                  : "text-zinc-400 hover:text-white"
              )}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* TOP RESISTANCE ANALYTICS KPI CARDS */}
      <Grid cols={2}>
        {/* Cumulative Volume */}
        <div className="card-surface p-4 bg-[#111622] border border-white/[0.08] rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Cumulative Volume</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400">
              <Dumbbell className="size-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-white tracking-tight">
            {kpis.cumulativeVolumeKg >= 1000
              ? `${(kpis.cumulativeVolumeKg / 1000).toFixed(2)} tons`
              : `${kpis.cumulativeVolumeKg.toLocaleString()} kg`}
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
            <TrendingUp className="size-3.5" />
            <span>Progressive Overload Load</span>
          </div>
        </div>

        {/* Total Calories Burned */}
        <div className="card-surface p-4 bg-[#111622] border border-white/[0.08] rounded-xl space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs text-zinc-400 font-medium">Estimated Caloric Burn</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400">
              <Flame className="size-4" />
            </div>
          </div>
          <p className="text-2xl font-black text-amber-400 tracking-tight">
            {kpis.totalCaloriesBurned.toLocaleString()}{" "}
            <span className="text-sm font-semibold text-zinc-400">kcal</span>
          </p>
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
            <span>Resistance Energy Expenditure</span>
          </div>
        </div>
      </Grid>

      {/* 2 CHARTS SIDE-BY-SIDE: Volume Progression (8 cols) & Muscle Group Share (4 cols) */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Left (8 cols): Training Volume Progression */}
        <div className="lg:col-span-8">
          <Panel
            title="Training Volume Progression"
            action={
              <div className="flex items-center gap-2">
                {latestOverload !== 0 && (
                  <span
                    className={cn(
                      "inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-lg border",
                      latestOverload > 0
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-rose-500/10 text-rose-400 border-rose-500/20"
                    )}
                  >
                    <TrendingUp className="size-3" />
                    <span>{latestOverload > 0 ? `+${latestOverload}%` : `${latestOverload}%`} Overload</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1.5 text-xs text-emerald-400 font-semibold bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-lg">
                  <TrendingUp className="size-3.5" />
                  <span>Dual Metric (kg · kcal)</span>
                </span>
              </div>
            }
          >
            {overloadChartData.length > 0 ? (
              <div className="space-y-4">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart
                      data={overloadChartData}
                      margin={{ top: 16, right: 12, left: -15, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" vertical={false} />
                      <XAxis
                        dataKey="name"
                        stroke="#71717a"
                        fontSize={12}
                        tickLine={false}
                        axisLine={false}
                      />
                      <YAxis
                        yAxisId="volume"
                        stroke="#10b981"
                        fontSize={11}
                        width={42}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => (v >= 1000 ? `${(v / 1000).toFixed(1)}t` : `${v}kg`)}
                        domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.25)]}
                      />
                      <YAxis
                        yAxisId="calories"
                        orientation="right"
                        stroke="#f59e0b"
                        fontSize={11}
                        width={56}
                        tickLine={false}
                        axisLine={false}
                        tickFormatter={(v) => `${v} kcal`}
                        domain={[0, (dataMax: number) => Math.ceil(dataMax * 1.35)]}
                      />
                      <Tooltip content={<CustomVolumeTooltip />} />
                      <Legend wrapperStyle={{ fontSize: 12, paddingTop: 6 }} />
                      <Line
                        yAxisId="volume"
                        type="monotone"
                        dataKey="volume"
                        name="Volume Load (kg)"
                        stroke="#10b981"
                        strokeWidth={3}
                        dot={{ r: 5, fill: "#10b981", stroke: "#090d14", strokeWidth: 2 }}
                        activeDot={{ r: 7 }}
                      />
                      <Line
                        yAxisId="calories"
                        type="monotone"
                        dataKey="calories"
                        name="Caloric Burn (kcal)"
                        stroke="#f59e0b"
                        strokeWidth={2}
                        strokeDasharray="4 4"
                        dot={{ r: 4, fill: "#f59e0b", stroke: "#090d14", strokeWidth: 2 }}
                        activeDot={{ r: 6 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>

                {/* Session Benchmark Comparison Strip */}
                {overloadChartData.length >= 2 && (
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-2.5 rounded-xl bg-zinc-950/60 border border-white/[0.06] text-xs">
                    <div>
                      <span className="text-zinc-500 text-[10px] block">
                        Baseline Session ({overloadChartData[0].name})
                      </span>
                      <span className="font-bold text-white text-xs mt-0.5 inline-block">
                        {overloadChartData[0].volumeFormatted} · {overloadChartData[0].calories} kcal
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500 text-[10px] block">
                        Latest Session ({overloadChartData[overloadChartData.length - 1].name})
                      </span>
                      <span className="font-bold text-emerald-400 text-xs mt-0.5 inline-block">
                        {overloadChartData[overloadChartData.length - 1].volumeFormatted} ·{" "}
                        {overloadChartData[overloadChartData.length - 1].calories} kcal
                      </span>
                    </div>
                    <div className="col-span-2 sm:col-span-1">
                      <span className="text-zinc-500 text-[10px] block">Progressive Overload</span>
                      <span
                        className={cn(
                          "font-extrabold text-xs mt-0.5 inline-flex items-center gap-1",
                          latestOverload >= 0 ? "text-emerald-400" : "text-rose-400"
                        )}
                      >
                        {latestOverload >= 0 ? `+${latestOverload}%` : `${latestOverload}%`} Load Adaptation ↗
                      </span>
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Dual-metric progression shows mechanical workload capacity (Volume) and metabolic expenditure (Calories) to verify progressive resistance overload.
                </p>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-zinc-500 text-xs text-center">
                <BarChart3 className="size-8 text-zinc-600 mb-2" />
                <p className="font-semibold text-zinc-400">No workout session data</p>
                <p>Complete and log workout sessions to start tracking volume progression curves.</p>
              </div>
            )}
          </Panel>
        </div>

        {/* Right (4 cols): Muscle Group Balance */}
        <div className="lg:col-span-4">
          <Panel title="Muscle Group Volume Share">
            {donutData.length > 0 ? (
              <div className="space-y-3">
                <SimpleDonutChart
                  data={donutData}
                  centerLabel="Total Volume"
                  centerValue={
                    kpis.cumulativeVolumeKg >= 1000
                      ? `${(kpis.cumulativeVolumeKg / 1000).toFixed(1)}t`
                      : `${kpis.cumulativeVolumeKg}kg`
                  }
                />
                <p className="text-[11px] text-zinc-400 leading-relaxed text-center">
                  Distribution balance across anatomical muscle groups to maintain balanced physique development.
                </p>
              </div>
            ) : (
              <div className="h-64 flex flex-col items-center justify-center text-zinc-500 text-xs text-center">
                <Layers className="size-8 text-zinc-600 mb-2" />
                <p className="font-semibold text-zinc-400">No muscle distribution data</p>
                <p>Muscle group distribution will calculate automatically once exercises are logged.</p>
              </div>
            )}
          </Panel>
        </div>
      </div>

    </div>
  );
}
