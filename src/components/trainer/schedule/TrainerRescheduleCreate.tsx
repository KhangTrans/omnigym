"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/reschedule/create)
import { SESSIONS, findCustomer } from "@/lib/mock/trainer";

export function TrainerRescheduleCreate() {
  const upcoming = SESSIONS.filter((s) => s.status === "scheduled");
  const [sel, setSel] = useState(upcoming[0]?.id || "");

  return (
    <OPage
      area="trainer"
      title="Gửi yêu cầu đổi lịch"
      parent={{ label: "Yêu cầu đổi lịch", to: "/trainer/reschedule/requests" }}
    >
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Đã gửi yêu cầu. Học viên sẽ nhận thông báo để đồng ý.");
        }}
      >
        <Panel title="Chọn buổi cần đổi" className="lg:col-span-2">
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
        <Panel title="Thời gian đề xuất">
          <div className="space-y-4">
            <Field label="Ngày mới">
              <Input type="date" defaultValue="2026-09-28" />
            </Field>
            <Field label="Giờ bắt đầu">
              <Input type="time" defaultValue="18:00" />
            </Field>
            <Field label="Lý do">
              <Textarea
                rows={3}
                defaultValue="HLV tham gia khoá đào tạo nội bộ."
              />
            </Field>
            <Button type="submit" className="w-full">
              Gửi yêu cầu
            </Button>
          </div>
        </Panel>
      </form>
    </OPage>
  );
}
