"use client";

import React from "react";
import { Award } from "lucide-react";

import {
  FormDrawer,
  InfoList,
  OPage,
  Panel,
  Timeline,
} from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/certificates/[id])
import { findCert } from "@/lib/mock/trainer";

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

export function TrainerCertificateDetail() {
  const id = useId();
  const c = findCert(id);

  const steps = [
    {
      title: "Đã tải lên",
      time: formatDate(c.issued),
      tone: "info" as const,
      description: "Tệp chứng chỉ-" + c.code + ".pdf (1,2 MB)",
    },
    ...(c.status === "pending"
      ? [
          {
            title: "Đang chờ quản lý xác minh",
            time: "Dự kiến 1–3 ngày",
            tone: "warning" as const,
          },
        ]
      : []),
    ...(c.status === "approved" || c.status === "expired"
      ? [
          {
            title: "Quản lý Nguyễn Hoàng Nam đã duyệt",
            time: formatDate(c.issued),
            tone: "success" as const,
          },
        ]
      : []),
    ...(c.status === "rejected"
      ? [
          {
            title: "Bị từ chối",
            time: "22/08/2026",
            tone: "danger" as const,
            description: c.note,
          },
        ]
      : []),
    ...(c.status === "expired"
      ? [
          {
            title: "Đã hết hạn",
            time: formatDate(c.expires),
            tone: "neutral" as const,
          },
        ]
      : []),
  ];

  return (
    <OPage
      area="trainer"
      title={c.name}
      parent={{ label: "Chứng chỉ", to: "/trainer/certificates" }}
      actions={<StatusBadge status={c.status} />}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Thông tin chứng chỉ" className="lg:col-span-2">
          <InfoList
            items={[
              { label: "Đơn vị cấp", value: c.issuer },
              { label: "Mã chứng chỉ", value: c.code },
              { label: "Ngày cấp", value: formatDate(c.issued) },
              { label: "Ngày hết hạn", value: formatDate(c.expires) },
            ]}
          />
          <div className="mt-4 grid aspect-[16/9] place-items-center rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 text-sm text-zinc-400">
            <div className="text-center">
              <Award className="mx-auto mb-2 size-10 text-emerald-400" />
              Bản xem trước chứng chỉ-{c.code}.pdf
            </div>
          </div>
          {c.status === "rejected" || c.status === "expired" ? (
            <div className="mt-4">
              <FormDrawer
                trigger={<Button>Tải lại chứng chỉ</Button>}
                title="Tải lại chứng chỉ"
                fields={certFields.map((f) => ({
                  ...f,
                  defaultValue:
                    f.name === "name"
                      ? c.name
                      : f.name === "issuer"
                      ? c.issuer
                      : f.name === "code"
                      ? c.code
                      : undefined,
                }))}
                submitLabel="Gửi duyệt lại"
              />
            </div>
          ) : null}
        </Panel>
        <Panel title="Trạng thái xác minh">
          <Timeline items={steps} />
        </Panel>
      </div>
    </OPage>
  );
}
