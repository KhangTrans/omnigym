"use client";

import React, { useState } from "react";
import { Check } from "lucide-react";
import { toast } from "@/lib/toast";

import { InfoList, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/workout-plans/[id]/publish)
import { findCustomer, findPlan } from "@/lib/mock/trainer";

export function TrainerPlanPublish() {
  const id = useId();
  const p = findPlan(id);
  const c = findCustomer(p.customerId);
  const [done, setDone] = useState(false);

  const checks = [
    "Verified exercises are suitable for client injuries or limitations",
    "Workout volume increased by no more than 10% compared to previous version",
    "Added phase milestone notes and target objectives",
  ];

  return (
    <OPage
      area="trainer"
      title="Publish Workout Plan"
      parent={{ label: p.name, to: `/trainer/lesson-plans/${p.id}` }}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Summary" className="lg:col-span-2">
          <InfoList
            items={[
              { label: "Workout Plan", value: p.name },
              { label: "Client", value: c.name },
              {
                label: "Publish Version",
                value: `v${p.version + (p.status === "draft" ? 0 : 1)}`,
              },
              { label: "Sessions/Week", value: p.days.length },
              {
                label: "Total Exercises",
                value: p.days.reduce((s, d) => s + d.items.length, 0),
              },
              { label: "Effective Date", value: "2026-09-28" },
            ]}
          />
        </Panel>

        <Panel title="Publish Confirmation">
          {done ? (
            <div className="text-center py-6">
              <Check className="mx-auto size-10 text-emerald-400" />
              <p className="mt-2 font-bold text-white text-base">Published Successfully</p>
              <p className="text-xs text-zinc-400 mt-1">
                {c.name} has received notification of the new workout plan.
              </p>
            </div>
          ) : (
            <>
              {checks.map((t) => (
                <label
                  key={t}
                  className="mb-3 flex items-start gap-3 text-xs text-zinc-300"
                >
                  <Checkbox defaultChecked /> {t}
                </label>
              ))}
              <Dialog>
                <DialogTrigger asChild>
                  <Button className="mt-2 w-full">Publish Workout Plan</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Publish “{p.name}”?</DialogTitle>
                    <DialogDescription>
                      Client {c.name} will see this workout plan in their training journey.
                      Previous versions will be archived in history.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button
                      onClick={() => {
                        setDone(true);
                        toast.success("Workout plan published successfully.");
                      }}
                    >
                      Confirm & Publish
                    </Button>
                  </DialogFooter>
                </DialogContent>
              </Dialog>
            </>
          )}
        </Panel>
      </div>
    </OPage>
  );
}
