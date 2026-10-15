"use client";

import React from "react";
import { OPage } from "@/components/ops/kit";
import { PlanBuilder } from "./TrainerLessonPlanBuilder";

const PLANS = { label: "Giáo án", to: "/trainer/lesson-plans" };

export function TrainerLessonPlanCreate() {
  return (
    <OPage
      area="trainer"
      title="Tạo giáo án mẫu"
      parent={PLANS}
      description="Xây dựng khung giáo án mẫu theo từng buổi, chọn bài tập từ thư viện để làm kho tài liệu chuẩn."
    >
      <PlanBuilder mode="create" />
    </OPage>
  );
}
