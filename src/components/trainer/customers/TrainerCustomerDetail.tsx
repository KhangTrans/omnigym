"use client";

import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import {
  Loader2,
  AlertCircle,
  HeartPulse,
  Calendar,
  Activity,
  Target,
  ShieldAlert,
  User,
  Phone,
  Dumbbell,
  CheckCircle2,
  Plus,
  MessageSquare,
  AlertTriangle,
} from "lucide-react";

import {
  Avatar,
  ButtonLink,
  Grid,
  OPage,
  Panel,
  TextLink,
} from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { GymLoader } from "@/components/ui/gym-loader";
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
import { TrainerAssessmentDetailModal } from "./TrainerAssessmentDetailModal";
import { RecordBodyMetricModal } from "./RecordBodyMetricModal";
import { ConductMilestoneReviewModal } from "./ConductMilestoneReviewModal";
import { StudentProgressDashboard } from "./StudentProgressDashboard";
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
  hasCompletedAssessment?: boolean;
}

export interface MetricSummaryData {
  weight: number;
  startWeight: number;
  trend: number;
  height?: number | null;
  bmi?: number | null;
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
  height?: number | null;
  bmi?: number | null;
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
      if (med.hasAsthmaOrRespiratory || med.hasAsthmaOrBreathingIssues) {
        injuryParts.push("Respiratory / Asthma");
      }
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
    tabParam === "training" || tabParam === "metrics" || tabParam === "overview"
      ? tabParam
      : "overview"
  );

  useEffect(() => {
    if (tabParam === "training" || tabParam === "metrics" || tabParam === "overview") {
      setActiveTab(tabParam);
    }
  }, [tabParam]);

  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [showAllInjuries, setShowAllInjuries] = useState(false);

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
  const { data: apiData, error, isLoading, mutate: mutateMetrics } = useSWR<CustomerMetricsApiResponse>(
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
  const [recordMetricModalOpen, setRecordMetricModalOpen] = useState(false);
  const [milestoneModalOpen, setMilestoneModalOpen] = useState(false);

  if (isLoading && isUuid) {
    return (
      <OPage area="trainer" title="Loading data..." parent={CUS}>
        <div className="flex flex-col items-center justify-center py-24 text-zinc-400 text-sm">
          <GymLoader size="md" label="Loading client profile and biometrics..." />
        </div>
      </OPage>
    );
  }

  if (error && isUuid) {
    const errorMsg =
      error?.response?.data?.message ||
      error?.message ||
      "You do not have permission to view this client's profile or the contract has ended.";
    return (
      <OPage area="trainer" title="Access Restricted" parent={CUS}>
        <div className="flex flex-col items-center justify-center py-20 px-4 text-center max-w-md mx-auto">
          <div className="w-12 h-12 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center mb-4 text-red-400">
            <AlertCircle className="w-6 h-6" />
          </div>
          <h2 className="text-lg font-semibold text-white mb-2">Access Restricted</h2>
          <p className="text-sm text-zinc-400 mb-6">{errorMsg}</p>
          <ButtonLink to="/trainer/customers" variant="outline" className="text-sm">
            Back to Client Directory
          </ButtonLink>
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
  let primaryGoal = hasRealData
    ? (apiData?.profile?.goal || "Fitness & Conditioning")
    : (matchedCustomer?.packageName || "Fitness & Conditioning");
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
    sanitizedInjuries.toLowerCase().includes("no injur") ||
    sanitizedInjuries.toLowerCase().includes("none") ||
    sanitizedInjuries.toLowerCase() === "không";
  const injuryTags = isInjuryFree
    ? []
    : sanitizedInjuries
        .split(/[;,]+/)
        .map((t) => t.trim())
        .filter(Boolean);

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

  // InBody history & initial height for recording modal
  const chartData = hasRealData && apiData!.metricHistory.length > 0
    ? apiData!.metricHistory
    : [];

  const initialHeight =
    apiData?.metrics?.height ||
    apiData?.metricHistory?.find((m) => m.height && Number(m.height) > 0)?.height ||
    apiData?.profile?.assessment?.bodyMetrics?.heightCm ||
    null;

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
  const hasCompletedAssessment = hasRealData
    ? (apiData?.profile?.hasCompletedAssessment ??
        Boolean(assessment?.medicalHistory && assessment?.fitnessGoals))
    : true;

  return (
    <OPage
      area="trainer"
      title={customerName}
      parent={CUS}
      actions={
        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="outline"
            onClick={() => setMilestoneModalOpen(true)}
            className="shrink-0 text-xs px-3 py-2"
          >
            <span className="sm:hidden">Milestone</span>
            <span className="hidden sm:inline">Milestone Review</span>
          </Button>

          {hasCompletedAssessment ? (
            <>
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
                <span className="sm:hidden">AI Plan</span>
                <span className="hidden sm:inline">AI Workout Plan</span>
              </ButtonLink>
            </>
          ) : (
            <>
              <Button
                variant="outline"
                disabled
                title="Member must complete Health Assessment first"
                className="shrink-0 text-xs px-3 py-2 opacity-50 cursor-not-allowed"
              >
                <span className="sm:hidden">Nutrition</span>
                <span className="hidden sm:inline">Nutrition Plan</span>
              </Button>
              <Button
                disabled
                title="Member must complete Health Assessment first"
                className="shrink-0 text-xs px-3 py-2 opacity-50 cursor-not-allowed"
              >
                <span className="sm:hidden">AI Plan</span>
                <span className="hidden sm:inline">AI Workout Plan</span>
              </Button>
            </>
          )}
        </div>
      }
    >
      {/* NAVIGATION TABS */}
      <div className="flex items-center gap-1.5 border-b border-zinc-800 pb-2 mb-6 text-xs font-semibold overflow-x-auto whitespace-nowrap">
        <button
          type="button"
          onClick={() => setActiveTab("overview")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === "overview"
              ? "bg-zinc-800 text-white font-bold shadow-sm"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
          }`}
        >
          <User className="w-3.5 h-3.5 text-emerald-400" />
          <span>Overview</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("metrics")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all ${
            activeTab === "metrics"
              ? "bg-zinc-800 text-white font-bold shadow-sm"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
          }`}
        >
          <Activity className="w-3.5 h-3.5 text-cyan-400" />
          <span>Body Metrics & Progress</span>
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
      </div>

      {hasRealData && !hasCompletedAssessment && (
        <div className="mb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-amber-500/30 bg-amber-500/10 p-4">
          <div className="flex items-start gap-3">
            <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-semibold text-amber-300">
                Health Assessment Pending
              </h3>
              <p className="text-xs text-amber-200/80 mt-0.5 leading-relaxed">
                This member has not completed their initial health assessment yet. Scheduling sessions, assigning AI workout plans, and creating nutrition plans are locked until they submit it.
              </p>
            </div>
          </div>
          <ButtonLink
            to={`/trainer/chat?partnerId=${encodeURIComponent(customerId)}&prompt=health_assessment`}
            variant="outline"
            className="shrink-0 border-amber-500/40 bg-amber-500/15 text-amber-200 hover:bg-amber-500/25 hover:text-white text-xs px-3.5 py-2 flex items-center gap-1.5"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Message Member</span>
          </ButtonLink>
        </div>
      )}

      {error && !hasRealData && (
        <div className="mb-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            Unable to load client data from server ({error?.message || "Connection error"}).
          </span>
        </div>
      )}

      {/* TAB CONTENTS */}
      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3 lg:items-stretch">
            {/* Client Profile Info */}
            <div className="min-w-0 flex flex-col">
              <Panel title="Client Profile" className="h-full flex flex-col">
                {/* Header Avatar & Name */}
                <div className="flex items-center gap-3.5 pb-4 mb-4 border-b border-zinc-800/60">
                  <Avatar
                    name={customerName}
                    src={hasRealData ? apiData?.profile?.avatarUrl : undefined}
                    className="size-12"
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
                  <div className="flex items-start justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0 pt-0.5">
                      <ShieldAlert className="size-3.5 text-amber-400" />
                      <span>Injuries</span>
                    </div>
                    {isInjuryFree ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="size-3" />
                        None
                      </span>
                    ) : (
                      <div
                        className="flex flex-wrap items-center justify-end gap-1 min-w-0"
                        title={sanitizedInjuries}
                      >
                        {(showAllInjuries ? injuryTags : injuryTags.slice(0, 1)).map(
                          (tag, idx) => (
                            <span
                              key={idx}
                              className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 text-xs font-medium text-rose-300 max-w-[180px]"
                            >
                              {idx === 0 && (
                                <AlertCircle className="size-3 text-rose-400 shrink-0" />
                              )}
                              <span className="truncate">{tag}</span>
                            </span>
                          )
                        )}
                        {injuryTags.length > 1 && (
                          <button
                            type="button"
                            onClick={() => setShowAllInjuries((prev) => !prev)}
                            className="inline-flex items-center rounded-md bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/30 px-1.5 py-0.5 text-[11px] font-semibold text-rose-200 transition-colors cursor-pointer"
                          >
                            {showAllInjuries
                              ? "Less"
                              : `+${injuryTags.length - 1}`}
                          </button>
                        )}
                      </div>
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
                  <div className="mt-auto pt-4">
                    <button
                      type="button"
                      onClick={() => setShowAssessmentModal(true)}
                      className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] py-2 text-xs font-medium text-zinc-300 hover:text-white transition cursor-pointer"
                    >
                      <HeartPulse className="size-4 text-emerald-400" />
                      <span>View Health Assessment Details</span>
                    </button>
                  </div>
                )}
              </Panel>
            </div>

            {/* 4 Metrics Cards & Chart */}
            <div className="flex flex-col gap-6 lg:col-span-2 min-w-0">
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

              <Panel
                title="Metric History"
                className="flex-1"
                action={
                  <Button
                    size="sm"
                    onClick={() => setRecordMetricModalOpen(true)}
                    className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs h-7 sm:h-8 px-2.5 sm:px-3 gap-1.5 shadow-sm shadow-emerald-600/20"
                  >
                    <Plus className="size-3.5" />
                    <span>Record InBody</span>
                  </Button>
                }
              >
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

      {activeTab === "training" && (
        <TrainerCustomerTrainingTab
          customerId={customerId}
          refreshKey={calendarRefreshKey}
          selectedCpkgId={selectedCpkgId}
          onSelectPackage={(pkgId) => setSelectedCpkgId(pkgId)}
          hasCompletedAssessment={hasCompletedAssessment}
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

          <Panel
            title="Progress Tracking (InBody Tracking)"
            action={
              <Button
                size="sm"
                onClick={() => setRecordMetricModalOpen(true)}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs h-7 sm:h-8 px-2.5 sm:px-3 gap-1.5 shadow-sm shadow-emerald-600/20"
              >
                <Plus className="size-3.5" />
                <span>Record InBody</span>
              </Button>
            }
          >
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

          {/* SECTION 2: Scientific Training Progress & Progressive Overload Analytics (UC-47.4) */}
          <div className="pt-2">
            <StudentProgressDashboard
              customerId={customerId}
              customerName={customerName}
              compactHeader
            />
          </div>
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

      {/* Modal: Record Customer Body Metrics */}
      <RecordBodyMetricModal
        open={recordMetricModalOpen}
        onOpenChange={setRecordMetricModalOpen}
        customerId={customerId}
        customerName={customerName}
        initialHeight={initialHeight}
        onSuccess={() => {
          mutateMetrics();
        }}
      />

      {/* Modal: Conduct Plan Milestone Review (UC-48.6) */}
      <ConductMilestoneReviewModal
        open={milestoneModalOpen}
        onOpenChange={setMilestoneModalOpen}
        customerId={customerId}
        customerName={customerName}
        onSuccess={() => {
          mutateMetrics();
        }}
      />
    </OPage>
  );
}

