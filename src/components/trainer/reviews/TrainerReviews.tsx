"use client";

import React from "react";
import { OPage, Panel, Stars, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/format";

import { REVIEWS, type Review } from "@/lib/mock/trainer";

export function TrainerReviews() {
  const avg = REVIEWS.reduce((s, r) => s + r.rating, 0) / (REVIEWS.length || 1);

  const cols: Column<Review>[] = [
    {
      key: "c",
      header: "Client",
      sortable: true,
      value: (r) => r.customer,
    },
    {
      key: "r",
      header: "Rating",
      sortable: true,
      value: (r) => r.rating,
      cell: (r) => <Stars value={r.rating} />,
    },
    {
      key: "t",
      header: "Content",
      cell: (r) => <span className="line-clamp-2 max-w-md">{r.content}</span>,
    },
    {
      key: "d",
      header: "Date",
      sortable: true,
      value: (r) => r.date,
      cell: (r) => formatDate(r.date),
    },
    {
      key: "s",
      header: "Reply Status",
      cell: (r) => (
        <StatusBadge
          tone={r.reply ? "success" : "warning"}
          label={r.reply ? "Replied" : "Pending Reply"}
        />
      ),
    },
    {
      key: "a",
      header: "",
      cell: (r) => (
        <TextLink to="/trainer/reviews/$id" params={{ id: r.id }}>
          Details
        </TextLink>
      ),
    },
  ];

  return (
    <OPage area="trainer" title="Client Reviews">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Panel>
          <p className="font-display text-5xl font-bold text-white">
            {avg.toFixed(1)}
          </p>
          <div className="mt-1">
            <Stars value={avg} size={18} />
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            {REVIEWS.length} recent reviews
          </p>
          <div className="mt-4 space-y-1.5">
            {[5, 4, 3, 2, 1].map((s) => {
              const n = REVIEWS.filter((r) => r.rating === s).length;
              return (
                <div key={s} className="flex items-center gap-2 text-xs">
                  <span className="w-4 text-zinc-300 font-bold">{s}</span>
                  <div className="h-2 flex-1 rounded-full bg-zinc-800 overflow-hidden">
                    <div
                      className="h-2 rounded-full bg-amber-400"
                      style={{ width: `${(n / (REVIEWS.length || 1)) * 100}%` }}
                    />
                  </div>
                  <span className="w-4 text-right text-zinc-400">{n}</span>
                </div>
              );
            })}
          </div>
        </Panel>
        <DataTable
          data={REVIEWS}
          columns={cols}
          searchPlaceholder="Search by client, content..."
          filters={[
            {
              key: "rp",
              label: "Reply Status",
              options: [
                { label: "Pending Reply", value: "0" },
                { label: "Replied", value: "1" },
              ],
              match: (r, v) => String(Number(!!r.reply)) === v,
            },
          ]}
        />
      </div>
    </OPage>
  );
}
