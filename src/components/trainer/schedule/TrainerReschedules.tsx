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

// Mock data (replace with API: /api/trainer/reschedule)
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
      header: "Client",
      value: (r) => findCustomer(r.customerId).name,
      sortable: true,
    },
    { key: "from", header: "Current Schedule", value: (r) => r.from },
    { key: "to", header: "Proposed Schedule", value: (r) => r.to },
    { key: "reason", header: "Reason", value: (r) => r.reason },
    {
      key: "by",
      header: "Requested By",
      cell: (r) => (r.createdBy === "trainer" ? "You" : "Client"),
    },
    {
      key: "status",
      header: "Status",
      cell: (r) => <StatusBadge status={r.status} />,
    },
    {
      key: "a",
      header: "Action",
      cell: (r) =>
        r.status === "pending" && r.createdBy === "customer" ? (
          <ApprovalActions
            approveLabel="Accept"
            rejectLabel="Decline"
            subject={`reschedule request from ${findCustomer(r.customerId).name}`}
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
      title="Manage Reschedule Requests"
      actions={
        <ButtonLink to="/trainer/reschedule/create">
          <Plus className="size-4" /> Submit Reschedule Request
        </ButtonLink>
      }
    >
      <DataTable
        data={rows}
        columns={cols}
        searchPlaceholder="Search by client..."
        filters={[
          {
            key: "st",
            label: "Status",
            options: [
              { label: "Pending", value: "pending" },
              { label: "Approved", value: "approved" },
              { label: "Rejected", value: "rejected" },
            ],
            match: (r, v) => r.status === v,
          },
        ]}
      />
    </OPage>
  );
}

// Backward compatibility alias
export const TrainerRescheduleRequests = TrainerReschedules;
