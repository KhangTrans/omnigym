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

import { findReview } from "@/lib/mock/trainer";

export function TrainerReviewDetail() {
  const id = useId();
  const r = findReview(id);

  return (
    <OPage
      area="trainer"
      title="Review Details & Reply"
      parent={{ label: "Reviews", to: "/trainer/reviews" }}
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
                  Report Inappropriate Review
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Report Review</DialogTitle>
                </DialogHeader>
                <Textarea placeholder="Reason for reporting this review..." />
                <Button
                  onClick={() => toast.success("Report submitted to gym management.")}
                >
                  Submit Report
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
