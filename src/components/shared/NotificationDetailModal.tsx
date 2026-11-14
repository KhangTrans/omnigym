"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  CreditCard,
  AlertTriangle,
  Info,
  Trash2,
  ArrowRight,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";

export interface NotificationDetailItem {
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

interface NotificationDetailModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  notification: NotificationDetailItem | null;
  onDeleted?: (id: string) => void;
}

export function NotificationDetailModal({
  open,
  onOpenChange,
  notification,
  onDeleted,
}: NotificationDetailModalProps) {
  const router = useRouter();
  const [deleting, setDeleting] = useState(false);

  if (!notification) return null;

  const handleDelete = async () => {
    try {
      setDeleting(true);
      const res = await fetch(`/api/notifications/${notification.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        throw new Error("Unable to delete notification.");
      }
      toast.success("Notification deleted successfully!");
      if (onDeleted) onDeleted(notification.id);
      onOpenChange(false);
    } catch (err: any) {
      toast.error(err?.message || "Failed to delete notification.");
    } finally {
      setDeleting(false);
    }
  };

  // Resolve valid routes and prevent 404 errors
  const resolveValidRoute = (rawUrl?: string | null, type?: string, title?: string): string => {
    let url = (rawUrl || "").trim();
    const titleLower = (title || "").toLowerCase();

    // Check if notification is a reschedule request
    const isReschedule =
      type === "RESCHEDULE_REQUEST" ||
      titleLower.includes("đổi lịch") ||
      titleLower.includes("dời lịch") ||
      titleLower.includes("reschedule");

    // Check if context is trainer
    const isTrainerContext =
      url.includes("/trainer") ||
      (typeof window !== "undefined" && window.location.pathname.startsWith("/trainer"));

    if (isReschedule && isTrainerContext) {
      return "/trainer/reschedule/requests";
    }

    if (!url) {
      if (type === "PLATEAU_ALERT" || titleLower.includes("chững") || titleLower.includes("plateau")) {
        return isTrainerContext ? "/trainer/customers" : "/body-metrics?highlight=plateau";
      }
      if (titleLower.includes("dinh dưỡng") || titleLower.includes("nutrition")) {
        return "/nutrition-plan";
      }
      if (titleLower.includes("cột mốc") || titleLower.includes("đánh giá") || titleLower.includes("milestone")) {
        return isTrainerContext ? "/trainer/customers" : "/body-metrics?highlight=milestone";
      }
      if (isReschedule) {
        return isTrainerContext ? "/trainer/reschedule/requests" : "/luyen-tap";
      }
      if (type === "PAYMENT_SUCCESS" || titleLower.includes("thanh toán") || titleLower.includes("gói tập") || titleLower.includes("payment")) {
        return "/profile?tab=membership";
      }
      return isTrainerContext ? "/trainer/calendar" : "/luyen-tap";
    }

    if (url.startsWith("/tai-khoan")) {
      return url.includes("packages") || url.includes("membership")
        ? "/profile?tab=membership"
        : "/profile";
    }

    if (url.startsWith("/lich-su-giao-dich")) {
      return "/transaction-history";
    }

    if (isReschedule && (url.includes("/trainer") || isTrainerContext)) {
      return "/trainer/reschedule/requests";
    }

    if (url.includes("/trainer/reschedule") || (url.includes("/trainer/") && (titleLower.includes("dời lịch") || titleLower.includes("đổi lịch") || titleLower.includes("reschedule")))) {
      return "/trainer/reschedule/requests";
    }

    if (url.startsWith("/trainer/schedule")) {
      return "/trainer/calendar";
    }

    if (url.startsWith("/luyen-tap") || url.startsWith("/workout")) {
      return isTrainerContext ? "/trainer/calendar" : "/luyen-tap";
    }

    if (url.startsWith("/thong-bao")) {
      return isTrainerContext ? "/trainer/notifications" : "/notifications";
    }

    if (url === "/dashboard") {
      return isTrainerContext ? "/trainer/calendar" : "/luyen-tap";
    }

    return url;
  };

  // Helper to extract a target date (YYYY-MM-DD) from notification content or title
  const extractTargetDate = (text?: string | null, createdAt?: string): string | null => {
    if (!text) return null;

    // 1. Matches ISO format: 2026-10-27 or 2026/10/27
    const isoMatch = text.match(/\b(202\d)[-/](0?[1-9]|1[0-2])[-/](0?[1-9]|[12]\d|3[01])\b/);
    if (isoMatch) {
      const y = isoMatch[1];
      const m = isoMatch[2].padStart(2, "0");
      const d = isoMatch[3].padStart(2, "0");
      return `${y}-${m}-${d}`;
    }

    // 2. Matches DD/MM/YYYY or DD-MM-YYYY (e.g. 27/10/2026)
    const fullDmyMatch = text.match(/\b(0?[1-9]|[12]\d|3[01])[-/](0?[1-9]|1[0-2])[-/](202\d)\b/);
    if (fullDmyMatch) {
      const d = fullDmyMatch[1].padStart(2, "0");
      const m = fullDmyMatch[2].padStart(2, "0");
      const y = fullDmyMatch[3];
      return `${y}-${m}-${d}`;
    }

    // 3. Matches "ngày DD/MM" or "vào DD/MM" or "DD/MM" (e.g. "ngày 27/10" or "vào 27/10 lúc 09:00")
    const shortDmyMatch = text.match(/(?:ngày|vào)?\s*([0-3]?\d)[-/](0?[1-9]|1[0-2])(?!\d)/i);
    if (shortDmyMatch) {
      const d = shortDmyMatch[1].padStart(2, "0");
      const m = shortDmyMatch[2].padStart(2, "0");
      const year = createdAt ? new Date(createdAt).getFullYear() : 2026;
      return `${year}-${m}-${d}`;
    }

    return null;
  };

  const handleNavigate = () => {
    onOpenChange(false);
    let target = resolveValidRoute(notification.linkUrl, notification.type, notification.title);
    const titleLower = (notification.title || "").toLowerCase();
    const contentLower = (notification.content || "").toLowerCase();

    // 1. Extract target date if navigating to calendar or workout schedule
    if (target.includes("/trainer/calendar") || target.includes("/workout")) {
      const targetDate =
        extractTargetDate(notification.linkUrl, notification.createdAt) ||
        extractTargetDate(notification.content, notification.createdAt) ||
        extractTargetDate(notification.title, notification.createdAt);

      if (targetDate && !target.includes("date=")) {
        target = target.includes("?")
          ? `${target}&date=${targetDate}`
          : `${target}?date=${targetDate}`;
      }
    }

    // 2. Extract customer code if navigating to trainer customers
    if (target.includes("/trainer/customers") && !target.includes("highlight=")) {
      const codeMatch = (notification.content || "").match(/\b(CUS-[\w-]+)\b/i);
      if (codeMatch) {
        target = target.includes("?")
          ? `${target}&highlight=${codeMatch[1]}`
          : `${target}?highlight=${codeMatch[1]}`;
      }
    }

    // 3. Attach contextual highlight query parameters
    if (
      (notification.type === "SYSTEM" || notification.type === "MILESTONE_REVIEW") &&
      (titleLower.includes("cột mốc") || titleLower.includes("đánh giá") || contentLower.includes("milestone")) &&
      !target.includes("highlight")
    ) {
      target = target.includes("?") ? `${target}&highlight=milestone` : `${target}?highlight=milestone`;
    } else if (
      (notification.type === "PLATEAU_ALERT" || titleLower.includes("chững") || titleLower.includes("plateau")) &&
      !target.includes("highlight")
    ) {
      target = target.includes("?") ? `${target}&highlight=plateau` : `${target}?highlight=plateau`;
    } else if (
      (notification.type === "RESCHEDULE_REQUEST" || titleLower.includes("reschedule") || titleLower.includes("dời lịch") || titleLower.includes("đổi lịch")) &&
      !target.includes("highlight")
    ) {
      target = target.includes("?") ? `${target}&highlight=reschedule` : `${target}?highlight=reschedule`;
    } else if (
      (notification.type === "SCHEDULE_NEW" || notification.type === "SESSION_COMPLETED") &&
      !target.includes("highlight")
    ) {
      target = target.includes("?") ? `${target}&highlight=session` : `${target}?highlight=session`;
    }

    router.push(target);
  };

  const getTypeMeta = (type: string, title: string) => {
    const titleLower = title.toLowerCase();

    // Special treatment for Milestone / Evaluation notifications
    if (titleLower.includes("cột mốc") || titleLower.includes("đánh giá") || titleLower.includes("milestone")) {
      return {
        label: "Milestone Review",
        icon: <Sparkles className="size-5 text-emerald-400" />,
        iconBg: "bg-emerald-500/10",
        iconBorder: "border-emerald-500/25",
        glow: "shadow-emerald-500/20",
        badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
      };
    }

    switch (type) {
      case "SCHEDULE_NEW":
        return {
          label: "New Schedule",
          icon: <Calendar className="size-5 text-cyan-400" />,
          iconBg: "bg-cyan-500/10",
          iconBorder: "border-cyan-500/25",
          glow: "shadow-cyan-500/20",
          badgeClass: "bg-cyan-500/10 text-cyan-400 border-cyan-500/20",
        };
      case "SCHEDULE_REMINDER":
        return {
          label: "Schedule Reminder",
          icon: <Clock className="size-5 text-blue-400" />,
          iconBg: "bg-blue-500/10",
          iconBorder: "border-blue-500/25",
          glow: "shadow-blue-500/20",
          badgeClass: "bg-blue-500/10 text-blue-400 border-blue-500/20",
        };
      case "RESCHEDULE_REQUEST":
        return {
          label: "Reschedule",
          icon: <Clock className="size-5 text-amber-400" />,
          iconBg: "bg-amber-500/10",
          iconBorder: "border-amber-500/25",
          glow: "shadow-amber-500/20",
          badgeClass: "bg-amber-500/10 text-amber-400 border-amber-500/20",
        };
      case "PAYMENT_SUCCESS":
        return {
          label: "Billing",
          icon: <CreditCard className="size-5 text-emerald-400" />,
          iconBg: "bg-emerald-500/10",
          iconBorder: "border-emerald-500/25",
          glow: "shadow-emerald-500/20",
          badgeClass: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
        };
      case "PLATEAU_ALERT":
        return {
          label: "Plateau Alert",
          icon: <AlertTriangle className="size-5 text-rose-400" />,
          iconBg: "bg-rose-500/10",
          iconBorder: "border-rose-500/25",
          glow: "shadow-rose-500/20",
          badgeClass: "bg-rose-500/10 text-rose-400 border-rose-500/20",
        };
      default:
        return {
          label: "System",
          icon: <Info className="size-5 text-indigo-400" />,
          iconBg: "bg-indigo-500/10",
          iconBorder: "border-indigo-500/25",
          glow: "shadow-indigo-500/20",
          badgeClass: "bg-indigo-500/10 text-indigo-400 border-indigo-500/20",
        };
    }
  };

  const meta = getTypeMeta(notification.type, notification.title);

  const formattedDateTime = new Date(notification.createdAt).toLocaleString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="w-full max-w-lg !block !p-0 !gap-0 bg-zinc-950 text-white border-zinc-800/80 shadow-2xl rounded-2xl overflow-hidden ring-1 ring-white/10">
        <div className="flex flex-col w-full">
          {/* Header */}
          <div className="shrink-0 relative px-6 py-4.5 border-b border-zinc-800/70 bg-zinc-900/40 backdrop-blur flex items-center justify-between pr-12">
            <div className="flex items-center gap-3.5 min-w-0">
              <div
                className={`size-11 rounded-xl ${meta.iconBg} border ${meta.iconBorder} flex items-center justify-center shrink-0 shadow-lg ${meta.glow}`}
              >
                {meta.icon}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <DialogTitle className="text-base font-bold text-white tracking-tight">
                    Notification Details
                  </DialogTitle>
                  <span
                    className={`text-[11px] font-medium px-2.5 py-0.5 rounded-full border ${meta.badgeClass}`}
                  >
                    {meta.label}
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">
                  {notification.timeAgo}
                </p>
              </div>
            </div>
          </div>

          {/* Content Body */}
          <div className="p-6 space-y-4 max-h-[60vh] overflow-y-auto">
            {/* Title & Timestamp Section */}
            <div className="space-y-1">
              <h3 className="text-base sm:text-lg font-bold text-zinc-100 leading-snug tracking-tight">
                {notification.title}
              </h3>
              <p className="text-xs text-zinc-500 flex items-center gap-1.5 font-mono">
                <Clock className="size-3 text-zinc-500 shrink-0" />
                <span>{formattedDateTime}</span>
              </p>
            </div>

            {/* Message Card */}
            <div className="p-4 sm:p-5 rounded-xl bg-zinc-900/50 border border-zinc-800/80 shadow-inner">
              <p className="text-zinc-300 text-sm leading-relaxed whitespace-pre-line font-normal">
                {notification.content}
              </p>
            </div>
          </div>

          {/* Actions Footer */}
          <div className="shrink-0 p-4 border-t border-zinc-800/70 bg-zinc-950 flex items-center justify-between gap-3">
            {/* Delete button */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleDelete}
              disabled={deleting}
              className="border-rose-950/40 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 hover:border-rose-800/60 text-xs h-9 px-3.5 cursor-pointer flex items-center gap-1.5 transition-colors"
            >
              {deleting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Trash2 className="size-3.5" />
              )}
              <span>Delete</span>
            </Button>

            <div className="flex items-center gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="border-zinc-800 text-zinc-400 hover:text-zinc-200 text-xs h-9 px-4 cursor-pointer hover:bg-zinc-900 transition-colors"
              >
                Close
              </Button>

              <Button
                type="button"
                size="sm"
                onClick={handleNavigate}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs h-9 px-4.5 cursor-pointer shadow-lg shadow-emerald-950/40 flex items-center gap-1.5 transition-all active:scale-95"
              >
                <span>Go to Page</span>
                <ArrowRight className="size-3.5" />
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
