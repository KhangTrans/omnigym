"use client";

import React, { useState, useEffect, useMemo } from "react";
import useSWR from "swr";
import {
  Calendar,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Activity,
  Pencil,
  History,
  Plus,
  Lock,
  Clock,
  Check,
} from "lucide-react";

import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";

interface InBodyMetricSnapshot {
  id?: string;
  recordedDate: string;
  weightKg: number;
  heightCm: number | null;
  bmi: number | null;
  bodyFatPercentage: number | null;
  muscleMassKg: number | null;
}

interface BodyMetricMilestoneItem {
  id: string;
  title: string;
  recordedDate: string;
  dateFormatted: string;
  weightKg: number;
  bodyFatPercentage: number | null;
  muscleMassKg: number | null;
  bmi: number | null;
  isBaseline: boolean;
  isLatest: boolean;
  isReviewed?: boolean;
}

interface PastReviewItem {
  id: string;
  milestoneTitle: string;
  milestonePhase: string;
  trainerNotes: string;
  nextPhaseGoals: string | null;
  createdAt: string;
  isEditable?: boolean;
  hoursRemaining?: number;
}

interface PlanItem {
  id: string;
  planName: string;
  goal: string;
  durationWeeks: number;
  version: number;
  status: string;
}

interface PlanMilestoneOverviewData {
  plan: PlanItem;
  customer: {
    id: string;
    fullName: string;
    customerCode: string;
  };
  baselineMetrics: InBodyMetricSnapshot | null;
  currentMetrics: InBodyMetricSnapshot | null;
  allMetricSnapshots?: InBodyMetricSnapshot[];
  comparison: {
    completedSessions: number;
    totalScheduledSessions: number;
  };
  pastReviews?: PastReviewItem[];
}

interface ConductMilestoneReviewModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  customerName: string;
  onSuccess?: () => void;
}

