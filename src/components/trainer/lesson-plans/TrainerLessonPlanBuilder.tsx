"use client";

import React, { useState } from "react";
import { ArrowDown, ArrowUp, Plus, Trash2 } from "lucide-react";
import { toast } from "@/lib/toast";

import { ButtonLink, Field, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

// Data Source: Dữ liệu mẫu (sau này thay bằng API bài tập và học viên)
import {
  CUSTOMERS,
  EXERCISES,
  findExercise,
  type LessonPlan,
  type PlanDay,
} from "@/lib/mock/trainer";

export function PlanBuilder({
  initial,
  mode,
}: {
  initial?: LessonPlan;
  mode: "create" | "edit";
}) {
  const [days, setDays] = useState<PlanDay[]>(
    initial?.days ?? [{ day: "Thứ 2", title: "Buổi 1", items: [] }]
  );
  const [active, setActive] = useState(0);
  const [q, setQ] = useState("");

  const update = (fn: (d: PlanDay) => PlanDay) =>
    setDays((ds) => ds.map((d, i) => (i === active ? fn(d) : d)));

  const day = days[active] || days[0] || { day: "Buổi 1", title: "", items: [] };

  const move = (i: number, dir: -1 | 1) =>
    update((d) => {
      const items = [...d.items];
      const j = i + dir;
      if (j < 0 || j >= items.length) return d;
      [items[i], items[j]] = [items[j]!, items[i]!];
      return { ...d, items };
    });

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (!days.some((d) => d.items.length))
          return void toast.error("Giáo án cần ít nhất một bài tập.");
        toast.success(
          mode === "create"
            ? "Đã lưu bản nháp giáo án."
            : "Đã lưu thành phiên bản mới."
        );
      }}
    >
      <Panel title="Thông tin chung">
        <div className="grid gap-4 md:grid-cols-4">
          <Field label="Tên giáo án">
            <Input
              defaultValue={initial?.name}
              placeholder="VD: Giảm mỡ 8 tuần"
              required
            />
          </Field>
          <Field label="Học viên">
            <select
              defaultValue={initial?.customerId}
              className="h-9 w-full rounded-md border border-zinc-800 bg-[#070b13] px-3 text-xs text-zinc-200"
            >
              {CUSTOMERS.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#0c1424]">
                  {c.name}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Mục tiêu">
            <Input defaultValue={initial?.goal} placeholder="VD: giảm 4 kg" />
          </Field>
          <Field label="Số tuần">
            <Input type="number" defaultValue={initial?.weeks ?? 8} />
          </Field>
        </div>
      </Panel>

      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <Panel
          title="Các buổi trong tuần"
          action={
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => {
                setDays((d) => [
                  ...d,
                  { day: `Buổi ${d.length + 1}`, title: "Buổi mới", items: [] },
                ]);
                setActive(days.length);
              }}
            >
              <Plus className="size-4" /> Thêm buổi
            </Button>
          }
        >
          <div className="mb-4 flex flex-wrap gap-2">
            {days.map((d, i) => (
              <button
                type="button"
                key={i}
                onClick={() => setActive(i)}
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  i === active
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-700"
                )}
              >
                {d.day}
              </button>
            ))}
          </div>

          <div className="mb-4 grid gap-3 sm:grid-cols-2">
            <Field label="Ngày">
              <Input
                value={day.day}
                onChange={(e) =>
                  update((d) => ({ ...d, day: e.target.value }))
                }
              />
            </Field>
            <Field label="Chủ đề buổi">
              <Input
                value={day.title}
                onChange={(e) =>
                  update((d) => ({ ...d, title: e.target.value }))
                }
              />
            </Field>
          </div>

          {day.items.length === 0 ? (
            <p className="rounded-xl border border-dashed border-zinc-800 p-6 text-center text-xs text-zinc-400">
              Chưa có bài tập. Chọn từ thư viện bên phải.
            </p>
          ) : (
            <ul className="space-y-2">
              {day.items.map((it, i) => (
                <li
                  key={i}
                  className="grid grid-cols-2 items-end gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-3 sm:grid-cols-[1fr_70px_90px_100px_auto]"
                >
                  <p className="col-span-2 text-xs font-bold text-white sm:col-span-1">
                    {findExercise(it.exerciseId).name}
                  </p>
                  <Field label="Hiệp">
                    <Input
                      type="number"
                      value={it.sets}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          items: d.items.map((x, j) =>
                            j === i
                              ? { ...x, sets: Number(e.target.value) }
                              : x
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Lần lặp">
                    <Input
                      value={it.reps}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          items: d.items.map((x, j) =>
                            j === i ? { ...x, reps: e.target.value } : x
                          ),
                        }))
                      }
                    />
                  </Field>
                  <Field label="Nghỉ">
                    <Input
                      value={it.rest}
                      onChange={(e) =>
                        update((d) => ({
                          ...d,
                          items: d.items.map((x, j) =>
                            j === i ? { ...x, rest: e.target.value } : x
                          ),
                        }))
                      }
                    />
                  </Field>
                  <div className="flex gap-1">
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Lên"
                      onClick={() => move(i, -1)}
                    >
                      <ArrowUp className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Xuống"
                      onClick={() => move(i, 1)}
                    >
                      <ArrowDown className="size-4" />
                    </Button>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Xoá"
                      onClick={() =>
                        update((d) => ({
                          ...d,
                          items: d.items.filter((_, j) => j !== i),
                        }))
                      }
                    >
                      <Trash2 className="size-4 text-rose-400" />
                    </Button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Bộ chọn bài tập">
          <Input
            placeholder="Tìm bài tập, nhóm cơ..."
            value={q}
            onChange={(e) => setQ(e.target.value)}
          />
          <ul className="mt-3 max-h-[420px] space-y-2 overflow-y-auto">
            {EXERCISES.filter((e) =>
              (e.name + e.muscle).toLowerCase().includes(q.toLowerCase())
            ).map((e) => (
              <li
                key={e.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-zinc-800/80 bg-zinc-900/30 p-2.5"
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-bold text-white">
                    {e.name}
                  </p>
                  <p className="text-[10px] text-zinc-400">{e.muscle}</p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    update((d) => ({
                      ...d,
                      items: [
                        ...d.items,
                        {
                          exerciseId: e.id,
                          sets: 3,
                          reps: "10",
                          rest: "60 giây",
                        },
                      ],
                    }))
                  }
                >
                  <Plus className="size-4" />
                </Button>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <div className="flex justify-end gap-2">
        <ButtonLink variant="outline" to="/trainer/lesson-plans">
          Huỷ
        </ButtonLink>
        <Button type="submit">
          {mode === "create" ? "Lưu bản nháp" : "Lưu phiên bản mới"}
        </Button>
      </div>
    </form>
  );
}
