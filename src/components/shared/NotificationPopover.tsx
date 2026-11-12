"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import {
  Bell,
  CheckCheck,
  Clock,
  CreditCard,
  AlertTriangle,
  Info,
  Calendar,
  Loader2,
  Trash2,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  NotificationDetailModal,
  NotificationDetailItem,
} from "./NotificationDetailModal";
import { toast } from "@/lib/toast";
import { getNotificationSocket } from "@/lib/socket";
import { api } from "@/lib/api-client";

export type { NotificationDetailItem as NotificationItem };

export function NotificationPopover() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationDetailItem[]>([]);
  const [filterTab, setFilterTab] = useState<"all" | "unread">("all");
  const popoverRef = useRef<HTMLDivElement>(null);

  // State cho Modal chi tiết thông báo (UC-35.2)
  const [selectedNotif, setSelectedNotif] = useState<NotificationDetailItem | null>(null);
  const [detailModalOpen, setDetailModalOpen] = useState(false);

  // Đồng bộ số lượng thông báo chưa đọc với Sidebar Navigation
  useEffect(() => {
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("notification:unread_updated", { detail: unreadCount })
      );
    }
  }, [unreadCount]);

  // Lấy số lượng thông báo chưa đọc định kỳ
  const fetchUnreadCount = async () => {
    try {
      const json: any = await api.get("/api/notifications/unread-count");
      setUnreadCount(json.unreadCount ?? json.data?.unreadCount ?? 0);
    } catch {
      // Bỏ qua lỗi ngầm khi chưa đăng nhập
    }
  };

  // Lấy danh sách thông báo
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const json: any = await api.get("/api/notifications?limit=20");
      const items = json.data || [];
      setNotifications(items);
      setUnreadCount(json.unreadCount ?? items.filter((i: NotificationDetailItem) => !i.isRead).length);
    } catch (err) {
      console.error("Lỗi khi tải thông báo:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    const timer = setInterval(fetchUnreadCount, 45000);

    // Lắng nghe thông báo Realtime qua WebSocket Socket.IO (BR-059)
    const socket = getNotificationSocket();
    if (socket) {
      const handleNewNotification = (newNotif: NotificationDetailItem) => {
        setNotifications((prev) => [newNotif, ...prev.filter((n) => n.id !== newNotif.id)]);
        setUnreadCount((c) => c + 1);
        toast.info(newNotif.title);
      };

      socket.on("new_notification", handleNewNotification);
      return () => {
        clearInterval(timer);
        socket.off("new_notification", handleNewNotification);
      };
    }

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  useEffect(() => {
    function handleClickOutside(e: MouseEvent) {
      if (popoverRef.current && !popoverRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    }
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [isOpen]);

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
      } catch (err) {
        console.error("Lỗi đánh dấu đã đọc:", err);
      }
    }
  };

  // UC-35.3: Xóa nhanh một thông báo
  const handleDeleteSingle = async (e: React.MouseEvent, notifId: string) => {
    e.stopPropagation();
    try {
      await api.delete(`/api/notifications/${notifId}`);
      setNotifications((prev) => prev.filter((n) => n.id !== notifId));
      toast.success("Đã xóa thông báo.");
      fetchUnreadCount();
    } catch (err) {
      toast.error("Không thể xóa thông báo.");
    }
  };

  // Đánh dấu tất cả là đã đọc
  const handleMarkAllAsRead = async () => {
    try {
      await api.patch("/api/notifications/read-all");
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
      toast.success("Đã đánh dấu tất cả thông báo là đã đọc.");
    } catch (err) {
      console.error("Lỗi đánh dấu tất cả đã đọc:", err);
    }
  };

  // UC-35.3: Xóa tất cả thông báo đã đọc
  const handleDeleteAllRead = async () => {
    if (!confirm("Bạn có chắc chắn muốn xóa toàn bộ thông báo đã đọc?")) return;
    try {
      await api.delete("/api/notifications?onlyRead=true");
      setNotifications((prev) => prev.filter((n) => !n.isRead));
      toast.success("Đã xóa tất cả thông báo đã đọc.");
    } catch (err) {
      toast.error("Không thể xóa thông báo.");
    }
  };

  const filteredNotifications =
    filterTab === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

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
    <>
      <div className="relative" ref={popoverRef}>
        {/* Nút Chuông Thông Báo */}
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className={cn(
            "relative p-2 text-zinc-400 hover:text-zinc-100 bg-[#151820] border border-[#1f232b] rounded-lg flex items-center justify-center transition-colors cursor-pointer",
            isOpen && "text-emerald-400 border-emerald-500/50 bg-[#1a202c]"
          )}
          title="Thông báo hệ thống"
          aria-label="Xem thông báo"
        >
          <Bell className="w-4 h-4" />
          {unreadCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-500 text-white font-mono text-[10px] font-bold flex items-center justify-center shadow-md animate-pulse">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* Popover Dropdown Thông Báo - Mở rộng kích thước to, rõ ràng */}
        {isOpen && (
          <div className="absolute right-0 mt-2.5 w-[380px] sm:w-[460px] md:w-[490px] rounded-2xl bg-[#0e131f] border border-zinc-800/90 shadow-2xl z-50 overflow-hidden flex flex-col text-left animate-in fade-in zoom-in-95 duration-150">
            {/* Header Popover */}
            <div className="p-4 sm:p-4.5 border-b border-zinc-800/80 bg-zinc-900/70 flex items-center justify-between">
              <span className="font-bold text-sm sm:text-base text-white">
                Notifications ({unreadCount} unread)
              </span>

              <div className="flex items-center gap-2">
                {unreadCount > 0 && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleMarkAllAsRead}
                    className="h-8 px-2.5 text-xs font-semibold text-zinc-300 hover:text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                    title="Mark all as read"
                  >
                    <CheckCheck className="size-4 mr-1 text-emerald-400" />
                    <span>Read all</span>
                  </Button>
                )}
                {notifications.some((n) => n.isRead) && (
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={handleDeleteAllRead}
                    className="h-8 px-2.5 text-xs font-semibold text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    title="Delete read notifications"
                  >
                    <Trash2 className="size-3.5 mr-1 text-rose-400" />
                    <span>Clear Read</span>
                  </Button>
                )}
              </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex items-center gap-2.5 px-4 py-2.5 border-b border-zinc-800/60 bg-[#0a0f1d]">
              <Button
                size="sm"
                variant={filterTab === "all" ? "default" : "outline"}
                onClick={() => setFilterTab("all")}
                className="h-8 px-3 text-xs sm:text-[13px] font-semibold cursor-pointer"
              >
                All ({notifications.length})
              </Button>
              <Button
                size="sm"
                variant={filterTab === "unread" ? "default" : "outline"}
                onClick={() => setFilterTab("unread")}
                className="h-8 px-3 text-xs sm:text-[13px] font-semibold cursor-pointer"
              >
                Unread ({unreadCount})
              </Button>
            </div>

            {/* Notifications List */}
            <div
              style={{ colorScheme: "dark" }}
              className="max-h-[440px] overflow-y-auto divide-y divide-zinc-800/50 scrollbar-thin scrollbar-thumb-zinc-700"
            >
              {loading ? (
                <div className="py-14 flex flex-col items-center justify-center gap-2.5 text-zinc-500">
                  <Loader2 className="size-6 animate-spin text-emerald-500" />
                  <span className="text-xs">Loading notifications...</span>
                </div>
              ) : filteredNotifications.length === 0 ? (
                <div className="py-14 text-center text-zinc-500 flex flex-col items-center justify-center gap-2.5">
                  <Bell className="size-9 text-zinc-600 opacity-40" />
                  <p className="text-xs sm:text-sm">
                    {filterTab === "unread"
                      ? "No unread notifications."
                      : "Your notification inbox is empty."}
                  </p>
                </div>
              ) : (
                filteredNotifications.map((item) => (
                  <div
                    key={item.id}
                    onClick={() => handleOpenDetail(item)}
                    className={cn(
                      "p-4 hover:bg-zinc-800/50 transition-colors cursor-pointer flex items-start gap-3.5 relative group",
                      !item.isRead && "bg-emerald-950/15 border-l-4 border-emerald-500"
                    )}
                  >
                    {/* Icon */}
                    <div className="size-9 rounded-xl bg-zinc-800/90 border border-zinc-700/60 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                      {getNotificationIcon(item.type)}
                    </div>

                    {/* Content */}
                    <div className="flex-1 min-w-0 pr-1">
                      <div className="flex items-center justify-between gap-1.5">
                        <p
                          className={cn(
                            "text-xs sm:text-sm leading-snug line-clamp-2",
                            item.isRead ? "text-zinc-300 font-semibold" : "text-white font-bold"
                          )}
                        >
                          {item.title}
                        </p>
                        {!item.isRead && (
                          <span className="size-2.5 rounded-full bg-emerald-400 shrink-0 shadow-sm" />
                        )}
                      </div>
                      <p className="text-xs text-zinc-400 line-clamp-2 mt-1 leading-relaxed">
                        {item.content}
                      </p>
                      <span className="text-[11px] text-zinc-500 font-mono mt-1.5 block">
                        {item.timeAgo}
                      </span>
                    </div>

                    {/* Quick delete button */}
                    <button
                      type="button"
                      onClick={(e) => handleDeleteSingle(e, item.id)}
                      className="size-7 rounded-lg hover:bg-rose-500/20 text-zinc-500 hover:text-rose-400 flex items-center justify-center shrink-0 opacity-0 group-hover:opacity-100 transition-all cursor-pointer self-center"
                      title="Delete notification"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                ))
              )}
            </div>

            {/* Footer Popover */}
            <div className="p-3 border-t border-zinc-800/80 bg-zinc-900/50 text-center flex items-center justify-between px-5">
              <Link
                href="/notifications"
                onClick={() => setIsOpen(false)}
                className="text-xs sm:text-sm font-semibold text-emerald-400 hover:text-emerald-300 transition-colors inline-flex items-center gap-1.5"
              >
                <span>View all notifications</span>
                <span>→</span>
              </Link>
            </div>
          </div>
        )}
      </div>

      {/* Modal xem chi tiết thông báo (UC-35.2) */}
      <NotificationDetailModal
        open={detailModalOpen}
        onOpenChange={setDetailModalOpen}
        notification={selectedNotif}
        onDeleted={(deletedId) => {
          setNotifications((prev) => prev.filter((n) => n.id !== deletedId));
          fetchUnreadCount();
        }}
      />
    </>
  );
}
