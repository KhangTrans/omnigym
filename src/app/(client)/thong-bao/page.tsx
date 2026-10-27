"use client";

import React, { useState, useEffect } from "react";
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
  Search,
  Filter,
  ArrowLeft,
  RefreshCw,
} from "lucide-react";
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

interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function ClientNotificationsPage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    page: 1,
    limit: 15,
    total: 0,
    totalPages: 1,
  });
  const [unreadCount, setUnreadCount] = useState(0);

  // Bộ lọc
  const [tabFilter, setTabFilter] = useState<"ALL" | "UNREAD" | "SCHEDULE" | "PAYMENT" | "SYSTEM">("ALL");
  const [searchKeyword, setSearchKeyword] = useState("");

  const fetchNotifications = async (page = 1) => {
    setLoading(true);
    try {
      let url = `/api/notifications?page=${page}&limit=15`;
      if (tabFilter === "UNREAD") {
        url += "&isRead=false";
      } else if (tabFilter === "SCHEDULE") {
        url += "&type=SCHEDULE_REMINDER";
      } else if (tabFilter === "PAYMENT") {
        url += "&type=PAYMENT_SUCCESS";
      } else if (tabFilter === "SYSTEM") {
        url += "&type=SYSTEM";
      }

      const res = await fetch(url);
      if (res.ok) {
        const json = await res.json();
        setNotifications(json.data || []);
        if (json.pagination) {
          setPagination(json.pagination);
        }
        setUnreadCount(json.unreadCount ?? 0);
      }
    } catch (err) {
      console.error("Lỗi khi tải thông báo:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications(1);
  }, [tabFilter]);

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

  const getNotificationIcon = (type: string) => {
    switch (type) {
      case "SCHEDULE_NEW":
      case "SCHEDULE_REMINDER":
        return <Calendar className="size-4.5 text-cyan-400" />;
      case "RESCHEDULE_REQUEST":
        return <Clock className="size-4.5 text-amber-400" />;
      case "PAYMENT_SUCCESS":
        return <CreditCard className="size-4.5 text-emerald-400" />;
      case "PLATEAU_ALERT":
        return <AlertTriangle className="size-4.5 text-rose-400" />;
      default:
        return <Info className="size-4.5 text-indigo-400" />;
    }
  };

  const getTypeLabel = (type: string) => {
    switch (type) {
      case "SCHEDULE_NEW":
        return { label: "Lịch tập mới", tone: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" };
      case "SCHEDULE_REMINDER":
        return { label: "Nhắc buổi tập", tone: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20" };
      case "RESCHEDULE_REQUEST":
        return { label: "Đổi lịch tập", tone: "bg-amber-500/10 text-amber-300 border-amber-500/20" };
      case "PAYMENT_SUCCESS":
        return { label: "Giao dịch / Gói tập", tone: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" };
      case "PLATEAU_ALERT":
        return { label: "Cảnh báo thể trạng", tone: "bg-rose-500/10 text-rose-400 border-rose-500/20" };
      default:
        return { label: "Hệ thống", tone: "bg-zinc-800 text-zinc-300 border-zinc-700" };
    }
  };

  const displayedNotifications = notifications.filter((item) => {
    if (!searchKeyword.trim()) return true;
    const q = searchKeyword.toLowerCase();
    return item.title.toLowerCase().includes(q) || item.content.toLowerCase().includes(q);
  });

  return (
    <div className="min-h-screen bg-[#070b13] text-zinc-100">
      <div className="max-w-4xl mx-auto py-8 px-4 sm:px-6 space-y-6">
        {/* ========================================================= */}
        {/* TOP BAR / NAVIGATION */}
        {/* ========================================================= */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-zinc-800/80">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <Link
                href="/dashboard"
                className="text-zinc-400 hover:text-white p-1 rounded-lg hover:bg-zinc-800/60 transition-colors"
                title="Quay lại Tổng quan"
              >
                <ArrowLeft className="size-5" />
              </Link>
              <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
                <span>Hòm thư thông báo</span>
                {unreadCount > 0 && (
                  <span className="text-xs font-mono font-bold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    {unreadCount} chưa đọc
                  </span>
                )}
              </h1>
            </div>
            <p className="text-xs text-zinc-400 pl-8">
              Cập nhật mới về lịch hẹn cùng PT, xác nhận buổi tập, thanh toán gói tập và tin tức OmniGym
            </p>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-auto pl-8 sm:pl-0">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllAsRead}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold bg-zinc-900 border border-zinc-700/80 text-zinc-300 hover:text-white hover:border-emerald-500/50 transition-all cursor-pointer shadow-sm"
              >
                <CheckCheck className="size-3.5 text-emerald-400" />
                <span>Đánh dấu tất cả đã đọc</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => fetchNotifications(pagination.page)}
              className="p-2 rounded-xl text-zinc-400 hover:text-white bg-zinc-900 border border-zinc-800 hover:border-zinc-700 transition-colors cursor-pointer"
              title="Làm mới"
            >
              <RefreshCw className={cn("size-4", loading && "animate-spin text-emerald-400")} />
            </button>
          </div>
        </div>

        {/* ========================================================= */}
        {/* TABS LỌC & THANH TÌM KIẾM */}
        {/* ========================================================= */}
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          {/* Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0 scrollbar-none">
            {[
              { id: "ALL", label: "Tất cả" },
              { id: "UNREAD", label: `Chưa đọc ${unreadCount > 0 ? `(${unreadCount})` : ""}` },
              { id: "SCHEDULE", label: "Lịch tập & PT" },
              { id: "PAYMENT", label: "Gói tập & Phí" },
              { id: "SYSTEM", label: "Hệ thống" },
            ].map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => setTabFilter(t.id as any)}
                className={cn(
                  "px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer border",
                  tabFilter === t.id
                    ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30 shadow-sm"
                    : "bg-[#0b101b] text-zinc-400 border-zinc-800 hover:border-zinc-700 hover:text-zinc-200"
                )}
              >
                {t.label}
              </button>
            ))}
          </div>

          {/* Search Box */}
          <div className="relative md:w-64 shrink-0">
            <Search className="size-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              placeholder="Tìm kiếm thông báo..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-[#0b101b] border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50 transition-colors"
            />
          </div>
        </div>

        {/* ========================================================= */}
        {/* DANH SÁCH THÔNG BÁO CHÍNH */}
        {/* ========================================================= */}
        <div className="rounded-2xl border border-zinc-800/80 bg-[#0a0f1d] overflow-hidden shadow-lg divide-y divide-zinc-800/60">
          {loading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-zinc-500">
              <Loader2 className="size-8 animate-spin text-emerald-500" />
              <p className="text-xs uppercase tracking-wider font-semibold">Đang tải danh sách thông báo...</p>
            </div>
          ) : displayedNotifications.length === 0 ? (
            <div className="py-20 text-center text-zinc-500 space-y-3">
              <div className="size-14 rounded-2xl bg-zinc-900/60 border border-zinc-800 flex items-center justify-center mx-auto text-zinc-600">
                <Bell className="size-7" />
              </div>
              <p className="text-sm font-semibold text-zinc-300">Không tìm thấy thông báo phù hợp</p>
              <p className="text-xs text-zinc-500 max-w-sm mx-auto">
                Hiện tại bạn không có thông báo nào trong danh mục này hoặc từ khóa tìm kiếm không khớp.
              </p>
            </div>
          ) : (
            displayedNotifications.map((item) => {
              const typeInfo = getTypeLabel(item.type);
              return (
                <div
                  key={item.id}
                  onClick={() => handleMarkAsRead(item)}
                  className={cn(
                    "p-4 sm:p-5 flex items-start gap-3.5 sm:gap-4 transition-all cursor-pointer group hover:bg-[#101728]",
                    !item.isRead ? "bg-emerald-950/15 border-l-4 border-l-emerald-500" : "bg-transparent"
                  )}
                >
                  {/* Icon phân loại */}
                  <div className="size-10 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center shrink-0 shadow-sm mt-0.5 group-hover:scale-105 transition-transform">
                    {getNotificationIcon(item.type)}
                  </div>

                  {/* Chi tiết nội dung */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className={cn(
                            "text-[10px] font-mono font-bold uppercase tracking-wider px-2 py-0.5 rounded-md border",
                            typeInfo.tone
                          )}
                        >
                          {typeInfo.label}
                        </span>
                        {!item.isRead && (
                          <span className="size-2 rounded-full bg-emerald-400 shrink-0" />
                        )}
                      </div>
                      <span className="text-[11px] font-mono text-zinc-500">
                        {item.timeAgo}
                      </span>
                    </div>

                    <h3
                      className={cn(
                        "text-sm tracking-tight leading-snug group-hover:text-emerald-300 transition-colors",
                        item.isRead ? "text-zinc-200 font-semibold" : "text-white font-black"
                      )}
                    >
                      {item.title}
                    </h3>

                    <p className="text-xs text-zinc-400 leading-relaxed pt-0.5">
                      {item.content}
                    </p>
                  </div>

                  {/* Nút điều hướng */}
                  {item.linkUrl && (
                    <div className="hidden sm:flex items-center gap-1 text-xs font-semibold text-zinc-500 group-hover:text-emerald-400 shrink-0 transition-colors self-center">
                      <span>Xem</span>
                      <ExternalLink className="size-3.5" />
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* ========================================================= */}
        {/* PHÂN TRANG */}
        {/* ========================================================= */}
        {pagination.totalPages > 1 && (
          <div className="flex items-center justify-between pt-2 text-xs text-zinc-400">
            <span>
              Trang {pagination.page} / {pagination.totalPages} ({pagination.total} thông báo)
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={pagination.page <= 1}
                onClick={() => fetchNotifications(pagination.page - 1)}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 disabled:opacity-40 hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Trước
              </button>
              <button
                type="button"
                disabled={pagination.page >= pagination.totalPages}
                onClick={() => fetchNotifications(pagination.page + 1)}
                className="px-3 py-1.5 rounded-lg bg-zinc-900 border border-zinc-800 disabled:opacity-40 hover:bg-zinc-800 transition-colors cursor-pointer"
              >
                Sau
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
