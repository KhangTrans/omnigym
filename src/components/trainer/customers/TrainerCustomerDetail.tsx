"use client";

import React, { useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import {
  Sparkles,
  Loader2,
  AlertCircle,
  HeartPulse,
  X,
  Calendar,
  Activity,
  Target,
  ShieldAlert,
  User,
  Phone,
  Dumbbell,
  CheckCircle2,
} from "lucide-react";

import {
  Avatar,
  ButtonLink,
  Grid,
  InfoList,
  OPage,
  Panel,
  TextLink,
} from "@/components/ops/kit";
import { SimpleLineChart } from "@/components/shared/charts";
import { StatCard } from "@/components/shared/StatCard";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";
import {
  TrainerCustomerTrainingTab,
  type CustomerAvailabilitySlot,
  type WorkoutSessionItem,
} from "./TrainerCustomerTrainingTab";
import { ScheduleSingleSessionModal } from "./ScheduleSingleSessionModal";
import { AssignWorkoutPlanModal } from "./AssignWorkoutPlanModal";
import type { MyTrainerCustomer } from "./types";

// Data Source: Real data from API /api/trainers/me/customers/:id

export interface CustomerProfileData {
  id: string;
  fullName: string;
  age: number | null;
  gender: string;
  phone: string;
  email?: string | null;
  avatarUrl?: string | null;
  goal: string;
  injuries: string;
  package: string;
  lastSession: string | null;
  assessment?: any;
}

export interface MetricSummaryData {
  weight: number;
  startWeight: number;
  trend: number;
  bodyFat: number | null;
  muscle: number | null;
  sessionsDone: number;
  sessionsTotal: number;
}

export interface MetricHistoryItemData {
  [key: string]: any;
  date: string;
  recordedDate: string;
  weight: number;
  bodyFat?: number | null;
  muscle?: number | null;
}

export interface LessonPlanSummaryData {
  id: string;
  name: string;
  version: number;
  weeks: number;
  status: string;
}

export interface CustomerMetricsApiResponse {
  profile: CustomerProfileData;
  metrics: MetricSummaryData;
  metricHistory: MetricHistoryItemData[];
  lessonPlans: LessonPlanSummaryData[];
}

const emptySubscribe = () => () => {};

const CUS = { label: "Clients", to: "/trainer/customers" };
const kg = (n: number) => `${Number(n).toFixed(1)} kg`;

/**
 * Frontend guard: Prevent raw JSON strings from leaking into UI
 */
function sanitizeText(value: string | undefined | null, fallback: string = "None"): string {
  if (!value) return fallback;
  const str = String(value).trim();
  if (str.startsWith("{") && str.endsWith("}")) {
    try {
      const parsed = JSON.parse(str);
      const med = parsed.medicalHistory || parsed.medical || {};
      const injuryParts: string[] = [];
      if (med.hasSevereInjury || med.hasSpineOrJointInjuries) {
        injuryParts.push(med.injuryDetails?.trim() || "Musculoskeletal Injury");
      }
      if (med.hasCardiovascularIssues) injuryParts.push("Cardiovascular");
      if (med.hasAsthmaOrRespiratory || med.hasAsthmaOrBreathingIssues) injuryParts.push("Respiratory / Asthma");
      if (injuryParts.length > 0) return injuryParts.join(", ");
      return "No injuries";
    } catch {
      return fallback;
    }
  }
  return str;
}

export function TrainerCustomerDetail() {
  const id = useId();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  // Tab state: "overview" | "training" | "metrics"
  const [activeTab, setActiveTab] = useState<"overview" | "training" | "metrics">(
    tabParam === "overview" || tabParam === "metrics" ? tabParam : "training"
  );

  const [showAssessmentModal, setShowAssessmentModal] = useState(false);

  // Fetch client from list API
  const { data: customers = [] } = useSWR<MyTrainerCustomer[]>(
    "/api/trainers/me/customers"
  );
  const matchedCustomer = customers.find(
    (item) =>
      item.customerId === id ||
      item.id === id ||
      item.customerPackageId === id
  );

  // Fetch actual data from Database via Next.js Proxy
  const isUuid = id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const { data: apiData, error, isLoading } = useSWR<CustomerMetricsApiResponse>(
    isUuid ? `/api/trainers/me/customers/${id}` : null,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    }
  );

  // Client data from Calendar API
  const [calendarCustomer, setCalendarCustomer] = useState<{
    id: string;
    fullName: string;
    customerCode: string;
  } | null>(null);
  const [customerAvailabilities, setCustomerAvailabilities] = useState<
    CustomerAvailabilitySlot[]
  >([]);

  // State controls for modal
  const [selectedCpkgId, setSelectedCpkgId] = useState<string>("");
  const [selectedPackageInfo, setSelectedPackageInfo] = useState<{
    packageName: string;
    remainingSessions: number;
  } | undefined>(undefined);
  const [addSessionModalOpen, setAddSessionModalOpen] = useState(false);
  const [selectedSessionDate, setSelectedSessionDate] = useState("");
  const [selectedDateSessions, setSelectedDateSessions] = useState<WorkoutSessionItem[]>([]);
  const [assignPlanModalOpen, setAssignPlanModalOpen] = useState(false);
  const [calendarRefreshKey, setCalendarRefreshKey] = useState(0);

  if (isLoading && isUuid) {
    return (
      <OPage area="trainer" title="Loading data..." parent={CUS}>
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-zinc-400 text-sm">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span>Loading client profile and biometrics...</span>
        </div>
      </OPage>
    );
  }

  const hasRealData = Boolean(apiData?.profile);
  const customerName =
    hasRealData
      ? apiData!.profile.fullName
      : (matchedCustomer?.fullName ||
         calendarCustomer?.fullName ||
         (id ? `Client (${id.slice(0, 8)})` : "Client"));
  const customerId = hasRealData ? apiData!.profile.id : (id || "");

  // Goals & target weight
  let primaryGoal = hasRealData ? (apiData?.profile?.goal || "Fitness & Conditioning") : (matchedCustomer?.packageName || "Fitness & Conditioning");
  let targetWeight: string | null = null;

  if (hasRealData && apiData?.profile?.assessment?.fitnessGoals) {
    const fg = apiData.profile.assessment.fitnessGoals;
    if (fg.primaryGoal) primaryGoal = fg.primaryGoal;
    if (fg.targetWeightKg) targetWeight = `${fg.targetWeightKg} kg`;
  } else if (hasRealData && apiData?.profile?.assessment?.goals) {
    const g = apiData.profile.assessment.goals;
    if (g.primaryGoal) primaryGoal = g.primaryGoal;
    if (g.targetWeightKg) targetWeight = `${g.targetWeightKg} kg`;
  } else if (primaryGoal && primaryGoal.includes("(Mục tiêu:")) {
    const parts = primaryGoal.split("(Mục tiêu:");
    primaryGoal = parts[0].trim();
    targetWeight = parts[1].replace(")", "").trim();
  }

  // Injury history
  const rawInjuries = hasRealData ? apiData?.profile?.injuries : "";
  const sanitizedInjuries = sanitizeText(rawInjuries, "No injuries");
  const isInjuryFree =
    !sanitizedInjuries ||
    sanitizedInjuries.toLowerCase().includes("không có") ||
    sanitizedInjuries.toLowerCase().includes("none") ||
    sanitizedInjuries.toLowerCase() === "không";

  // 4 metrics cards
  const weightVal = hasRealData
    ? apiData!.metrics.weight
    : (matchedCustomer?.latestWeight ?? 0);
  const trendVal = hasRealData
    ? apiData!.metrics.trend
    : 0;
  const bodyFatVal = hasRealData ? apiData!.metrics.bodyFat : 0;
  const muscleVal = hasRealData ? apiData!.metrics.muscle : 0;
  const sessionsDone = hasRealData
    ? apiData!.metrics.sessionsDone
    : (matchedCustomer?.completedSessions ?? 0);
  const sessionsTotal = hasRealData
    ? apiData!.metrics.sessionsTotal
    : (matchedCustomer?.totalSessions ?? 0);

  // InBody history
  const chartData = hasRealData && apiData!.metricHistory.length > 0
    ? apiData!.metricHistory
    : [];

  const hasAnyBodyFat = chartData.some(
    (d) => d.bodyFat !== null && d.bodyFat !== undefined && Number(d.bodyFat) > 0
  );
  const hasAnyMuscle = chartData.some(
    (d) => d.muscle !== null && d.muscle !== undefined && Number(d.muscle) > 0
  );

  const chartSeries = [
    { key: "weight", name: "Weight (kg)" },
    ...(hasAnyBodyFat ? [{ key: "bodyFat", name: "Body Fat (%)", color: "#06b6d4" }] : []),
    ...(hasAnyMuscle ? [{ key: "muscle", name: "Muscle Mass (kg)", color: "#f59e0b" }] : []),
  ];

  const lessonPlans = hasRealData && apiData!.lessonPlans ? apiData!.lessonPlans : [];
  const hasMeaningfulTrend = weightVal > 0 && Math.abs(trendVal) >= 0.1;
  const assessment = hasRealData ? apiData?.profile?.assessment : null;

  return (
    <OPage
      area="trainer"
      title={customerName}
      parent={CUS}
      actions={
        <div className="flex items-center gap-2">
          {assessment && (
            <button
              type="button"
              onClick={() => setShowAssessmentModal(true)}
              className="flex items-center gap-1.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 px-3 py-2 text-xs font-semibold text-emerald-400 hover:bg-emerald-500/20 transition cursor-pointer shrink-0"
            >
              <HeartPulse className="size-4" />
              <span>Health</span>
              <span className="hidden sm:inline">&nbsp;Assessment</span>
            </button>
          )}
          <ButtonLink
            variant="outline"
            to="/trainer/customers/$id/nutrition-plan"
            params={{ id: customerId }}
            className="shrink-0 text-xs px-3 py-2"
          >
            <span className="sm:hidden">Nutrition</span>
            <span className="hidden sm:inline">Nutrition Plan</span>
          </ButtonLink>
          <ButtonLink
            to="/trainer/customers/$id/ai-plan"
            params={{ id: customerId }}
            className="shrink-0 text-xs px-3 py-2"
          >
            <Sparkles className="size-4" />
            <span className="sm:hidden">AI Plan</span>
            <span className="hidden sm:inline">AI Workout Plan</span>
          </ButtonLink>
        </div>
      }
    >
      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-1.5 border-b border-zinc-800 pb-2 mb-6 text-xs font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === "overview"
              ? "bg-zinc-800 text-white shadow-sm"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          <span>Overview</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("training")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all relative ${
            activeTab === "training"
              ? "bg-emerald-500 text-zinc-950 font-bold shadow-sm shadow-emerald-500/20"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Training Schedule</span>
          <span className="w-2 h-2 rounded-full bg-zinc-950 animate-pulse"></span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("metrics")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === "metrics"
              ? "bg-zinc-800 text-white shadow-sm"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
          }`}
        >
          <Activity className="w-3.5 h-3.5" />
          <span>Body Metrics</span>
        </button>
      </div>

      {error && !hasRealData && (
        <div className="mb-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            Displaying mock preview data as connection to server failed ({error?.message || "Query error"}).
          </span>
        </div>
      )}

      {/* TAB CONTENTS */}
      {activeTab === "training" && (
        <TrainerCustomerTrainingTab
          customerId={customerId}
          refreshKey={calendarRefreshKey}
          selectedCpkgId={selectedCpkgId}
          onSelectPackage={(pkgId) => setSelectedCpkgId(pkgId)}
          onCustomerLoaded={(cust, avails) => {
            setCalendarCustomer(cust);
            if (avails) setCustomerAvailabilities(avails);
          }}
          onOpenAddSession={(dateStr, daySessions, cpkgId) => {
            setSelectedSessionDate(dateStr);
            setSelectedDateSessions(daySessions || []);
            if (cpkgId) setSelectedCpkgId(cpkgId);
            setAddSessionModalOpen(true);
          }}
          onOpenAssignPlan={(cpkgId, pkgInfo) => {
            if (cpkgId) setSelectedCpkgId(cpkgId);
            if (pkgInfo) setSelectedPackageInfo(pkgInfo);
            setAssignPlanModalOpen(true);
          }}
        />
      )}

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            {/* Client Profile Card */}
            <div className="min-w-0">
              <Panel title="Profile">
                {/* Header Avatar & Name */}
                <div className="mb-4 flex items-center gap-3.5 border-b border-zinc-800/80 pb-4">
                  <Avatar
                    name={customerName}
                    src={hasRealData ? apiData?.profile?.avatarUrl : undefined}
                    className="size-14 text-lg border border-emerald-500/30 bg-emerald-500/10 shadow-md shadow-emerald-500/10 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-white truncate">{customerName}</h3>
                      <span className="inline-flex shrink-0 items-center rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/30">
                        Client
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400 truncate">
                      {hasRealData && apiData?.profile?.phone ? apiData.profile.phone : (matchedCustomer?.phone || "Not updated")}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 truncate">
                      {hasRealData && apiData?.profile?.package ? apiData.profile.package : (matchedCustomer?.packageName || "Not enrolled")}
                    </p>
                  </div>
                </div>

                {/* Profile attributes */}
                <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 divide-y divide-zinc-800/60 overflow-hidden">
                  {/* Age / Gender */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <User className="size-3.5 text-zinc-500" />
                      <span>Age / Gender</span>
                    </div>
                    <span className="text-xs font-medium text-zinc-200">
                      {hasRealData
                        ? `${apiData!.profile.age ? `${apiData!.profile.age} yrs` : "Not updated"} · ${apiData!.profile.gender || "—"}`
                        : "Not updated"}
                    </span>
                  </div>

                  {/* Phone */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <Phone className="size-3.5 text-zinc-500" />
                      <span>Phone</span>
                    </div>
                    <span className="font-mono text-xs font-medium text-zinc-200">
                      {hasRealData && apiData?.profile?.phone ? apiData.profile.phone : (matchedCustomer?.phone || "Not updated")}
                    </span>
                  </div>

                  {/* Goal */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <Target className="size-3.5 text-emerald-400" />
                      <span>Goal</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 text-right">
                      <span className="inline-flex items-center rounded-md bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                        {primaryGoal}
                      </span>
                      {targetWeight && (
                        <span className="inline-flex items-center rounded-md bg-zinc-800/80 border border-zinc-700/60 px-1.5 py-0.5 text-[11px] font-medium text-zinc-300">
                          Target: {targetWeight}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Injuries */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <ShieldAlert className="size-3.5 text-amber-400" />
                      <span>Injuries</span>
                    </div>
                    {isInjuryFree ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="size-3" />
                        None
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 text-xs font-medium text-rose-300">
                        <AlertCircle className="size-3 text-rose-400" />
                        {sanitizedInjuries}
                      </span>
                    )}
                  </div>

                  {/* Package */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <Dumbbell className="size-3.5 text-indigo-400" />
                      <span>Package</span>
                    </div>
                    <span className="inline-flex items-center rounded-md bg-indigo-500/10 border border-indigo-500/25 px-2 py-0.5 text-xs font-semibold text-indigo-300">
                      {hasRealData ? apiData?.profile?.package : (matchedCustomer?.packageName || "Not enrolled")}
                    </span>
                  </div>

                  {/* Last Session */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <Calendar className="size-3.5 text-zinc-500" />
                      <span>Last Session</span>
                    </div>
                    <span className="text-xs text-zinc-400">
                      {hasRealData
                        ? (apiData!.profile.lastSession ? formatDate(apiData!.profile.lastSession) : "No sessions yet")
                        : (matchedCustomer?.lastSessionDate ? formatDate(matchedCustomer.lastSessionDate) : "No sessions yet")}
                    </span>
                  </div>
                </div>

                {assessment && (
                  <button
                    type="button"
                    onClick={() => setShowAssessmentModal(true)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] py-2 text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer"
                  >
                    <HeartPulse className="size-4 text-emerald-400" />
                    <span>View Health Assessment Details</span>
                  </button>
                )}
              </Panel>
            </div>

            {/* 4 Metrics Cards & Chart */}
            <div className="space-y-6 lg:col-span-2 min-w-0">
              <Grid cols={4}>
                <StatCard
                  label="Weight"
                  value={weightVal > 0 ? kg(weightVal) : "Not measured"}
                  trend={
                    hasMeaningfulTrend
                      ? {
                          value: `${trendVal > 0 ? "+" : ""}${kg(trendVal)}`,
                          direction: trendVal < 0 ? "down" : "up",
                        }
                      : undefined
                  }
                />
                <StatCard
                  label="Body Fat"
                  value={bodyFatVal && bodyFatVal > 0 ? `${String(bodyFatVal)}%` : "Not measured"}
                />
                <StatCard
                  label="Muscle Mass"
                  value={muscleVal && muscleVal > 0 ? kg(muscleVal) : "Not measured"}
                />
                <StatCard
                  label="Completed Sessions"
                  value={`${sessionsDone}/${sessionsTotal}`}
                />
              </Grid>

              <Panel title="Metric History">
                {chartData.length > 0 ? (
                  <>
                    {chartData.length === 1 && (
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-3.5 py-2 text-xs">
                        <span className="text-zinc-300">
                          Initial Benchmark: <strong className="text-emerald-400">{kg(weightVal)}</strong> (Recorded on {chartData[0].date})
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          Subsequent follow-up tests are needed to plot trend charts.
                        </span>
                      </div>
                    )}
                    <SimpleLineChart
                      data={chartData}
                      xKey="date"
                      series={chartSeries}
                    />
                  </>
                ) : (
                  <div className="flex flex-col items-center justify-center py-12 text-zinc-500 text-xs space-y-1">
                    <p className="font-semibold text-zinc-400">No periodic InBody measurement data yet</p>
                    <p>Conduct body metric tests at the gym to begin tracking your progress chart.</p>
                  </div>
                )}
              </Panel>
            </div>
          </div>

          {/* Applied lesson plans */}
          <Panel title="Client Workout Plans">
            {lessonPlans.length > 0 ? (
              <ul className="divide-y divide-zinc-800/40">
                {lessonPlans.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between gap-3 py-3 text-xs"
                  >
                    <div className="min-w-0 flex-1">
                      <TextLink
                        to="/trainer/lesson-plans/$id"
                        params={{ id: p.id }}
                        className="font-medium text-emerald-400 hover:text-emerald-300 block truncate"
                      >
                        {p.name}
                      </TextLink>
                      <p className="mt-0.5 text-[11px] text-zinc-400 sm:hidden">
                        v{p.version} · {p.weeks} weeks
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden text-zinc-400 sm:inline text-xs">
                        v{p.version} · {p.weeks} weeks
                      </span>
                      <StatusBadge status={p.status} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-zinc-400">
                No workout plan currently assigned to this client.
              </p>
            )}
          </Panel>
        </div>
      )}

      {activeTab === "metrics" && (
        <div className="space-y-6">
          <Grid cols={4}>
            <StatCard
              label="Weight"
              value={weightVal > 0 ? kg(weightVal) : "Not measured"}
              trend={
                hasMeaningfulTrend
                  ? {
                      value: `${trendVal > 0 ? "+" : ""}${kg(trendVal)}`,
                      direction: trendVal < 0 ? "down" : "up",
                    }
                  : undefined
              }
            />
            <StatCard
              label="Body Fat"
              value={bodyFatVal && bodyFatVal > 0 ? `${String(bodyFatVal)}%` : "Not measured"}
            />
            <StatCard
              label="Muscle Mass"
              value={muscleVal && muscleVal > 0 ? kg(muscleVal) : "Not measured"}
            />
            <StatCard
              label="Completed Sessions"
              value={`${sessionsDone}/${sessionsTotal}`}
            />
          </Grid>
          <Panel title="Progress Tracking (InBody Tracking)">
            {chartData.length > 0 ? (
              <>
                {chartData.length === 1 && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-3.5 py-2 text-xs">
                    <span className="text-zinc-300">
                      Initial Benchmark: <strong className="text-emerald-400">{kg(weightVal)}</strong> (Recorded on {chartData[0].date})
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      Subsequent follow-up tests are needed to plot trend charts.
                    </span>
                  </div>
                )}
                <SimpleLineChart
                  data={chartData}
                  xKey="date"
                  series={chartSeries}
                />
              </>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-zinc-500 text-xs space-y-1">
                <p className="font-semibold text-zinc-400">No periodic InBody measurement data yet</p>
                <p>Conduct body metric tests at the gym to begin tracking your progress chart.</p>
              </div>
            )}
          </Panel>
        </div>
      )}

      {/* MODAL: Add single session */}
      <ScheduleSingleSessionModal
        open={addSessionModalOpen}
        onOpenChange={setAddSessionModalOpen}
        customerId={customerId}
        customerName={customerName}
        selectedDate={selectedSessionDate}
        availabilities={customerAvailabilities}
        existingSessions={selectedDateSessions}
        onSuccess={() => {
          setCalendarRefreshKey((k) => k + 1);
        }}
      />

      {/* MODAL: Assign workout plan */}
      <AssignWorkoutPlanModal
        open={assignPlanModalOpen}
        onOpenChange={setAssignPlanModalOpen}
        customerId={customerId}
        customerName={customerName}
        preSelectedCpkgId={selectedCpkgId}
        packageInfo={selectedPackageInfo}
        onSuccess={() => {
          setCalendarRefreshKey((k) => k + 1);
        }}
      />

      {/* Modal: View initial health assessment */}
      {showAssessmentModal && assessment && (
        <TrainerAssessmentDetailModal
          isOpen={showAssessmentModal}
          onClose={() => setShowAssessmentModal(false)}
          customerName={customerName}
          avatarUrl={hasRealData ? apiData?.profile?.avatarUrl : undefined}
          assessment={assessment}
        />
      )}
    </OPage>
  );
}

/**
 * Modal showing initial fitness assessment for trainer
 */
function TrainerAssessmentDetailModal({
  isOpen,
  onClose,
  customerName,
  avatarUrl,
  assessment,
}: {
  isOpen: boolean;
  onClose: () => void;
  customerName: string;
  avatarUrl?: string | null;
  assessment: any;
}) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  React.useEffect(() => {
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen]);

  if (!isOpen || !assessment || !isClient) return null;

  const medical = assessment.medicalHistory || assessment.medical || {};
  const goals = assessment.fitnessGoals || assessment.goals || {};
  const lifestyle = assessment.lifestyleHabits || assessment.lifestyle || {};
  const metrics = assessment.bodyMetrics || {};

  const heightCm = metrics.heightCm;
  const weightKg = metrics.weightKg;
  let bmi: number | null = null;
  if (heightCm && weightKg) {
    const h = heightCm / 100;
    if (h > 0) {
      bmi = Math.round((weightKg / (h * h)) * 10) / 10;
    }
  }

  const getBmiCategory = (val: number | null) => {
    if (!val) return "";
    if (val < 18.5) return "Underweight";
    if (val <= 24.9) return "Normal";
    if (val <= 29.9) return "Overweight";
    return "Obese";
  };

  const submittedDate = assessment.submittedAt
    ? new Date(assessment.submittedAt).toLocaleDateString("en-US")
    : null;

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="relative w-full max-w-2xl rounded-2xl border border-white/[0.08] bg-[#111622] text-zinc-100 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col my-auto text-left"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-white/[0.08] px-5 sm:px-6 py-4 bg-[#111622] shrink-0">
          <div className="flex items-center gap-3">
            <Avatar
              name={customerName}
              src={avatarUrl}
              className="size-10 text-xs border border-white/[0.08] shrink-0"
            />
            <div>
              <h3 className="text-base font-bold text-white">Initial Health & Fitness Assessment</h3>
              <p className="text-xs text-zinc-400">Client: <strong className="text-zinc-200">{customerName}</strong> {submittedDate && `· Recorded on ${submittedDate}`}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-white/[0.04] hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-5 sm:p-6 space-y-4 flex-1 min-h-0 overscroll-contain custom-scrollbar">
          {/* 1. Medical history & injuries */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
              <ShieldAlert className="h-4 w-4" />
              <span>Medical History & Injuries</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Cardiovascular:</span>
                <span className={`font-semibold ${medical.hasCardiovascularIssues ? "text-rose-400" : "text-zinc-200"}`}>
                  {medical.hasCardiovascularIssues ? "History of heart condition" : "Normal"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Respiratory / Asthma:</span>
                <span className={`font-semibold ${medical.hasAsthmaOrRespiratory || medical.hasAsthmaOrBreathingIssues ? "text-amber-400" : "text-zinc-200"}`}>
                  {medical.hasAsthmaOrRespiratory || medical.hasAsthmaOrBreathingIssues ? "Respiratory issue / Asthma" : "Normal"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Blood Pressure:</span>
                <span className="font-semibold text-zinc-200">
                  {medical.bloodPressure === "HIGH" ? "High BP" : medical.bloodPressure === "LOW" ? "Low BP" : "Normal"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Musculoskeletal:</span>
                <span className={`font-semibold ${medical.hasSevereInjury || medical.hasSpineOrJointInjuries ? "text-rose-400" : "text-zinc-200"}`}>
                  {medical.hasSevereInjury || medical.hasSpineOrJointInjuries ? "Has injury" : "None"}
                </span>
              </div>
            </div>
            {(medical.injuryDetails || medical.jointIssuesDetails) && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-2.5 text-xs text-rose-300">
                <span className="font-bold">Injury Details:</span> {medical.injuryDetails || medical.jointIssuesDetails}
              </div>
            )}
            {medical.otherNotes && (
              <div className="rounded-lg bg-zinc-800/50 p-2.5 text-xs text-zinc-300">
                <span className="font-bold text-zinc-400">Additional Notes:</span> {medical.otherNotes}
              </div>
            )}
          </div>

          {/* 2. Fitness Goals */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Target className="h-4 w-4" />
              <span>Training Goals</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Primary Goal:</span>
                <span className="font-semibold text-emerald-400">
                  {goals.primaryGoal || "Fitness & Conditioning"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Target Weight:</span>
                <span className="font-semibold text-zinc-200">
                  {goals.targetWeightKg ? `${goals.targetWeightKg} kg` : "Not specified"}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Lifestyle */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Activity className="h-4 w-4" />
              <span>Lifestyle Habits</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Activity Level:</span>
                <span className="font-semibold text-zinc-200">
                  {lifestyle.activityLevel === "SEDENTARY"
                    ? "Sedentary (Desk bound)"
                    : lifestyle.activityLevel === "LIGHT"
                    ? "Light (1-2 days/week)"
                    : lifestyle.activityLevel === "MODERATE"
                    ? "Moderate (3-5 days/week)"
                    : lifestyle.activityLevel === "VERY_ACTIVE"
                    ? "Very Active (Daily)"
                    : lifestyle.activityLevel || "Moderate"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Sleep per Night:</span>
                <span className="font-semibold text-zinc-200">
                  {lifestyle.sleepHoursPerNight ? `${lifestyle.sleepHoursPerNight} hrs` : "7 hrs"}
                </span>
              </div>
            </div>
            {(lifestyle.dietaryHabit || lifestyle.dietType) && (
              <div className="rounded-lg bg-zinc-800/50 p-2.5 text-xs text-zinc-300">
                <span className="font-bold text-zinc-400">Dietary Habits:</span> {lifestyle.dietaryHabit || lifestyle.dietType}
              </div>
            )}
          </div>

          {/* 4. Baseline anthropometrics */}
          {heightCm && weightKg && (
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <Calendar className="h-4 w-4" />
                <span>Initial Baseline Metrics</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">Height</p>
                  <p className="text-sm font-bold text-white mt-0.5">{heightCm} cm</p>
                </div>
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">Initial Weight</p>
                  <p className="text-sm font-bold text-white mt-0.5">{weightKg} kg</p>
                </div>
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">Est. BMI</p>
                  <p className="text-sm font-bold text-emerald-400 mt-0.5">{bmi || "--"} ({getBmiCategory(bmi)})</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-white/[0.08] bg-[#111622] px-5 sm:px-6 py-3.5 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-white/[0.08] bg-[#090d14] px-4 py-2 text-xs font-medium text-zinc-300 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
