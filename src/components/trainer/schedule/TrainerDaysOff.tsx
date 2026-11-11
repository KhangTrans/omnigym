"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

export function TrainerDaysOff() {
  const week = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
    "Sunday",
  ];
  const [off, setOff] = useState<string[]>(["Sunday"]);

  // Mock data (replace with API: /api/trainer/days-off)
  const history = [
    {
      date: "10/02/2026",
      reason: "Attending sports nutrition workshop",
      status: "pending",
    },
    { date: "08/15/2026", reason: "Family matter", status: "approved" },
    { date: "07/01/2026", reason: "Annual medical check-up", status: "approved" },
  ];

  return (
    <OPage
      area="trainer"
      title="Day-off Registration"
      description="Set recurring weekly days off or submit leave requests for specific dates."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Recurring Weekly Days Off">
          <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
            {week.map((d) => (
              <button
                key={d}
                type="button"
                onClick={() =>
                  setOff((x) =>
                    x.includes(d) ? x.filter((y) => y !== d) : [...x, d]
                  )
                }
                className={cn(
                  "rounded-xl border px-2 py-4 text-xs font-bold transition-all cursor-pointer",
                  off.includes(d)
                    ? "border-emerald-500 bg-emerald-500/15 text-emerald-400"
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-700"
                )}
              >
                {d}
              </button>
            ))}
          </div>
          <p className="mt-3 text-xs text-zinc-400">
            Selected:{" "}
            <span className="text-white font-semibold">
              {off.join(", ") || "None"}
            </span>
            . Clients will not be able to book sessions on these days.
          </p>
          <Button
            className="mt-4"
            onClick={() => toast.success("Recurring days off saved.")}
          >
            Save Weekly Schedule
          </Button>
        </Panel>

        <Panel title="Submit Leave Request">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success(
                "Leave request submitted. Affected sessions will be prompted for rescheduling."
              );
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="From Date">
                <Input type="date" defaultValue="2026-10-02" />
              </Field>
              <Field label="To Date">
                <Input type="date" defaultValue="2026-10-02" />
              </Field>
            </div>
            <Field label="Reason">
              <Textarea rows={3} placeholder="e.g., attending certification course" />
            </Field>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-300">
              There are 3 sessions scheduled on 10/02. The system will send reschedule requests to clients.
            </div>
            <Button type="submit">Submit Request</Button>
          </form>
        </Panel>
      </div>

      <Panel title="Leave Request History">
        <ul className="divide-y divide-zinc-800/40">
          {history.map((h) => (
            <li
              key={h.date}
              className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
            >
              <span className="font-semibold text-white">{h.date}</span>
              <span className="flex-1 text-zinc-400 sm:px-4">{h.reason}</span>
              <StatusBadge status={h.status} />
            </li>
          ))}
        </ul>
      </Panel>
    </OPage>
  );
}
