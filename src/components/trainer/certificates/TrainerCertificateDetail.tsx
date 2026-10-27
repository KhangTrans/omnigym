"use client";

import React from "react";
import useSWR from "swr";
import { Award, Loader2 } from "lucide-react";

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

export interface TrainerCertificateDetailData {
  id: string;
  name: string;
  issuer: string;
  code?: string;
  certificateUrl?: string;
  issueDate: string;
  expiryDate?: string;
  status: "APPROVED" | "PENDING" | "REJECTED" | "EXPIRED" | string;
  verificationNotes?: string;
}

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
  const { data: cert, isLoading } = useSWR<TrainerCertificateDetailData>(
    id ? `/api/trainers/certificates/${id}` : null
  );

  if (isLoading) {
    return (
      <OPage
        area="trainer"
        title="Chi tiết chứng chỉ"
        parent={{ label: "Chứng chỉ", to: "/trainer/certificates" }}
      >
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-zinc-400 text-sm">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span>Đang tải thông tin chứng chỉ...</span>
        </div>
      </OPage>
    );
  }

  if (!cert) {
    return (
      <OPage
        area="trainer"
        title="Không tìm thấy chứng chỉ"
        parent={{ label: "Chứng chỉ", to: "/trainer/certificates" }}
      >
        <div className="flex flex-col items-center justify-center py-16 gap-3 rounded-2xl border border-white/[0.08] bg-[#111622] text-zinc-400 text-sm text-center px-4">
          <Award className="w-10 h-10 text-zinc-600" />
          <p className="font-semibold text-white">Chứng chỉ không tồn tại hoặc đã bị gỡ</p>
        </div>
      </OPage>
    );
  }

  const normalizedStatus = (cert.status || "PENDING").toLowerCase();

  const steps = [
    {
      title: "Đã tải lên hệ thống",
      time: cert.issueDate ? formatDate(cert.issueDate) : "—",
      tone: "info" as const,
      description: cert.certificateUrl ? "Đã đính kèm tệp chứng chỉ số" : undefined,
    },
    ...(normalizedStatus === "pending"
      ? [
          {
            title: "Đang chờ quản lý xác minh",
            time: "Dự kiến 1–3 ngày làm việc",
            tone: "warning" as const,
          },
        ]
      : []),
    ...(normalizedStatus === "approved"
      ? [
          {
            title: "Đã được xác minh và duyệt",
            time: cert.issueDate ? formatDate(cert.issueDate) : "—",
            tone: "success" as const,
          },
        ]
      : []),
    ...(normalizedStatus === "rejected"
      ? [
          {
            title: "Bị từ chối xác thực",
            time: "—",
            tone: "danger" as const,
            description: cert.verificationNotes || "Không đạt tiêu chuẩn kiểm duyệt của OmniGym.",
          },
        ]
      : []),
    ...(normalizedStatus === "expired"
      ? [
          {
            title: "Đã hết hạn",
            time: cert.expiryDate ? formatDate(cert.expiryDate) : "—",
            tone: "neutral" as const,
          },
        ]
      : []),
  ];

  return (
    <OPage
      area="trainer"
      title={cert.name}
      parent={{ label: "Chứng chỉ", to: "/trainer/certificates" }}
      actions={<StatusBadge status={normalizedStatus} />}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Thông tin chứng chỉ" className="lg:col-span-2">
          <InfoList
            items={[
              { label: "Đơn vị cấp", value: cert.issuer },
              { label: "Mã chứng chỉ", value: cert.code || "—" },
              { label: "Ngày cấp", value: cert.issueDate ? formatDate(cert.issueDate) : "—" },
              { label: "Ngày hết hạn", value: cert.expiryDate ? formatDate(cert.expiryDate) : "Vô thời hạn" },
            ]}
          />
          <div className="mt-4 grid aspect-[16/9] place-items-center rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 text-sm text-zinc-400">
            <div className="text-center">
              <Award className="mx-auto mb-2 size-10 text-emerald-400" />
              {cert.certificateUrl ? (
                <a
                  href={cert.certificateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 hover:underline"
                >
                  Xem tệp đính kèm chứng chỉ
                </a>
              ) : (
                <span>Không có tệp đính kèm</span>
              )}
            </div>
          </div>
          {normalizedStatus === "rejected" || normalizedStatus === "expired" ? (
            <div className="mt-4">
              <FormDrawer
                trigger={<Button>Tải lại chứng chỉ</Button>}
                title="Tải lại chứng chỉ"
                fields={certFields.map((f) => ({
                  ...f,
                  defaultValue:
                    f.name === "name"
                      ? cert.name
                      : f.name === "issuer"
                      ? cert.issuer
                      : f.name === "code"
                      ? cert.code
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
