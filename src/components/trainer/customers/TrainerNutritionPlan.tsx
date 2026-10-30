"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "../useId";

export function TrainerNutritionPlan() {
  const id = useId();
  const [kcal, setKcal] = useState(1650);
  const [macro, setMacro] = useState({ p: 30, c: 45, f: 25 });

  const grams = {
    p: Math.round((kcal * macro.p) / 100 / 4),
    c: Math.round((kcal * macro.c) / 100 / 4),
    f: Math.round((kcal * macro.f) / 100 / 9),
  };

  const meals = [
    ["Breakfast 07:00", "50g rolled oats, 2 hard-boiled eggs, 1 banana"],
    ["Lunch 12:00", "150g brown rice, 150g grilled chicken breast, steamed greens"],
    ["Snack 15:30", "Greek yogurt, 1 handful of mixed nuts"],
    ["Dinner 19:00", "120g grilled salmon, 150g sweet potato, mixed green salad"],
  ];

  return (
    <OPage
      area="trainer"
      title="Nutrition Plan"
      parent={{ label: "Client Profile", to: `/trainer/customers/${id}` }}
    >
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (macro.p + macro.c + macro.f !== 100)
            return void toast.error(
              "Total protein, carb, and fat percentages must equal 100%."
            );
          toast.success("Nutrition plan saved and sent to client.");
        }}
      >
        <Panel title="Energy Targets">
          <Field label="Daily Calories (kcal)">
            <Input
              type="number"
              value={kcal}
              onChange={(e) => setKcal(Number(e.target.value))}
            />
          </Field>
          <div className="mt-4 grid grid-cols-3 gap-2">
            {(["p", "c", "f"] as const).map((k) => (
              <Field
                key={k}
                label={{ p: "Protein %", c: "Carbs %", f: "Fat %" }[k]}
              >
                <Input
                  type="number"
                  value={macro[k]}
                  onChange={(e) =>
                    setMacro((m) => ({ ...m, [k]: Number(e.target.value) }))
                  }
                />
              </Field>
            ))}
          </div>
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            <div className="rounded-xl bg-emerald-500/10 p-3 border border-emerald-500/20">
              <p className="font-bold text-emerald-400 text-sm">{grams.p} g</p>
              <p className="text-[10px] text-zinc-400 uppercase font-semibold">
                Protein
              </p>
            </div>
            <div className="rounded-xl bg-cyan-500/10 p-3 border border-cyan-500/20">
              <p className="font-bold text-cyan-400 text-sm">{grams.c} g</p>
              <p className="text-[10px] text-zinc-400 uppercase font-semibold">
                Carbs
              </p>
            </div>
            <div className="rounded-xl bg-amber-500/10 p-3 border border-amber-500/20">
              <p className="font-bold text-amber-400 text-sm">{grams.f} g</p>
              <p className="text-[10px] text-zinc-400 uppercase font-semibold">
                Fat
              </p>
            </div>
          </div>
          <Field label="Water Intake (L/day)">
            <Input type="number" defaultValue={2.5} step={0.5} />
          </Field>
        </Panel>

        <Panel title="Sample Meal Plan" className="lg:col-span-2">
          <div className="space-y-3">
            {meals.map(([t, d]) => (
              <Field key={t} label={t!}>
                <Textarea rows={2} defaultValue={d!} />
              </Field>
            ))}
          </div>
          <Field label="Client Notes & Guidelines">
            <Textarea
              rows={2}
              defaultValue="Limit fried food and sugary drinks. Consume pre-workout meal 60–90 minutes before training."
            />
          </Field>
          <div className="mt-4 flex justify-end">
            <Button type="submit">Save and Send to Client</Button>
          </div>
        </Panel>
      </form>
    </OPage>
  );
}
