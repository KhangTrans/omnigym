"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Dumbbell,
  Eye,
  GitBranch,
  History,
  Pencil,
  Sparkles,
  Target,
  User,
} from "lucide-react";
import { ButtonLink, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { EmptyState, LoadingState } from "@/components/shared/states";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { useId } from "../useId";
import {
  PlanVersionDetailModal,
  type PlanVersionItem,
} from "./PlanVersionDetailModal";

type FilterType = "ALL" | "ACTIVE" | "ARCHIVED";

export function TrainerPlanVersions() {
  const id = useId();
  const [versions, setVersions] = useState<PlanVersionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [filter, setFilter] = useState<FilterType>("ALL");
  const [selectedVersion, setSelectedVersion] = useState<PlanVersionItem | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchVersions() {
      if (!id) {
        setErrorMsg("Invalid workout plan ID.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMsg(null);
        const res = await api.get<any>(`/api/workout-plans/${id}/versions`);

        if (isMounted) {
          const list = res?.data || (Array.isArray(res) ? res : []);
          setVersions(list);
        }
      } catch (err: any) {
        console.error("Error loading workout plan version history:", err);
        if (isMounted) {
          setErrorMsg(
            err?.message ||
              "Unable to load plan version history. Please check your permissions or network connection."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchVersions();

    return () => {
      isMounted = false;
    };
  }, [id]);

  // Filter list by status
  const filteredVersions = versions.filter((v) => {
    if (filter === "ACTIVE") return v.status === "ACTIVE";
    if (filter === "ARCHIVED") return v.status === "ARCHIVED";
    return true;
  });

  const currentPlan = versions.find((v) => v.isCurrent) || versions[0];
  const latestVersion = versions.reduce<PlanVersionItem | null>(
    (latest, version) =>
      !latest || version.version > latest.version ? version : latest,
    null,
  );
  const activeCount = versions.filter((v) => v.status === "ACTIVE").length;
  const archivedCount = versions.filter((v) => v.status === "ARCHIVED").length;

  const parentLink = {
    label: currentPlan?.planName || "Workout Plan Details",
    to: id ? `/trainer/lesson-plans/${id}` : "/trainer/lesson-plans",
  };

  if (loading) {
    return (
      <OPage area="trainer" title="Plan Version History" parent={parentLink}>
        <div className="py-20">
          <LoadingState />
        </div>
      </OPage>
    );
  }

  if (errorMsg || versions.length === 0) {
    return (
      <OPage area="trainer" title="Plan Version History" parent={parentLink}>
        <div className="py-12">
          <EmptyState
            title="No Version History"
            description={
              errorMsg ||
              "No version history records found for this workout plan."
            }
            action={
              <ButtonLink variant="outline" to="/trainer/lesson-plans">
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                <span>Back to Lesson Plans</span>
              </ButtonLink>
            }
          />
        </div>
      </OPage>
    );
  }

  return (
    <OPage
      area="trainer"
      title={`Version History: ${currentPlan?.planName}`}
      parent={parentLink}
      description="Track upgrade timeline and compare exercise modifications across versions of this plan."
      actions={
        <ButtonLink variant="outline" to={`/trainer/lesson-plans/${id}`}>
          <ArrowLeft className="w-3.5 h-3.5 mr-1" />
          <span>Back to Details</span>
        </ButtonLink>
      }
    >
      {/* Identity & Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
        <div className="flex flex-wrap items-center gap-2">
          {/* Plan Origin */}
          {currentPlan?.isAiGenerated ? (
            <span className="text-xs px-3 py-1 rounded-full font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5" />
              AI Smart Coach Plan
            </span>
          ) : currentPlan?.customer ? (
            <span className="text-xs px-3 py-1 rounded-full font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center gap-1.5">
              <User className="w-3.5 h-3.5" />
              Customer: {currentPlan.customer.fullName}
            </span>
          ) : (
            <span className="text-xs px-3 py-1 rounded-full font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
              <Dumbbell className="w-3.5 h-3.5" />
              Shared Template
            </span>
          )}

          {/* Filter tabs if multiple versions exist */}
          {versions.length > 1 && (
            <div className="flex flex-wrap gap-1 p-0.5 bg-zinc-900 border border-zinc-800 rounded-lg ml-2">
              <button
                type="button"
                onClick={() => setFilter("ALL")}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium rounded-md transition-colors",
                  filter === "ALL"
                    ? "bg-zinc-800 text-white font-semibold"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                All ({versions.length})
              </button>
              <button
                type="button"
                onClick={() => setFilter("ACTIVE")}
                className={cn(
                  "px-2.5 py-1 text-xs font-medium rounded-md transition-colors",
                  filter === "ACTIVE"
                    ? "bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                Active ({activeCount})
              </button>
              {archivedCount > 0 && (
                <button
                  type="button"
                  onClick={() => setFilter("ARCHIVED")}
                  className={cn(
                    "px-2.5 py-1 text-xs font-medium rounded-md transition-colors",
                    filter === "ARCHIVED"
                      ? "bg-zinc-800 text-zinc-300 font-semibold"
                      : "text-zinc-400 hover:text-zinc-200"
                  )}
                >
                  Archived ({archivedCount})
                </button>
              )}
            </div>
          )}
        </div>

        <div className="text-xs text-zinc-400 flex items-center gap-1.5">
          <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
          <span>{versions.length} versions recorded</span>
        </div>
      </div>

      {/* Timeline of plan versions */}
      <Panel>
        <div className="space-y-4">
          {filteredVersions.map((v) => {
            const isActive = v.status === "ACTIVE";
            const isArchived = v.status === "ARCHIVED";

            return (
              <div
                key={v.id}
                className={cn(
                  "p-5 rounded-xl border transition-all overflow-hidden",
                  v.isCurrent
                    ? "bg-zinc-900/90 border-emerald-500/40 shadow-sm shadow-emerald-500/5 ring-1 ring-emerald-500/20"
                    : "bg-zinc-950/60 border-zinc-800/80 hover:border-zinc-700"
                )}
              >
                {/* Header: Version badge + Status badge */}
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="font-mono text-sm px-2.5 py-0.5 rounded-full font-bold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                      v{v.version}.0
                    </span>

                    {/* Status badge */}
                    <span
                      className={cn(
                        "text-xs px-2.5 py-0.5 rounded-full font-medium border",
                        isActive
                          ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                          : isArchived
                          ? "bg-zinc-800 text-zinc-400 border-zinc-700"
                          : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                      )}
                    >
                      {isActive
                        ? "Active"
                        : isArchived
                        ? "Archived"
                        : "Draft"}
                    </span>

                    {/* Current version badge */}
                    {v.isCurrent && (
                      <span className="text-xs px-2 py-0.5 rounded-md font-medium bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                        Currently Viewing
                      </span>
                    )}
                  </div>

                  <span className="text-xs text-zinc-400">
                    {v.id === latestVersion?.id
                      ? "Latest Version"
                      : !v.parentPlanId
                      ? "Initial Version"
                      : `Predecessor (${Math.max(1, (latestVersion?.version ?? v.version) - v.version)})`}
                  </span>
                </div>

                {/* Plan Name & Goal */}
                <h3 className="text-base font-bold text-white mb-1">{v.planName}</h3>
                <p className="text-xs text-zinc-400 mb-3 flex items-center gap-1">
                  <Target className="w-3.5 h-3.5 text-zinc-400" />
                  Goal: <strong className="text-zinc-200">{v.goal}</strong>
                </p>

                {/* Summary Metrics */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 py-2.5 px-3 rounded-lg bg-zinc-900/60 border border-zinc-800/60 text-xs text-zinc-300 mb-3">
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Duration: <strong>{v.durationWeeks} weeks</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Schedule: <strong>{v.daysPerWeek} days / week</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Total: <strong>{v.totalExercises} exercises</strong></span>
                  </div>
                  <div className="flex items-center gap-1.5 truncate">
                    <GitBranch className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Lineage: <strong>{v.parentPlanId ? "Inherited" : "Root"}</strong></span>
                  </div>
                </div>

                {/* Target Muscle Groups */}
                {v.muscleGroups.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5 mb-3">
                    <span className="text-xs text-zinc-400">Muscle Groups:</span>
                    {v.muscleGroups.map((group) => (
                      <span
                        key={group}
                        className="text-xs px-2 py-0.5 rounded bg-zinc-900 text-zinc-300 border border-zinc-800"
                      >
                        {group}
                      </span>
                    ))}
                  </div>
                )}

                {/* Actions Bar */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-zinc-800/60">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setSelectedVersion(v)}
                    className="text-xs h-8"
                  >
                    <Eye className="w-3.5 h-3.5 mr-1 text-emerald-400" />
                    <span>View Exercise Details</span>
                  </Button>

                  <div className="flex items-center gap-2">
                    {v.status !== "ARCHIVED" ? (
                      <ButtonLink
                        variant="default"
                        to="/trainer/lesson-plans/$id/edit"
                        params={{ id: v.id }}
                        className="text-xs h-8 px-3"
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" />
                        <span>Edit This Version</span>
                      </ButtonLink>
                    ) : (
                      <span className="text-xs text-zinc-400 italic">
                        Archived (Read-only)
                      </span>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* Version Exercise Detail Modal */}
      <PlanVersionDetailModal
        version={selectedVersion}
        isOpen={!!selectedVersion}
        onClose={() => setSelectedVersion(null)}
      />
    </OPage>
  );
}
