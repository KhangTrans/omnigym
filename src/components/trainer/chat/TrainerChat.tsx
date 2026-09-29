"use client";

import React from "react";
import { ChatView, OPage } from "@/components/ops/kit";

// Data Source: Dữ liệu mẫu (sau này thay bằng API: /api/trainer/chat)
import { CHAT_CONTACTS, CHAT_THREADS } from "@/lib/mock/trainer";

export function TrainerChat() {
  return (
    <OPage area="trainer" title="Trò chuyện với hội viên">
      <ChatView contacts={CHAT_CONTACTS} threads={CHAT_THREADS} />
    </OPage>
  );
}
