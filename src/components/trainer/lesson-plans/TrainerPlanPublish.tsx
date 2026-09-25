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

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/lesson-plans/[id]/publish)
import { findCustomer, findPlan } from "@/lib/mock/trainer";

export function TrainerPlanPublish() {
  const id = useId();
  const p = findPlan(id);
  const c = findCustomer(p.customerId);
  const [done, setDone] = useState(false);

  const checks = [
    "Đã kiểm tra bài tập phù hợp chấn thương của học viên",
    "Khối lượng tập tăng không quá 10% so với phiên bản trước",
    "Đã ghi chú mục tiêu từng giai đoạn",
  ];

  return (
    <OPage
      area="trainer"
      title="Xuất bản giáo án"
      parent={{ label: p.name, to: `/trainer/lesson-plans/${p.id}` }}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Tóm tắt" className="lg:col-span-2">
          <InfoList
            items={[
              { label: "Giáo án", value: p.name },
              { label: "Học viên", value: c.name },
              {
                label: "Phiên bản xuất bản",
                value: `v${p.version + (p.status === "draft" ? 0 : 1)}`,
              },
              { label: "Số buổi/tuần", value: p.days.length },
              {
                label: "Tổng bài tập",
                value: p.days.reduce((s, d) => s + d.items.length, 0),
              },
              { label: "Ngày áp dụng", value: "28/09/2026" },
            ]}
          />
        </Panel>

        <Panel title="Xác nhận xuất bản">
          {done ? (
            <div className="text-center py-6">
              <Check className="mx-auto size-10 text-emerald-400" />
              <p className="mt-2 font-bold text-white text-base">Đã xuất bản</p>
              <p className="text-xs text-zinc-400 mt-1">
                {c.name} đã nhận thông báo giáo án mới.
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
                  <Button className="mt-2 w-full">Xuất bản giáo án</Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Xuất bản “{p.name}”?</DialogTitle>
                    <DialogDescription>
                      Học viên {c.name} sẽ thấy giáo án này trong lộ trình tập.
                      Phiên bản cũ được lưu vào lịch sử.
                    </DialogDescription>
                  </DialogHeader>
                  <DialogFooter>
                    <Button
                      onClick={() => {
                        setDone(true);
                        toast.success("Đã xuất bản giáo án.");
                      }}
                    >
                      Xác nhận xuất bản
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
