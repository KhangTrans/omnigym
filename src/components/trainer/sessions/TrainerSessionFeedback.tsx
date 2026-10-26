"use client";

import React from "react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/sessions/[id]/feedback)
import { findCustomer, findSession } from "@/lib/mock/trainer";

export function TrainerSessionFeedback() {
  const id = useId();
  const s = findSession(id);
  const c = findCustomer(s.customerId);

  return (
    <OPage
      area="trainer"
      title="Phản hồi sau buổi tập"
      parent={{ label: "Lịch huấn luyện", to: "/trainer/calendar" }}
      description={`${c.name} · ${formatDate(s.date)} · ${s.focus}`}
    >
      <form
        className="grid gap-6 lg:grid-cols-3"
        onSubmit={(e) => {
          e.preventDefault();
          toast.success("Đã gửi phản hồi tới học viên.");
        }}
      >
        <Panel title="Đánh giá buổi tập" className="lg:col-span-2">
          <div className="grid gap-4 sm:grid-cols-3">
            <Field label="Kỹ thuật (1–10)">
              <Input type="number" defaultValue={8} />
            </Field>
            <Field label="Mức độ tập trung (1–10)">
              <Input type="number" defaultValue={9} />
            </Field>
            <Field label="Sức bền (1–10)">
              <Input type="number" defaultValue={7} />
            </Field>
          </div>
          <div className="mt-4 space-y-4">
            <Field label="Điểm làm tốt">
              <Textarea
                rows={3}
                defaultValue="Giữ lưng thẳng tốt ở bài squat, hoàn thành đủ 4 hiệp."
              />
            </Field>
            <Field label="Cần cải thiện">
              <Textarea
                rows={3}
                defaultValue="Hạ tạ chậm hơn ở pha lệch tâm, thở ra khi đẩy."
              />
            </Field>
            <Field label="Bài tập về nhà">
              <Textarea
                rows={2}
                defaultValue="Giãn cơ hông 10 phút mỗi tối, đi bộ 7.000 bước/ngày."
              />
            </Field>
          </div>
        </Panel>
        <Panel title="Điều chỉnh buổi sau">
          {[
            "Tăng mức tạ squat +2,5 kg",
            "Giữ nguyên khối lượng",
            "Thêm bài giãn cơ",
            "Giảm cường độ HIIT",
          ].map((t, i) => (
            <label
              key={t}
              className="mb-3 flex items-center gap-3 text-xs text-zinc-300"
            >
              <Checkbox defaultChecked={i === 0} /> {t}
            </label>
          ))}
          <Button type="submit" className="mt-4 w-full">
            Gửi phản hồi
          </Button>
        </Panel>
      </form>
    </OPage>
  );
}
