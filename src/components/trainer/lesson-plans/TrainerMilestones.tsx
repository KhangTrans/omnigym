"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { OPage, Panel } from "@/components/ops/kit";
import { ProgressBar } from "@/components/customer/common";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/workout-plans/[id]/milestones)
import { MILESTONES, findPlan } from "@/lib/mock/trainer";

export function TrainerMilestones() {
  const id = useId();
  const p = findPlan(id);
  const [notes, setNotes] = useState<Record<string, string>>({});

  return (
    <OPage
      area="trainer"
      title="Milestone Evaluation"
      parent={{ label: p.name, to: `/trainer/lesson-plans/${p.id}` }}
    >
      <Panel>
        <p className="text-xs text-zinc-400">
          Achieved {MILESTONES.filter((m) => m.done).length}/{MILESTONES.length} milestones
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
            className="card-surface grid gap-4 p-5 md:grid-cols-[1fr_1fr_1.4fr] bg-[#111622] border border-white/[0.08] rounded-xl"
          >
            <div>
              <div className="flex items-center gap-2">
                <StatusBadge
                  status={m.done ? "completed" : "processing"}
                  label={m.done ? "Achieved" : "In Progress"}
                />
              </div>
              <p className="mt-2 font-semibold text-white text-sm">{m.title}</p>
            </div>
            <div className="grid grid-cols-2 gap-2 text-xs tabular-nums">
              <div className="bg-[#090d14] p-2 rounded-lg border border-white/[0.08]">
                <p className="text-[10px] font-medium text-zinc-500">
                  Target
                </p>
                <p className="font-semibold text-white text-sm mt-0.5">{m.target}</p>
              </div>
              <div className="bg-[#090d14] p-2 rounded-lg border border-white/[0.08]">
                <p className="text-[10px] font-medium text-zinc-500">
                  Actual
                </p>
                <p className="font-semibold text-white text-sm mt-0.5">{m.actual}</p>
              </div>
            </div>
            <div className="flex gap-2">
              <Textarea
                rows={2}
                placeholder="Trainer notes & feedback..."
                value={notes[m.id] ?? ""}
                onChange={(e) =>
                  setNotes((n) => ({ ...n, [m.id]: e.target.value }))
                }
                className="bg-[#090d14] border-white/[0.08] text-xs"
              />
              <Button
                variant="outline"
                onClick={() => toast.success("Milestone notes saved successfully.")}
                className="border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg text-xs"
              >
                Save
              </Button>
            </div>
          </div>
        ))}
      </div>
    </OPage>
  );
}
