"use client";

import React from "react";
import { Avatar, OPage, TextLink } from "@/components/ops/kit";
import { ProgressBar } from "@/components/customer/common";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/format";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/customers)
import { CUSTOMERS, type Customer } from "@/lib/mock/trainer";

const kg = (n: number) => `${n.toFixed(1).replace(".", ",")} kg`;

export function TrainerCustomers() {
  const cols: Column<Customer>[] = [
    {
      key: "n",
      header: "Học viên",
      sortable: true,
      value: (c) => c.name,
      cell: (c) => (
        <span className="flex items-center gap-2">
          <Avatar name={c.name} className="size-8 text-xs" />
          <TextLink to="/trainer/customers/$id" params={{ id: c.id }}>
            {c.name}
          </TextLink>
        </span>
      ),
    },
    { key: "g", header: "Mục tiêu", value: (c) => c.goal },
    { key: "p", header: "Gói", value: (c) => c.package },
    {
      key: "s",
      header: "Tiến độ gói",
      sortable: true,
      value: (c) => c.sessionsDone / c.sessionsTotal,
      cell: (c) => (
        <div className="w-32">
          <p className="text-xs">
            {c.sessionsDone}/{c.sessionsTotal} buổi
          </p>
          <ProgressBar
            value={(c.sessionsDone / c.sessionsTotal) * 100}
            className="mt-1"
          />
        </div>
      ),
    },
    {
      key: "w",
      header: "Cân nặng",
      sortable: true,
      value: (c) => c.weight,
      cell: (c) => kg(c.weight),
    },
    {
      key: "l",
      header: "Buổi gần nhất",
      sortable: true,
      value: (c) => c.lastSession,
      cell: (c) => formatDate(c.lastSession),
    },
    {
      key: "st",
      header: "Trạng thái",
      cell: (c) => (
        <StatusBadge
          status={c.status}
          label={
            c.status === "warning"
              ? "Chững tiến độ"
              : c.status === "expired"
              ? "Hết gói"
              : undefined
          }
        />
      ),
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Danh sách học viên"
      description={`${CUSTOMERS.length} học viên đang được bạn hướng dẫn.`}
    >
      <DataTable
        data={CUSTOMERS}
        columns={cols}
        searchPlaceholder="Tìm học viên..."
        filters={[
          {
            key: "st",
            label: "Trạng thái",
            options: [
              { label: "Đang hoạt động", value: "active" },
              { label: "Chững tiến độ", value: "warning" },
              { label: "Hết gói", value: "expired" },
            ],
            match: (c, v) => c.status === v,
          },
        ]}
      />
    </OPage>
  );
}
