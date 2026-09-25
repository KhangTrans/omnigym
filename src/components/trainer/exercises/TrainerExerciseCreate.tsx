"use client";

import React from "react";
import { toast } from "@/lib/toast";

import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

const EX = { label: "Bài tập", to: "/trainer/exercises" };

export function TrainerExerciseCreate() {
  return (
    <OPage area="trainer" title="Tạo bài tập tùy chỉnh" parent={EX}>
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(ev) => {
          ev.preventDefault();
          toast.success("Đã tạo bài tập tuỳ chỉnh.");
        }}
      >
        <Panel title="Thông tin bài tập" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tên bài tập">
              <Input required placeholder="VD: Hip thrust với ghế" />
            </Field>
            <Field label="Nhóm cơ chính">
              <Input placeholder="VD: Mông, đùi sau" />
            </Field>
            <Field label="Dụng cụ">
              <Input placeholder="VD: Tạ đòn, ghế băng" />
            </Field>
            <Field label="Mức độ">
              <select className="h-9 w-full rounded-md border border-zinc-800 bg-[#070b13] px-3 text-xs text-zinc-200">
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
              <Textarea rows={5} placeholder="Bước 1: ...&#10;Bước 2: ..." />
            </Field>
            <Field label="Lưu ý an toàn">
              <Textarea rows={3} placeholder="Giữ lưng thẳng, không vung tạ..." />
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
