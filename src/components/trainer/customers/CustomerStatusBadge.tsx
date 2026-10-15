"use client";

import React from "react";
import { StatusBadge, type StatusTone } from "@/components/shared/StatusBadge";

interface CustomerStatusBadgeProps {
  status: string;
  remainingSessions: number;
  className?: string;
}

export function CustomerStatusBadge({
  status,
  remainingSessions,
  className,
}: CustomerStatusBadgeProps) {
  let label = "Đang tập";
  let tone: StatusTone = "success";

  const upperStatus = (status || "").toUpperCase();

  if (upperStatus === "ACTIVE") {
    if (remainingSessions === 0) {
      label = "Đã hoàn thành";
      tone = "success";
    } else if (remainingSessions <= 3) {
      label = "Sắp hết buổi";
      tone = "warning";
    } else {
      label = "Đang tập";
      tone = "success";
    }
  } else if (upperStatus === "EXPIRED") {
    label = "Hết hạn";
    tone = "neutral";
  } else if (upperStatus === "CANCELLED") {
    label = "Đã hủy";
    tone = "danger";
  } else if (upperStatus === "PENDING") {
    label = "Chờ kích hoạt";
    tone = "warning";
  } else {
    label = status;
    tone = "neutral";
  }

  return <StatusBadge label={label} tone={tone} className={className} />;
}
