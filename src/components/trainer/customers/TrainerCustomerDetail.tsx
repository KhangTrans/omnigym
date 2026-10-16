"use client";

import { useState } from "react";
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
import { TrainerCustomerTrainingTab } from "./TrainerCustomerTrainingTab";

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
  const c = findCustomer(id);

  // Tab state: "overview" | "training" | "metrics"
  const [activeTab, setActiveTab] = useState<"overview" | "training" | "metrics">("training");

  return (
    <OPage
      area="trainer"
      title={c.name}
      parent={CUS}
      actions={
        <div className="flex flex-wrap gap-2">
          <ButtonLink
            variant="outline"
            to="/trainer/customers/$id/nutrition-plan"
            params={{ id: id || c.id }}
          >
            Kế hoạch dinh dưỡng
          </ButtonLink>
          <ButtonLink
            to="/trainer/customers/$id/ai-plan"
            params={{ id: id || c.id }}
          >
            <Sparkles className="size-4" /> Gợi ý giáo án AI
          </ButtonLink>
        </div>
      }
    >
      {/* THANH TABS ĐIỀU HƯỚNG THEO PHONG CÁCH ẢNH 7 */}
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
          <span>Overview (Hồ sơ)</span>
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
          <span>Training (Bàn cờ lịch tập)</span>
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
          <span>Metrics (Chỉ số thể hình)</span>
        </button>
      </div>

      {/* NỘI DUNG TỪNG TAB */}
      {activeTab === "training" && (
        <TrainerCustomerTrainingTab
          customerId={id || c.id}
          onOpenAddSession={(dateStr) => {
            // Sẽ kích hoạt modal thêm buổi tập UC-48.4
          }}
          onOpenAssignPlan={() => {
            // Sẽ kích hoạt modal gán giáo án UC-48.4
          }}
        />
      )}

      {activeTab === "overview" && (
        <div className="space-y-6">
          <div className="grid gap-6 lg:grid-cols-3">
            <Panel title="Hồ sơ cá nhân">
              <InfoList
                items={[
                  { label: "Tuổi / giới tính", value: `${c.age} · ${c.gender}` },
                  { label: "Điện thoại", value: c.phone },
                  { label: "Mục tiêu", value: c.goal },
                  { label: "Chấn thương", value: c.injuries },
                  { label: "Gói tập", value: c.package },
                  { label: "Buổi gần nhất", value: formatDate(c.lastSession) },
                ]}
              />
            </Panel>
            <div className="space-y-6 lg:col-span-2">
              <Grid cols={4}>
                <StatCard
                  label="Cân nặng"
                  value={kg(c.weight)}
                  trend={{
                    value: kg(c.weight - c.startWeight),
                    direction: c.weight < c.startWeight ? "down" : "up",
                  }}
                />
                <StatCard
                  label="Tỷ lệ mỡ"
                  value={`${String(c.bodyFat).replace(".", ",")}%`}
                />
                <StatCard label="Khối cơ" value={kg(c.muscle)} />
                <StatCard
                  label="Buổi đã tập"
                  value={`${c.sessionsDone}/${c.sessionsTotal}`}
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
              {LESSON_PLANS.filter((p) => p.customerId === c.id).map((p) => (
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
            {LESSON_PLANS.every((p) => p.customerId !== c.id) ? (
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
              value={kg(c.weight)}
              trend={{
                value: kg(c.weight - c.startWeight),
                direction: c.weight < c.startWeight ? "down" : "up",
              }}
            />
            <StatCard
              label="Tỷ lệ mỡ"
              value={`${String(c.bodyFat).replace(".", ",")}%`}
            />
            <StatCard label="Khối cơ" value={kg(c.muscle)} />
            <StatCard
              label="Buổi đã tập"
              value={`${c.sessionsDone}/${c.sessionsTotal}`}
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
    </OPage>
  );
}
