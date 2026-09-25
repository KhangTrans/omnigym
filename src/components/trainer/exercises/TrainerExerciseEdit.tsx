"use client";

import React from "react";
import { toast } from "@/lib/toast";

import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/exercises/[id])
import { findExercise } from "@/lib/mock/trainer";

const EX = { label: "Bài tập", to: "/trainer/exercises" };

export function TrainerExerciseEdit() {
  const id = useId();
  const e = findExercise(id ?? "e6");

  return (
    <OPage
      area="trainer"
      title="Cập nhật bài tập tùy chỉnh"
      parent={EX}
      description={e.name}
    >
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(ev) => {
          ev.preventDefault();
          toast.success("Đã cập nhật bài tập.");
        }}
      >
        <Panel title="Thông tin bài tập" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tên bài tập">
              <Input required defaultValue={e?.name} />
            </Field>
            <Field label="Nhóm cơ chính">
              <Input defaultValue={e?.muscle} />
            </Field>
            <Field label="Dụng cụ">
              <Input defaultValue={e?.equipment} />
            </Field>
            <Field label="Mức độ">
              <select
                defaultValue={e?.level}
                className="h-9 w-full rounded-md border border-zinc-800 bg-[#070b13] px-3 text-xs text-zinc-200"
              >
                {["Cơ bản", "Trung bình", "Nâng cao"].map((l) => (
                  <option key={l} className="bg-[#0c1424]">
                    {l}
                  </option>
                ))}
              </select>
            </Field>
          </div>
          <div className="mt-4 space-y-4">
            <Field label="Các bước thực hiện" hint="Mỗi dòng là một bước.">
              <Textarea rows={5} defaultValue={e?.steps.join("\n")} />
            </Field>
            <Field label="Lưu ý an toàn">
              <Textarea rows={3} defaultValue={e?.tips} />
            </Field>
          </div>
        </Panel>
        <Panel title="Video minh hoạ">
          <Field label="Đường dẫn video">
            <Input placeholder="https://..." />
          </Field>
          <p className="mt-3 text-xs text-zinc-400">
            Bài tập tuỳ chỉnh chỉ hiển thị cho học viên của bạn.
          </p>
          <div className="mt-6 flex gap-2">
            <ButtonLink variant="outline" to="/trainer/exercises">
              Huỷ
            </ButtonLink>
            <Button type="submit">Lưu bài tập</Button>
          </div>
        </Panel>
      </form>
    </OPage>
  );
}
