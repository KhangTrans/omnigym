"use client";

import React from "react";
import { Plus } from "lucide-react";

import { ButtonLink, OPage, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/exercises)
import { EXERCISES, type Exercise } from "@/lib/mock/trainer";

export function TrainerExercises() {
  const cols: Column<Exercise>[] = [
    {
      key: "n",
      header: "Tên bài tập",
      sortable: true,
      value: (e) => e.name,
      cell: (e) => (
        <TextLink to="/trainer/exercises/$id" params={{ id: e.id }}>
          {e.name}
        </TextLink>
      ),
    },
    { key: "m", header: "Nhóm cơ", value: (e) => e.muscle },
    { key: "eq", header: "Dụng cụ", value: (e) => e.equipment },
    { key: "l", header: "Mức độ", sortable: true, value: (e) => e.level },
    {
      key: "c",
      header: "Nguồn",
      cell: (e) => (
        <StatusBadge
          tone={e.custom ? "info" : "neutral"}
          label={e.custom ? "Tuỳ chỉnh" : "Thư viện phòng gym"}
        />
      ),
    },
    {
      key: "a",
      header: "",
      cell: (e) =>
        e.custom ? (
          <TextLink to="/trainer/exercises/$id/edit" params={{ id: e.id }}>
            Sửa
          </TextLink>
        ) : null,
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Danh sách bài tập"
      actions={
        <ButtonLink to="/trainer/exercises/create">
          <Plus className="size-4" /> Tạo bài tập tùy chỉnh
        </ButtonLink>
      }
    >
      <DataTable
        data={EXERCISES}
        columns={cols}
        searchPlaceholder="Tìm bài tập..."
        filters={[
          {
            key: "l",
            label: "Mức độ",
            options: ["Cơ bản", "Trung bình", "Nâng cao"].map((x) => ({
              label: x,
              value: x,
            })),
            match: (e, v) => e.level === v,
          },
          {
            key: "c",
            label: "Nguồn",
            options: [
              { label: "Tuỳ chỉnh", value: "1" },
              { label: "Thư viện", value: "0" },
            ],
            match: (e, v) => String(Number(e.custom)) === v,
          },
        ]}
      />
    </OPage>
  );
}
