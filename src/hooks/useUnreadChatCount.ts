"use client";

import { useState, useEffect, useCallback } from "react";
import { chatService } from "@/services/chat.service";
import { getChatSocket } from "@/lib/socket";
import { useAuth } from "@/app/AuthProvider";

export function useUnreadChatCount() {
  const { isSignedIn, user } = useAuth();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const refreshCount = useCallback(async () => {
    if (!isSignedIn) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await chatService.getUnreadCount();
      setUnreadCount(res.unreadCount || 0);
    } catch {
      // silent
    }
  }, [isSignedIn]);

  useEffect(() => {
    refreshCount();
  }, [refreshCount]);

  // Lắng nghe WebSocket và sự kiện nội bộ để cập nhật tức thì
  useEffect(() => {
    if (!isSignedIn || !user) return;

    const socket = getChatSocket();

    const handleNewMessage = (msg: any) => {
      const role = (user.role || "").toUpperCase();
      const isIncoming =
        (role === "CUSTOMER" && msg.senderType === "TRAINER") ||
        (role === "TRAINER" && msg.senderType === "CUSTOMER");

      if (isIncoming) {
        refreshCount();
      }
    };

    const handleInternalUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<number>;
      if (typeof customEvent.detail === "number") {
        setUnreadCount(customEvent.detail);
      } else {
        refreshCount();
      }
    };

    if (socket) {
      socket.on("new_message", handleNewMessage);
      socket.on("messages_read", refreshCount);
    }

    window.addEventListener("chat:unread_updated", handleInternalUpdate);

    return () => {
      if (socket) {
        socket.off("new_message", handleNewMessage);
        socket.off("messages_read", refreshCount);
      }
      window.removeEventListener("chat:unread_updated", handleInternalUpdate);
    };
  }, [isSignedIn, user, refreshCount]);

  return unreadCount;
}
