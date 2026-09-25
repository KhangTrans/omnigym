"use client";

import React from "react";
import { ButtonLink, InfoList, OPage, Panel } from "@/components/ops/kit";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/exercises/[id])
import { findExercise } from "@/lib/mock/trainer";

const EX = { label: "Bài tập", to: "/trainer/exercises" };

export function TrainerExerciseDetail() {
  const id = useId();
  const e = findExercise(id);

  return (
    <OPage
      area="trainer"
      title={e.name}
      parent={EX}
      actions={
        e.custom ? (
          <ButtonLink to="/trainer/exercises/$id/edit" params={{ id: e.id }}>
            Chỉnh sửa
          </ButtonLink>
        ) : undefined
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="card-surface grid aspect-video place-items-center text-xs text-zinc-400 bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl lg:col-span-2">
          Video hướng dẫn kỹ thuật “{e.name}”
        </div>
        <Panel title="Thông tin">
          <InfoList
            items={[
              { label: "Nhóm cơ", value: e.muscle },
              { label: "Dụng cụ", value: e.equipment },
              { label: "Mức độ", value: e.level },
              {
                label: "Nguồn",
                value: e.custom
                  ? "Bài tập tuỳ chỉnh của bạn"
                  : "Thư viện phòng gym",
              },
            ]}
          />
        </Panel>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Các bước thực hiện">
          <ol className="list-decimal space-y-2 pl-5 text-xs text-zinc-300">
            {e.steps.map((s) => (
              <li key={s}>{s}</li>
            ))}
          </ol>
        </Panel>
        <Panel title="Lưu ý an toàn">
          <p className="text-xs text-zinc-300 leading-relaxed">{e.tips}</p>
        </Panel>
      </div>
    </OPage>
  );
}
