"use client";

import React from "react";
import { toast } from "@/lib/toast";

import {
  OPage,
  Panel,
  ReplyPanel,
  Stars,
} from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/reviews/[id])
import { findReview } from "@/lib/mock/trainer";

export function TrainerReviewDetail() {
  const id = useId();
  const r = findReview(id);

  return (
    <OPage
      area="trainer"
      title="Chi tiết và phản hồi đánh giá"
      parent={{ label: "Đánh giá", to: "/trainer/reviews" }}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title={r.customer} action={<Stars value={r.rating} />}>
          <p className="text-sm leading-relaxed text-zinc-200">“{r.content}”</p>
          <p className="mt-3 text-xs text-zinc-400">
            {formatDate(r.date)} · {r.session}
          </p>
          <div className="mt-4 pt-2">
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm">
                  Báo cáo đánh giá không phù hợp
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Báo cáo đánh giá</DialogTitle>
                </DialogHeader>
                <Textarea placeholder="Lý do báo cáo..." />
                <Button
                  onClick={() => toast.success("Đã gửi báo cáo tới quản lý.")}
                >
                  Gửi báo cáo
                </Button>
              </DialogContent>
            </Dialog>
          </div>
        </Panel>
        <ReplyPanel existing={r.reply} />
      </div>
    </OPage>
  );
}
