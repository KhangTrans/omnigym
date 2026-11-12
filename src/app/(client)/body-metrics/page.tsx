"use client";

import React, { Suspense, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { api } from "@/lib/api-client";
import {
  CustomerBodyMetricsResponse,
  BodyMetricsOverview,
  BodyMetricsCharts,
  BodyMetricsHistoryTable,
  AssignedTrainerCard,
} from "@/components/customer/body-metrics";
import { StudentProgressDashboard } from "@/components/trainer/customers/StudentProgressDashboard";
import { CustomerPlateauBanner } from "@/components/customer/plateau";
import { RotateCw, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

function BodyTrackerContent() {
  const searchParams = useSearchParams();
  const highlight = searchParams?.get("highlight") || "";

  const { data: res, error, isLoading, isValidating, mutate } = useSWR<
    { data: CustomerBodyMetricsResponse } | CustomerBodyMetricsResponse
  >("/api/customers/me/metrics", (url: string) => api.get(url), {
    revalidateOnFocus: true,
  });

  const metricsData: CustomerBodyMetricsResponse | null =
    res && "data" in res && res.data ? res.data : (res as CustomerBodyMetricsResponse) || null;

  // Cuộn tới cảnh báo chững tạ nếu có cờ highlight=plateau
  useEffect(() => {
    if (highlight === "plateau") {
      const timer = setTimeout(() => {
        const plateauEl = document.getElementById("plateau-banner");
        if (plateauEl) {
          plateauEl.scrollIntoView({ behavior: "smooth", block: "center" });
        }
      }, 350);
      return () => clearTimeout(timer);
    }
  }, [highlight]);

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-white/[0.06]">
        <div>
          <div className="flex items-center gap-2">
            <span className="grid size-8 place-items-center rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Activity className="size-4" />
            </span>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Body Metrics & Progress
            </h1>
          </div>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1">
            Track your physical transformation, InBody scans, and certified coaching milestones
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto">
          <Button
            size="sm"
            variant="outline"
            onClick={() => mutate()}
            disabled={isValidating}
            className="h-8 px-3 text-xs bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 gap-1.5 cursor-pointer"
          >
            <RotateCw className={`size-3.5 ${isValidating ? "animate-spin text-emerald-400" : ""}`} />
            <span>{isValidating ? "Syncing..." : "Refresh"}</span>
          </Button>
        </div>
      </div>

      {/* Loading Skeleton State */}
      {isLoading && (
        <div className="space-y-6">
          <Skeleton className="h-24 w-full rounded-xl bg-zinc-900" />
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <Skeleton className="h-28 rounded-xl bg-zinc-900" />
            <Skeleton className="h-28 rounded-xl bg-zinc-900" />
            <Skeleton className="h-28 rounded-xl bg-zinc-900" />
            <Skeleton className="h-28 rounded-xl bg-zinc-900" />
          </div>
          <Skeleton className="h-80 w-full rounded-xl bg-zinc-900" />
          <Skeleton className="h-64 w-full rounded-xl bg-zinc-900" />
        </div>
      )}

      {/* Error State */}
      {error && !isLoading && (
        <div className="bg-rose-500/10 border border-rose-500/20 rounded-xl p-6 text-center space-y-3">
          <p className="text-sm font-semibold text-rose-300">
            Failed to load body metric records
          </p>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            {error?.message || "An unexpected error occurred while fetching your InBody data."}
          </p>
          <Button
            size="sm"
            onClick={() => mutate()}
            className="bg-zinc-800 hover:bg-zinc-700 text-white text-xs cursor-pointer"
          >
            Try Again
          </Button>
        </div>
      )}

      {/* Loaded Content */}
      {!isLoading && !error && (
        <div className="space-y-6 animate-in fade-in duration-300">
          {/* UC-61: Training Plateau Alert Banner */}
          <div id="plateau-banner" className={highlight === "plateau" ? "ring-2 ring-rose-500/80 rounded-2xl shadow-xl shadow-rose-500/20" : ""}>
            <CustomerPlateauBanner />
          </div>

          {/* Assigned Trainer Banner */}
          <AssignedTrainerCard trainer={metricsData?.assignedTrainer || null} />

          {/* 4 Core KPI Stat Cards + Session Progress */}
          <BodyMetricsOverview summary={metricsData?.summary || null} />

          {/* Trend Line Chart */}
          <BodyMetricsCharts history={metricsData?.history || []} />

          {/* Full Historical Measurement Table - Highlight rõ ràng khi chuyển tới từ thông báo */}
          <BodyMetricsHistoryTable
            history={metricsData?.history || []}
            highlightMilestone={highlight === "milestone"}
          />

          {/* SECTION 2: Scientific Training Progress & Performance Metrics (UC-34) */}
          <div className="pt-4 border-t border-white/[0.08]">
            <StudentProgressDashboard isCustomerSelf={true} />
          </div>
        </div>
      )}
    </div>
  );
}

export default function ClientBodyTrackerPage() {
  return (
    <Suspense
      fallback={
        <div className="space-y-6 max-w-7xl mx-auto pb-12">
          <Skeleton className="h-20 w-full rounded-xl bg-zinc-900" />
          <Skeleton className="h-64 w-full rounded-xl bg-zinc-900" />
        </div>
      }
    >
      <BodyTrackerContent />
    </Suspense>
  );
}
