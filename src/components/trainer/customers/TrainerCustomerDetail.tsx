"use client";

import React, { useState } from "react";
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

// Data Source: Dữ liệu mẫu làm fallback khi không tìm thấy API hoặc demo ID
import {
  LESSON_PLANS,
  METRIC_HISTORY,
  findCustomer,
} from "@/lib/mock/trainer";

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

const CUS = { label: "Học viên", to: "/trainer/customers" };
const kg = (n: number) => `${Number(n).toFixed(1).replace(".", ",")} kg`;

/**
 * Phòng vệ frontend: Ngăn chặn bất kỳ chuỗi JSON thô nào lọt ra giao diện người dùng
 */
function sanitizeText(value: string | undefined | null, fallback: string = "Không có"): string {
  if (!value) return fallback;
  const str = String(value).trim();
  if (str.startsWith("{") && str.endsWith("}")) {
    try {
      const parsed = JSON.parse(str);
      const med = parsed.medicalHistory || parsed.medical || {};
      const injuryParts: string[] = [];
      if (med.hasSevereInjury || med.hasSpineOrJointInjuries) {
        injuryParts.push(med.injuryDetails?.trim() || "Chấn thương xương khớp");
      }
      if (med.hasCardiovascularIssues) injuryParts.push("Tim mạch");
      if (med.hasAsthmaOrRespiratory || med.hasAsthmaOrBreathingIssues) injuryParts.push("Hô hấp/hen");
      if (injuryParts.length > 0) return injuryParts.join(", ");
      return "Không có chấn thương";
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

  // Lấy dữ liệu học viên từ API danh sách học viên
  const { data: customers = [] } = useSWR<MyTrainerCustomer[]>(
    "/api/trainers/me/customers"
  );
  const matchedCustomer = customers.find(
    (item) =>
      item.customerId === id ||
      item.id === id ||
      item.customerPackageId === id
  );

  // Gọi API lấy dữ liệu thực tế từ Database thông qua Next.js Proxy
  const isUuid = id && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
  const { data: apiData, error, isLoading } = useSWR<CustomerMetricsApiResponse>(
    isUuid ? `/api/trainers/me/customers/${id}` : null,
    {
      revalidateOnFocus: false,
      shouldRetryOnError: false,
    }
  );

  // Dữ liệu học viên từ Calendar API (khi tab Training tải về)
  const [calendarCustomer, setCalendarCustomer] = useState<{
    id: string;
    fullName: string;
    customerCode: string;
  } | null>(null);
  const [customerAvailabilities, setCustomerAvailabilities] = useState<
    CustomerAvailabilitySlot[]
  >([]);

  // State điều khiển Modal UC-48.4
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

  // Fallback sang mock data nếu ID không phải UUID hoặc API trả về lỗi
  const mockC = findCustomer(id);

  if (isLoading && isUuid) {
    return (
      <OPage area="trainer" title="Đang tải dữ liệu..." parent={CUS}>
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-zinc-400 text-sm">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span>Đang tải thông tin và hồ sơ chỉ số học viên...</span>
        </div>
      </OPage>
    );
  }

  // Sử dụng dữ liệu thực tế nếu có, ngược lại fallback sang mock
  const hasRealData = Boolean(apiData?.profile);
  const customerName =
    hasRealData
      ? apiData!.profile.fullName
      : (matchedCustomer?.fullName ||
         calendarCustomer?.fullName ||
         (id && id !== "c1" ? `Học viên (${id.slice(0, 8)})` : mockC.name));
  const customerId = hasRealData ? apiData!.profile.id : (id || mockC.id);

  // Phân tích mục tiêu & cân nặng mục tiêu
  let primaryGoal = hasRealData ? (apiData?.profile?.goal || "Rèn luyện thể lực") : (matchedCustomer?.packageName || mockC.goal);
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

  // Phân tích tiền sử chấn thương
  const rawInjuries = hasRealData ? apiData?.profile?.injuries : mockC.injuries;
  const sanitizedInjuries = sanitizeText(rawInjuries, "Không có chấn thương");
  const isInjuryFree =
    !sanitizedInjuries ||
    sanitizedInjuries.toLowerCase().includes("không có") ||
    sanitizedInjuries.toLowerCase() === "không";

  // 4 thẻ chỉ số
  const weightVal = hasRealData
    ? apiData!.metrics.weight
    : (matchedCustomer?.latestWeight ?? mockC.weight);
  const trendVal = hasRealData
    ? apiData!.metrics.trend
    : (mockC.weight - mockC.startWeight);
  const bodyFatVal = hasRealData ? apiData!.metrics.bodyFat : mockC.bodyFat;
  const muscleVal = hasRealData ? apiData!.metrics.muscle : mockC.muscle;
  const sessionsDone = hasRealData
    ? apiData!.metrics.sessionsDone
    : (matchedCustomer?.completedSessions ?? mockC.sessionsDone);
  const sessionsTotal = hasRealData
    ? apiData!.metrics.sessionsTotal
    : (matchedCustomer?.totalSessions ?? mockC.sessionsTotal);

  // Lịch sử đo InBody
  const chartData = hasRealData
    ? (apiData!.metricHistory.length > 0 ? apiData!.metricHistory : [])
    : METRIC_HISTORY;

  // Chỉ hiển thị series mỡ / cơ trên biểu đồ nếu thực sự đã có dữ liệu đo lường InBody
  const hasAnyBodyFat = chartData.some(
    (d) => d.bodyFat !== null && d.bodyFat !== undefined && Number(d.bodyFat) > 0
  );
  const hasAnyMuscle = chartData.some(
    (d) => d.muscle !== null && d.muscle !== undefined && Number(d.muscle) > 0
  );

  const chartSeries = [
    { key: "weight", name: "Cân nặng (kg)" },
    ...(hasAnyBodyFat ? [{ key: "bodyFat", name: "Mỡ (%)", color: "#06b6d4" }] : []),
    ...(hasAnyMuscle ? [{ key: "muscle", name: "Cơ (kg)", color: "#f59e0b" }] : []),
  ];

  // Danh sách giáo án
  const lessonPlans = hasRealData
    ? apiData!.lessonPlans
    : LESSON_PLANS.filter((p) => p.customerId === (id || mockC.id));

  // Chỉ hiển thị nhãn biến động cân nặng khi có sự thay đổi thực tế (>= 0.1 kg)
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
              <span>Khảo sát</span>
              <span className="hidden sm:inline">&nbsp;thể trạng</span>
            </button>
          )}
          <ButtonLink
            variant="outline"
            to="/trainer/customers/$id/nutrition-plan"
            params={{ id: customerId }}
            className="shrink-0 text-xs px-3 py-2"
          >
            <span className="sm:hidden">Dinh dưỡng</span>
            <span className="hidden sm:inline">Kế hoạch dinh dưỡng</span>
          </ButtonLink>
          <ButtonLink
            to="/trainer/customers/$id/ai-plan"
            params={{ id: customerId }}
            className="shrink-0 text-xs px-3 py-2"
          >
            <Sparkles className="size-4" />
            <span className="sm:hidden">Giáo án AI</span>
            <span className="hidden sm:inline">Gợi ý giáo án AI</span>
          </ButtonLink>
        </div>
      }
    >
      {/* THANH TABS ĐIỀU HƯỚNG THUẦN TIẾNG VIỆT */}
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
          <span>Tổng quan</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("training")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-xl transition-all relative ${
            activeTab === "training"
              ? "bg-blue-600 text-white shadow-sm shadow-blue-500/20"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900/60"
          }`}
        >
          <Calendar className="w-3.5 h-3.5" />
          <span>Lịch tập</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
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
          <span>Chỉ số thể hình</span>
        </button>
      </div>

      {error && !hasRealData && (
        <div className="mb-4 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            Đang hiển thị bản xem trước dữ liệu mẫu do chưa thể kết nối máy chủ ({error?.message || "Lỗi truy vấn"}).
          </span>
        </div>
      )}

      {/* NỘI DUNG TỪNG TAB */}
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
            {/* Thẻ Hồ Sơ Học Viên */}
            <div className="min-w-0">
              <Panel title="Hồ sơ">
                {/* Header Avatar & Tên học viên */}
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
                        Học viên
                      </span>
                    </div>
                    <p className="mt-0.5 text-xs text-zinc-400 truncate">
                      {hasRealData && apiData?.profile?.phone ? apiData.profile.phone : (matchedCustomer?.phone || mockC.phone)}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-500 truncate">
                      {hasRealData && apiData?.profile?.package ? apiData.profile.package : (matchedCustomer?.packageName || mockC.package)}
                    </p>
                  </div>
                </div>

                {/* Danh sách thông số hồ sơ được tối ưu tinh tế & nổi bật */}
                <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/30 divide-y divide-zinc-800/60 overflow-hidden">
                  {/* Tuổi / giới tính */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <User className="size-3.5 text-zinc-500" />
                      <span>Tuổi / giới tính</span>
                    </div>
                    <span className="text-xs font-medium text-zinc-200">
                      {hasRealData
                        ? `${apiData!.profile.age ? `${apiData!.profile.age} tuổi` : "Chưa cập nhật"} · ${apiData!.profile.gender}`
                        : `${mockC.age} · ${mockC.gender}`}
                    </span>
                  </div>

                  {/* Điện thoại */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <Phone className="size-3.5 text-zinc-500" />
                      <span>Điện thoại</span>
                    </div>
                    <span className="font-mono text-xs font-medium text-zinc-200">
                      {hasRealData && apiData?.profile?.phone ? apiData.profile.phone : (matchedCustomer?.phone || mockC.phone)}
                    </span>
                  </div>

                  {/* Mục tiêu */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <Target className="size-3.5 text-emerald-400" />
                      <span>Mục tiêu</span>
                    </div>
                    <div className="flex flex-wrap items-center justify-end gap-1.5 text-right">
                      <span className="inline-flex items-center rounded-md bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-xs font-semibold text-emerald-400">
                        {primaryGoal}
                      </span>
                      {targetWeight && (
                        <span className="inline-flex items-center rounded-md bg-zinc-800/80 border border-zinc-700/60 px-1.5 py-0.5 text-[11px] font-medium text-zinc-300">
                          Đích: {targetWeight}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Chấn thương */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <ShieldAlert className="size-3.5 text-amber-400" />
                      <span>Chấn thương</span>
                    </div>
                    {isInjuryFree ? (
                      <span className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 text-xs font-medium text-emerald-400">
                        <CheckCircle2 className="size-3" />
                        Không có
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md bg-rose-500/10 border border-rose-500/25 px-2 py-0.5 text-xs font-medium text-rose-300">
                        <AlertCircle className="size-3 text-rose-400" />
                        {sanitizedInjuries}
                      </span>
                    )}
                  </div>

                  {/* Gói tập */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <Dumbbell className="size-3.5 text-indigo-400" />
                      <span>Gói tập</span>
                    </div>
                    <span className="inline-flex items-center rounded-md bg-indigo-500/10 border border-indigo-500/25 px-2 py-0.5 text-xs font-semibold text-indigo-300">
                      {hasRealData ? apiData?.profile?.package : (matchedCustomer?.packageName || mockC.package)}
                    </span>
                  </div>

                  {/* Buổi gần nhất */}
                  <div className="flex items-center justify-between gap-3 px-3.5 py-2.5 min-w-0">
                    <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 shrink-0">
                      <Calendar className="size-3.5 text-zinc-500" />
                      <span>Buổi gần nhất</span>
                    </div>
                    <span className="text-xs text-zinc-400">
                      {hasRealData
                        ? (apiData!.profile.lastSession ? formatDate(apiData!.profile.lastSession) : "Chưa có buổi tập")
                        : (matchedCustomer?.lastSessionDate ? formatDate(matchedCustomer.lastSessionDate) : formatDate(mockC.lastSession))}
                    </span>
                  </div>
                </div>

                {assessment && (
                  <button
                    type="button"
                    onClick={() => setShowAssessmentModal(true)}
                    className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-emerald-500/15 via-teal-500/15 to-emerald-500/15 border border-emerald-500/30 py-2.5 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/25 hover:border-emerald-500/50 transition shadow-sm cursor-pointer"
                  >
                    <HeartPulse className="size-4 text-emerald-400 animate-pulse" />
                    <span>Xem chi tiết khảo sát thể trạng</span>
                  </button>
                )}
              </Panel>
            </div>

            {/* 4 Thẻ Chỉ Số & Biểu Đồ */}
            <div className="space-y-6 lg:col-span-2 min-w-0">
              <Grid cols={4}>
                <StatCard
                  label="Cân nặng"
                  value={weightVal > 0 ? kg(weightVal) : "Chưa đo"}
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
                  label="Tỷ lệ mỡ"
                  value={bodyFatVal && bodyFatVal > 0 ? `${String(bodyFatVal).replace(".", ",")}%` : "Chưa đo"}
                />
                <StatCard
                  label="Khối cơ"
                  value={muscleVal && muscleVal > 0 ? kg(muscleVal) : "Chưa đo"}
                />
                <StatCard
                  label="Buổi đã tập"
                  value={`${sessionsDone}/${sessionsTotal}`}
                />
              </Grid>

              <Panel title="Diễn biến chỉ số">
                {chartData.length > 0 ? (
                  <>
                    {chartData.length === 1 && (
                      <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-3.5 py-2 text-xs">
                        <span className="text-zinc-300">
                          Chỉ số khởi điểm: <strong className="text-emerald-400">{kg(weightVal)}</strong> (Ghi nhận ngày {chartData[0].date})
                        </span>
                        <span className="text-[11px] text-zinc-400">
                          Cần thêm các buổi kiểm tra tiếp theo để hình thành biểu đồ xu hướng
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
                    <p className="font-semibold text-zinc-400">Chưa có dữ liệu đo lường InBody định kỳ</p>
                    <p>Tiến hành đo chỉ số thể trạng tại phòng tập để bắt đầu theo dõi biểu đồ tiến bộ.</p>
                  </div>
                )}
              </Panel>
            </div>
          </div>

          {/* Danh sách giáo án áp dụng */}
          <Panel title="Giáo án của học viên">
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
                        v{p.version} · {p.weeks} tuần
                      </p>
                    </div>

                    <div className="flex shrink-0 items-center gap-3">
                      <span className="hidden text-zinc-400 sm:inline text-xs">
                        v{p.version} · {p.weeks} tuần
                      </span>
                      <StatusBadge status={p.status} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-xs text-zinc-400">
                Chưa có giáo án áp dụng cho học viên này.
              </p>
            )}
          </Panel>
        </div>
      )}

      {activeTab === "metrics" && (
        <div className="space-y-6">
          <Grid cols={4}>
            <StatCard
              label="Cân nặng"
              value={weightVal > 0 ? kg(weightVal) : "Chưa đo"}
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
              label="Tỷ lệ mỡ"
              value={bodyFatVal && bodyFatVal > 0 ? `${String(bodyFatVal).replace(".", ",")}%` : "Chưa đo"}
            />
            <StatCard
              label="Khối cơ"
              value={muscleVal && muscleVal > 0 ? kg(muscleVal) : "Chưa đo"}
            />
            <StatCard
              label="Buổi đã tập"
              value={`${sessionsDone}/${sessionsTotal}`}
            />
          </Grid>
          <Panel title="Biểu đồ tiến độ rèn luyện (InBody Tracking)">
            {chartData.length > 0 ? (
              <>
                {chartData.length === 1 && (
                  <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/40 px-3.5 py-2 text-xs">
                    <span className="text-zinc-300">
                      Chỉ số khởi điểm: <strong className="text-emerald-400">{kg(weightVal)}</strong> (Ghi nhận ngày {chartData[0].date})
                    </span>
                    <span className="text-[11px] text-zinc-400">
                      Cần thêm các buổi kiểm tra tiếp theo để hình thành biểu đồ xu hướng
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
                <p className="font-semibold text-zinc-400">Chưa có dữ liệu đo lường InBody định kỳ</p>
                <p>Tiến hành đo chỉ số thể trạng tại phòng tập để bắt đầu theo dõi biểu đồ tiến bộ.</p>
              </div>
            )}
          </Panel>
        </div>
      )}

      {/* MODAL UC-48.4: Thêm ca tập lẻ khi bấm nút + trên ô ngày */}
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

      {/* MODAL UC-48.4: Gán cả giáo án mẫu & khớp lịch rảnh */}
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

      {/* Modal xem chi tiết hồ sơ khảo sát thể trạng ban đầu dành riêng cho HLV */}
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
 * Modal hiển thị chi tiết khảo sát ban đầu dành cho Huấn luyện viên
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
  React.useEffect(() => {
    if (isOpen) {
      const prev = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = prev;
      };
    }
  }, [isOpen]);

  if (!isOpen || !assessment) return null;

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
    if (val < 18.5) return "Thiếu cân";
    if (val <= 24.9) return "Cân đối";
    if (val <= 29.9) return "Thừa cân";
    return "Béo phì";
  };

  const submittedDate = assessment.submittedAt
    ? new Date(assessment.submittedAt).toLocaleDateString("vi-VN")
    : null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-2xl rounded-2xl border border-zinc-800 bg-[#0c1424] text-zinc-100 shadow-2xl overflow-hidden z-10 max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-zinc-800/80 px-6 py-4 bg-[#0a101f]">
          <div className="flex items-center gap-3">
            <Avatar
              name={customerName}
              src={avatarUrl}
              className="size-10 text-xs border border-emerald-500/30 shrink-0"
            />
            <div>
              <h3 className="text-base font-bold text-white">Khảo Sát Thể Trạng Ban Đầu</h3>
              <p className="text-xs text-zinc-400">Học viên: <strong className="text-zinc-200">{customerName}</strong> {submittedDate && `· Ghi nhận ngày ${submittedDate}`}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition cursor-pointer"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Content */}
        <div className="overflow-y-auto p-6 space-y-4 flex-1">
          {/* 1. Tiền sử y tế & chấn thương */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-rose-400">
              <ShieldAlert className="h-4 w-4" />
              <span>Tiền sử bệnh lý & Chấn thương</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Tim mạch:</span>
                <span className={`font-semibold ${medical.hasCardiovascularIssues ? "text-rose-400" : "text-zinc-200"}`}>
                  {medical.hasCardiovascularIssues ? "Có tiền sử bệnh tim" : "Bình thường"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Hô hấp / Hen:</span>
                <span className={`font-semibold ${medical.hasAsthmaOrRespiratory || medical.hasAsthmaOrBreathingIssues ? "text-amber-400" : "text-zinc-200"}`}>
                  {medical.hasAsthmaOrRespiratory || medical.hasAsthmaOrBreathingIssues ? "Có vấn đề hô hấp / hen" : "Bình thường"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Huyết áp:</span>
                <span className="font-semibold text-zinc-200">
                  {medical.bloodPressure === "HIGH" ? "Huyết áp cao" : medical.bloodPressure === "LOW" ? "Huyết áp thấp" : "Bình thường"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Chấn thương xương khớp:</span>
                <span className={`font-semibold ${medical.hasSevereInjury || medical.hasSpineOrJointInjuries ? "text-rose-400" : "text-zinc-200"}`}>
                  {medical.hasSevereInjury || medical.hasSpineOrJointInjuries ? "Có chấn thương" : "Không có"}
                </span>
              </div>
            </div>
            {(medical.injuryDetails || medical.jointIssuesDetails) && (
              <div className="rounded-lg bg-rose-500/10 border border-rose-500/20 p-2.5 text-xs text-rose-300">
                <span className="font-bold">Chi tiết chấn thương:</span> {medical.injuryDetails || medical.jointIssuesDetails}
              </div>
            )}
            {medical.otherNotes && (
              <div className="rounded-lg bg-zinc-800/50 p-2.5 text-xs text-zinc-300">
                <span className="font-bold text-zinc-400">Ghi chú thêm:</span> {medical.otherNotes}
              </div>
            )}
          </div>

          {/* 2. Mục tiêu thể hình */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-400">
              <Target className="h-4 w-4" />
              <span>Mục tiêu rèn luyện</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Mục tiêu chính:</span>
                <span className="font-semibold text-emerald-400">
                  {goals.primaryGoal || "Rèn luyện thể lực"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Cân nặng mục tiêu:</span>
                <span className="font-semibold text-zinc-200">
                  {goals.targetWeightKg ? `${goals.targetWeightKg} kg` : "Không đặt cụ thể"}
                </span>
              </div>
            </div>
          </div>

          {/* 3. Thói quen sinh hoạt */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-cyan-400">
              <Activity className="h-4 w-4" />
              <span>Thói quen sinh hoạt</span>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-y-2.5 gap-x-4 text-xs">
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Mức độ vận động:</span>
                <span className="font-semibold text-zinc-200">
                  {lifestyle.activityLevel === "SEDENTARY"
                    ? "Ít vận động (Ngồi nhiều)"
                    : lifestyle.activityLevel === "LIGHT"
                    ? "Vận động nhẹ (1-2 buổi/tuần)"
                    : lifestyle.activityLevel === "MODERATE"
                    ? "Vừa phải (3-5 buổi/tuần)"
                    : lifestyle.activityLevel === "VERY_ACTIVE"
                    ? "Rất năng động (Hằng ngày)"
                    : lifestyle.activityLevel || "Vừa phải"}
                </span>
              </div>
              <div className="flex justify-between border-b border-zinc-800/40 pb-1.5">
                <span className="text-zinc-400">Giấc ngủ mỗi đêm:</span>
                <span className="font-semibold text-zinc-200">
                  {lifestyle.sleepHoursPerNight ? `${lifestyle.sleepHoursPerNight} giờ` : "7 giờ"}
                </span>
              </div>
            </div>
            {(lifestyle.dietaryHabit || lifestyle.dietType) && (
              <div className="rounded-lg bg-zinc-800/50 p-2.5 text-xs text-zinc-300">
                <span className="font-bold text-zinc-400">Chế độ dinh dưỡng:</span> {lifestyle.dietaryHabit || lifestyle.dietType}
              </div>
            )}
          </div>

          {/* 4. Chỉ số nhân trắc học lúc khảo sát */}
          {heightCm && weightKg && (
            <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-4 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-amber-400">
                <Calendar className="h-4 w-4" />
                <span>Thể trạng ghi nhận ban đầu</span>
              </div>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">Chiều cao</p>
                  <p className="text-sm font-bold text-white mt-0.5">{heightCm} cm</p>
                </div>
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">Cân nặng đầu</p>
                  <p className="text-sm font-bold text-white mt-0.5">{weightKg} kg</p>
                </div>
                <div className="rounded-lg bg-zinc-800/60 p-2.5">
                  <p className="text-[11px] text-zinc-400">BMI ước tính</p>
                  <p className="text-sm font-bold text-emerald-400 mt-0.5">{bmi || "--"} ({getBmiCategory(bmi)})</p>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end border-t border-zinc-800/80 bg-[#0a101f] px-6 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-zinc-700 bg-zinc-800/80 px-5 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
