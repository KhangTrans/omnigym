"use client";

import React from "react";
import { MetricHistoryItem } from "./types";
import { kg, cm, pct, getBmiCategoryInfo } from "./body-metrics-utils";
import { formatDate } from "@/lib/format";
import { Calendar, History } from "lucide-react";

interface BodyMetricsHistoryTableProps {
  history: MetricHistoryItem[];
}

export function BodyMetricsHistoryTable({
  history,
}: BodyMetricsHistoryTableProps) {
  // Sắp xếp giảm dần theo ngày ghi nhận để hiển thị đợt đo gần nhất ở trên cùng
  const sortedHistory = [...history].reverse();

  if (sortedHistory.length === 0) {
    return (
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-6 text-center text-zinc-500 text-xs">
        No measurement records found.
      </div>
    );
  }

  return (
    <div className="bg-[#111622] border border-white/[0.08] rounded-xl overflow-hidden">
      <div className="p-4 sm:p-5 border-b border-white/[0.06] flex items-center justify-between">
        <div>
          <h3 className="text-sm sm:text-base font-semibold text-white flex items-center gap-2">
            <History className="size-4 text-emerald-400" />
            <span>InBody Scan History</span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Full chronological archive of certified body composition logs
          </p>
        </div>
        <span className="text-xs text-zinc-400 font-medium bg-zinc-800/80 px-2.5 py-1 rounded-full border border-zinc-700/50">
          {sortedHistory.length} {sortedHistory.length === 1 ? "Record" : "Records"}
        </span>
      </div>

      {/* Desktop & Tablet Table View */}
      <div className="hidden sm:block overflow-x-auto">
        <table className="w-full text-left text-xs">
          <thead className="bg-zinc-900/60 text-zinc-400 uppercase tracking-wider font-semibold border-b border-white/[0.06]">
            <tr>
              <th className="py-3 px-4">Date</th>
              <th className="py-3 px-4">Weight</th>
              <th className="py-3 px-4">Height</th>
              <th className="py-3 px-4">BMI</th>
              <th className="py-3 px-4">Body Fat</th>
              <th className="py-3 px-4">Muscle Mass</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.04]">
            {sortedHistory.map((item, index) => {
              const bmiVal = item.bmi !== null && item.bmi !== undefined ? Number(item.bmi) : null;
              let bmiCategory = "Normal";
              if (bmiVal) {
                if (bmiVal < 18.5) bmiCategory = "Underweight";
                else if (bmiVal <= 24.9) bmiCategory = "Normal";
                else if (bmiVal <= 29.9) bmiCategory = "Overweight";
                else bmiCategory = "Obese";
              }
              const bmiInfo = getBmiCategoryInfo(bmiCategory);

              return (
                <tr
                  key={item.id}
                  className={`hover:bg-zinc-900/40 transition-colors ${
                    index === 0 ? "bg-emerald-500/[0.02]" : ""
                  }`}
                >
                  <td className="py-3.5 px-4 font-medium text-white flex items-center gap-2">
                    <Calendar className="size-3.5 text-zinc-500" />
                    <span>{formatDate(item.recordedDate)}</span>
                    {index === 0 && (
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-medium">
                        Latest
                      </span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 font-semibold text-emerald-400 tabular-nums">
                    {kg(item.weightKg)}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300 tabular-nums">
                    {cm(item.heightCm)}
                  </td>
                  <td className="py-3.5 px-4">
                    {bmiVal ? (
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-zinc-200 tabular-nums">
                          {bmiVal.toFixed(1)}
                        </span>
                        <span
                          className={`text-[10px] px-1.5 py-0.5 rounded border font-medium ${bmiInfo.badgeClass}`}
                        >
                          {bmiInfo.label}
                        </span>
                      </div>
                    ) : (
                      <span className="text-zinc-500">--</span>
                    )}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300 tabular-nums">
                    {pct(item.bodyFatPercentage)}
                  </td>
                  <td className="py-3.5 px-4 text-zinc-300 tabular-nums">
                    {kg(item.muscleMassKg)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Mobile Card List View */}
      <div className="block sm:hidden divide-y divide-white/[0.04]">
        {sortedHistory.map((item, index) => {
          const bmiVal = item.bmi !== null && item.bmi !== undefined ? Number(item.bmi) : null;
          let bmiCategory = "Normal";
          if (bmiVal) {
            if (bmiVal < 18.5) bmiCategory = "Underweight";
            else if (bmiVal <= 24.9) bmiCategory = "Normal";
            else if (bmiVal <= 29.9) bmiCategory = "Overweight";
            else bmiCategory = "Obese";
          }
          const bmiInfo = getBmiCategoryInfo(bmiCategory);

          return (
            <div key={item.id} className="p-4 space-y-2.5">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-white flex items-center gap-1.5">
                  <Calendar className="size-3.5 text-zinc-500" />
                  {formatDate(item.recordedDate)}
                </span>
                {index === 0 && (
                  <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-medium">
                    Latest
                  </span>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="bg-zinc-900/60 p-2 rounded-lg border border-white/[0.04]">
                  <span className="text-zinc-400 text-[11px] block">Weight</span>
                  <span className="font-bold text-emerald-400 text-sm">
                    {kg(item.weightKg)}
                  </span>
                </div>
                <div className="bg-zinc-900/60 p-2 rounded-lg border border-white/[0.04]">
                  <span className="text-zinc-400 text-[11px] block">BMI</span>
                  <div className="flex items-center gap-1 mt-0.5">
                    <span className="font-bold text-white text-sm">
                      {bmiVal ? bmiVal.toFixed(1) : "--"}
                    </span>
                    {bmiVal && (
                      <span className={`text-[9px] px-1 py-0.5 rounded border ${bmiInfo.badgeClass}`}>
                        {bmiInfo.label}
                      </span>
                    )}
                  </div>
                </div>
                <div className="bg-zinc-900/60 p-2 rounded-lg border border-white/[0.04]">
                  <span className="text-zinc-400 text-[11px] block">Body Fat</span>
                  <span className="font-semibold text-zinc-200">
                    {pct(item.bodyFatPercentage)}
                  </span>
                </div>
                <div className="bg-zinc-900/60 p-2 rounded-lg border border-white/[0.04]">
                  <span className="text-zinc-400 text-[11px] block">Muscle Mass</span>
                  <span className="font-semibold text-zinc-200">
                    {kg(item.muscleMassKg)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
