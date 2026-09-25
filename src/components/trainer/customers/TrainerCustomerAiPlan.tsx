"use client";

import React, { useState } from "react";
import { Sparkles } from "lucide-react";
import { toast } from "@/lib/toast";

import { Grid, OPage } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API gợi ý AI: /api/trainer/ai-plan)
import { findCustomer } from "@/lib/mock/trainer";

export function TrainerCustomerAiPlan() {
  const id = useId();
  const c = findCustomer(id);
  const [accepted, setAccepted] = useState<number[]>([]);

  const ideas = [
    {
      title: "Tăng khối lượng thân dưới",
      detail: "Squat 4 × 8 ở 70% 1RM, thêm Romanian Deadlift 3 × 10.",
      reason: `Cân nặng ${c.name.split(" ").pop()} giảm chậm 2 tuần gần đây, khối cơ vẫn ổn định.`,
    },
    {
      title: "Thêm 2 buổi cardio vùng 2",
      detail: "30 phút đạp xe, nhịp tim 120–135 lần/phút vào thứ 3 và thứ 7.",
      reason: "Tăng tiêu hao năng lượng mà không ảnh hưởng phục hồi.",
    },
    {
      title: "Giảm thời gian nghỉ giữa hiệp",
      detail: "Từ 90 giây xuống 60 giây ở các bài phụ.",
      reason: "RPE trung bình 6,5 — học viên còn dư sức.",
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Giáo án được AI gợi ý"
      parent={{ label: c.name, to: `/trainer/customers/${c.id}` }}
    >
      <div className="flex items-start gap-3 rounded-xl border border-cyan-500/30 bg-cyan-500/5 p-4 text-xs">
        <Sparkles className="mt-0.5 size-5 shrink-0 text-cyan-400" />
        <p className="text-zinc-300 leading-relaxed">
          <span className="font-bold text-cyan-400">Đây chỉ là gợi ý.</span> Nội
          dung do AI đề xuất dựa trên chỉ số và lịch sử tập của học viên. Bạn cần
          xem xét và chỉnh sửa trước khi áp dụng; AI không thay thế đánh giá chuyên
          môn của huấn luyện viên.
        </p>
      </div>

      <Grid cols={3}>
        {ideas.map((it, i) => (
          <div
            key={i}
            className={cn(
              "card-surface flex flex-col p-5 bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl",
              accepted.includes(i) && "border-emerald-500/50 bg-emerald-500/5"
            )}
          >
            <StatusBadge tone="info" label="Gợi ý AI" />
            <h3 className="mt-3 font-bold text-white text-sm">{it.title}</h3>
            <p className="mt-2 text-xs text-zinc-300">{it.detail}</p>
            <p className="mt-2 text-[11px] text-zinc-500">Lý do: {it.reason}</p>
            <div className="mt-auto flex gap-2 pt-4">
              <Button
                size="sm"
                variant={accepted.includes(i) ? "default" : "outline"}
                onClick={() =>
                  setAccepted((a) =>
                    a.includes(i) ? a.filter((x) => x !== i) : [...a, i]
                  )
                }
              >
                {accepted.includes(i) ? "Đã chọn" : "Chọn gợi ý"}
              </Button>
            </div>
          </div>
        ))}
      </Grid>

      <div className="flex flex-wrap justify-end gap-2">
        <Button
          variant="outline"
          onClick={() => toast.info("Đang tạo lại gợi ý mới...")}
        >
          Tạo gợi ý khác
        </Button>
        <Button
          disabled={!accepted.length}
          onClick={() =>
            toast.success(
              `Đã thêm ${accepted.length} gợi ý vào bản nháp giáo án.`
            )
          }
        >
          Đưa vào bản nháp giáo án
        </Button>
      </div>
    </OPage>
  );
}

// Alias tương thích cũ
export const TrainerAiPlan = TrainerCustomerAiPlan;
