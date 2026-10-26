"use client";

import React, { useState } from "react";
import { CheckCircle2, QrCode } from "lucide-react";
import { toast } from "@/lib/toast";

import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/sessions/[id]/verify)
import { findCustomer, findSession } from "@/lib/mock/trainer";

export function TrainerSessionVerify() {
  const id = useId();
  const s = findSession(id);
  const c = findCustomer(s.customerId);
  const [done, setDone] = useState(false);

  return (
    <OPage
      area="trainer"
      title="Xác nhận hoàn thành buổi tập"
      parent={{ label: "Lịch huấn luyện", to: "/trainer/calendar" }}
      description={`${c.name} · ${formatDate(s.date)} ${s.start}–${s.end}`}
    >
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Phương thức xác thực">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 p-8 text-center">
            <QrCode className="size-36 text-white" />
            <p className="mt-4 font-bold text-white text-sm">
              Mã QR xác nhận buổi tập
            </p>
            <p className="mt-1 text-xs text-zinc-400">
              Học viên {c.name} quét mã này trên ứng dụng OmniGym để xác nhận.
            </p>
          </div>
        </Panel>

        <Panel title="Thông tin buổi tập">
          {done ? (
            <div className="py-8 text-center space-y-2">
              <CheckCircle2 className="mx-auto size-12 text-emerald-400" />
              <p className="font-bold text-white text-base">
                Đã xác nhận hoàn thành
              </p>
              <p className="text-xs text-zinc-400">
                Buổi tập đã được ghi nhận. Học viên còn{" "}
                {c.sessionsTotal - c.sessionsDone - 1} buổi.
              </p>
              <div className="pt-4 flex justify-center gap-2">
                <ButtonLink
                  to="/trainer/sessions/$id/feedback"
                  params={{ id: s.id }}
                >
                  Gửi nhận xét buổi tập
                </ButtonLink>
                <ButtonLink variant="outline" to="/trainer/calendar">
                  Về lịch
                </ButtonLink>
              </div>
            </div>
          ) : (
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.preventDefault();
                setDone(true);
                toast.success("Đã xác nhận hoàn thành buổi tập.");
              }}
            >
              <div className="space-y-2">
                {[
                  "Học viên đã tham gia đầy đủ buổi tập",
                  "Hoàn thành các bài tập chính trong giáo án",
                  "Không có chấn thương phát sinh trong buổi",
                ].map((t) => (
                  <label
                    key={t}
                    className="flex items-start gap-3 text-xs text-zinc-300"
                  >
                    <Checkbox defaultChecked /> {t}
                  </label>
                ))}
              </div>
              <Field label="Thời lượng thực tế (phút)">
                <Input type="number" defaultValue={60} />
              </Field>
              <Field label="Ghi chú">
                <Textarea
                  rows={3}
                  placeholder="Ghi chú cho buổi tập (không bắt buộc)"
                />
              </Field>
              <div className="flex gap-2">
                <ButtonLink variant="outline" to="/trainer/calendar">
                  Để sau
                </ButtonLink>
                <Button type="submit">Xác nhận hoàn thành</Button>
              </div>
            </form>
          )}
        </Panel>
      </div>
    </OPage>
  );
}
