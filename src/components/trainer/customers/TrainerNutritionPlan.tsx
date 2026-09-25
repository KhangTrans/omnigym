"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/customers/[id]/nutrition)
import { findCustomer } from "@/lib/mock/trainer";

export function TrainerNutritionPlan() {
  const id = useId();
  const c = findCustomer(id);
  const [kcal, setKcal] = useState(1650);
  const [macro, setMacro] = useState({ p: 30, c: 45, f: 25 });

  const grams = {
    p: Math.round((kcal * macro.p) / 100 / 4),
    c: Math.round((kcal * macro.c) / 100 / 4),
    f: Math.round((kcal * macro.f) / 100 / 9),
  };

  const meals = [
    ["Bữa sáng 07:00", "Yến mạch 50 g, 2 trứng luộc, 1 quả chuối"],
    ["Bữa trưa 12:00", "Cơm gạo lứt 150 g, ức gà 150 g, rau luộc"],
    ["Bữa phụ 15:30", "Sữa chua Hy Lạp, 1 nắm hạt"],
    ["Bữa tối 19:00", "Cá hồi 120 g, khoai lang 150 g, salad"],
  ];

  return (
    <OPage
      area="trainer"
      title="Kế hoạch dinh dưỡng"
      parent={{ label: c.name, to: `/trainer/customers/${c.id}` }}
    >
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          if (macro.p + macro.c + macro.f !== 100)
            return void toast.error(
              "Tổng tỷ lệ đạm, tinh bột, chất béo phải bằng 100%."
            );
          toast.success("Đã lưu và gửi kế hoạch dinh dưỡng.");
        }}
      >
        <Panel title="Mục tiêu năng lượng">
          <Field label="Calo mỗi ngày (kcal)">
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
                label={{ p: "Đạm %", c: "Tinh bột %", f: "Béo %" }[k]}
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
                Đạm
              </p>
            </div>
            <div className="rounded-xl bg-cyan-500/10 p-3 border border-cyan-500/20">
              <p className="font-bold text-cyan-400 text-sm">{grams.c} g</p>
              <p className="text-[10px] text-zinc-400 uppercase font-semibold">
                Tinh bột
              </p>
            </div>
            <div className="rounded-xl bg-amber-500/10 p-3 border border-amber-500/20">
              <p className="font-bold text-amber-400 text-sm">{grams.f} g</p>
              <p className="text-[10px] text-zinc-400 uppercase font-semibold">
                Chất béo
              </p>
            </div>
          </div>
          <Field label="Nước uống (lít/ngày)">
            <Input type="number" defaultValue={2.5} step={0.5} />
          </Field>
        </Panel>

        <Panel title="Thực đơn mẫu" className="lg:col-span-2">
          <div className="space-y-3">
            {meals.map(([t, d]) => (
              <Field key={t} label={t!}>
                <Textarea rows={2} defaultValue={d!} />
              </Field>
            ))}
          </div>
          <Field label="Ghi chú cho học viên">
            <Textarea
              rows={2}
              defaultValue="Hạn chế đồ chiên, nước ngọt. Ăn trước tập 60–90 phút."
            />
          </Field>
          <div className="mt-4 flex justify-end">
            <Button type="submit">Lưu và gửi học viên</Button>
          </div>
        </Panel>
      </form>
    </OPage>
  );
}
