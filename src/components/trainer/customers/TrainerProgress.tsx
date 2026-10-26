"use client";

import React from "react";
import { Avatar, Grid, OPage, Panel, TextLink } from "@/components/ops/kit";
import { ProgressBar } from "@/components/customer/common";
import { SimpleBarChart } from "@/components/shared/charts";
import { StatusBadge } from "@/components/shared/StatusBadge";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/progress)
import { CUSTOMERS } from "@/lib/mock/trainer";

const kg = (n: number) => `${n.toFixed(1).replace(".", ",")} kg`;

export function TrainerProgress() {
  return (
    <OPage area="trainer" title="Tiến độ tập luyện của học viên">
      <Grid cols={3}>
        {CUSTOMERS.map((c) => {
          const diff = c.weight - c.startWeight;
          const pct = (c.sessionsDone / c.sessionsTotal) * 100;
          return (
            <div
              key={c.id}
              className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl"
            >
              <div className="flex items-center gap-3">
                <Avatar name={c.name} />
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-white text-sm truncate">
                    {c.name}
                  </p>
                  <p className="text-xs text-zinc-400">{c.goal}</p>
                </div>
                <StatusBadge
                  status={c.status}
                  label={c.status === "warning" ? "Chững tiến độ" : undefined}
                />
              </div>
              <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs tabular-nums">
                <div className="bg-[#090d14] p-2 rounded-lg border border-white/[0.08]">
                  <p className="text-zinc-500 text-[10px] font-medium">
                    Cân nặng
                  </p>
                  <p className="font-semibold text-white text-sm mt-0.5">{kg(c.weight)}</p>
                </div>
                <div className="bg-[#090d14] p-2 rounded-lg border border-white/[0.08]">
                  <p className="text-zinc-500 text-[10px] font-medium">
                    Thay đổi
                  </p>
                  <p className="font-semibold text-white text-sm mt-0.5">
                    {diff > 0 ? "+" : ""}
                    {kg(diff)}
                  </p>
                </div>
                <div className="bg-[#090d14] p-2 rounded-lg border border-white/[0.08]">
                  <p className="text-zinc-500 text-[10px] font-medium">
                    Mỡ
                  </p>
                  <p className="font-semibold text-white text-sm mt-0.5">
                    {String(c.bodyFat).replace(".", ",")}%
                  </p>
                </div>
              </div>
              <p className="mt-4 text-xs text-zinc-400 tabular-nums">
                Buổi tập {c.sessionsDone}/{c.sessionsTotal}
              </p>
              <ProgressBar value={pct} className="mt-1" />
              <div className="mt-3">
                <TextLink to="/trainer/customers/$id" params={{ id: c.id }}>
                  Xem chi tiết
                </TextLink>
              </div>
            </div>
          );
        })}
      </Grid>
      <Panel title="Số buổi hoàn thành theo học viên">
        <SimpleBarChart
          data={CUSTOMERS.map((c) => ({
            name: c.name.split(" ").pop()!,
            done: c.sessionsDone,
            left: c.sessionsTotal - c.sessionsDone,
          }))}
          xKey="name"
          series={[
            { key: "done", name: "Đã tập" },
            { key: "left", name: "Còn lại", color: "#06b6d4" },
          ]}
        />
      </Panel>
    </OPage>
  );
}
