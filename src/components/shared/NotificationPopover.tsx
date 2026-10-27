"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Check,
  CheckCheck,
  Clock,
  Dumbbell,
  CreditCard,
  AlertTriangle,
  Info,
  Calendar,
  Loader2,
  ExternalLink,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface NotificationItem {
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

export function NotificationPopover() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [filterTab, setFilterTab] = useState<"all" | "unread">("all");
  const popoverRef = useRef<HTMLDivElement>(null);

  // Lấy số lượng thông báo chưa đọc định kỳ hoặc khi mount
  const fetchUnreadCount = async () => {
    try {
      const res = await fetch("/api/notifications/unread-count");
      if (res.ok) {
        const json = await res.json();
        setUnreadCount(json.unreadCount ?? json.data?.unreadCount ?? 0);
      }
    } catch {
      // Bỏ qua lỗi ngầm khi chưa đăng nhập
    }
  };

  // Lấy danh sách thông báo
  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/notifications?limit=10");
      if (res.ok) {
        const json = await res.json();
        const items = json.data || [];
        setNotifications(items);
        setUnreadCount(json.unreadCount ?? items.filter((i: NotificationItem) => !i.isRead).length);
      }
    } catch (err) {
      console.error("Lỗi khi tải thông báo:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUnreadCount();
    // Polling nhẹ mỗi 45 giây để cập nhật badge thông báo
    const timer = setInterval(fetchUnreadCount, 45000);
    return () => clearInterval(timer);
  }, []);

  // Khi mở popover thì fetch lại danh sách
  useEffect(() => {
    if (isOpen) {
      fetchNotifications();
    }
  }, [isOpen]);

  // Đóng popover khi click ra ngoài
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

  // Đánh dấu 1 thông báo là đã đọc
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
      setIsOpen(false);
      router.push(item.linkUrl);
    }
  };

  // Đánh dấu tất cả là đã đọc
  const handleMarkAllAsRead = async () => {
    try {
      await fetch("/api/notifications/read-all", { method: "PATCH" });
      setNotifications((prev) => prev.map((n) => ({ ...n, isRead: true })));
      setUnreadCount(0);
    } catch (err) {
      console.error("Lỗi đánh dấu tất cả đã đọc:", err);
    }
  };

  const filteredNotifications =
    filterTab === "unread"
      ? notifications.filter((n) => !n.isRead)
      : notifications;

  // Icon biểu diễn theo loại thông báo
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

      {/* Popover Dropdown Thông Báo */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-[#0b101b] border border-zinc-800 shadow-2xl z-50 overflow-hidden flex flex-col text-left animate-in fade-in zoom-in-95 duration-150">
          {/* Header Popover */}
          <div className="p-3.5 border-b border-zinc-800/80 bg-zinc-900/60 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="font-bold text-sm text-white">Thông báo</span>
              {unreadCount > 0 && (
                <span className="text-[10px] font-mono font-bold px-1.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  {unreadCount} mới
                </span>
              )}
            </div>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="text-[11px] text-zinc-400 hover:text-emerald-400 flex items-center gap-1 transition-colors cursor-pointer"
                title="Đánh dấu tất cả là đã đọc"
              >
                <CheckCheck className="size-3.5" />
                <span>Đọc tất cả</span>
              </button>
            )}
          </div>

          {/* Filter Tabs */}
          <div className="flex items-center gap-2 px-3.5 py-2 border-b border-zinc-800/50 bg-[#0d1422] text-xs">
            <button
              type="button"
              onClick={() => setFilterTab("all")}
              className={cn(
                "px-2.5 py-1 rounded-md transition-colors font-medium text-xs cursor-pointer",
                filterTab === "all"
                  ? "bg-zinc-800 text-white font-semibold shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              Tất cả ({notifications.length})
            </button>
            <button
              type="button"
              onClick={() => setFilterTab("unread")}
              className={cn(
                "px-2.5 py-1 rounded-md transition-colors font-medium text-xs cursor-pointer",
                filterTab === "unread"
                  ? "bg-zinc-800 text-emerald-400 font-semibold shadow-sm"
                  : "text-zinc-400 hover:text-zinc-200"
              )}
            >
              Chưa đọc ({unreadCount})
            </button>
          </div>

          {/* Danh sách thông báo */}
          <div
            style={{ colorScheme: "dark" }}
            className="max-h-[360px] overflow-y-auto divide-y divide-zinc-800/50 scrollbar-thin scrollbar-thumb-zinc-700"
          >
            {loading ? (
              <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-500">
                <Loader2 className="size-6 animate-spin text-emerald-500" />
                <span className="text-xs">Đang tải thông báo...</span>
              </div>
            ) : filteredNotifications.length === 0 ? (
              <div className="py-12 text-center text-zinc-500 flex flex-col items-center justify-center gap-2">
                <Bell className="size-8 text-zinc-600 opacity-40" />
                <p className="text-xs">
                  {filterTab === "unread"
                    ? "Bạn không có thông báo chưa đọc nào."
                    : "Hòm thư thông báo hiện đang trống."}
                </p>
              </div>
            ) : (
              filteredNotifications.map((item) => (
                <div
                  key={item.id}
                  onClick={() => handleMarkAsRead(item)}
                  className={cn(
                    "p-3.5 hover:bg-zinc-900/60 transition-colors cursor-pointer flex items-start gap-3 relative group",
                    !item.isRead && "bg-emerald-950/15"
                  )}
                >
                  {/* Icon phân loại */}
                  <div className="size-8 rounded-xl bg-zinc-800/80 border border-zinc-700/60 flex items-center justify-center shrink-0 mt-0.5 shadow-sm">
                    {getNotificationIcon(item.type)}
                  </div>

                  {/* Nội dung thông báo */}
                  <div className="flex-1 min-w-0 pr-2">
                    <div className="flex items-center justify-between gap-1">
                      <p
                        className={cn(
                          "text-xs leading-snug line-clamp-1",
                          item.isRead ? "text-zinc-300 font-normal" : "text-white font-bold"
                        )}
                      >
                        {item.title}
                      </p>
                      {!item.isRead && (
                        <span className="size-2 rounded-full bg-emerald-400 shrink-0" />
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-400 line-clamp-2 mt-0.5 leading-relaxed">
                      {item.content}
                    </p>
                    <span className="text-[10px] text-zinc-500 font-mono mt-1 block">
                      {item.timeAgo}
                    </span>
                  </div>

                  {/* Icon link */}
                  {item.linkUrl && (
                    <ExternalLink className="size-3 text-zinc-600 group-hover:text-emerald-400 shrink-0 transition-colors self-center opacity-0 group-hover:opacity-100" />
                  )}
                </div>
              ))
            )}
          </div>

          {/* Footer Popover */}
          <div className="p-2.5 border-t border-zinc-800/80 bg-zinc-900/40 text-center">
            <Link
              href="/thong-bao"
              onClick={() => setIsOpen(false)}
              className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition-colors inline-flex items-center gap-1.5"
            >
              <span>Xem tất cả thông báo</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
