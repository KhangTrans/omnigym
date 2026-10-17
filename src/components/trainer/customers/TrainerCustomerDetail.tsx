"use client";

import { useState } from "react";
import { useSearchParams } from "next/navigation";
import useSWR from "swr";
import { Sparkles, Calendar, User, Activity } from "lucide-react";

import {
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

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/customers/[id])
import {
  LESSON_PLANS,
  METRIC_HISTORY,
  findCustomer,
} from "@/lib/mock/trainer";

const CUS = { label: "Học viên", to: "/trainer/customers" };
const kg = (n: number) => `${n.toFixed(1).replace(".", ",")} kg`;

export function TrainerCustomerDetail() {
  const id = useId();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  // Tab state: "overview" | "training" | "metrics"
  const [activeTab, setActiveTab] = useState<"overview" | "training" | "metrics">(
    tabParam === "overview" || tabParam === "metrics" ? tabParam : "training"
  );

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

  const fallbackMock = findCustomer(id);
  const customerName =
    matchedCustomer?.fullName ||
    calendarCustomer?.fullName ||
    (id && id !== "c1" ? `Học viên (${id.slice(0, 8)})` : fallbackMock.name);

  return (
    <OPage
      area="trainer"
      title={customerName}
      parent={CUS}
      actions={
        <div className="flex flex-wrap gap-2">
          <ButtonLink
            variant="outline"
            to="/trainer/customers/$id/nutrition-plan"
            params={{ id: id || fallbackMock.id }}
          >
            Kế hoạch dinh dưỡng
          </ButtonLink>
          <ButtonLink
            to="/trainer/customers/$id/ai-plan"
            params={{ id: id || fallbackMock.id }}
          >
            <Sparkles className="size-4" /> Gợi ý giáo án AI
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

      {/* NỘI DUNG TỪNG TAB */}
      {activeTab === "training" && (
        <TrainerCustomerTrainingTab
          customerId={id || fallbackMock.id}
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
            <Panel title="Hồ sơ cá nhân">
              <InfoList
                items={[
                  {
                    label: "Họ và tên",
                    value: customerName,
                  },
                  {
                    label: "Mã học viên",
                    value:
                      matchedCustomer?.customerCode ||
                      calendarCustomer?.customerCode ||
                      "—",
                  },
                  {
                    label: "Gói tập",
                    value: matchedCustomer?.packageName || fallbackMock.package,
                  },
                  {
                    label: "Tiến độ buổi tập",
                    value: matchedCustomer
                      ? `${matchedCustomer.completedSessions}/${matchedCustomer.totalSessions} buổi (Còn ${matchedCustomer.remainingSessions} buổi)`
                      : `${fallbackMock.sessionsDone}/${fallbackMock.sessionsTotal} buổi`,
                  },
                  {
                    label: "Thời hạn hợp đồng",
                    value: matchedCustomer
                      ? `${formatDate(matchedCustomer.startDate)} ➔ ${formatDate(matchedCustomer.endDate)}`
                      : "—",
                  },
                  {
                    label: "Buổi gần nhất",
                    value: matchedCustomer?.lastSessionDate
                      ? formatDate(matchedCustomer.lastSessionDate)
                      : formatDate(fallbackMock.lastSession),
                  },
                ]}
              />
            </Panel>
            <div className="space-y-6 lg:col-span-2">
              <Grid cols={4}>
                <StatCard
                  label="Cân nặng"
                  value={
                    matchedCustomer?.latestWeight != null
                      ? kg(matchedCustomer.latestWeight)
                      : kg(fallbackMock.weight)
                  }
                  trend={{
                    value: kg(fallbackMock.weight - fallbackMock.startWeight),
                    direction:
                      fallbackMock.weight < fallbackMock.startWeight ? "down" : "up",
                  }}
                />
                <StatCard
                  label="Tỷ lệ mỡ"
                  value={`${String(fallbackMock.bodyFat).replace(".", ",")}%`}
                />
                <StatCard label="Khối cơ" value={kg(fallbackMock.muscle)} />
                <StatCard
                  label="Buổi đã tập"
                  value={
                    matchedCustomer
                      ? `${matchedCustomer.completedSessions}/${matchedCustomer.totalSessions}`
                      : `${fallbackMock.sessionsDone}/${fallbackMock.sessionsTotal}`
                  }
                />
              </Grid>
              <Panel title="Diễn biến chỉ số">
                <SimpleLineChart
                  data={METRIC_HISTORY}
                  xKey="date"
                  series={[
                    { key: "weight", name: "Cân nặng (kg)" },
                    { key: "bodyFat", name: "Mỡ (%)", color: "#06b6d4" },
                    { key: "muscle", name: "Cơ (kg)", color: "#f59e0b" },
                  ]}
                />
              </Panel>
            </div>
          </div>
          <Panel title="Giáo án của học viên">
            <ul className="divide-y divide-zinc-800/40">
              {LESSON_PLANS.filter((p) => p.customerId === (id || fallbackMock.id)).map((p) => (
                <li
                  key={p.id}
                  className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
                >
                  <TextLink to="/trainer/lesson-plans/$id" params={{ id: p.id }}>
                    {p.name}
                  </TextLink>
                  <span className="text-zinc-400">
                    v{p.version} · {p.weeks} tuần
                  </span>
                  <StatusBadge status={p.status} />
                </li>
              ))}
            </ul>
            {LESSON_PLANS.every((p) => p.customerId !== (id || fallbackMock.id)) ? (
              <p className="text-xs text-zinc-400">
                Chưa có giáo án áp dụng cho học viên này.
              </p>
            ) : null}
          </Panel>
        </div>
      )}

      {activeTab === "metrics" && (
        <div className="space-y-6">
          <Grid cols={4}>
            <StatCard
              label="Cân nặng"
              value={
                matchedCustomer?.latestWeight != null
                  ? kg(matchedCustomer.latestWeight)
                  : kg(fallbackMock.weight)
              }
              trend={{
                value: kg(fallbackMock.weight - fallbackMock.startWeight),
                direction:
                  fallbackMock.weight < fallbackMock.startWeight ? "down" : "up",
              }}
            />
            <StatCard
              label="Tỷ lệ mỡ"
              value={`${String(fallbackMock.bodyFat).replace(".", ",")}%`}
            />
            <StatCard label="Khối cơ" value={kg(fallbackMock.muscle)} />
            <StatCard
              label="Buổi đã tập"
              value={
                matchedCustomer
                  ? `${matchedCustomer.completedSessions}/${matchedCustomer.totalSessions}`
                  : `${fallbackMock.sessionsDone}/${fallbackMock.sessionsTotal}`
              }
            />
          </Grid>
          <Panel title="Biểu đồ tiến độ rèn luyện (InBody Tracking)">
            <SimpleLineChart
              data={METRIC_HISTORY}
              xKey="date"
              series={[
                { key: "weight", name: "Cân nặng (kg)" },
                { key: "bodyFat", name: "Mỡ (%)", color: "#06b6d4" },
                { key: "muscle", name: "Cơ (kg)", color: "#f59e0b" },
              ]}
            />
          </Panel>
        </div>
      )}

      {/* MODAL UC-48.4: Thêm ca tập lẻ khi bấm nút + trên ô ngày */}
      <ScheduleSingleSessionModal
        open={addSessionModalOpen}
        onOpenChange={setAddSessionModalOpen}
        customerId={id || fallbackMock.id}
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
        customerId={id || fallbackMock.id}
        customerName={customerName}
        preSelectedCpkgId={selectedCpkgId}
        packageInfo={selectedPackageInfo}
        onSuccess={() => {
          setCalendarRefreshKey((k) => k + 1);
        }}
      />
    </OPage>
  );
}
