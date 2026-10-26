"use client";

import React from "react";
import { Award, Plus } from "lucide-react";

import {
  FormDrawer,
  Grid,
  OPage,
  TextLink,
} from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/certificates)
import { CERTIFICATES, type Certificate } from "@/lib/mock/trainer";

const certFields = [
  {
    name: "name",
    label: "Tên chứng chỉ",
    placeholder: "VD: NASM Certified Personal Trainer",
  },
  { name: "issuer", label: "Đơn vị cấp" },
  { name: "code", label: "Mã chứng chỉ" },
  { name: "issued", label: "Ngày cấp", type: "date" as const },
  { name: "expires", label: "Ngày hết hạn", type: "date" as const },
  { name: "file", label: "Tệp chứng chỉ", type: "file" as const },
];

const CERT_STATUS: Record<Certificate["status"], string> = {
  approved: "approved",
  pending: "pending",
  rejected: "rejected",
  expired: "expired",
};

export function TrainerCertificates() {
  const counts = {
    approved: 0,
    pending: 0,
    rejected: 0,
    expired: 0,
  } as Record<Certificate["status"], number>;
  CERTIFICATES.forEach((c) => counts[c.status]++);

  return (
    <OPage
      area="trainer"
      title="Danh sách chứng chỉ"
      description="Chứng chỉ được quản lý xác minh trước khi hiển thị trên hồ sơ công khai."
      actions={
        <FormDrawer
          trigger={
            <Button>
              <Plus className="size-4" /> Tải chứng chỉ
            </Button>
          }
          title="Tải chứng chỉ mới"
          description="Chứng chỉ sẽ ở trạng thái chờ duyệt trong 1–3 ngày làm việc."
          fields={certFields}
          submitLabel="Gửi duyệt"
        />
      }
    >
      <Grid cols={4}>
        {(["approved", "pending", "rejected", "expired"] as const).map((s) => (
          <div
            key={s}
            className="card-surface p-4 bg-[#111622] border border-white/[0.08] rounded-xl shadow-xs"
          >
            <StatusBadge status={s} />
            <p className="mt-3 font-display text-3xl font-bold text-white">
              {counts[s]}
            </p>
          </div>
        ))}
      </Grid>
      <Grid cols={3}>
        {CERTIFICATES.map((c) => (
          <div
            key={c.id}
            className={cn(
              "card-surface flex flex-col p-5 bg-[#111622] border border-white/[0.08] rounded-xl shadow-xs",
              c.status === "rejected" && "border-rose-500/40"
            )}
          >
            <div className="flex items-start justify-between gap-2">
              <Award className="size-6 text-emerald-400" />
              <StatusBadge status={CERT_STATUS[c.status]} />
            </div>
            <h3 className="mt-3 font-bold text-white text-sm">{c.name}</h3>
            <p className="text-xs text-zinc-400">{c.issuer}</p>
            <p className="mt-2 text-xs text-zinc-500">
              Cấp {formatDate(c.issued)} · Hết hạn {formatDate(c.expires)}
            </p>
            {c.note ? (
              <p className="mt-2 text-xs text-rose-400">{c.note}</p>
            ) : null}
            <div className="mt-auto pt-4">
              <TextLink to="/trainer/certificates/$id" params={{ id: c.id }}>
                Xem chi tiết
              </TextLink>
            </div>
          </div>
        ))}
      </Grid>
    </OPage>
  );
}
