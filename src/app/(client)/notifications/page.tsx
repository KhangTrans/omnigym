"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Panel } from "@/components/customer/common";
import { Button } from "@/components/ui/button";
import {
  Bell,
  Loader2,
  CheckCheck,
  Calendar,
  Clock,
  CreditCard,
  AlertTriangle,
  Info,
  Trash2,
  ArrowLeft,
  RefreshCw,
  Search,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NotificationDetailModal,
  NotificationDetailItem,
} from "@/components/shared/NotificationDetailModal";
import { toast } from "@/lib/toast";
import { getNotificationSocket } from "@/lib/socket";
import { api } from "@/lib/api-client";
import { updateGlobalUnreadCount } from "@/hooks/useUnreadNotificationCount";

export default function ClientNotificationsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationDetailItem[]>([]);
  const [tab, setTab] = useState<"all" | "unread">("all");
  const [unreadCount, setUnreadCount] = useState(0);
  const [searchKeyword, setSearchKeyword] = useState("");

  // State cho Modal chi tiết thông báo (UC-35.2)
  const [selectedNotif, setSelectedNotif] = useState<NotificationDetailItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const json: any = await api.get("/api/notifications?limit=50");
      const items: NotificationDetailItem[] = json.data || [];
      setNotifications(items);
      const count = json.unreadCount ?? items.filter((n) => !n.isRead).length;
      setUnreadCount(count);
      updateGlobalUnreadCount(count);
    } catch (err) {
      console.error("Lỗi khi tải thông báo hội viên:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();

    // Lắng nghe thông báo Realtime qua WebSocket Socket.IO
    const socket = getNotificationSocket();
    if (socket) {
      const handleNewNotification = (newNotif: NotificationDetailItem) => {
        setNotifications((prev) => [newNotif, ...prev.filter((n) => n.id !== newNotif.id)]);
        setUnreadCount((c) => c + 1);
        updateGlobalUnreadCount();
        toast.info(newNotif.title);
      };

      socket.on("new_notification", handleNewNotification);
      return () => {
        socket.off("new_notification", handleNewNotification);
      };
    }
  }, []);

  // UC-35.2: Bấm vào xem chi tiết thông báo
  const handleOpenDetail = async (item: NotificationDetailItem) => {
    setSelectedNotif(item);
    setDetailModalOpen(true);

    if (!item.isRead) {
      try {
        await api.patch(`/api/notifications/${item.id}/read`);
        setNotifications((prev) =>
          prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n))
        );
        setUnreadCount((c) => Math.max(0, c - 1));
        updateGlobalUnreadCount();
      } catch (err) {
        console.error("Lỗi đánh dấu đã đọc:", err);
      }
    }
  };

  // Delete a notification
  const handleDeleteSingle = async (e: React.MouseEvent, notifId: string) => {
    e.stopPropagation();
    try {
      await api.delete(`/api/notifications/${notifId}`);
      const deletedItem = notifications.find((n) => n.id === notifId);
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
      if (deletedItem && !deletedItem.isRead) {
        setUnreadCount((c) => Math.max(0, c - 1));
        updateGlobalUnreadCount();
      }
      toast.success("Notification deleted.");
    } catch (err) {
      toast.error("Failed to delete notification.");
    }
  };

  // Mark all notifications as read
  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/api/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      updateGlobalUnreadCount(0);
      toast.success("All notifications marked as read.");
    } catch (err) {
      console.error("Error marking all as read:", err);
    }
  };

  // Delete all read notifications
  const handleDeleteAllRead = async () => {
    if (!confirm("Are you sure you want to delete all read notifications?")) return;
    try {
      await api.delete("/api/notifications?onlyRead=true");
      setNotifications((prev) => prev.filter((n) => !n.isRead));
      updateGlobalUnreadCount();
      toast.success("All read notifications deleted.");
    } catch (err) {
      toast.error("Failed to delete notifications.");
    }
  };

  const filtered = (tab === "all" ? notifications : notifications.filter((n) => !n.isRead)).filter((item) => {
    if (!searchKeyword.trim()) return true;
    const q = searchKeyword.toLowerCase();
    return item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q);
  });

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
    <div className="max-w-5xl mx-auto py-8 px-4 sm:px-6 space-y-6">
      {/* Top Header */}
      <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
        <div className="flex items-center gap-3">
          <Link
            href="/workout"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors"
            title="Back to Workout Schedule"
          >
            <ArrowLeft className="size-5" />
          </Link>
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <span>Notifications</span>
              {unreadCount > 0 && (
                <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  {unreadCount} unread
                </span>
              )}
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Updates on PT sessions, workout verifications, package billing, and gym announcements
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={fetchNotifications}
          className="refresh-data-button p-2 rounded-xl text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
          title="Refresh"
        >
          <RefreshCw className={cn("size-4", loading && "animate-spin")} />
        <span>Refresh</span>
        </button>
      </div>

      {/* Main Notification Panel */}
      <Panel
        title={`Notifications (${unreadCount} unread)`}
        action={
          <div className="flex gap-2 items-center flex-wrap">
            <Button
              size="sm"
              variant={tab === "all" ? "default" : "outline"}
              onClick={() => setTab("all")}
            >
              All ({notifications.length})
            </Button>
            <Button
              size="sm"
              variant={tab === "unread" ? "default" : "outline"}
              onClick={() => setTab("unread")}
            >
              Unread ({unreadCount})
            </Button>
            {unreadCount > 0 && (
              <Button size="sm" variant="ghost" onClick={handleMarkAllAsRead}>
                <CheckCheck className="size-3.5 mr-1.5 text-emerald-400" />
                Mark all as read
              </Button>
            )}
            {notifications.some((n) => n.isRead) && (
              <Button
                size="sm"
                variant="ghost"
                onClick={handleDeleteAllRead}
                className="text-zinc-400 hover:text-rose-400"
                title="Delete all read notifications"
              >
                <Trash2 className="size-3.5 mr-1.5 text-rose-400" />
                Clear Read
              </Button>
            )}
          </div>
        }
      >
        {/* Search Input Filter */}
        <div className="relative mb-3.5">
          <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Search notifications..."
            className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-zinc-900/60 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
          />
        </div>

        {loading ? (
          <div className="py-16 flex flex-col items-center justify-center gap-2 text-zinc-500">
            <Loader2 className="size-6 animate-spin text-emerald-500" />
            <span className="text-xs">Loading notifications...</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center text-zinc-500 space-y-2">
            <Bell className="size-8 mx-auto text-zinc-600 opacity-40" />
            <p className="text-xs">
              {tab === "unread"
                ? "No unread notifications."
                : "Your notification inbox is empty."}
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-zinc-800/40">
            {filtered.map((n) => (
              <li
                key={n.id}
                onClick={() => handleOpenDetail(n)}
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

                <button
                  type="button"
                  onClick={(e) => handleDeleteSingle(e, n.id)}
                  className="size-7 rounded-md hover:bg-rose-500/20 text-zinc-600 hover:text-rose-400 flex items-center justify-center shrink-0 opacity-0 group-hover:opacity-100 transition-all cursor-pointer self-center"
                  title="Xóa thông báo"
                >
                  <Trash2 className="size-3.5" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </Panel>

      {/* Modal chi tiết thông báo (UC-35.2) */}
      <NotificationDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        notification={selectedNotif}
        onDeleted={(deletedId) => {
          setNotifications((prev) => prev.filter((n) => n.id !== deletedId));
        }}
      />
    </div>
  );
}
