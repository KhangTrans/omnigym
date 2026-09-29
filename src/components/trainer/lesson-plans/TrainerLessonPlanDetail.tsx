"use client";

import React from "react";
import {
  ButtonLink,
  Grid,
  InfoList,
  OPage,
  Panel,
  TextLink,
} from "@/components/ops/kit";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/lesson-plans/[id])
import {
  findCustomer,
  findExercise,
  findPlan,
} from "@/lib/mock/trainer";

const PLANS = { label: "Giáo án", to: "/trainer/lesson-plans" };

export function TrainerLessonPlanDetail() {
  const id = useId();
  const p = findPlan(id);
  const c = findCustomer(p.customerId);

  return (
    <OPage
      area="trainer"
      title={p.name}
      parent={PLANS}
      actions={
        <div className="flex flex-wrap gap-2">
          <ButtonLink
            variant="outline"
            to="/trainer/plans/$id/versions"
            params={{ id: p.id }}
          >
            Lịch sử phiên bản
          </ButtonLink>
          <ButtonLink
            variant="outline"
            to="/trainer/plans/$id/milestones"
            params={{ id: p.id }}
          >
            Cột mốc
          </ButtonLink>
          <ButtonLink
            variant="outline"
            to="/trainer/lesson-plans/$id/edit"
            params={{ id: p.id }}
          >
            Chỉnh sửa
          </ButtonLink>
          <ButtonLink to="/trainer/plans/$id/publish" params={{ id: p.id }}>
            Xuất bản
          </ButtonLink>
        </div>
      }
    >
      <Panel>
        <InfoList
          items={[
            {
              label: "Học viên",
              value: (
                <TextLink to="/trainer/customers/$id" params={{ id: c.id }}>
                  {c.name}
                </TextLink>
              ),
            },
            { label: "Mục tiêu", value: p.goal },
            {
              label: "Thời lượng",
              value: `${p.weeks} tuần · ${p.days.length} buổi/tuần`,
            },
            {
              label: "Phiên bản",
              value: `v${p.version} · cập nhật ${formatDate(p.updated)}`,
            },
          ]}
        />
      </Panel>
      <Grid cols={3}>
        {p.days.map((d) => (
          <Panel key={d.day} title={`${d.day} — ${d.title}`}>
            <ol className="space-y-3">
              {d.items.map((it, i) => {
                const e = findExercise(it.exerciseId);
                return (
                  <li
                    key={i}
                    className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3 text-xs"
                  >
                    <TextLink to="/trainer/exercises/$id" params={{ id: e.id }}>
                      {i + 1}. {e.name}
                    </TextLink>
                    <p className="mt-1 text-zinc-400">
                      {it.sets} hiệp × {it.reps} · nghỉ {it.rest}
                    </p>
                  </li>
                );
              })}
            </ol>
          </Panel>
        ))}
      </Grid>
    </OPage>
  );
}
