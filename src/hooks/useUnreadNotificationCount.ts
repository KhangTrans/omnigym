"use client";

import { useState, useEffect, useCallback } from "react";
import { usePathname } from "next/navigation";
import { getNotificationSocket } from "@/lib/socket";
import { api } from "@/lib/api-client";
import { useAuth } from "@/app/AuthProvider";

/**
 * Phát sự kiện cập nhật số lượng thông báo chưa đọc toàn ứng dụng.
 * Dùng setTimeout(..., 0) để đảm bảo không bao giờ cập nhật state
 * trong khi React đang render component khác (tránh lỗi setState in render).
 */
export function updateGlobalUnreadCount(newCount?: number) {
  if (typeof window !== "undefined") {
    setTimeout(() => {
      window.dispatchEvent(
        new CustomEvent("notification:unread_updated", {
          detail: typeof newCount === "number" ? newCount : undefined,
        })
      );
    }, 0);
  }
}

export function useUnreadNotificationCount() {
  const { isSignedIn } = useAuth();
  const pathname = usePathname();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  const fetchUnread = useCallback(async () => {
    if (!isSignedIn) {
      setUnreadCount(0);
      return;
    }
    try {
      const res: any = await api.get("/api/notifications/unread-count");
      const count = Number(res?.unreadCount) || 0;
      setUnreadCount(count);
    } catch {
      // silent
    }
  }, [isSignedIn]);

  // Tải số lượng ban đầu và mỗi khi trạng thái đăng nhập thay đổi
  useEffect(() => {
    fetchUnread();
  }, [fetchUnread]);

  // Tự động kiểm tra lại khi đổi trang
  useEffect(() => {
    if (isSignedIn) {
      fetchUnread();
    }
  }, [pathname, isSignedIn, fetchUnread]);

  // Lắng nghe socket realtime và sự kiện cập nhật nội bộ
  useEffect(() => {
    if (!isSignedIn) return;

    const socket = getNotificationSocket();
    const handleNew = () => {
      setTimeout(() => {
        setUnreadCount((c) => c + 1);
      }, 0);
    };

    const handleInternalUpdate = (e: Event) => {
      const customEvent = e as CustomEvent<number | undefined>;
      const detail = customEvent.detail;
      // Trì hoãn sang microtask/macrotask tiếp theo để an toàn tuyệt đối với chu kỳ render của React
      setTimeout(() => {
        if (typeof detail === "number") {
          setUnreadCount(detail);
        } else {
          fetchUnread();
        }
      }, 0);
    };

    const handleVisibilityChange = () => {
      if (document.visibilityState === "visible") {
        fetchUnread();
      }
    };

    if (socket) {
      socket.on("new_notification", handleNew);
    }

    window.addEventListener("notification:unread_updated", handleInternalUpdate);
    window.addEventListener("focus", fetchUnread);
    document.addEventListener("visibilitychange", handleVisibilityChange);

    return () => {
      if (socket) {
        socket.off("new_notification", handleNew);
      }
      window.removeEventListener("notification:unread_updated", handleInternalUpdate);
      window.removeEventListener("focus", fetchUnread);
      document.removeEventListener("visibilitychange", handleVisibilityChange);
    };
  }, [isSignedIn, fetchUnread]);

  return unreadCount;
}
