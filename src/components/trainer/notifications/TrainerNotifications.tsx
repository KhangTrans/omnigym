"use client";

import React from "react";
import { NotificationList, OPage } from "@/components/ops/kit";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/notifications)
import { NOTIFICATIONS } from "@/lib/mock/trainer";

export function TrainerNotifications() {
  return (
    <OPage area="trainer" title="Thông báo">
      <NotificationList items={NOTIFICATIONS} />
    </OPage>
  );
}
