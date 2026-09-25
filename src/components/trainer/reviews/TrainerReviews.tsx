"use client";

import React from "react";
import { OPage, Panel, Stars, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatDate } from "@/lib/format";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/reviews)
import { REVIEWS, type Review } from "@/lib/mock/trainer";

export function TrainerReviews() {
  const avg = REVIEWS.reduce((s, r) => s + r.rating, 0) / REVIEWS.length;

  const cols: Column<Review>[] = [
    {
      key: "c",
      header: "Học viên",
      sortable: true,
      value: (r) => r.customer,
    },
    {
      key: "r",
      header: "Số sao",
      sortable: true,
      value: (r) => r.rating,
      cell: (r) => <Stars value={r.rating} />,
    },
    {
      key: "t",
      header: "Nội dung",
      cell: (r) => <span className="line-clamp-2 max-w-md">{r.content}</span>,
    },
    {
      key: "d",
      header: "Ngày",
      sortable: true,
      value: (r) => r.date,
      cell: (r) => formatDate(r.date),
    },
    {
      key: "s",
      header: "Phản hồi",
      cell: (r) => (
        <StatusBadge
          tone={r.reply ? "success" : "warning"}
          label={r.reply ? "Đã phản hồi" : "Chưa phản hồi"}
        />
      ),
    },
    {
      key: "a",
      header: "",
      cell: (r) => (
        <TextLink to="/trainer/reviews/$id" params={{ id: r.id }}>
          Chi tiết
        </TextLink>
      ),
    },
  ];

  return (
    <OPage area="trainer" title="Đánh giá về tôi">
      <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
        <Panel>
          <p className="font-display text-5xl font-bold text-white">
            {avg.toFixed(1).replace(".", ",")}
          </p>
          <div className="mt-1">
            <Stars value={avg} size={18} />
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            {REVIEWS.length} đánh giá gần đây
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
                      style={{ width: `${(n / REVIEWS.length) * 100}%` }}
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
          searchPlaceholder="Tìm theo học viên, nội dung..."
          filters={[
            {
              key: "rp",
              label: "Phản hồi",
              options: [
                { label: "Chưa phản hồi", value: "0" },
                { label: "Đã phản hồi", value: "1" },
              ],
              match: (r, v) => String(Number(!!r.reply)) === v,
            },
          ]}
        />
      </div>
    </OPage>
  );
}
