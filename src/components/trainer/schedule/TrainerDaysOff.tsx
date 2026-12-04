"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { getGymYMD } from "@/lib/format";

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
  const [history, setHistory] = useState<{ id: string; date: string; reason: string; status: string }[]>([]);
  const todayStr = getGymYMD(new Date());
  const [fromDate, setFromDate] = useState<string>(todayStr);
  const [toDate, setToDate] = useState<string>(todayStr);
  const [leaveReason, setLeaveReason] = useState<string>("");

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
              if (!leaveReason.trim()) {
                toast.error("Please provide a reason for the leave request.");
                return;
              }
              setHistory((prev) => [
                {
                  id: `leave-${Date.now()}`,
                  date: fromDate === toDate ? fromDate : `${fromDate} to ${toDate}`,
                  reason: leaveReason.trim(),
                  status: "pending",
                },
                ...prev,
              ]);
              setLeaveReason("");
              toast.success(
                "Leave request submitted. Affected sessions will be prompted for rescheduling."
              );
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="From Date">
                <Input
                  type="date"
                  value={fromDate}
                  onChange={(e) => setFromDate(e.target.value)}
                />
              </Field>
              <Field label="To Date">
                <Input
                  type="date"
                  value={toDate}
                  onChange={(e) => setToDate(e.target.value)}
                />
              </Field>
            </div>
            <Field label="Reason">
              <Textarea
                rows={3}
                placeholder="e.g., attending certification course"
                value={leaveReason}
                onChange={(e) => setLeaveReason(e.target.value)}
              />
            </Field>
            <Button type="submit">Submit Request</Button>
          </form>
        </Panel>
      </div>

      <Panel title="Leave Request History">
        {history.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-500">
            No leave requests submitted yet.
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/40">
            {history.map((h) => (
              <li
                key={h.id || h.date}
                className="flex flex-wrap items-center justify-between gap-2 py-3 text-xs"
              >
                <span className="font-semibold text-white">{h.date}</span>
                <span className="flex-1 text-zinc-400 sm:px-4">{h.reason}</span>
                <StatusBadge status={h.status} />
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </OPage>
  );
}