export function ConductMilestoneReviewModal({
  open,
  onOpenChange,
  customerId,
  customerName,
  onSuccess,
}: ConductMilestoneReviewModalProps) {
  const { data, error, isLoading, mutate } = useSWR<PlanMilestoneOverviewData>(
    open && customerId ? `/api/trainers/me/customers/${customerId}/milestones` : null,
    (url: string) => api.get<PlanMilestoneOverviewData>(url)
  );

  // Reset editing state whenever modal closes or opens fresh
  useEffect(() => {
    if (!open) {
      setEditingReviewId(null);
      setEditingCreatedAt(null);
      setTrainerNotes("");
      setNextPhaseGoals("");
      setActiveTab("form");
    }
  }, [open]);

  // Tab: "form" | "history"
  const [activeTab, setActiveTab] = useState<"form" | "history">("form");

  // Form states
  const [editingReviewId, setEditingReviewId] = useState<string | null>(null);
  const [editingCreatedAt, setEditingCreatedAt] = useState<string | null>(null);
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string>("");
  const [milestoneTitle, setMilestoneTitle] = useState("");
  const [trainerNotes, setTrainerNotes] = useState("");
  const [nextPhaseGoals, setNextPhaseGoals] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Set of milestone phases already evaluated (Rule: 1 review per milestone)
  const reviewedMilestonePhases = useMemo<Set<string>>(() => {
    const set = new Set<string>();
    (data?.pastReviews || []).forEach((r) => {
      if (r.milestonePhase) set.add(r.milestonePhase.trim());
    });
    return set;
  }, [data?.pastReviews]);

  // Build body metric milestones list based on historical InBody check-ins
  const metricMilestones = useMemo<BodyMetricMilestoneItem[]>(() => {
    const snapshots = data?.allMetricSnapshots || [];
    if (snapshots.length === 0) return [];

    return snapshots.map((s, idx) => {
      const isBaseline = idx === 0;
      const isLatest = idx === snapshots.length - 1;
      const dateFormatted = s.recordedDate.slice(0, 10);

      let title = "";
      if (isBaseline) {
        title = `Baseline Check-in (${dateFormatted})`;
      } else if (isLatest && snapshots.length > 1) {
        title = `Progress Check-in #${idx} (${dateFormatted}) - Latest`;
      } else {
        title = `Progress Check-in #${idx} (${dateFormatted})`;
      }

      const isReviewed = reviewedMilestonePhases.has(title.trim());
      return {
        id: s.id || `metric-${idx}`,
        title,
        recordedDate: s.recordedDate,
        dateFormatted,
        weightKg: Number(s.weightKg),
        bodyFatPercentage: s.bodyFatPercentage ? Number(s.bodyFatPercentage) : null,
        muscleMassKg: s.muscleMassKg ? Number(s.muscleMassKg) : null,
        bmi: s.bmi ? Number(s.bmi) : null,
        isBaseline,
        isLatest,
        isReviewed,
      };
    });
  }, [data, reviewedMilestonePhases]);

  const allMilestonesReviewed = useMemo(() => {
    if (metricMilestones.length === 0) return false;
    return metricMilestones.every((m) => m.isReviewed);
  }, [metricMilestones]);

  // Default select latest check-in milestone when creating new
  useEffect(() => {
    if (metricMilestones.length > 0 && !editingReviewId) {
      const current = metricMilestones.find((m) => m.id === selectedMilestoneId);
      if (!current || current.isReviewed) {
        const unreviewed = [...metricMilestones].reverse().find((m) => !m.isReviewed);
        const target = unreviewed || metricMilestones[metricMilestones.length - 1];
        setSelectedMilestoneId(target.id);
        setMilestoneTitle(`Milestone Review: ${target.title} - ${customerName}`);
      }
    }
  }, [metricMilestones, selectedMilestoneId, customerName, editingReviewId]);

  const activeMilestone = useMemo(() => {
    return (
      metricMilestones.find((m) => m.id === selectedMilestoneId) ||
      metricMilestones[metricMilestones.length - 1] ||
      null
    );
  }, [metricMilestones, selectedMilestoneId]);

  const editingHoursRemaining = useMemo(() => {
    if (!editingCreatedAt) return null;
    const diffHours = (Date.now() - new Date(editingCreatedAt).getTime()) / (1000 * 60 * 60);
    if (diffHours > 24) return 0;
    return Math.max(0, Math.ceil(24 - diffHours));
  }, [editingCreatedAt]);

  const handleSelectMilestoneChange = (id: string) => {
    setSelectedMilestoneId(id);
    const m = metricMilestones.find((item) => item.id === id);
    if (m && !editingReviewId) {
      setMilestoneTitle(`Milestone Review: ${m.title} - ${customerName}`);
    }
  };

  // Start editing an existing review (UC-48.7)
  const handleStartEditReview = (rev: PastReviewItem) => {
    const createdTime = new Date(rev.createdAt).getTime();
    const diffHours = (Date.now() - createdTime) / (1000 * 60 * 60);
    if (diffHours > 24) {
      toast.error("Milestone review can only be edited within 24 hours of creation.");
      return;
    }
    setEditingReviewId(rev.id);
    setEditingCreatedAt(rev.createdAt);
    setMilestoneTitle(rev.milestoneTitle);
    setTrainerNotes(rev.trainerNotes);
    setNextPhaseGoals(rev.nextPhaseGoals || "");
    setActiveTab("form");
  };

  // Cancel edit mode and return to create new
  const handleCancelEdit = () => {
    setEditingReviewId(null);
    setEditingCreatedAt(null);
    setTrainerNotes("");
    setNextPhaseGoals("");
    if (metricMilestones.length > 0) {
      const unreviewed = [...metricMilestones].reverse().find((m) => !m.isReviewed);
      const target = unreviewed || metricMilestones[metricMilestones.length - 1];
      setSelectedMilestoneId(target.id);
      setMilestoneTitle(`Milestone Review: ${target.title} - ${customerName}`);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedMilestoneId && !editingReviewId) {
      toast.error("Please select a body metric check-in to review.");
      return;
    }

    if (!milestoneTitle.trim()) {
      toast.error("Please enter a review title.");
      return;
    }

    if (!trainerNotes.trim()) {
      toast.error("Please provide clinical feedback and technical evaluation.");
      return;
    }

    try {
      setSubmitting(true);

      if (editingReviewId) {
        if (editingCreatedAt) {
          const diffHours = (Date.now() - new Date(editingCreatedAt).getTime()) / (1000 * 60 * 60);
          if (diffHours > 24) {
            toast.error("Review window expired. Milestone reviews can only be edited within 24 hours.");
            setSubmitting(false);
            return;
          }
        }
        await api.put(
          `/api/trainers/me/customers/${customerId}/milestones/${editingReviewId}`,
          {
            milestoneTitle: milestoneTitle.trim(),
            trainerNotes: trainerNotes.trim(),
            nextPhaseGoals: nextPhaseGoals.trim() || undefined,
          }
        );
        toast.success("Milestone review updated successfully!");
        setEditingReviewId(null);
        setEditingCreatedAt(null);
      } else {
        const targetPhase = activeMilestone?.title.trim();
        if (targetPhase && reviewedMilestonePhases.has(targetPhase)) {
          toast.error(`Milestone "${targetPhase}" has already been reviewed. Each milestone can only be evaluated once.`);
          setSubmitting(false);
          return;
        }
        // UC-48.6: Conduct Plan Milestone Review
        const baselineSnapshot = metricMilestones[0] || data?.baselineMetrics || null;
        const currentSnapshot = activeMilestone || data?.currentMetrics || null;

        await api.post(`/api/trainers/me/customers/${customerId}/milestones`, {
          planId: data?.plan?.id || undefined,
          milestoneTitle: milestoneTitle.trim(),
          milestonePhase: activeMilestone?.title || "Body Metric Milestone",
          trainerNotes: trainerNotes.trim(),
          nextPhaseGoals: nextPhaseGoals.trim() || undefined,
          baselineMetrics: baselineSnapshot,
          currentMetrics: currentSnapshot,
        });
        toast.success("Milestone review saved successfully!");
      }

      mutate();
      if (onSuccess) onSuccess();
      onOpenChange(false);
    } catch (err: any) {
      console.error("Conduct/update milestone review error:", err);
      toast.error(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to save milestone review."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const pastReviewsCount = data?.pastReviews?.length || 0;

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (!nextOpen) {
          handleCancelEdit();
          setActiveTab("form");
        }
        onOpenChange(nextOpen);
      }}
    >
      <DialogContent className="w-full max-w-xl h-[590px] max-h-[85vh] !block !p-0 !gap-0 bg-zinc-950 text-white border-zinc-800 shadow-2xl rounded-2xl overflow-hidden">
        <div className="flex flex-col h-full w-full">
        {/* HEADER */}
        <div className="shrink-0 flex items-center justify-between border-b border-zinc-800 bg-zinc-950/95 backdrop-blur px-6 py-4 pr-12">
          <div>
            <DialogTitle className="text-base font-bold text-white tracking-tight flex items-center gap-2">
              {editingReviewId ? (
                <>
                  <Pencil className="size-4 text-amber-400" />
                  <span>Update Milestone Review</span>
                  {editingHoursRemaining !== null && (
                    <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full flex items-center gap-1">
                      <Clock className="size-2.5" />
                      <span>{editingHoursRemaining}h edit window left</span>
                    </span>
                  )}
                </>
              ) : (
                <span>Conduct Milestone Review</span>
              )}
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-400 mt-1">
              Client: <strong className="text-zinc-200">{customerName}</strong>
              {data?.plan?.planName && (
                <> · Plan: <span className="text-amber-400/90">{data.plan.planName}</span></>
              )}
            </DialogDescription>
          </div>


        </div>

        {/* TAB NAVIGATION (IF PAST REVIEWS EXIST) */}
        {pastReviewsCount > 0 && !editingReviewId && (
          <div className="shrink-0 flex items-center gap-2 px-6 pt-3 border-b border-zinc-800/80 bg-zinc-950 text-xs font-semibold">
            <button
              type="button"
              onClick={() => setActiveTab("form")}
              className={`pb-2.5 px-2 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "form"
                  ? "border-emerald-500 text-emerald-400 font-bold"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <Pencil className="size-3.5" />
              <span>Review Form</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("history")}
              className={`pb-2.5 px-2 border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${
                activeTab === "history"
                  ? "border-emerald-500 text-emerald-400 font-bold"
                  : "border-transparent text-zinc-400 hover:text-zinc-200"
              }`}
            >
              <History className="size-3.5" />
              <span>Past Reviews ({pastReviewsCount})</span>
            </button>
          </div>
        )}

        {/* BODY */}
        <div className="flex-1 min-h-0 overflow-y-auto p-6 space-y-4">
          {isLoading && (
            <div className="flex flex-col items-center justify-center py-12 gap-3 text-zinc-400">
              <Loader2 className="w-7 h-7 animate-spin text-amber-400" />
              <p className="text-xs font-medium">Loading body metrics history...</p>
            </div>
          )}

          {error && !data && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center gap-3">
              <AlertCircle className="w-5 h-5 shrink-0 text-rose-400" />
              <div>
                <p className="font-semibold">Failed to load client metric data</p>
                <p className="text-[11px] text-rose-400/80">
                  {error?.message || "An error occurred while connecting to the server."}
                </p>
              </div>
            </div>
          )}

          {/* TAB 1: FORM */}
          {data && activeTab === "form" && (
            <form onSubmit={handleSubmit} className="space-y-4">
              {!editingReviewId && allMilestonesReviewed && (
                <div className="p-3 rounded-xl bg-blue-500/10 border border-blue-500/20 text-blue-300 text-xs flex items-start gap-2.5">
                  <Check className="size-4 shrink-0 text-blue-400 mt-0.5" />
                  <div>
                    <span className="font-semibold">All milestones have been evaluated.</span>
                    <p className="text-[11px] text-blue-300/80 mt-0.5">
                      Each check-in can only be reviewed once. To adjust previous feedback, switch to <strong>Past Reviews</strong> (editable within 24 hours of creation).
                    </p>
                  </div>
                </div>
              )}
              {/* SELECT BODY METRICS CHECK-IN MILESTONE (Hidden or Read-only when editing) */}
              {!editingReviewId && (
                <div className="space-y-2">
                  <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <Activity className="w-4 h-4 text-emerald-400" />
                    <span>Select Body Metric Check-in Milestone</span>
                    <span className="text-rose-400">*</span>
                  </label>

                  {metricMilestones.length === 0 ? (
                    <div className="p-3 text-center text-xs text-zinc-500 bg-zinc-900/60 rounded-xl border border-zinc-800">
                      No body metrics records found for this client.
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <select
                        value={selectedMilestoneId}
                        onChange={(e) => handleSelectMilestoneChange(e.target.value)}
                        className="w-full max-w-full bg-zinc-900 border border-zinc-700 text-zinc-100 text-xs rounded-xl px-3.5 py-2.5 focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer truncate"
                      >
                        {metricMilestones.map((m) => (
                          <option
                            key={m.id}
                            value={m.id}
                            disabled={m.isReviewed}
                            className={m.isReviewed ? "text-zinc-500 bg-zinc-950" : "text-zinc-100"}
                          >
                            {m.isReviewed ? "[✓ Reviewed] " : ""}{m.title} — {m.weightKg} kg
                            {m.bodyFatPercentage ? ` · ${m.bodyFatPercentage}% fat` : ""}
                            {m.muscleMassKg ? ` · ${m.muscleMassKg} kg muscle` : ""}
                          </option>
                        ))}
                      </select>

                      {/* Summary bar of the active milestone */}
                      {activeMilestone && (
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px] text-zinc-400 bg-zinc-900/50 border border-zinc-800/80 rounded-lg p-2.5 font-mono">
                          <div className="flex items-center gap-1.5 text-zinc-300 truncate">
                            <Calendar className="w-3 h-3 text-zinc-500 shrink-0" />
                            <span>{activeMilestone.dateFormatted}</span>
                          </div>
                          <div>
                            Weight: <strong className="text-white">{activeMilestone.weightKg}kg</strong>
                          </div>
                          <div>
                            Fat:{" "}
                            <strong className="text-cyan-400">
                              {activeMilestone.bodyFatPercentage !== null
                                ? `${activeMilestone.bodyFatPercentage}%`
                                : "--"}
                            </strong>
                          </div>
                          <div>
                            Muscle:{" "}
                            <strong className="text-amber-400">
                              {activeMilestone.muscleMassKg !== null
                                ? `${activeMilestone.muscleMassKg}kg`
                                : "--"}
                            </strong>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {/* REVIEW TITLE */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                  <span>Review Title <span className="text-rose-400">*</span></span>
                </label>
                <Input
                  value={milestoneTitle}
                  onChange={(e) => setMilestoneTitle(e.target.value)}
                  placeholder="Enter review title..."
                  className="bg-zinc-900 border-zinc-700 text-xs h-9 text-white placeholder:text-zinc-500"
                />
              </div>

              {/* CLINICAL FEEDBACK & TECHNICAL EVALUATION */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                  <span>
                    Clinical Feedback & Technical Evaluation <span className="text-rose-400">*</span>
                  </span>
                  <span className="text-[11px] text-zinc-500">Required</span>
                </label>
                <Textarea
                  rows={3}
                  value={trainerNotes}
                  onChange={(e) => setTrainerNotes(e.target.value)}
                  placeholder="Enter evaluation and feedback..."
                  className="bg-zinc-900 border-zinc-700 text-xs text-white placeholder:text-zinc-500 resize-none"
                />
              </div>

              {/* NEXT PHASE OBJECTIVES */}
              <div className="space-y-1.5">
                <label className="text-xs font-semibold text-zinc-300 flex items-center justify-between">
                  <span>Next Phase Objectives & Adjustments</span>
                  <span className="text-[11px] text-zinc-500">Optional</span>
                </label>
                <Textarea
                  rows={2}
                  value={nextPhaseGoals}
                  onChange={(e) => setNextPhaseGoals(e.target.value)}
                  placeholder="Enter next phase goals..."
                  className="bg-zinc-900 border-zinc-700 text-xs text-white placeholder:text-zinc-500 resize-none"
                />
              </div>

              {/* ACTIONS */}
              <div className="pt-3 flex items-center justify-end gap-2.5 border-t border-zinc-800">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (editingReviewId) {
                      handleCancelEdit();
                      setActiveTab("history");
                    } else {
                      onOpenChange(false);
                    }
                  }}
                  className="border-zinc-700 text-zinc-300 text-xs h-9 px-4 cursor-pointer hover:bg-zinc-900"
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={submitting || (!editingReviewId && (metricMilestones.length === 0 || allMilestonesReviewed))}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs h-9 px-5 cursor-pointer shadow-lg shadow-emerald-600/20"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span className="flex items-center gap-1.5">
                      {editingReviewId ? (
                        <>
                          <Pencil className="w-3.5 h-3.5" />
                          <span>Update Review</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Save Review</span>
                        </>
                      )}
                    </span>
                  )}
                </Button>
              </div>
            </form>
          )}

          {/* TAB 2: PAST REVIEWS LIST (UC-48.7) */}
          {data && activeTab === "history" && (
            <div className="space-y-3 h-full flex flex-col">
              <div className="flex items-center justify-between">
                <div className="text-xs font-bold uppercase tracking-wider text-zinc-300 flex items-center gap-1.5">
                  <History className="size-3.5 text-emerald-400" />
                  <span>Milestone Reviews History ({pastReviewsCount})</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    handleCancelEdit();
                    setActiveTab("form");
                  }}
                  className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 font-semibold cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  <span>New Review</span>
                </button>
              </div>

              {pastReviewsCount === 0 ? (
                <div className="py-8 text-center text-xs text-zinc-500 bg-zinc-900/40 rounded-xl border border-zinc-800">
                  No milestone reviews recorded yet.
                </div>
              ) : (
                <div className="flex-1 min-h-0 overflow-y-auto space-y-2.5 pr-1">
                  {data.pastReviews?.map((rev) => (
                    <div
                      key={rev.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-3.5 space-y-2 text-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="font-bold text-white text-xs">
                            {rev.milestoneTitle}
                          </div>
                          <div className="text-[10px] text-zinc-500 mt-0.5">
                            Date: {rev.createdAt.slice(0, 10)}
                          </div>
                        </div>

                        {(() => {
                          const createdTime = new Date(rev.createdAt).getTime();
                          const diffHours = (Date.now() - createdTime) / (1000 * 60 * 60);
                          const isEditable = rev.isEditable !== undefined ? rev.isEditable : diffHours <= 24;
                          const hoursLeft = rev.hoursRemaining !== undefined ? rev.hoursRemaining : Math.max(0, Math.ceil(24 - diffHours));

                          return isEditable ? (
                            <button
                              type="button"
                              onClick={() => handleStartEditReview(rev)}
                              className="shrink-0 flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold bg-amber-500/10 text-amber-300 border border-amber-500/30 hover:bg-amber-500/20 transition-all cursor-pointer shadow-sm"
                              title="Milestone review can be edited within 24 hours of creation"
                            >
                              <Pencil className="size-3" />
                              <span>Edit</span>
                              <span className="text-[9px] text-amber-400/80 font-mono">({hoursLeft}h)</span>
                            </button>
                          ) : (
                            <div
                              className="shrink-0 flex items-center gap-1 px-2 py-1 rounded-lg text-[10px] font-medium bg-zinc-800/60 text-zinc-400 border border-zinc-700/60 cursor-not-allowed select-none"
                              title="Review is locked. Edits are only permitted within 24 hours of submission."
                            >
                              <Lock className="size-2.5 text-zinc-500" />
                              <span>Locked (&gt;24h)</span>
                            </div>
                          );
                        })()}
                      </div>

                      <div className="p-2.5 rounded-lg bg-zinc-950/60 border border-white/5 text-zinc-300 text-[11px] leading-relaxed whitespace-pre-line">
                        {rev.trainerNotes}
                      </div>

                      {rev.nextPhaseGoals && (
                        <div className="text-[11px] text-cyan-300/90 flex items-start gap-1.5 pt-0.5">
                          <strong className="text-zinc-400 font-semibold shrink-0">Next Goals:</strong>
                          <span className="line-clamp-2">{rev.nextPhaseGoals}</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
