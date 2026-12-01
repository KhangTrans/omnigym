"use client";

import React, { useEffect, useState, useMemo } from "react";
import { RefreshCw, Plus, Eye, Pencil } from "lucide-react";

import { OPage, TextLink, ButtonLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { formatDate } from "@/lib/format";
import { api } from "@/lib/api-client";

export interface UiLessonPlanItem {
  id: string;
  name: string;
  customerId?: string;
  customerName: string;
  customerCode?: string;
  avatarUrl?: string | null;
  goal: string;
  weeks: number;
  totalExercises: number;
  updated: string;
  status: "active" | "draft" | "archived" | "completed";
  daysPerWeek?: number;
}

export function TrainerLessonPlans() {
  const [plans, setPlans] = useState<UiLessonPlanItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshTrigger, setRefreshTrigger] = useState(0);

  useEffect(() => {
    let isMounted = true;

    async function fetchLessonPlans() {
      try {
        setLoading(true);
        const json = await api.get<any>("/api/workout-plans/my-plans?limit=100");

        if (json?.data && Array.isArray(json.data)) {
          const mapped: UiLessonPlanItem[] = json.data.map((item: any) => ({
            id: item.id,
            name: item.planName || "Workout Plan",
            customerId: item.customer?.id || "",
            customerName: item.customer?.fullName || "No client assigned",
            customerCode: item.customer?.customerCode || "",
            avatarUrl: item.customer?.avatarUrl || null,
            goal: item.goal || "Not specified",
            weeks: item.durationWeeks || 1,
            totalExercises: item.totalExercises ?? 0,
            version: item.version || 1,
            updated: item.updatedAt || new Date().toISOString(),
            status:
              item.status === "ACTIVE"
                ? "active"
                : item.status === "DRAFT"
                  ? "draft"
                  : "archived",
            daysPerWeek: item.daysPerWeek || 1,
          }));

          if (isMounted) {
            setPlans(mapped);
            setLoading(false);
            return;
          }
        } else if (isMounted) {
          setPlans([]);
          setLoading(false);
          return;
        }
      } catch (err) {
        console.error("Error loading workout plans from database:", err);
        if (isMounted) {
          setPlans([]);
          setLoading(false);
        }
      }
    }

    fetchLessonPlans();

    return () => {
      isMounted = false;
    };
  }, [refreshTrigger]);

  const cols = useMemo<Column<UiLessonPlanItem>[]>(
    () => [
      {
        key: "name",
        header: "Workout Plan Name",
        sortable: true,
        value: (p) => p.name,
        cell: (p) => (
          <TextLink to="/trainer/lesson-plans/$id" params={{ id: p.id }}>
            <span className="font-semibold text-white hover:text-emerald-400 transition-colors">
              {p.name}
            </span>
          </TextLink>
        ),
      },
      {
        key: "exercisesCount",
        header: "Exercises",
        sortable: true,
        value: (p) => p.totalExercises,
        cell: (p) => (
          <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            {p.totalExercises} exercises
          </span>
        ),
      },
      {
        key: "goal",
        header: "Training Goal",
        value: (p) => p.goal,
        cell: (p) => <span className="text-zinc-200 text-xs">{p.goal}</span>,
      },
      {
        key: "updated",
        header: "Last Updated",
        sortable: true,
        value: (p) => p.updated,
        cell: (p) => (
          <span className="text-zinc-400 text-xs">
            {formatDate(p.updated)}
          </span>
        ),
      },
      {
        key: "actions",
        header: "Actions",
        className: "text-right w-36 min-w-[140px] pr-6",
        cell: (p) => (
          <div className="flex items-center justify-end gap-1.5">
            <TextLink to="/trainer/lesson-plans/$id" params={{ id: p.id }}>
              <span
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                title="View plan details"
              >
                <Eye className="w-4 h-4" />
              </span>
            </TextLink>
            <TextLink
              to="/trainer/lesson-plans/$id/edit"
              params={{ id: p.id }}
            >
              <span
                className="w-8 h-8 flex items-center justify-center rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                title="Edit workout plan"
              >
                <Pencil className="w-4 h-4" />
              </span>
            </TextLink>
          </div>
        ),
      },
    ],
    [],
  );

  return (
    <OPage
      area="trainer"
      title="Workout Plans"
      actions={
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => setRefreshTrigger((prev) => prev + 1)}
            disabled={loading}
            className="refresh-data-button inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-800/80 hover:bg-zinc-700/80 border border-zinc-700/60 rounded-lg transition-colors disabled:opacity-50"
            title="Refresh list"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`}
            />
            <span>Refresh</span>
          </button>
          <ButtonLink to="/trainer/lesson-plans/create">
            <Plus className="w-3.5 h-3.5 mr-1" />
            <span>Create Plan</span>
          </ButtonLink>
        </div>
      }
    >
      <DataTable
        data={plans}
        columns={cols}
        loading={loading}
        searchPlaceholder="Search plans by name, goal..."
      />
    </OPage>
  );
}
