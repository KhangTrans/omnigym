"use client";

import React, { useState } from "react";
import { Plus } from "lucide-react";

import {
  ApprovalActions,
  ButtonLink,
  OPage,
} from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/reschedule)
import {
  RESCHEDULES,
  findCustomer,
  type RescheduleReq,
} from "@/lib/mock/trainer";

export function TrainerReschedules() {
  const [rows, setRows] = useState(RESCHEDULES);

  const setStatus = (id: string, status: RescheduleReq["status"]) =>
    setRows((r) => r.map((x) => (x.id === id ? { ...x, status } : x)));

  const cols: Column<RescheduleReq>[] = [
    {
      key: "c",
      header: "Học viên",
      value: (r) => findCustomer(r.customerId).name,
      sortable: true,
    },
    { key: "from", header: "Lịch hiện tại", value: (r) => r.from },
    { key: "to", header: "Lịch đề xuất", value: (r) => r.to },
    { key: "reason", header: "Lý do", value: (r) => r.reason },
    {
      key: "by",
      header: "Người gửi",
      cell: (r) => (r.createdBy === "trainer" ? "Bạn" : "Học viên"),
    },
    {
      key: "status",
      header: "Trạng thái",
      cell: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "a",
      header: "Xử lý",
      cell: (r) =>
        r.status === "pending" && r.createdBy === "customer" ? (
          <ApprovalActions
            approveLabel="Chấp nhận"
            subject={`đổi lịch của ${findCustomer(r.customerId).name}`}
            onDone={(s) => setStatus(r.id, s)}
          />
        ) : (
          <span className="text-xs text-zinc-500">—</span>
        ),
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Xử lý yêu cầu đổi lịch"
      actions={
        <ButtonLink to="/trainer/reschedule/create">
          <Plus className="size-4" /> Gửi yêu cầu đổi lịch
        </ButtonLink>
      }
    >
      <DataTable
        data={rows}
        columns={cols}
        searchPlaceholder="Tìm theo học viên..."
        filters={[
          {
            key: "st",
            label: "Trạng thái",
            options: [
              { label: "Chờ xử lý", value: "pending" },
              { label: "Đã duyệt", value: "approved" },
              { label: "Bị từ chối", value: "rejected" },
            ],
            match: (r, v) => r.status === v,
          },
        ]}
      />
    </OPage>
  );
}

// Alias tương thích cũ
export const TrainerRescheduleRequests = TrainerReschedules;
