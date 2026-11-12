"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { chatService } from "@/services/chat.service";
import { getChatSocket, getNotificationSocket } from "@/lib/socket";
import { useAuth } from "@/app/AuthProvider";

/**
 * Phát sự kiện cập nhật số lượng tin nhắn chưa đọc toàn ứng dụng (Sidebar badges)
 */
export function updateGlobalUnreadChatCount(newCount?: number) {
  if (typeof window !== "undefined") {
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("chat:unread_updated", {
          detail: typeof newCount === "number" ? newCount : undefined,
        })
      );
    }, 0);
  }
}

export function useUnreadChatCount() {
  const { isSignedIn, user } = useAuth();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const refreshCount = useCallback(async () => {
    if (!isSignedIn) {
      setUnreadCount(0);
      return;
    }
    try {
      const res = await chatService.getUnreadCount();
      const count = Number(res?.unreadCount) || 0;
      setUnreadCount(count);
    } catch {
      // silent
    }
  }, [isSignedIn]);

  // Tải số lượng ban đầu và mỗi khi trạng thái đăng nhập thay đổi
  useEffect(() => {
    refreshCount();
  }, [refreshCount]);

  // Tự động kiểm tra lại khi đổi trang
  useEffect(() => {
    if (isSignedIn) {
      refreshCount();
    }
  }, [pathname, isSignedIn, refreshCount]);

  // Lắng nghe WebSocket và sự kiện nội bộ để cập nhật tức thì
  useEffect(() => {
    if (!isSignedIn || !user) return;

    const chatSocket = getChatSocket();
    const notifSocket = getNotificationSocket();

    const handleIncomingMessage = (msg: any) => {
      const role = (user.role || "").toUpperCase();
      const isIncoming =
        (role === "CUSTOMER" && msg.senderType === "TRAINER") ||
        (role === "TRAINER" && msg.senderType === "CUSTOMER");

      if (isIncoming) {
        // Nếu người dùng đang mở đúng cuộc trò chuyện này, bỏ qua không tăng số đếm chưa đọc
        let activePartnerId: string | null = null;
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          activePartnerId = params.get("partnerId") || (window as any).__omnigym_active_partner_id;
        }
        const partnerId = msg.senderId || (role === "TRAINER" ? msg.cusId : msg.trnId);
        const isViewingThisConversation =
          (pathname.includes("/messages") || pathname.includes("/trainer/chat")) &&
          activePartnerId === partnerId;

        if (isViewingThisConversation) {
          return;
        }

        setTimeout(refreshCount, 200);
      }
    };

    const handleInternalUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<number | undefined>;
      const detail = customEvent.detail;
      setTimeout(() => {
        if (typeof detail === "number") {
          setUnreadCount(detail);
        } else {
          refreshCount();
        }
      }, 0);
    };

    const handleFocus = () => {
      refreshCount();
    };

    if (chatSocket) {
      chatSocket.on("new_message", handleIncomingMessage);
      chatSocket.on("messages_read", refreshCount);
    }

    if (notifSocket) {
      notifSocket.on("message_notification", (data: any) => {
        let activePartnerId: string | null = null;
        if (typeof window !== "undefined") {
          const params = new URLSearchParams(window.location.search);
          activePartnerId = params.get("partnerId") || (window as any).__omnigym_active_partner_id;
        }
        const isViewingThisConversation =
          (pathname.includes("/messages") || pathname.includes("/trainer/chat")) &&
          activePartnerId === data?.senderId;

        if (!isViewingThisConversation) {
          setTimeout(refreshCount, 200);
        }
      });
      notifSocket.on("new_message", handleIncomingMessage);
    }

    window.addEventListener("chat:unread_updated", handleInternalUpdate);
    window.addEventListener("focus", handleFocus);

    return () => {
      if (chatSocket) {
        chatSocket.off("new_message", handleIncomingMessage);
        chatSocket.off("messages_read", refreshCount);
      }
      if (notifSocket) {
        notifSocket.off("message_notification");
        notifSocket.off("new_message", handleIncomingMessage);
      }
      window.removeEventListener("chat:unread_updated", handleInternalUpdate);
      window.removeEventListener("focus", handleFocus);
    };
  }, [isSignedIn, user, refreshCount]);

  return unreadCount;
}
