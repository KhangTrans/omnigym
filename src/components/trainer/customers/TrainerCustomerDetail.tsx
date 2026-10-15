"use client";

import React from "react";
import { Sparkles } from "lucide-react";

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
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Hồ sơ">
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
            Chưa có giáo án.{" "}
            <TextLink to="/trainer/lesson-plans/create">Tạo giáo án</TextLink>
          </p>
        ) : null}
      </Panel>
    </OPage>
  );
}
