"use client";

import React, { useState } from "react";
import useSWR from "swr";
import { api } from "@/lib/api-client";
import {
  AlertTriangle,
  ChevronRight,
  TrendingDown,
  Activity,
  CheckCircle2,
  Clock,
  Info,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { PlateauAlertsResponse, PlateauAlertItem } from "./types";
import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

export function CustomerPlateauBanner() {
  const { data: res } = useSWR<
    PlateauAlertsResponse | { data: PlateauAlertsResponse }
  >("/api/workout-plans/plateau-alerts", (url: string) => api.get(url), {
    revalidateOnFocus: false,
    dedupingInterval: 60000,
  });

  const plateauData =
    res && "data" in res && res.data ? res.data : (res as PlateauAlertsResponse) || null;

  const [selectedAlert, setSelectedAlert] = useState<PlateauAlertItem | null>(null);

  if (!plateauData || plateauData.alerts.length === 0) {
    return null;
  }

  // Ưu tiên danh sách cảnh báo đang ACTIVE/ACKNOWLEDGED; nếu không có thì lấy các bản RESOLVED gần nhất
  const activeAlerts = plateauData.alerts.filter(
    (a) => a.alertStatus === "ACTIVE" || a.alertStatus === "ACKNOWLEDGED"
  );
  const displayAlerts =
    activeAlerts.length > 0 ? activeAlerts : plateauData.alerts;
  const primaryAlert = displayAlerts[0];
  const isResolved = primaryAlert.alertStatus === "RESOLVED";

  return (
    <>
      <div
        className={cn(
          "rounded-xl border p-4 shadow-sm transition-all space-y-3",
          isResolved
            ? "border-emerald-500/30 bg-emerald-500/10"
            : "border-amber-500/30 bg-amber-500/10"
        )}
      >
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span
              className={cn(
                "p-1.5 rounded-lg border shrink-0",
                isResolved
                  ? "bg-emerald-500/20 text-emerald-400 border-emerald-500/30"
                  : "bg-amber-500/20 text-amber-400 border-amber-500/30"
              )}
            >
              {isResolved ? (
                <CheckCircle2 className="size-4" />
              ) : (
                <AlertTriangle className="size-4" />
              )}
            </span>
            <span
              className={cn(
                "text-xs font-bold uppercase tracking-wider",
                isResolved ? "text-emerald-400" : "text-amber-400"
              )}
            >
              {isResolved
                ? "Coach Action Plan Received"
                : "Training Plateau Optimization"}
            </span>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-300 border border-zinc-700 font-semibold">
              {displayAlerts.length}{" "}
              {displayAlerts.length === 1 ? "Exercise" : "Exercises"}
            </span>
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          {displayAlerts.map((alert) => {
            const alertResolved = alert.alertStatus === "RESOLVED";
            return (
              <div
                key={alert.id}
                className="flex items-center justify-between gap-3 rounded-lg border border-white/[0.07] bg-zinc-950/60 px-3.5 py-2.5 min-w-0"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    <span
                      className="text-xs font-semibold text-emerald-400 truncate"
                      title={alert.exerciseName}
                    >
                      {alert.exerciseName}
                    </span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 shrink-0">
                      {alert.consecutiveWeeks}w
                    </span>
                    {alertResolved && (
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-500/15 text-emerald-300 border border-emerald-500/30 shrink-0">
                        Resolved
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-400 line-clamp-1">
                    {alertResolved
                      ? `"${alert.adjustmentNote || "Coach updated your plan"}"`
                      : alert.systemRecommendation}
                  </p>
                </div>

                <Button
                  type="button"
                  size="sm"
                  onClick={() => setSelectedAlert(alert)}
                  className="h-7 px-2.5 text-[11px] font-semibold gap-1 cursor-pointer shrink-0 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white shadow-sm border-0 transition"
                >
                  <span>View</span>
                  <ChevronRight className="size-3" />
                </Button>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal chi tiết cho Customer */}
      {selectedAlert && (
        <Dialog open={Boolean(selectedAlert)} onOpenChange={() => setSelectedAlert(null)}>
          <DialogContent className="max-w-lg w-[95vw] bg-zinc-950 border-zinc-800 text-zinc-100 p-0 overflow-hidden shadow-2xl rounded-2xl">
            <div className="p-5 pb-4 border-b border-zinc-800/80 bg-zinc-900/40">
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <TrendingDown className="size-4" />
                  </span>
                  <DialogTitle className="text-base font-bold text-white">
                    Training Plateau Insights
                  </DialogTitle>
                </div>
                <DialogDescription className="text-xs text-zinc-400 mt-1">
                  Exercise performance analysis for{" "}
                  <strong className="text-emerald-400">{selectedAlert.exerciseName}</strong> (
                  {selectedAlert.muscleGroup})
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="p-5 space-y-4 max-h-[70vh] overflow-y-auto text-xs">
              {/* 3-Week Stagnation Chart Grid */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-2.5">
                <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5">
                  <Activity className="size-3.5 text-zinc-400" /> 3-Week Performance Breakdown
                </h4>
                <div className="grid grid-cols-3 gap-2 text-center">
                  {selectedAlert.weeklyMetrics.map((m, idx) => (
                    <div
                      key={idx}
                      className="p-2.5 rounded-lg bg-zinc-950/80 border border-zinc-800 space-y-1"
                    >
                      <span className="text-[10px] text-zinc-500 font-bold block">{m.weekLabel}</span>
                      <p className="text-sm font-bold text-white tabular-nums">
                        {formatNumber(m.volumeKg)} <span className="text-[10px] font-normal text-zinc-400">kg</span>
                      </p>
                      <p className="text-[10px] text-zinc-400">1RM: {m.estimated1rmKg} kg</p>
                      <span className="text-[9px] text-zinc-500 block truncate" title={m.topSet}>
                        {m.topSet || "—"}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Coach Adjustment Note */}
              {selectedAlert.adjustmentNote ? (
                <div className="bg-emerald-500/10 border border-emerald-500/30 rounded-xl p-3.5 space-y-1.5">
                  <div className="flex items-center gap-1.5 text-emerald-300 font-bold text-xs">
                    <CheckCircle2 className="size-4 text-emerald-400" />
                    <span>Coach Guidance & Action Plan</span>
                  </div>
                  <p className="text-xs text-zinc-200 leading-relaxed pl-5.5 whitespace-pre-wrap">
                    {selectedAlert.adjustmentNote}
                  </p>
                  <p className="text-[10px] text-zinc-500 pl-5.5">
                    Coach: <strong className="text-zinc-300">{selectedAlert.trainerName || "Your Trainer"}</strong>
                  </p>
                </div>
              ) : (
                <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-amber-300 text-xs flex items-center gap-2">
                  <Clock className="size-4 shrink-0 text-amber-400" />
                  <span>
                    Your personal trainer has been notified and is preparing an adjustment strategy.
                  </span>
                </div>
              )}

              {/* Science-based Recovery Recommendation */}
              <div className="bg-zinc-900/60 border border-zinc-800/80 rounded-xl p-3.5 space-y-1.5">
                <h4 className="font-semibold text-zinc-400 uppercase tracking-wider text-[11px] flex items-center gap-1.5"> Sports Science Recommendation
                </h4>
                <p className="text-zinc-300 leading-relaxed text-xs">
                  {selectedAlert.systemRecommendation}
                </p>
              </div>

              {/* Friendly Educational Tip */}
              <div className="p-3 bg-zinc-900/40 border border-white/[0.06] rounded-xl text-[11px] text-zinc-400 space-y-1">
                <div className="flex items-center gap-1 font-semibold text-zinc-300">
                  <Info className="size-3 text-emerald-400" /> Plateau Is Normal
                </div>
                <p className="leading-tight">
                  Plateaus indicate high muscular adaptation. A programmed Deload week or exercise variation allows your central nervous system to supercompensate.
                </p>
              </div>
            </div>

            <div className="p-4 border-t border-zinc-800/80 bg-zinc-900/40 flex justify-end">
              <Button
                type="button"
                size="sm"
                onClick={() => setSelectedAlert(null)}
                className="h-8 px-5 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold cursor-pointer rounded-lg"
              >
                Got It
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}
