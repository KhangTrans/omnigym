"use client";

import React from "react";
import { toast } from "@/lib/toast";

import { ButtonLink, OPage, Panel, Timeline } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/lesson-plans/[id]/versions)
import { PLAN_VERSIONS, findPlan } from "@/lib/mock/trainer";

export function TrainerPlanVersions() {
  const id = useId();
  const p = findPlan(id);

  return (
    <OPage
      area="trainer"
      title="Lịch sử phiên bản giáo án"
      parent={{ label: p.name, to: `/trainer/lesson-plans/${p.id}` }}
    >
      <Panel>
        <Timeline
          items={PLAN_VERSIONS.map((v, i) => ({
            title: `Phiên bản ${v.version} — ${v.status}`,
            time: v.date,
            tone: i === 0 ? "success" : "neutral",
            description: `${v.note} (${v.author})`,
          }))}
        />
        <div className="mt-6 flex gap-2">
          <Button
            variant="outline"
            onClick={() => toast.success("Đã khôi phục v2 thành bản nháp mới.")}
          >
            Khôi phục phiên bản 2
          </Button>
          <ButtonLink to="/trainer/lesson-plans/$id/edit" params={{ id: p.id }}>
            Tạo phiên bản mới
          </ButtonLink>
        </div>
      </Panel>
    </OPage>
  );
}
