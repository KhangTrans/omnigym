"use client";

import React from "react";
import { NotificationList, OPage } from "@/components/ops/kit";
import { NOTIFICATIONS } from "@/lib/mock/trainer";

export function TrainerNotifications() {
  return (
    <OPage area="trainer" title="Notifications">
      <NotificationList items={NOTIFICATIONS} />
    </OPage>
  );
}
