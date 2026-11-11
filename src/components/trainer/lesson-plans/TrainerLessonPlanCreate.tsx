"use client";

import React from "react";
import { OPage } from "@/components/ops/kit";
import { PlanBuilder } from "./TrainerLessonPlanBuilder";

const PLANS = { label: "Lesson Plans", to: "/trainer/lesson-plans" };

export function TrainerLessonPlanCreate() {
  return (
    <OPage
      area="trainer"
      title="Create Template Workout Plan"
      parent={PLANS}
      description="Build template workout plans by session and select exercises from the library for standardized training materials."
    >
      <PlanBuilder mode="create" />
    </OPage>
  );
}
