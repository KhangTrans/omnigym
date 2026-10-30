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
  let label = "Active";
  let tone: StatusTone = "success";

  const upperStatus = (status || "").toUpperCase();

  if (upperStatus === "ACTIVE") {
    if (remainingSessions === 0) {
      label = "Completed";
      tone = "success";
    } else if (remainingSessions <= 3) {
      label = "Ending Soon";
      tone = "warning";
    } else {
      label = "Active";
      tone = "success";
    }
  } else if (upperStatus === "EXPIRED") {
    label = "Expired";
    tone = "neutral";
  } else if (upperStatus === "CANCELLED") {
    label = "Cancelled";
    tone = "danger";
  } else if (upperStatus === "PENDING") {
    label = "Pending Activation";
    tone = "warning";
  } else {
    label = status;
    tone = "neutral";
  }

  return <StatusBadge label={label} tone={tone} className={className} />;
}
