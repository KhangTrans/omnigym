"use client";

import React from "react";
import { OPage } from "@/components/ops/kit";
import { findPlan } from "@/lib/mock/trainer";
import { useId } from "../useId";
import { PlanBuilder } from "./TrainerLessonPlanBuilder";

const PLANS = { label: "Giáo án", to: "/trainer/lesson-plans" };

export function TrainerLessonPlanEdit() {
  const id = useId();
  const p = findPlan(id);

  return (
    <OPage
      area="trainer"
      title="Chỉnh sửa giáo án"
      parent={PLANS}
      description={`${p.name} · đang ở v${p.version}. Lưu sẽ tạo v${p.version + 1}.`}
    >
      <PlanBuilder mode="edit" initial={p} />
    </OPage>
  );
}
