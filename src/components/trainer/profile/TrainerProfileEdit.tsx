"use client";

import React, { useState } from "react";
import { toast } from "@/lib/toast";

import { useAuth } from "@/app/AuthProvider";
import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/profile/edit)
import { ME } from "@/lib/mock/trainer";

export function TrainerProfileEdit() {
  const { user } = useAuth();
  const displayName = user?.fullName || ME.name;
  const displayEmail = user?.email || ME.email;
  const displayPhone = user?.phone || user?.phoneNumber || ME.phone;

  const [specs, setSpecs] = useState([
    "Tăng cơ",
    "Giảm mỡ",
    "Phục hồi chấn thương nhẹ",
  ]);
  const all = [
    "Tăng cơ",
    "Giảm mỡ",
    "Phục hồi chấn thương nhẹ",
    "Cardio",
    "Yoga",
    "Người cao tuổi",
    "Sức mạnh",
  ];

  return (
    <OPage
      area="trainer"
      title="Cập nhật hồ sơ"
      parent={{ label: "Hồ sơ", to: "/trainer/profile" }}
    >
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success(
            "Đã lưu hồ sơ. Thay đổi chuyên môn sẽ được quản lý xem xét."
          );
        }}
      >
        <Panel title="Thông tin cá nhân" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Họ và tên">
              <Input defaultValue={displayName} />
            </Field>
            <Field label="Số điện thoại">
              <Input defaultValue={displayPhone} />
            </Field>
            <Field label="Email">
              <Input type="email" defaultValue={displayEmail} />
            </Field>
            <Field label="Số năm kinh nghiệm">
              <Input type="number" defaultValue={ME.experience} />
            </Field>
          </div>
          <div className="mt-4">
            <Field
              label="Giới thiệu bản thân"
              hint="Tối đa 500 ký tự, hiển thị trên trang công khai."
            >
              <Textarea rows={5} defaultValue={ME.bio} />
            </Field>
          </div>
        </Panel>
        <Panel title="Chuyên môn">
          <div className="flex flex-wrap gap-2">
            {all.map((s) => (
              <button
                type="button"
                key={s}
                onClick={() =>
                  setSpecs((x) =>
                    x.includes(s) ? x.filter((y) => y !== s) : [...x, s]
                  )
                }
                className={cn(
                  "rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors cursor-pointer",
                  specs.includes(s)
                    ? "border-emerald-500 bg-emerald-500/10 text-emerald-400"
                    : "border-zinc-800 text-zinc-400 hover:border-zinc-700"
                )}
              >
                {s}
              </button>
            ))}
          </div>
          <div className="mt-6 flex gap-2">
            <ButtonLink variant="outline" to="/trainer/profile">
              Huỷ
            </ButtonLink>
            <Button type="submit">Lưu thay đổi</Button>
          </div>
        </Panel>
      </form>
    </OPage>
  );
}
