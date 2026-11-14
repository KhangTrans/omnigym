"use client";

import React, { useEffect, useState, useRef } from "react";
import { getNotificationSocket, getChatSocket } from "@/lib/socket";
import { usePathname } from "next/navigation";
import { useRouter } from "next/navigation";
import { Bell, X, CheckCircle, Sparkles, ArrowRight } from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { requestFcmToken, onForegroundMessage } from "@/lib/firebase";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";

export function PushNotificationManager() {
  const { user } = useAuth();
  const router = useRouter();
  const pathname = usePathname();
  const [showPrompt, setShowPrompt] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);
  const recentNotifsRef = useRef<Set<string>>(new Set());

  // Cơ chế chống trùng lặp đa tầng: Kiểm tra đồng thời cả Notification ID và Hash nội dung (Title + Body)
  // trong vòng 4.5 giây để triệt tiêu 100% cuộc đua kép giữa WebSocket và Firebase FCM!
  const isDuplicateNotif = (id?: string | null, title?: string | null, body?: string | null): boolean => {
    const key1 = id ? `id_${id}` : "";
    const key2 = (title && body) ? `content_${title.trim()}_${body.trim().slice(0, 60)}` : (title ? `title_${title.trim()}` : "");

    if (key1 && recentNotifsRef.current.has(key1)) return true;
    if (key2 && recentNotifsRef.current.has(key2)) return true;

    if (key1) recentNotifsRef.current.add(key1);
    if (key2) recentNotifsRef.current.add(key2);

    setTimeout(() => {
      if (key1) recentNotifsRef.current.delete(key1);
      if (key2) recentNotifsRef.current.delete(key2);
    }, 4500);

    return false;
  };

  useEffect(() => {
    if (!user) return;
    if (typeof window === "undefined" || !("Notification" in window)) return;

    // 1. If permission is already granted, ensure token is registered with backend
    if (Notification.permission === "granted") {
      registerDeviceToken();
    } else if (Notification.permission === "default") {
      // Check if user dismissed prompt recently (in the last 3 days)
      const dismissedUntil = localStorage.getItem("omnigym_push_dismissed_until");
      if (!dismissedUntil || Date.now() > Number(dismissedUntil)) {
        // Show non-intrusive prompt after 3 seconds of entering
        const timer = setTimeout(() => setShowPrompt(true), 3000);
        return () => clearTimeout(timer);
      }
    }

    // 2. Hàm kích hoạt Native Desktop Notification (100% chuẩn Chrome/Edge/Windows)
    const showDesktopNotification = (title: string, body: string, linkUrl?: string, tag?: string) => {
      if (typeof window === "undefined" || !("Notification" in window) || Notification.permission !== "granted") {
        return;
      }

      let targetUrl = linkUrl || "/notifications";
      const titleLower = (title || "").toLowerCase();
      if (targetUrl.includes("/chat") || targetUrl.includes("/messages") || tag?.startsWith("chat_")) {
        // Giữ nguyên link trực tiếp đến phòng chat với đối tác
      } else if (targetUrl.includes("/trainer/reschedule") || ((user?.role === "TRAINER" || targetUrl.includes("/trainer")) && (titleLower.includes("đổi lịch") || titleLower.includes("dời lịch") || titleLower.includes("reschedule")))) {
        targetUrl = "/trainer/reschedule/requests";
      } else if (linkUrl && linkUrl !== "/notifications") {
        targetUrl = linkUrl;
      } else if (user?.role === "TRAINER" || targetUrl.includes("/trainer")) {
        targetUrl = "/trainer/notifications";
      } else if (user?.role === "ADMIN" || targetUrl.includes("/admin")) {
        targetUrl = "/admin/notifications";
      } else if (user?.role === "MANAGER" || targetUrl.includes("/manager")) {
        targetUrl = "/manager/notifications";
      } else if (user?.role === "STAFF" || targetUrl.includes("/staff")) {
        targetUrl = "/staff/notifications";
      } else {
        targetUrl = "/notifications";
      }
      const notifTag = tag || "omnigym_notification";

      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.ready.then((reg) => {
          reg.showNotification(title, {
            body,
            icon: "/logo.png",
            badge: "/logo.png",
            tag: notifTag,
            renotify: true,
            vibrate: [200, 100, 200],
            data: { linkUrl: targetUrl },
            actions: [
              {
                action: "open_page",
                title: "View Now",
              },
            ],
          } as any);
        }).catch(() => {
          try {
            const notif = new Notification(title, { body, icon: "/logo.png", badge: "/logo.png", tag: notifTag });
            notif.onclick = () => {
              window.focus();
              router.push(targetUrl);
              notif.close();
            };
          } catch {}
        });
      } else {
        try {
          const notif = new Notification(title, { body, icon: "/logo.png", badge: "/logo.png", tag: notifTag });
          notif.onclick = () => {
            window.focus();
            router.push(targetUrl);
            notif.close();
          };
        } catch {}
      }
    };

    // Lắng nghe tín hiệu click từ Service Worker gửi về để chuyển trang trong tab hiện tại
    const handleSwMessage = (event: MessageEvent) => {
      if (event.data?.type === "NOTIFICATION_CLICK_NAVIGATE" && event.data?.url) {
        window.focus();
        router.push(event.data.url);
      }
    };
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("message", handleSwMessage);
    }

    // 3. Lắng nghe thông báo đẩy Foreground từ Firebase Cloud Messaging
    let unsubscribeFcm: (() => void) | null = null;
    onForegroundMessage((payload) => {
      const title = payload.data?.title || payload.title || "OmniGym Notification";
      const body = payload.data?.body || payload.data?.content || payload.body || "";
      const notifId = payload.data?.id || null;

      if (isDuplicateNotif(notifId, title, body)) return;

      const finalId = notifId || `fcm_${Date.now()}`;
      toast.info(`${title} — ${body}`);
      showDesktopNotification(title, body, payload.data?.linkUrl, finalId);
    }).then((unsub) => {
      unsubscribeFcm = unsub;
    });

    // 4. Lắng nghe thông báo Realtime từ WebSocket Socket.IO (đồng bộ tức thì)
    const socket = getNotificationSocket();
    const handleSocketNotif = (notif: any) => {
      const title = notif.title || "OmniGym Notification";
      const body = notif.content || "";
      const notifId = notif.id || null;

      if (isDuplicateNotif(notifId, title, body)) return;

      const finalId = notifId || `ws_${Date.now()}`;
      toast.info(`${title} — ${body}`);
      showDesktopNotification(title, body, notif.linkUrl, finalId);
    };

    // 5. [UC-29] Lắng nghe tin nhắn Chat Realtime từ WebSocket (đa kênh: /notifications & /chat)
    const chatSocket = getChatSocket();
    const handleChatMessage = (data: any) => {
      const bodyText = data.content || (data.attachmentUrl ? "[Hình ảnh đính kèm]" : "Bạn có tin nhắn mới");
      const title = `💬 Tin nhắn từ ${data.senderName || "OmniGym"}`;
      const notifId = data.id ? `chat_${data.id}` : `chat_${data.senderId}`;

      if (isDuplicateNotif(notifId, title, bodyText)) return;

      // Chỉ ẩn thông báo nếu người dùng đang mở đúng khung chat với người gửi này VÀ tab đang được người dùng focus trực tiếp
      let currentActivePartnerId: string | null = null;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        currentActivePartnerId = params.get("partnerId") || (window as any).__omnigym_active_partner_id;
      }
      const isViewingThisConversation =
        (pathname.includes("/messages") || pathname.includes("/trainer/chat")) &&
        document.hasFocus() &&
        currentActivePartnerId === data.senderId;

      if (!isViewingThisConversation) {
        const bodyText = data.content || (data.attachmentUrl ? "[Hình ảnh đính kèm]" : "Bạn có tin nhắn mới");
        const title = `💬 Tin nhắn từ ${data.senderName || "OmniGym"}`;
        const isTrainer = user?.role === "TRAINER";
        const targetUrl = isTrainer
          ? `/trainer/chat?partnerId=${data.senderId}`
          : `/messages?partnerId=${data.senderId}`;

        toast.info(`${title}: ${bodyText}`);
        showDesktopNotification(title, bodyText, targetUrl, notifId);
      }
    };

    if (socket) {
      socket.on("new_notification", handleSocketNotif);
      socket.on("message_notification", handleChatMessage);
    }

    if (chatSocket) {
      chatSocket.on("message_notification", handleChatMessage);
    }

    return () => {
      if (unsubscribeFcm) unsubscribeFcm();
      if (socket) {
        socket.off("new_notification", handleSocketNotif);
        socket.off("message_notification", handleChatMessage);
      }
      if (chatSocket) chatSocket.off("message_notification", handleChatMessage);
      if ("serviceWorker" in navigator) {
        navigator.serviceWorker.removeEventListener("message", handleSwMessage);
      }
    };
  }, [user]);

  const registerDeviceToken = async () => {
    try {
      const token = await requestFcmToken();
      if (!token) return;

      const userId = user?.id || (user as any)?.sub || "";
      const savedSessionKey = `omnigym_fcm_registered_${userId}_${token}`;
      if (sessionStorage.getItem(savedSessionKey)) {
        return;
      }

      await api.post("/api/notifications/fcm-token", {
        token,
        deviceInfo: `${navigator.platform} - ${navigator.userAgent.slice(0, 60)}`,
      });

      sessionStorage.setItem(savedSessionKey, "true");
      localStorage.setItem("omnigym_fcm_token", token);
    } catch (err) {
      console.warn("[FCM] Failed to register token with backend:", err);
    }
  };

  const handleEnablePush = async () => {
    try {
      setIsRegistering(true);
      const token = await requestFcmToken();
      if (token) {
        await api.post("/api/notifications/fcm-token", {
          token,
          deviceInfo: `${navigator.platform} - ${navigator.userAgent.slice(0, 60)}`,
        });
        localStorage.setItem("omnigym_fcm_token", token);
        setShowPrompt(false);
        toast.success("Push notifications enabled! You will receive live updates instantly.");
      } else {
        setShowPrompt(false);
      }
    } catch (err: any) {
      toast.error("Unable to enable notifications. Please check your browser settings.");
      setShowPrompt(false);
    } finally {
      setIsRegistering(false);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // Dismiss for 3 days
    const nextPromptTime = Date.now() + 3 * 24 * 60 * 60 * 1000;
    localStorage.setItem("omnigym_push_dismissed_until", String(nextPromptTime));
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[9998] max-w-sm w-full animate-in fade-in slide-in-from-bottom-5 duration-300">
      <div className="relative p-4 rounded-2xl bg-zinc-950/95 backdrop-blur-md border border-emerald-500/30 shadow-2xl text-white ring-1 ring-white/10 overflow-hidden">
        {/* Glow corner accent */}
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="flex items-start justify-between gap-3 relative z-10">
          <div className="size-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0 text-emerald-400 shadow-lg shadow-emerald-500/10">
            <Bell className="size-5" />
          </div>

          <div className="flex-1 min-w-0 pr-2">
            <h4 className="text-sm font-bold text-white tracking-tight">
              Enable Push Notifications
            </h4>
            <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Get instant updates on schedule confirmations, trainer reviews, and package alerts even when you are offline.
            </p>

            <div className="flex items-center gap-2 mt-3.5">
              <button
                type="button"
                onClick={handleEnablePush}
                disabled={isRegistering}
                className="px-3.5 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-semibold shadow-md shadow-emerald-950/40 flex items-center gap-1.5 transition-all cursor-pointer active:scale-95"
              >
                <span>{isRegistering ? "Enabling..." : "Enable"}</span>
                <ArrowRight className="size-3" />
              </button>

              <button
                type="button"
                onClick={handleDismiss}
                className="px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-zinc-200 hover:bg-zinc-900 transition-colors cursor-pointer"
              >
                Later
              </button>
            </div>
          </div>

          <button
            type="button"
            onClick={handleDismiss}
            className="text-zinc-500 hover:text-zinc-300 p-1 -mt-1 -mr-1 rounded-lg hover:bg-zinc-900 transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="size-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
