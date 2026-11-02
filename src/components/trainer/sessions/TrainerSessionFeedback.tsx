"use client";

import React from "react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/sessions/[id]/feedback)
import { findCustomer, findSession } from "@/lib/mock/trainer";

export function TrainerSessionFeedback() {
  const id = useId();
  const s = findSession(id);
  const c = findCustomer(s.customerId);

  return (
    <OPage
      area="trainer"
      title="Post-Session Feedback"
      parent={{ label: "Training Schedule", to: "/trainer/calendar" }}
      description={`${c.name} · ${formatDate(s.date)} · ${s.focus}`}
    >
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Feedback sent to client successfully.");
        }}
      >
        <Panel title="Session Assessment" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Technique & Form (1–10)">
              <Input type="number" defaultValue={8} />
            </Field>
            <Field label="Focus & Engagement (1–10)">
              <Input type="number" defaultValue={9} />
            </Field>
            <Field label="Endurance & Stamina (1–10)">
              <Input type="number" defaultValue={7} />
            </Field>
          </div>
          <div className="mt-4 space-y-4">
            <Field label="Strengths & Highlights">
              <Textarea
                rows={3}
                defaultValue="Maintained great neutral spine during squats, completed all 4 sets."
              />
            </Field>
            <Field label="Areas for Improvement">
              <Textarea
                rows={3}
                defaultValue="Control eccentric phase slower, exhale on concentric drive."
              />
            </Field>
            <Field label="Homework / Recovery">
              <Textarea
                rows={2}
                defaultValue="10 mins hip mobility daily, aim for 7,000 steps/day."
              />
            </Field>
          </div>
        </Panel>
        <Panel title="Next Session Adjustments">
          {[
            "Increase squat weight by +2.5 kg",
            "Maintain current training volume",
            "Add mobility & stretching drills",
            "Reduce HIIT conditioning intensity",
          ].map((t, i) => (
            <label
              key={t}
              className="mb-3 flex items-center gap-3 text-xs text-zinc-300"
            >
              <Checkbox defaultChecked={i === 0} /> {t}
            </label>
          ))}
          <Button type="submit" className="mt-4 w-full">
            Send Feedback
          </Button>
        </Panel>
      </form>
    </OPage>
  );
}
