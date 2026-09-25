"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { OPage, Panel } from "@/components/ops/kit";
import { ProgressBar } from "@/components/customer/common";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/lesson-plans/[id]/milestones)
import { MILESTONES, findPlan } from "@/lib/mock/trainer";

export function TrainerMilestones() {
  const id = useId();
  const p = findPlan(id);
  const [notes, setNotes] = useState<Record<string, string>>({});

  return (
    <OPage
      area="trainer"
      title="Đánh giá cột mốc"
      parent={{ label: p.name, to: `/trainer/lesson-plans/${p.id}` }}
    >
      <Panel>
        <p className="text-xs text-zinc-400">
          Đã đạt {MILESTONES.filter((m) => m.done).length}/{MILESTONES.length} cột
          mốc
        </p>
        <ProgressBar
          value={
            (MILESTONES.filter((m) => m.done).length / MILESTONES.length) * 100
          }
          className="mt-2"
        />
      </Panel>

      <div className="space-y-4">
        {MILESTONES.map((m) => (
          <div
            key={m.id}
            className="card-surface grid gap-4 p-5 md:grid-cols-[1fr_1fr_1.4fr] bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl"
          >
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={m.done ? "completed" : "processing"}
                  label={m.done ? "Đã đạt" : "Đang tiến hành"}
                />
              </div>
              <p className="mt-2 font-bold text-white text-sm">{m.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs">
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500">
                  Mục tiêu
                </p>
                <p className="font-bold text-white text-sm">{m.target}</p>
              </div>
              <div>
                <p className="text-[10px] uppercase font-bold text-zinc-500">
                  Thực tế
                </p>
                <p className="font-bold text-white text-sm">{m.actual}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Textarea
                rows={2}
                placeholder="Nhận xét của HLV..."
                value={notes[m.id] ?? ""}
                onChange={(e) =>
                  setNotes((n) => ({ ...n, [m.id]: e.target.value }))
                }
              />
              <Button
                variant="outline"
                onClick={() => toast.success("Đã lưu nhận xét cột mốc.")}
              >
                Lưu
              </Button>
            </div>
          </div>
        ))}
      </div>
    </OPage>
  );
}
