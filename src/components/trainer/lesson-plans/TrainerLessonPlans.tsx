"use client";

import React from "react";
import { Plus } from "lucide-react";

import { ButtonLink, OPage, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/format";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/lesson-plans)
import {
  LESSON_PLANS,
  findCustomer,
  type LessonPlan,
} from "@/lib/mock/trainer";

export function TrainerLessonPlans() {
  const cols: Column<LessonPlan>[] = [
    {
      key: "name",
      header: "Tên giáo án",
      sortable: true,
      value: (p) => p.name,
      cell: (p) => (
        <TextLink to="/trainer/lesson-plans/$id" params={{ id: p.id }}>
          {p.name}
        </TextLink>
      ),
    },
    {
      key: "c",
      header: "Học viên",
      sortable: true,
      value: (p) => findCustomer(p.customerId).name,
    },
    { key: "goal", header: "Mục tiêu", value: (p) => p.goal },
    {
      key: "w",
      header: "Thời lượng",
      sortable: true,
      value: (p) => p.weeks,
      cell: (p) => `${p.weeks} tuần`,
    },
    { key: "v", header: "Phiên bản", cell: (p) => `v${p.version}` },
    {
      key: "u",
      header: "Cập nhật",
      sortable: true,
      value: (p) => p.updated,
      cell: (p) => formatDate(p.updated),
    },
    {
      key: "s",
      header: "Trạng thái",
      cell: (p) => (
        <StatusBadge
          status={p.status === "active" ? "active" : p.status}
          label={p.status === "active" ? "Đang áp dụng" : undefined}
        />
      ),
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Danh sách giáo án"
      actions={
        <ButtonLink to="/trainer/lesson-plans/create">
          <Plus className="size-4" /> Tạo giáo án
        </ButtonLink>
      }
    >
      <DataTable
        data={LESSON_PLANS}
        columns={cols}
        searchPlaceholder="Tìm giáo án, học viên..."
        filters={[
          {
            key: "s",
            label: "Trạng thái",
            options: [
              { label: "Đang áp dụng", value: "active" },
              { label: "Bản nháp", value: "draft" },
              { label: "Hoàn thành", value: "completed" },
            ],
            match: (p, v) => p.status === v,
          },
        ]}
      />
    </OPage>
  );
}
