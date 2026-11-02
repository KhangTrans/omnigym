"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

// Mock data (replace with API: /api/trainer/reschedule/create)
import { SESSIONS, findCustomer } from "@/lib/mock/trainer";

export function TrainerRescheduleCreate() {
  const upcoming = SESSIONS.filter((s) => s.status === "scheduled");
  const [sel, setSel] = useState(upcoming[0]?.id || "");

  return (
    <OPage
      area="trainer"
      title="Submit Reschedule Request"
      parent={{ label: "Reschedule Requests", to: "/trainer/reschedule/requests" }}
    >
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Reschedule request submitted. The client will be notified to confirm.");
        }}
      >
        <Panel title="Select Session to Reschedule" className="lg:col-span-2">
          <div className="space-y-2">
            {upcoming.map((s) => (
              <label
                key={s.id}
                className={cn(
                  "flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition-colors",
                  sel === s.id
                    ? "border-emerald-500 bg-emerald-500/10"
                    : "border-zinc-800 hover:border-zinc-700"
                )}
              >
                <input
                  type="radio"
                  name="s"
                  checked={sel === s.id}
                  onChange={() => setSel(s.id)}
                  className="accent-emerald-500"
                />
                <span className="flex-1 text-xs">
                  <span className="font-bold text-white text-sm">
                    {findCustomer(s.customerId).name}
                  </span>{" "}
                  · {formatDate(s.date)} {s.start}–{s.end}
                  <br />
                  <span className="text-zinc-400">{s.focus}</span>
                </span>
              </label>
            ))}
          </div>
        </Panel>
        <Panel title="Proposed Schedule">
          <div className="space-y-4">
            <Field label="New Date">
              <Input type="date" defaultValue="2026-09-28" />
            </Field>
            <Field label="Start Time">
              <Input type="time" defaultValue="18:00" />
            </Field>
            <Field label="Reason">
              <Textarea
                rows={3}
                defaultValue="Trainer attending internal training workshop."
              />
            </Field>
            <Button type="submit" className="w-full">
              Submit Request
            </Button>
          </div>
        </Panel>
      </form>
    </OPage>
  );
}
