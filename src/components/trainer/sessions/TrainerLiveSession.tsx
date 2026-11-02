"use client";

import React, { useState, useEffect } from "react";
import { toast } from "@/lib/toast";

import { ButtonLink, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API live session)
import {
  LESSON_PLANS,
  findCustomer,
  findExercise,
  findSession,
} from "@/lib/mock/trainer";

type SetRow = { reps: number; weight: number; rpe: number; done: boolean };

export function TrainerLiveSession() {
  const id = useId();
  const s = findSession(id);
  const c = findCustomer(s.customerId);
  const plan =
    LESSON_PLANS.find((p) => p.customerId === c.id) ?? LESSON_PLANS[0]!;
  const items = plan.days[0]!.items;

  const [running, setRunning] = useState(false);
  const [sec, setSec] = useState(0);
  const [active, setActive] = useState(0);
  const [sets, setSets] = useState<SetRow[][]>(() =>
    items.map((it) =>
      Array.from({ length: it.sets }, () => ({
        reps: parseInt(it.reps) || 10,
        weight: 20,
        rpe: 7,
        done: false,
      }))
    )
  );

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => setSec((x) => x + 1), 1000);
    return () => clearInterval(t);
  }, [running]);

  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");
  const doneCount = sets.flat().filter((x) => x.done).length;
  const total = sets.flat().length;
  const volume = sets
    .flat()
    .filter((x) => x.done)
    .reduce((a, x) => a + x.reps * x.weight, 0);

  const upd = (i: number, j: number, patch: Partial<SetRow>) =>
    setSets((all) =>
      all.map((r, a) =>
        a === i ? r.map((x, b) => (b === j ? { ...x, ...patch } : x)) : r
      )
    );

  return (
    <OPage
      area="trainer"
      title={`Training in Progress: ${c.name}`}
      parent={{ label: "Training Schedule", to: "/trainer/calendar" }}
      actions={
        <div className="flex items-center gap-2">
          <Button
            variant={running ? "outline" : "default"}
            onClick={() => setRunning((r) => !r)}
          >
            {running ? "Pause" : "Start Timer"}
          </Button>
          <ButtonLink
            to="/trainer/sessions/$id/verify"
            params={{ id: s.id }}
          >
            End Session
          </ButtonLink>
        </div>
      }
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <Panel className="text-center">
          <p className="text-[10px] uppercase font-bold text-zinc-500">
            Elapsed Time
          </p>
          <p className="font-mono text-3xl font-bold text-white">
            {mm}:{ss}
          </p>
        </Panel>
        <Panel className="text-center">
          <p className="text-[10px] uppercase font-bold text-zinc-500">
            Set Progress
          </p>
          <p className="font-mono text-3xl font-bold text-emerald-400">
            {doneCount}/{total}
          </p>
        </Panel>
        <Panel className="text-center">
          <p className="text-[10px] uppercase font-bold text-zinc-500">
            Total Volume
          </p>
          <p className="font-mono text-3xl font-bold text-cyan-400">
            {volume.toLocaleString("en-US")} kg
          </p>
        </Panel>
        <Panel className="text-center">
          <p className="text-[10px] uppercase font-bold text-zinc-500">
            Current Exercise
          </p>
          <p className="text-sm font-bold text-white truncate">
            {findExercise(items[active]!.exerciseId).name}
          </p>
        </Panel>
      </div>

      <div className="grid gap-6 lg:grid-cols-[260px_1fr]">
        <Panel title="Exercise List">
          <ul className="space-y-1">
            {items.map((it, i) => {
              const e = findExercise(it.exerciseId);
              const allDone = sets[i]!.every((x) => x.done);
              return (
                <li key={i}>
                  <button
                    type="button"
                    onClick={() => setActive(i)}
                    className={cn(
                      "w-full text-left rounded-xl p-2.5 text-xs transition-colors flex items-center justify-between",
                      active === i
                        ? "bg-emerald-500/15 text-emerald-400 font-bold border border-emerald-500/30"
                        : "text-zinc-300 hover:bg-zinc-800/40"
                    )}
                  >
                    <span className="truncate">{e.name}</span>
                    {allDone ? (
                      <span className="text-emerald-400 font-bold">✓</span>
                    ) : (
                      <span className="text-[10px] text-zinc-500 font-mono">
                        {sets[i]!.filter((x) => x.done).length}/{it.sets}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel
          title={findExercise(items[active]!.exerciseId).name}
          action={
            <span className="text-xs text-zinc-400">
              Rest {items[active]!.rest} between sets
            </span>
          }
        >
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[520px] text-xs">
              <thead>
                <tr className="text-left text-zinc-400 border-b border-zinc-800/80">
                  <th className="p-2">Set</th>
                  <th className="p-2">Reps</th>
                  <th className="p-2">Weight (kg)</th>
                  <th className="p-2">RPE (1–10)</th>
                  <th className="p-2">Done</th>
                </tr>
              </thead>
              <tbody>
                {sets[active]!.map((x, j) => (
                  <tr
                    key={j}
                    className={cn(
                      "border-t border-zinc-800/60",
                      x.done && "bg-emerald-500/5"
                    )}
                  >
                    <td className="p-2 font-bold text-white">{j + 1}</td>
                    <td className="p-2">
                      <Input
                        type="number"
                        className="w-20"
                        value={x.reps}
                        onChange={(e) =>
                          upd(active, j, { reps: Number(e.target.value) })
                        }
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        type="number"
                        step="2.5"
                        className="w-24"
                        value={x.weight}
                        onChange={(e) =>
                          upd(active, j, { weight: Number(e.target.value) })
                        }
                      />
                    </td>
                    <td className="p-2">
                      <Input
                        type="number"
                        min={1}
                        max={10}
                        className="w-20"
                        value={x.rpe}
                        onChange={(e) =>
                          upd(active, j, { rpe: Number(e.target.value) })
                        }
                      />
                    </td>
                    <td className="p-2">
                      <Checkbox
                        checked={x.done}
                        onCheckedChange={(v) => {
                          upd(active, j, { done: !!v });
                          if (v)
                            toast.success(
                              `Set ${j + 1} completed — rest ${items[active]!.rest}`
                            );
                        }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="mt-3 text-[11px] text-zinc-400">
            RPE: Rate of Perceived Exertion (1-10), 10 means maximum effort with no reps in reserve.
          </p>
        </Panel>
      </div>
    </OPage>
  );
}
