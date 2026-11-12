"use client";

import React, { useState } from "react";
import { MetricHistoryItem, CoachFeedbackItem } from "./types";
import { kg, cm, pct, getBmiCategoryInfo } from "./body-metrics-utils";
import { formatDate } from "@/lib/format";
import {
  Calendar,
  History,
  MessageSquare,
  UserCheck,
  Target,
  Sparkles,
  X,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";

interface BodyMetricsHistoryTableProps {
  history: MetricHistoryItem[];
  highlightMilestone?: boolean;
}

export function BodyMetricsHistoryTable({
  history,
  highlightMilestone = false,
}: BodyMetricsHistoryTableProps) {
  const [selectedFeedback, setSelectedFeedback] = useState<{
    feedback: CoachFeedbackItem;
    recordedDate: string;
  } | null>(null);

  // Trạng thái hiển thị hiệu ứng nổi bật (tự tắt khi người dùng bấm vào xem)
  const [isHighlighted, setIsHighlighted] = useState(highlightMilestone);

  React.useEffect(() => {
    setIsHighlighted(highlightMilestone);
  }, [highlightMilestone]);

  const dismissHighlight = () => {
    setIsHighlighted(false);
    if (typeof window !== "undefined" && window.location.search.includes("highlight")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("highlight");
      window.history.replaceState({}, "", url.pathname + (url.search ? url.search : ""));
    }
  };

  // Khi có cờ highlight từ thông báo, tự động cuộn tới bảng đánh giá cột mốc
  React.useEffect(() => {
    if (isHighlighted) {
      const timer = setTimeout(() => {
        const el = document.getElementById("milestone-history-table");
        if (el) {
          el.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 300);
      return () => clearTimeout(timer);
    }
  }, [isHighlighted]);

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
    <>
      <div
        id="milestone-history-table"
        className="bg-[#111622] border border-white/[0.08] rounded-xl overflow-hidden"
      >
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
                <th className="py-3 px-4 text-right">Coach Feedback</th>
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
                    className={`transition-colors ${
                      isHighlighted && index === 0
                        ? "bg-emerald-500/15 border-l-4 border-emerald-400 font-semibold"
                        : "hover:bg-zinc-900/40"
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
                    <td className="py-3.5 px-4 text-right">
                      {item.coachFeedback ? (
                        <button
                          type="button"
                          onClick={() => {
                          setSelectedFeedback({
                            feedback: item.coachFeedback!,
                            recordedDate: item.recordedDate,
                          });
                          dismissHighlight();
                        }}
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer ${
                          isHighlighted && index === 0
                            ? "bg-emerald-500 text-zinc-950 font-bold shadow-lg shadow-emerald-500/30 animate-pulse hover:bg-emerald-400"
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 hover:bg-emerald-500/20 hover:border-emerald-500/40 shadow-sm shadow-emerald-500/5"
                        }`}
                        >
                          <MessageSquare className="size-3" />
                          <span>View Feedback</span>
                        </button>
                      ) : (
                        <span className="text-zinc-600 text-xs">—</span>
                      )}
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
              <div key={item.id} className={`p-4 space-y-2.5 transition-all ${
              isHighlighted && index === 0
                ? "bg-emerald-500/15 border-l-4 border-emerald-400 rounded-r-xl"
                : ""
            }`}>
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-white flex items-center gap-1.5">
                    <Calendar className="size-3.5 text-zinc-500" />
                    {formatDate(item.recordedDate)}
                  </span>
                  <div className="flex items-center gap-2">
                    {index === 0 && (
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-1.5 py-0.5 rounded font-medium">
                        Latest
                      </span>
                    )}
                    {item.coachFeedback && (
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedFeedback({
                            feedback: item.coachFeedback!,
                            recordedDate: item.recordedDate,
                          });
                          dismissHighlight();
                        }}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-semibold transition-all cursor-pointer ${
                          isHighlighted && index === 0
                            ? "bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/30 animate-pulse"
                            : "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        }`}
                      >
                        <MessageSquare className="size-2.5" />
                        <span>Feedback</span>
                      </button>
                    )}
                  </div>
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

      {/* FEEDBACK POPUP DIALOG */}
      <Dialog
        open={!!selectedFeedback}
        onOpenChange={(open) => {
          if (!open) setSelectedFeedback(null);
        }}
      >
        <DialogContent className="max-w-lg bg-zinc-950 text-white border-zinc-800 p-0 shadow-2xl">
          <DialogHeader className="border-b border-zinc-800 px-6 py-4">
            <DialogTitle className="text-base font-bold text-white flex items-center gap-2">
              <MessageSquare className="size-4 text-emerald-400" />
              <span>Coach Milestone Feedback</span>
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-400 mt-1">
              Check-in Date:{" "}
              <strong className="text-zinc-200">
                {selectedFeedback ? formatDate(selectedFeedback.recordedDate) : ""}
              </strong>
            </DialogDescription>
          </DialogHeader>

          {selectedFeedback && (
            <div className="p-6 space-y-4">
              {/* Title & Coach Info */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-1.5">
                <div className="text-xs font-bold text-emerald-400">
                  {selectedFeedback.feedback.title}
                </div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 pt-1 border-t border-white/[0.04]">
                  <span className="flex items-center gap-1.5">
                    <UserCheck className="size-3 text-zinc-500" />
                    <span>Coach: <strong className="text-zinc-200">{selectedFeedback.feedback.trainerName}</strong></span>
                  </span>
                  <span>Reviewed: {selectedFeedback.feedback.reviewedAt.slice(0, 10)}</span>
                </div>
              </div>

              {/* Clinical Notes */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                  <Sparkles className="size-3.5 text-amber-400" />
                  <span>Clinical Feedback & Evaluation</span>
                </label>
                <div className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800 text-xs text-zinc-200 leading-relaxed whitespace-pre-line">
                  {selectedFeedback.feedback.trainerNotes}
                </div>
              </div>

              {/* Next Phase Goals */}
              {selectedFeedback.feedback.nextPhaseGoals && (
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <Target className="size-3.5 text-cyan-400" />
                    <span>Next Phase Objectives & Adjustments</span>
                  </label>
                  <div className="p-3.5 rounded-xl bg-zinc-900/40 border border-zinc-800 text-xs text-cyan-200/90 leading-relaxed whitespace-pre-line">
                    {selectedFeedback.feedback.nextPhaseGoals}
                  </div>
                </div>
              )}

              {/* Close Button */}
              <div className="pt-2 flex justify-end border-t border-zinc-800">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedFeedback(null)}
                  className="border-zinc-700 text-zinc-300 text-xs h-8 px-4 hover:bg-zinc-900 cursor-pointer"
                >
                  Close
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
