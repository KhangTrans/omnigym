"use client";

import React from "react";
import { useAuth } from "@/app/AuthProvider";
import {
  Avatar,
  ButtonLink,
  InfoList,
  OPage,
  Panel,
  Stars,
  TextLink,
} from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/format";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/profile)
import { CERTIFICATES, CUSTOMERS, ME } from "@/lib/mock/trainer";

export function TrainerProfile() {
  const { user } = useAuth();
  const displayName = user?.fullName || ME.name;
  const displayEmail = user?.email || ME.email;
  const displayPhone = user?.phone || user?.phoneNumber || ME.phone;

  return (
    <OPage
      area="trainer"
      title="Hồ sơ huấn luyện viên"
      actions={
        <ButtonLink to="/trainer/profile/edit">Cập nhật hồ sơ</ButtonLink>
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel>
          <div className="flex flex-col items-center text-center">
            <Avatar name={displayName} className="size-24 text-2xl" />
            <h2 className="mt-4 font-display text-2xl font-bold text-white">
              {displayName}
            </h2>
            <p className="text-sm text-zinc-400">{ME.specialization}</p>
            <div className="mt-3 flex items-center gap-2">
              <Stars value={ME.rating} />{" "}
              <span className="text-sm text-zinc-300 font-semibold">
                {ME.rating} ({ME.reviewCount})
              </span>
            </div>
            <StatusBadge status="active" className="mt-3" />
          </div>
        </Panel>

        <div className="space-y-6 lg:col-span-2">
          <Panel title="Thông tin chung">
            <InfoList
              items={[
                { label: "Email", value: displayEmail },
                { label: "Số điện thoại", value: displayPhone },
                { label: "Kinh nghiệm", value: `${ME.experience} năm` },
                { label: "Ngày gia nhập", value: formatDate(ME.joined) },
                {
                  label: "Đơn giá tham khảo",
                  value: `${formatCurrency(ME.hourlyRate)}/buổi`,
                },
                {
                  label: "Học viên hiện tại",
                  value: `${CUSTOMERS.length} người`,
                },
              ]}
            />
          </Panel>
          <Panel title="Giới thiệu">
            <p className="text-sm leading-relaxed text-zinc-300">{ME.bio}</p>
          </Panel>
          <Panel
            title="Chứng chỉ đã duyệt"
            action={<TextLink to="/trainer/certificates">Quản lý</TextLink>}
          >
            <ul className="space-y-2">
              {CERTIFICATES.filter((c) => c.status === "approved").map((c) => (
                <li
                  key={c.id}
                  className="flex justify-between text-sm py-1 border-b border-zinc-800/40 last:border-0"
                >
                  <span className="font-medium text-white">{c.name}</span>
                  <span className="text-zinc-400">{c.issuer}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </OPage>
  );
}
