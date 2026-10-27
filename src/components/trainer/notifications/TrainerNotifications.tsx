"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { OPage, Panel, StatusBadge } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Bell, Loader2, CheckCheck, ExternalLink, Calendar, Clock, CreditCard, AlertTriangle, Info } from "lucide-react";
import { cn } from "@/lib/utils";

interface NotificationItem {
  id: string;
  title: string;
  content: string;
  type: string;
  linkUrl?: string | null;
  isRead: boolean;
  readAt?: string | null;
  createdAt: string;
  timeAgo: string;
}

export function TrainerNotifications() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [unreadCount, setUnreadCount] = useState(0);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications?limit=50");
      if (res.ok) {
        const json = await res.json();
        const items: NotificationItem[] = json.data || [];
        setNotifications(items);
        setUnreadCount(json.unreadCount ?? items.filter((n) => !n.isRead).length);
      }
    } catch (err) {
      console.error("Lỗi khi tải thông báo HLV:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (item: NotificationItem) => {
    if (!item.isRead) {
      try {
        await fetch(`/api/notifications/${item.id}/read`, { method: "PATCH" });
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
      } catch (err) {
        console.error("Lỗi đánh dấu đã đọc:", err);
      }
    }

    if (item.linkUrl) {
      router.push(item.linkUrl);
    }
  };

  const handleMarkAllAsRead = async () => {
    try {
      await fetch("/api/notifications/read-all", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Lỗi đánh dấu tất cả đã đọc:", err);
    }
  };

  const shown =
    tab === "all" ? notifications : notifications.filter((n) => !n.isRead);

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "SCHEDULE_NEW":
      case "SCHEDULE_REMINDER":
        return <Calendar className="size-4 text-cyan-400" />;
      case "RESCHEDULE_REQUEST":
        return <Clock className="size-4 text-amber-400" />;
      case "PAYMENT_SUCCESS":
        return <CreditCard className="size-4 text-emerald-400" />;
      case "PLATEAU_ALERT":
        return <AlertTriangle className="size-4 text-rose-400" />;
      default:
        return <Info className="size-4 text-indigo-400" />;
    }
  };

  return (
    <OPage area="trainer" title="Hòm thư thông báo">
      <Panel
        title={`Thông báo (${unreadCount} chưa đọc)`}
        action={
          <div className="flex gap-2 items-center">
            <Button
              size="sm"
              variant={tab === "all" ? "default" : "outline"}
              onClick={() => setTab("all")}
            >
              Tất cả ({notifications.length})
            </Button>
            <Button
              size="sm"
              variant={tab === "unread" ? "default" : "outline"}
              onClick={() => setTab("unread")}
            >
              Chưa đọc ({unreadCount})
            </Button>
            {unreadCount > 0 && (
              <Button size="sm" variant="ghost" onClick={handleMarkAllAsRead}>
                <CheckCheck className="size-3.5 mr-1.5 text-emerald-400" />
                Đánh dấu đã đọc
              </Button>
            )}
          </div>
        }
      >
        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-zinc-500">
            <Loader2 className="size-6 animate-spin text-emerald-500" />
            <span className="text-xs">Đang tải danh sách thông báo...</span>
          </div>
        ) : shown.length === 0 ? (
          <div className="py-16 text-center text-zinc-500 space-y-2">
            <Bell className="size-8 mx-auto text-zinc-600 opacity-40" />
            <p className="text-xs">
              {tab === "unread"
                ? "Không có thông báo chưa đọc nào."
                : "Hòm thư thông báo hiện đang trống."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/40">
            {shown.map((n) => (
              <li
                key={n.id}
                onClick={() => handleMarkAsRead(n)}
                className={cn(
                  "flex items-start gap-3.5 p-3.5 rounded-xl hover:bg-zinc-800/40 transition-colors cursor-pointer group",
                  !n.isRead && "bg-emerald-950/10 border border-emerald-500/20"
                )}
              >
                <div className="size-8 rounded-xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                  {getNotificationIcon(n.type)}
                </div>

                <div className="min-w-0 flex-1 space-y-0.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <p
                        className={cn(
                          "text-sm tracking-tight group-hover:text-emerald-300 transition-colors",
                          n.isRead ? "text-zinc-200 font-semibold" : "text-white font-black"
                        )}
                      >
                        {n.title}
                      </p>
                      {!n.isRead && (
                        <span className="size-2 rounded-full bg-emerald-400 shrink-0" />
                      )}
                    </div>
                    <span className="text-[11px] text-zinc-500 font-mono">
                      {n.timeAgo}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-400 leading-relaxed pt-0.5">
                    {n.content}
                  </p>
                </div>

                {n.linkUrl && (
                  <ExternalLink className="size-3.5 text-zinc-600 group-hover:text-emerald-400 shrink-0 transition-colors self-center opacity-0 group-hover:opacity-100" />
                )}
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </OPage>
  );
}
