"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { api, ApiError } from "@/lib/api-client";
import {
  AlertTriangle,
  CheckCircle2,
  TrendingDown,
  Activity,
  Loader2,
  ExternalLink,
  History,
  Clock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { toast } from "@/lib/toast";
import { formatNumber, formatDate } from "@/lib/format";
import { PlateauAlertsResponse, PlateauAlertItem } from "@/components/customer/plateau/types";

const MUSCLE_GROUP_TRANSLATION: Record<string, string> = {
  Ngực: "Chest",
  Lưng: "Back",
  Chân: "Legs",
  Đùi: "Thighs",
  Vai: "Shoulders",
  "Tay trước": "Biceps",
  "Tay sau": "Triceps",
  Bụng: "Abs",
  Mông: "Glutes",
  "Toàn thân": "Full Body",
  "Cẳng tay": "Forearms",
  "Bắp chân": "Calves",
};

function formatMuscleGroup(group?: string | null): string {
  if (!group) return "";
  return MUSCLE_GROUP_TRANSLATION[group] || group;
}

export function TrainerPlateauAlertsSection() {
  const router = useRouter();
  const [filterTab, setFilterTab] = useState<"ACTIVE" | "RESOLVED">("ACTIVE");

  const { data: res, mutate, isLoading } = useSWR<
    PlateauAlertsResponse | { data: PlateauAlertsResponse }
  >(
    "/api/workout-plans/plateau-alerts?status=ALL",
    (url: string) => api.get(url),
    {
      revalidateOnFocus: false,
      dedupingInterval: 15000,
    }
  );

  const plateauData =
    res && "data" in res && res.data ? res.data : (res as PlateauAlertsResponse) || null;

  const [selectedAlert, setSelectedAlert] = useState<PlateauAlertItem | null>(null);
  const [adjustmentNote, setAdjustmentNote] = useState<string>("");
  const [submittingAction, setSubmittingAction] = useState<"RESOLVE" | "DISMISS" | null>(null);

  if (isLoading && !plateauData) return null;
  if (!plateauData) return null;

  const allAlerts = plateauData.alerts || [];
  const activeAlerts = allAlerts.filter(
    (a) => a.alertStatus === "ACTIVE" || a.alertStatus === "ACKNOWLEDGED"
  );
  const resolvedAlerts = allAlerts.filter((a) => a.alertStatus === "RESOLVED");

  const activeCount = plateauData.activeCount ?? activeAlerts.length;
  const resolvedCount = plateauData.resolvedCount ?? resolvedAlerts.length;

  // Only hide completely if there are no alerts at all in any status
  if (allAlerts.length === 0 && activeCount === 0 && resolvedCount === 0) {
    return null;
  }

  const displayAlerts = filterTab === "ACTIVE" ? activeAlerts : resolvedAlerts;

  const handleOpenModal = (alert: PlateauAlertItem) => {
    setSelectedAlert(alert);
    setAdjustmentNote(
      alert.adjustmentNote ||
        "Apply a deload week next week with 50% lighter weight to allow neuromuscular and muscular recovery."
    );
  };

  const handleAction = async (action: "RESOLVE" | "DISMISS") => {
    if (!selectedAlert) return;

    const trimmed = adjustmentNote.trim();
    if (action === "RESOLVE" && trimmed.length < 10) {
      toast.error("Please enter guidance notes for the client (minimum 10 characters).");
      return;
    }

    setSubmittingAction(action);
    try {
      await api.put(`/api/workout-plans/plateau-alerts/${selectedAlert.id}`, {
        action,
        adjustmentNote: action === "RESOLVE" ? trimmed : undefined,
      });

      toast.success(
        action === "RESOLVE"
          ? "Plateau alert resolved and deload plan saved for client."
          : "Plateau alert dismissed."
      );

      mutate();
      setSelectedAlert(null);
    } catch (err: unknown) {
      const msg =
        err instanceof ApiError ? err.message : "Failed to update plateau alert.";
      toast.error(msg);
    } finally {
      setSubmittingAction(null);
    }
  };

  const applyQuickTemplate = (text: string) => {
    setAdjustmentNote(text);
  };

  return (
    <div className="space-y-3 mb-6">
      {/* Header & Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-white/[0.06] pb-2.5">
        <div className="flex items-center gap-2">
          <div className="p-1 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <AlertTriangle className="size-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
              Training Plateau Alerts
            </h3>
            <span className="text-[11px] text-zinc-400 block">
              Detected via 3-week progressive overload analysis
            </span>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-1 bg-[#090d14] p-1 rounded-lg border border-white/[0.06] self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setFilterTab("ACTIVE")}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition cursor-pointer flex items-center gap-1.5 ${
              filterTab === "ACTIVE"
                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <span>Pending</span>
            {activeCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-amber-500 text-zinc-950 font-bold">
                {activeCount}
              </span>
            )}
          </button>

          <button
            type="button"
            onClick={() => setFilterTab("RESOLVED")}
            className={`px-2.5 py-1 text-[11px] font-semibold rounded-md transition cursor-pointer flex items-center gap-1.5 ${
              filterTab === "RESOLVED"
                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <History className="size-3" />
            <span>Resolved</span>
            {resolvedCount > 0 && (
              <span className="px-1.5 py-0.2 rounded-full text-[10px] bg-emerald-500/30 text-emerald-300 font-bold">
                {resolvedCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Alert List */}
      {displayAlerts.length === 0 ? (
        <div className="p-4 rounded-xl border border-dashed border-white/[0.08] bg-[#111622]/40 text-center text-xs text-zinc-400">
          {filterTab === "ACTIVE"
            ? "Great! No clients currently require plateau intervention."
            : "No resolved plateau history found."}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayAlerts.map((alert) => {
            const isResolved = alert.alertStatus === "RESOLVED";
            return (
              <div
                key={alert.id}
                className={`p-4 rounded-xl border transition flex flex-col justify-between space-y-3 ${
                  isResolved
                    ? "border-emerald-500/30 bg-[#0f171c]/70 hover:border-emerald-500/50"
                    : "border-amber-500/30 bg-[#111622] hover:border-amber-500/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-0.5">
                    <span className="text-sm font-bold text-white block">
                      {alert.customerName}
                    </span>
                    <p
                      className={`text-xs font-semibold flex items-center gap-1 ${
                        isResolved ? "text-emerald-400" : "text-amber-400"
                      }`}
                    >
                      <TrendingDown className="size-3.5" />
                      <span>{alert.exerciseName}</span>
                      <span className="text-zinc-500 font-normal">
                        ({formatMuscleGroup(alert.muscleGroup)})
                      </span>
                    </p>
                  </div>

                  <span
                    className={`text-[10px] px-2 py-0.5 rounded-full font-bold shrink-0 border ${
                      isResolved
                        ? "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-300 border border-amber-500/20"
                    }`}
                  >
                    {isResolved ? "Deload Active" : `${alert.consecutiveWeeks} Weeks Stagnant`}
                  </span>
                </div>

                {/* 3-Week Volume Progression */}
                <div className="grid grid-cols-3 gap-1.5 p-2 rounded-lg bg-zinc-950/60 border border-white/[0.04] text-center text-xs">
                  {alert.weeklyMetrics.map((m, i) => (
                    <div key={i}>
                      <span className="text-[10px] text-zinc-500 block">
                        {m.weekLabel}
                      </span>
                      <span className="font-mono text-zinc-200 font-bold text-[11px]">
                        {formatNumber(m.volumeKg)}kg
                      </span>
                    </div>
                  ))}
                </div>

                {/* Footer Action / Resolved Note */}
                {isResolved ? (
                  <div className="pt-2 border-t border-white/[0.06] space-y-1.5 text-[11px]">
                    <div className="flex items-center justify-between text-zinc-400">
                      <span className="flex items-center gap-1 text-emerald-400 font-medium">
                        <CheckCircle2 className="size-3" />
                        Deload plan assigned
                      </span>
                      {alert.resolvedAt && (
                        <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                          <Clock className="size-3" />
                          {formatDate(alert.resolvedAt)}
                        </span>
                      )}
                    </div>
                    {alert.adjustmentNote && (
                      <p className="p-2 rounded bg-zinc-900/60 border border-white/[0.04] text-zinc-300 text-[11px] italic">
                        &quot;{alert.adjustmentNote}&quot;
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="flex items-center justify-between pt-1 border-t border-white/[0.04]">
                    <span className="text-[10px] text-zinc-400">
                      Avg RPE: <strong className="text-white">{alert.avgRpe || 8.0}</strong>/10
                    </span>
                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleOpenModal(alert)}
                      className="h-7 px-3 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg cursor-pointer"
                    >
                      Resolve
                    </Button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Modal xử lý của HLV */}
      {selectedAlert && (
        <Dialog open={Boolean(selectedAlert)} onOpenChange={() => setSelectedAlert(null)}>
          <DialogContent className="max-w-lg w-[95vw] bg-zinc-950 border-zinc-800 text-zinc-100 p-0 overflow-hidden shadow-2xl rounded-2xl">
            <div className="p-5 pb-4 border-b border-zinc-800/80 bg-zinc-900/40">
              <DialogHeader>
                <div className="flex items-center gap-2">
                  <span className="p-1.5 rounded-lg bg-amber-500/20 text-amber-400 border border-amber-500/30">
                    <Activity className="size-4" />
                  </span>
                  <DialogTitle className="text-base font-bold text-white">
                    Training Plateau Intervention
                  </DialogTitle>
                </div>
                <DialogDescription className="text-xs text-zinc-400 mt-1">
                  Adjust training regimen and provide guidance for <strong className="text-white">{selectedAlert.customerName}</strong> on{" "}
                  <strong className="text-emerald-400">{selectedAlert.exerciseName}</strong>
                </DialogDescription>
              </DialogHeader>
            </div>

            <div className="p-5 space-y-3.5 max-h-[70vh] overflow-y-auto text-xs">
              {/* Quick Template Buttons */}
              <div className="space-y-1.5">
                <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
                  Quick Action Templates
                </span>
                <div className="flex flex-wrap gap-1.5">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      applyQuickTemplate(
                        "Apply a deload week next week with 50% lighter weight to allow neuromuscular and muscular recovery."
                      )
                    }
                    className="h-6.5 text-[10px] bg-zinc-900/60 border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded-md"
                  >
                    Deload Week (-50% Weight)
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    onClick={() =>
                      applyQuickTemplate(
                        "Switch to an equivalent exercise variation to alter the movement plane and stimulate muscle adaptation."
                      )
                    }
                    className="h-6.5 text-[10px] bg-zinc-900/60 border-zinc-700 hover:bg-zinc-800 text-zinc-300 rounded-md"
                  >
                    Exercise Variation
                  </Button>
                </div>
              </div>

              {/* Adjustment Note Input */}
              <div className="space-y-1">
                <label className="text-[11px] font-semibold text-zinc-300 block">
                  Client Guidance & Action Plan <span className="text-rose-400">*</span>
                </label>
                <Textarea
                  value={adjustmentNote}
                  onChange={(e) => setAdjustmentNote(e.target.value)}
                  placeholder="Enter specific instructions for the upcoming training cycle (minimum 10 characters)..."
                  className="h-20 bg-zinc-950/80 border-zinc-700 text-xs text-zinc-100 placeholder:text-zinc-500 focus:border-emerald-500 rounded-lg resize-none"
                />
              </div>

              {/* System Analysis Advice */}
              <div className="p-3 rounded-lg bg-zinc-900/60 border border-white/[0.06] text-[11px] text-zinc-400">
                <span className="font-semibold text-zinc-300 block mb-0.5">
                  Sports Science Recommendation:
                </span>
                <p className="leading-tight">{selectedAlert.systemRecommendation}</p>
              </div>

              {/* Direct Link to Client Profile / Plan */}
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-zinc-900/40 border border-zinc-800 text-[11px]">
                <span className="text-zinc-400">Need to modify the client workout plan directly?</span>
                <button
                  type="button"
                  onClick={() => router.push(`/trainer/customers/${selectedAlert.customerId}`)}
                  className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 cursor-pointer transition"
                >
                  <span>Open Client Profile</span>
                  <ExternalLink className="size-3" />
                </button>
              </div>
            </div>

            <div className="p-4 border-t border-zinc-800/80 bg-zinc-900/40 flex items-center justify-between">
              <Button
                type="button"
                size="sm"
                variant="outline"
                disabled={Boolean(submittingAction)}
                onClick={() => handleAction("DISMISS")}
                className="h-8 px-3 text-xs border-zinc-700 bg-zinc-800/50 hover:bg-zinc-800 text-zinc-300 rounded-lg"
              >
                Dismiss
              </Button>
              <Button
                type="button"
                size="sm"
                disabled={Boolean(submittingAction)}
                onClick={() => handleAction("RESOLVE")}
                className="h-8 px-4 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-semibold rounded-lg shadow-sm shadow-emerald-950 cursor-pointer"
              >
                {submittingAction === "RESOLVE" && (
                  <Loader2 className="size-3.5 animate-spin mr-1.5" />
                )}
                <span>Confirm</span>
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}
