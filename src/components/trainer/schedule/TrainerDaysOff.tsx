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
    "Thứ 2",
    "Thứ 3",
    "Thứ 4",
    "Thứ 5",
    "Thứ 6",
    "Thứ 7",
    "Chủ nhật",
  ];
  const [off, setOff] = useState<string[]>(["Chủ nhật"]);

  // Dữ liệu mẫu (sau này thay bằng API: /api/trainer/days-off)
  const history = [
    {
      date: "02/10/2026",
      reason: "Tham gia khoá đào tạo dinh dưỡng",
      status: "pending",
    },
    { date: "15/08/2026", reason: "Việc gia đình", status: "approved" },
    { date: "01/07/2026", reason: "Khám sức khoẻ định kỳ", status: "approved" },
  ];

  return (
    <OPage
      area="trainer"
      title="Đăng ký ngày nghỉ"
      description="Chọn ngày nghỉ cố định hằng tuần hoặc gửi đơn nghỉ theo ngày cụ thể."
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Ngày nghỉ cố định trong tuần">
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
            Đã chọn:{" "}
            <span className="text-white font-semibold">
              {off.join(", ") || "Không có"}
            </span>
            . Học viên sẽ không đặt được lịch vào các ngày này.
          </p>
          <Button
            className="mt-4"
            onClick={() => toast.success("Đã lưu ngày nghỉ cố định.")}
          >
            Lưu lịch nghỉ tuần
          </Button>
        </Panel>

        <Panel title="Gửi đơn nghỉ theo ngày">
          <form
            className="space-y-4"
            onSubmit={(e) => {
              e.preventDefault();
              toast.success(
                "Đã gửi đơn nghỉ. Các buổi bị ảnh hưởng sẽ được đề xuất đổi lịch."
              );
            }}
          >
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Từ ngày">
                <Input type="date" defaultValue="2026-10-02" />
              </Field>
              <Field label="Đến ngày">
                <Input type="date" defaultValue="2026-10-02" />
              </Field>
            </div>
            <Field label="Lý do">
              <Textarea rows={3} placeholder="VD: tham gia khoá đào tạo" />
            </Field>
            <div className="rounded-xl border border-amber-500/30 bg-amber-500/5 p-3 text-xs text-amber-300">
              Ngày 02/10 có 3 buổi đã đặt, hệ thống sẽ gửi yêu cầu đổi lịch cho học viên.
            </div>
            <Button type="submit">Gửi đơn</Button>
          </form>
        </Panel>
      </div>

      <Panel title="Lịch sử đơn nghỉ">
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
