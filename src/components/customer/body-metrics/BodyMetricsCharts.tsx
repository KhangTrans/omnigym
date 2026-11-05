"use client";

import React, { useState } from "react";
import { MetricHistoryItem } from "./types";
import { transformChartData, kg } from "./body-metrics-utils";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { Activity, Flame, TrendingUp, Info } from "lucide-react";

interface BodyMetricsChartsProps {
  history: MetricHistoryItem[];
}

export function BodyMetricsCharts({ history }: BodyMetricsChartsProps) {
  const [activeTab, setActiveTab] = useState<"weight_bmi" | "composition">(
    "weight_bmi"
  );

  const chartData = transformChartData(history);

  if (chartData.length === 0) {
    return (
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-8 sm:p-12 text-center flex flex-col items-center justify-center space-y-3">
        <span className="grid size-12 place-items-center rounded-2xl bg-zinc-800/80 text-zinc-400 border border-zinc-700/50">
          <TrendingUp className="size-6 text-zinc-400" />
        </span>
        <div className="max-w-md space-y-1">
          <h4 className="text-base font-semibold text-white">
            No Progress Data Available
          </h4>
          <p className="text-xs sm:text-sm text-zinc-400">
            Have your Personal Trainer conduct periodic InBody scans at the gym to visualize your physical transformation journey over time.
          </p>
        </div>
      </div>
    );
  }

  const singleRecord = chartData.length === 1 ? chartData[0] : null;

  const axisStyle = {
    stroke: "#71717a",
    fontSize: 12,
    tickLine: false,
    axisLine: false,
  };

  const tooltipStyle = {
    contentStyle: {
      background: "#111622",
      border: "1px solid rgba(255, 255, 255, 0.1)",
      borderRadius: "10px",
      color: "#f4f4f5",
      fontSize: 12,
      boxShadow: "0 10px 25px -5px rgba(0, 0, 0, 0.5)",
    },
    labelStyle: { color: "#a1a1aa", marginBottom: "4px" },
  };

  return (
    <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-6 space-y-5">
      {/* Header with Switcher Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h3 className="text-base font-semibold text-white flex items-center gap-2">
            <TrendingUp className="size-4 text-emerald-400" />
            <span>Biometric Trend Analytics</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Longitudinal biometric measurements plotted across training sessions
          </p>
        </div>

        {/* Tab Controls */}
        <div className="inline-flex items-center p-1 bg-zinc-900/90 border border-zinc-800 rounded-lg text-xs self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setActiveTab("weight_bmi")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              activeTab === "weight_bmi"
                ? "bg-emerald-500/20 text-emerald-300 shadow-sm border border-emerald-500/30"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Activity className="size-3.5" />
            <span>Weight & BMI</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("composition")}
            className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md font-medium transition-all ${
              activeTab === "composition"
                ? "bg-teal-500/20 text-teal-300 shadow-sm border border-teal-500/30"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Flame className="size-3.5" />
            <span>Body Fat & Muscle</span>
          </button>
        </div>
      </div>

      {/* Single record benchmark banner */}
      {singleRecord && (
        <div className="flex items-start sm:items-center gap-3 p-3.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 text-emerald-300 text-xs">
          <Info className="size-4 shrink-0 text-emerald-400 mt-0.5 sm:mt-0" />
          <div className="flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-1">
            <span>
              <strong>Initial Benchmark Recorded:</strong> {kg(singleRecord.weight)} on {singleRecord.date}.
            </span>
            <span className="text-[11px] text-zinc-400">
              Future tests will automatically plot multi-point trend curves.
            </span>
          </div>
        </div>
      )}

      {/* Recharts Canvas */}
      <div className="h-72 w-full pt-2">
        <ResponsiveContainer width="100%" height="100%">
          {activeTab === "weight_bmi" ? (
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1f293d"
                vertical={false}
              />
              <XAxis dataKey="date" {...axisStyle} />
              <YAxis
                yAxisId="weight"
                {...axisStyle}
                domain={["dataMin - 2", "dataMax + 2"]}
                unit=" kg"
              />
              <YAxis
                yAxisId="bmi"
                orientation="right"
                {...axisStyle}
                domain={[15, 35]}
              />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Line
                yAxisId="weight"
                type="monotone"
                dataKey="weight"
                name="Weight (kg)"
                stroke="#10b981"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#10b981", strokeWidth: 2, stroke: "#111622" }}
                activeDot={{ r: 6, fill: "#34d399" }}
              />
              <Line
                yAxisId="bmi"
                type="monotone"
                dataKey="bmi"
                name="BMI"
                stroke="#06b6d4"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={{ r: 3, fill: "#06b6d4", strokeWidth: 1, stroke: "#111622" }}
                activeDot={{ r: 5, fill: "#22d3ee" }}
              />
            </LineChart>
          ) : (
            <LineChart
              data={chartData}
              margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#1f293d"
                vertical={false}
              />
              <XAxis dataKey="date" {...axisStyle} />
              <YAxis
                yAxisId="fat"
                {...axisStyle}
                domain={[5, 45]}
                unit="%"
              />
              <YAxis
                yAxisId="muscle"
                orientation="right"
                {...axisStyle}
                domain={["dataMin - 2", "dataMax + 2"]}
                unit=" kg"
              />
              <Tooltip {...tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: 12, paddingTop: 10 }} />
              <Line
                yAxisId="fat"
                type="monotone"
                dataKey="bodyFat"
                name="Body Fat (%)"
                stroke="#f59e0b"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#f59e0b", strokeWidth: 2, stroke: "#111622" }}
                activeDot={{ r: 6, fill: "#fbbf24" }}
              />
              <Line
                yAxisId="muscle"
                type="monotone"
                dataKey="muscle"
                name="Muscle Mass (kg)"
                stroke="#8b5cf6"
                strokeWidth={2.5}
                dot={{ r: 4, fill: "#8b5cf6", strokeWidth: 2, stroke: "#111622" }}
                activeDot={{ r: 6, fill: "#a78bfa" }}
              />
            </LineChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}
