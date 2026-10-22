"use client";

import { useState, useMemo } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Phone,
  Package as PackageIcon,
  CheckCircle2,
  AlertCircle,
  Activity,
  X,
  Search,
  RefreshCw,
  ShieldCheck,
  Calendar,
  Lock,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { Avatar, ButtonLink, OPage } from "@/components/ops/kit";
import { ScheduleCalendar } from "@/components/shared/ScheduleCalendar";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { CUSTOMERS } from "@/lib/mock/trainer";

// --- ĐỊNH NGHĨA 8 SLOT CHUẨN CỦA PHÒNG GYM OMNIGYM ---
export interface StandardSlotDef {
  slotNumber: number;
  name: string;
  startTime: string;
  endTime: string;
  period: "morning" | "afternoon" | "evening";
  periodLabel: string;
}

export const STANDARD_SLOTS: StandardSlotDef[] = [
  { slotNumber: 1, name: "Slot 1", startTime: "05:00", endTime: "06:30", period: "morning", periodLabel: "Sáng" },
  { slotNumber: 2, name: "Slot 2", startTime: "07:00", endTime: "08:30", period: "morning", periodLabel: "Sáng" },
  { slotNumber: 3, name: "Slot 3", startTime: "09:00", endTime: "10:30", period: "morning", periodLabel: "Sáng" },
  { slotNumber: 4, name: "Slot 4", startTime: "11:00", endTime: "12:30", period: "afternoon", periodLabel: "Trưa" },
  { slotNumber: 5, name: "Slot 5", startTime: "13:00", endTime: "14:30", period: "afternoon", periodLabel: "Chiều" },
  { slotNumber: 6, name: "Slot 6", startTime: "15:00", endTime: "16:30", period: "afternoon", periodLabel: "Chiều" },
  { slotNumber: 7, name: "Slot 7", startTime: "17:00", endTime: "18:30", period: "evening", periodLabel: "Tối" },
  { slotNumber: 8, name: "Slot 8", startTime: "19:00", endTime: "20:30", period: "evening", periodLabel: "Tối" },
];

// --- TYPES FOR TRAINER PERSONAL CALENDAR ---
export interface PersonalCustomerInfo {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  phone: string | null;
  customerCode: string;
}

export interface PersonalPackageInfo {
  id: string;
  name: string;
  remainingSessions: number;
  totalSessions: number;
}

export interface PersonalSessionItem {
  sessionId: string;
  startTime: string;
  endTime: string;
  status: "SCHEDULED" | "COMPLETED" | "RESCHEDULED" | "CANCELLED";
  rescheduleTime: string | null;
  rescheduleReason: string | null;
  sessionNotes: string | null;
  rpeScore: number | null;
  customer: PersonalCustomerInfo;
  package: PersonalPackageInfo;
  workoutPlanTitle: string | null;
  isAdvanceBookingCompliant: boolean;
  isVerifiedCompleted: boolean;
}

export interface PersonalDayOffItem {
  id: string;
  offDate: string | null;
  dayOfWeek: number | null;
  reason: string | null;
  status: string;
}

export interface PersonalKpiSummary {
  totalSessions: number;
  scheduledSessions: number;
  completedSessions: number;
  rescheduledSessions: number;
  cancelledSessions: number;
  totalTeachingHours: number;
  activeClientsCount: number;
}

export interface PersonalScheduleApiResponse {
  timeRange: {
    startDate: string;
    endDate: string;
  };
  kpi: PersonalKpiSummary;
  sessions: PersonalSessionItem[];
  dayOffs: PersonalDayOffItem[];
}

// Hàm format giờ HH:mm
function formatTime(isoString: string): string {
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString("vi-VN", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false,
    });
  } catch {
    return isoString;
  }
}

// Kiểm tra trạng thái thời gian ca tập so với thời điểm hiện tại
export type SessionTimeStatus = "upcoming" | "active" | "ended";

function getSessionTimeStatus(startTime: string, endTime: string): SessionTimeStatus {
  try {
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);
    // Cho phép HLV chuẩn bị và vào dạy trước giờ tập tối đa 15 phút
    const earlyBufferMs = 15 * 60 * 1000;

    if (now.getTime() < start.getTime() - earlyBufferMs) {
      return "upcoming"; // Chưa tới giờ tập
    }
    if (now.getTime() > end.getTime()) {
      return "ended"; // Đã kết thúc ca tập
    }
    return "active"; // Đang trong khung giờ tập (được phép vào dạy)
  } catch {
    return "upcoming";
  }
}

// Khớp một ca tập vào 1 trong 8 Slot chuẩn
function findSessionInSlot(
  daySessions: PersonalSessionItem[],
  slot: StandardSlotDef
): PersonalSessionItem | undefined {
  return daySessions.find((s) => {
    const sStart = formatTime(s.startTime);
    if (sStart === slot.startTime) return true;

    const [sH, sM] = sStart.split(":").map(Number);
    const [slotH, slotM] = slot.startTime.split(":").map(Number);
    if (isNaN(sH) || isNaN(slotH)) return false;
    const diff = Math.abs((sH * 60 + (sM || 0)) - (slotH * 60 + (slotM || 0)));
    return diff < 45;
  });
}

// Hàm sinh dữ liệu mẫu thích ứng với tuần/tháng hiện tại khi chưa đăng nhập vai trò HLV
function generateMockSchedule(
  startStr: string,
  endStr: string,
  filter: string,
  search: string
): PersonalScheduleApiResponse {
  const startDate = new Date(startStr);
  const samplePlans = [
    "Giáo án Tăng cơ Chuyên sâu",
    "Giáo án Giảm mỡ Nhanh",
    "Phục hồi Thể lực & Sức bền",
    "Cardio & Giảm mỡ Vùng bụng",
  ];

  // Khởi tạo các ca tập mẫu rơi đúng vào các Slot chuẩn (Slot 8 lúc 19:00 Thứ Năm, Slot 5 lúc 13:00 Thứ Bảy...)
  const sampleTimes = [
    { dayOffset: 3, slotDef: STANDARD_SLOTS[7], cusIdx: 1, status: "SCHEDULED" as const, pkgName: "Gói PT Trải Nghiệm - 10 buổi" }, // Thứ Năm Slot 8: 19:00 - 20:30
    { dayOffset: 5, slotDef: STANDARD_SLOTS[4], cusIdx: 1, status: "SCHEDULED" as const, pkgName: "Gói PT Trải Nghiệm - 10 buổi" }, // Thứ Bảy Slot 5: 13:00 - 14:30
    { dayOffset: 0, slotDef: STANDARD_SLOTS[1], cusIdx: 0, status: "COMPLETED" as const, pkgName: "PT 1 kèm 1 Tăng Cơ 24 buổi" }, // Thứ Hai Slot 2: 07:00 - 08:30
    { dayOffset: 1, slotDef: STANDARD_SLOTS[2], cusIdx: 2, status: "SCHEDULED" as const, pkgName: "PT Giảm Mỡ Cấp Tốc 36 buổi" }, // Thứ Ba Slot 3: 09:00 - 10:30
    { dayOffset: 4, slotDef: STANDARD_SLOTS[6], cusIdx: 3, status: "SCHEDULED" as const, pkgName: "PT Thể Lực & Sức Bền 24 buổi" }, // Thứ Sáu Slot 7: 17:00 - 18:30
  ];

  let rawList: PersonalSessionItem[] = sampleTimes.map((s, idx) => {
    const sDate = new Date(startDate);
    sDate.setDate(startDate.getDate() + s.dayOffset);
    const datePart = sDate.toISOString().slice(0, 10);
    const cus = CUSTOMERS[s.cusIdx % CUSTOMERS.length];

    return {
      sessionId: `mock-sess-${idx + 1}`,
      startTime: `${datePart}T${s.slotDef.startTime}:00.000Z`,
      endTime: `${datePart}T${s.slotDef.endTime}:00.000Z`,
      status: s.status,
      rescheduleTime: null,
      rescheduleReason: null,
      sessionNotes: "Tập trung kỹ thuật chuẩn và kiểm soát nhịp thở",
      rpeScore: s.status === "COMPLETED" ? 8 : null,
      customer: {
        id: cus.id,
        fullName: cus.name,
        avatarUrl: null,
        phone: cus.phone,
        customerCode: `CUS-00${s.cusIdx + 1}`,
      },
      package: {
        id: `pkg-${idx + 1}`,
        name: s.pkgName,
        remainingSessions: Math.max(2, cus.sessionsTotal - cus.sessionsDone),
        totalSessions: cus.sessionsTotal,
      },
      workoutPlanTitle: samplePlans[idx % samplePlans.length],
      isAdvanceBookingCompliant: true,
      isVerifiedCompleted: s.status === "COMPLETED",
    };
  });

  if (filter !== "ALL") {
    rawList = rawList.filter((x) => x.status === filter);
  }

  if (search.trim()) {
    const term = search.toLowerCase().trim();
    rawList = rawList.filter(
      (x) =>
        x.customer.fullName.toLowerCase().includes(term) ||
        x.customer.customerCode.toLowerCase().includes(term) ||
        (x.customer.phone && x.customer.phone.includes(term))
    );
  }

  return {
    timeRange: { startDate: startStr, endDate: endStr },
    kpi: {
      totalSessions: rawList.length,
      scheduledSessions: rawList.filter((s) => s.status === "SCHEDULED").length,
      completedSessions: rawList.filter((s) => s.status === "COMPLETED").length,
      rescheduledSessions: 0,
      cancelledSessions: 0,
      totalTeachingHours: rawList.length * 1.5,
      activeClientsCount: 4,
    },
    sessions: rawList,
    dayOffs: [
      {
        id: "mock-off-1",
        offDate: null,
        dayOfWeek: 0,
        reason: "Nghỉ cố định Chủ Nhật",
        status: "APPROVED",
      },
    ],
  };
}

export function TrainerCalendar() {
  const [view, setView] = useState<"week" | "month">("week");
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [selectedSession, setSelectedSession] = useState<PersonalSessionItem | null>(null);

  // Tính toán Thứ 2 đầu tuần và Chủ nhật cuối tuần của currentDate
  const weekRange = useMemo(() => {
    const d = new Date(currentDate);
    const day = d.getDay();
    const diffToMonday = (day === 0 ? -6 : 1) - day;
    const monday = new Date(d);
    monday.setDate(d.getDate() + diffToMonday);
    monday.setHours(0, 0, 0, 0);

    const sunday = new Date(monday);
    sunday.setDate(monday.getDate() + 6);
    sunday.setHours(23, 59, 59, 999);

    return { monday, sunday };
  }, [currentDate]);

  // Tính toán ngày đầu và cuối tháng cho chế độ Month
  const monthRange = useMemo(() => {
    const firstDay = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    firstDay.setHours(0, 0, 0, 0);
    const lastDay = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0);
    lastDay.setHours(23, 59, 59, 999);
    return { firstDay, lastDay };
  }, [currentDate]);

  const startStr = useMemo(
    () =>
      view === "month"
        ? monthRange.firstDay.toISOString().slice(0, 10)
        : weekRange.monday.toISOString().slice(0, 10),
    [view, weekRange, monthRange]
  );

  const endStr = useMemo(
    () =>
      view === "month"
        ? monthRange.lastDay.toISOString().slice(0, 10)
        : weekRange.sunday.toISOString().slice(0, 10),
    [view, weekRange, monthRange]
  );

  // URL truy vấn API
  const apiUrl = useMemo(() => {
    const params = new URLSearchParams({
      startDate: startStr,
      endDate: endStr,
    });
    if (statusFilter !== "ALL") {
      params.append("status", statusFilter);
    }
    if (searchQuery.trim()) {
      params.append("search", searchQuery.trim());
    }
    return `/api/trainers/me/schedules?${params.toString()}`;
  }, [startStr, endStr, statusFilter, searchQuery]);

  // SWR Fetch
  const {
    data: apiData,
    error: apiError,
    isLoading,
    mutate,
  } = useSWR<PersonalScheduleApiResponse>(apiUrl, {
    shouldRetryOnError: false,
    revalidateOnFocus: true,
  });

  // Dữ liệu fallback mẫu khi người dùng chưa đăng nhập tài khoản HLV
  const fallbackData = useMemo(() => {
    return generateMockSchedule(startStr, endStr, statusFilter, searchQuery);
  }, [startStr, endStr, statusFilter, searchQuery]);

  const data = apiData || (apiError ? fallbackData : null);
  const isPreviewMode = !apiData && !!apiError;

  // Điều hướng thời gian
  const handlePrev = () => {
    const d = new Date(currentDate);
    if (view === "month") {
      d.setMonth(d.getMonth() - 1);
    } else {
      d.setDate(d.getDate() - 7);
    }
    setCurrentDate(d);
  };

  const handleNext = () => {
    const d = new Date(currentDate);
    if (view === "month") {
      d.setMonth(d.getMonth() + 1);
    } else {
      d.setDate(d.getDate() + 7);
    }
    setCurrentDate(d);
  };

  const handleToday = () => {
    setCurrentDate(new Date());
  };

  // Mảng 7 ngày trong tuần hiển thị
  const weekDays = useMemo(() => {
    const days = [];
    const dayNames = [
      "Thứ Hai",
      "Thứ Ba",
      "Thứ Tư",
      "Thứ Năm",
      "Thứ Sáu",
      "Thứ Bảy",
      "Chủ Nhật",
    ];
    const shortNames = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    const todayStr = new Date().toISOString().slice(0, 10);

    for (let i = 0; i < 7; i++) {
      const d = new Date(weekRange.monday);
      d.setDate(d.getDate() + i);
      const dateStr = d.toISOString().slice(0, 10);
      const isToday = dateStr === todayStr;

      // Tìm các ca tập trong ngày
      const daySessions =
        data?.sessions.filter((s) => s.startTime.slice(0, 10) === dateStr) || [];

      // Kiểm tra ngày nghỉ HLV
      const dayOfWeekJs = d.getDay(); // 0=CN, 1=T2...
      const isDayOff =
        data?.dayOffs.some(
          (off) =>
            off.offDate?.slice(0, 10) === dateStr || off.dayOfWeek === dayOfWeekJs
        ) || false;

      days.push({
        date: dateStr,
        dayName: dayNames[i],
        shortName: shortNames[i],
        displayDate: `${String(d.getDate()).padStart(2, "0")}/${String(
          d.getMonth() + 1
        ).padStart(2, "0")}`,
        isToday,
        isDayOff,
        sessions: daySessions,
      });
    }
    return days;
  }, [weekRange, data]);

  // Format ngày giờ đầy đủ
  const formatFullDate = (isoString: string) => {
    try {
      const d = new Date(isoString);
      return d.toLocaleDateString("vi-VN", {
        weekday: "long",
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });
    } catch {
      return isoString;
    }
  };

  return (
    <OPage
      area="trainer"
      title="Lịch huấn luyện"
      actions={
        <div className="flex items-center gap-2">
          {isPreviewMode && (
            <span className="hidden sm:inline-block rounded-full border border-amber-500/30 bg-amber-500/10 px-2.5 py-1 text-[11px] font-semibold text-amber-300">
              Chế độ xem trước
            </span>
          )}
          <Button
            variant={view === "week" ? "default" : "outline"}
            onClick={() => setView("week")}
            size="sm"
          >
            Tuần
          </Button>
          <Button
            variant={view === "month" ? "default" : "outline"}
            onClick={() => setView("month")}
            size="sm"
          >
            Tháng
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => mutate()}
            disabled={isLoading}
          >
            <RefreshCw className={cn("size-3.5", isLoading && "animate-spin")} />
          </Button>
        </div>
      }
    >
      <div className="space-y-6">
        {/* 1. THẺ THỐNG KÊ KPI TỔNG HỢP */}
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <div className="rounded-2xl border border-zinc-800 bg-[#0c1424]/70 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-zinc-400">
              <span className="text-xs font-medium">Tổng ca dạy</span>
              <Calendar className="size-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-white">
              {data?.kpi.totalSessions ?? 0}
            </p>
            <p className="mt-0.5 text-[11px] text-zinc-400">
              {data?.kpi.totalTeachingHours ?? 0} giờ huấn luyện
            </p>
          </div>

          <div className="rounded-2xl border border-emerald-500/20 bg-emerald-500/5 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-emerald-400">
              <span className="text-xs font-medium">Sắp diễn ra</span>
              <Clock className="size-4 text-emerald-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-emerald-400">
              {data?.kpi.scheduledSessions ?? 0}
            </p>
            <p className="mt-0.5 text-[11px] text-emerald-500/80">
              {data?.kpi.activeClientsCount ?? 0} học viên đặt lịch
            </p>
          </div>

          <div className="rounded-2xl border border-cyan-500/20 bg-cyan-500/5 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-cyan-400">
              <span className="text-xs font-medium">Đã hoàn thành</span>
              <CheckCircle2 className="size-4 text-cyan-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-cyan-400">
              {data?.kpi.completedSessions ?? 0}
            </p>
            <p className="mt-0.5 text-[11px] text-cyan-500/80">
              Xác thực kép OTP & chữ ký
            </p>
          </div>

          <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 p-4 backdrop-blur-sm">
            <div className="flex items-center justify-between text-amber-400">
              <span className="text-xs font-medium">Dời / Hủy</span>
              <AlertCircle className="size-4 text-amber-400" />
            </div>
            <p className="mt-2 text-2xl font-bold text-amber-400">
              {(data?.kpi.rescheduledSessions ?? 0) +
                (data?.kpi.cancelledSessions ?? 0)}
            </p>
            <p className="mt-0.5 text-[11px] text-amber-500/80">
              {data?.kpi.rescheduledSessions ?? 0} dời ·{" "}
              {data?.kpi.cancelledSessions ?? 0} hủy
            </p>
          </div>
        </div>

        {/* 2. THANH ĐIỀU HƯỚNG & BỘ LỌC */}
        <div className="flex flex-col gap-3 rounded-2xl border border-zinc-800/80 bg-[#0c1424]/95 p-3 sm:px-4 shadow-lg backdrop-blur-md sm:flex-row sm:items-center sm:justify-between">
          {/* Cụm điều hướng & Khoảng ngày */}
          <div className="flex flex-wrap items-center gap-3">
            {/* Nút Hôm nay độc lập */}
            <button
              type="button"
              onClick={handleToday}
              className="flex items-center gap-1.5 rounded-xl border border-zinc-700/80 bg-zinc-800/90 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-700 hover:border-zinc-600 transition-all shadow-sm active:scale-95"
            >
              <CalendarDays className="size-3.5 text-emerald-400 shrink-0" />
              <span>Hôm nay</span>
            </button>

            {/* Cụm mũi tên lùi / tiến */}
            <div className="flex items-center rounded-xl border border-zinc-800 bg-zinc-900/90 p-0.5">
              <button
                type="button"
                onClick={handlePrev}
                title="Tuần trước"
                className="flex size-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                <ChevronLeft size={16} />
              </button>
              <div className="h-3.5 w-px bg-zinc-800" />
              <button
                type="button"
                onClick={handleNext}
                title="Tuần sau"
                className="flex size-7 items-center justify-center rounded-lg text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors"
              >
                <ChevronRight size={16} />
              </button>
            </div>

            {/* Hiển thị khoảng ngày rõ nét */}
            <div className="flex items-center gap-1.5 pl-1">
              {view === "month" ? (
                <span className="text-sm font-bold text-white tracking-tight">
                  Tháng {currentDate.getMonth() + 1}, {currentDate.getFullYear()}
                </span>
              ) : (
                <div className="flex items-center gap-1 text-xs sm:text-sm font-semibold">
                  <span className="text-zinc-400 font-medium">Tuần:</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {weekRange.monday.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}
                  </span>
                  <span className="text-zinc-500 font-mono">–</span>
                  <span className="font-mono text-emerald-400 font-bold">
                    {weekRange.sunday.toLocaleDateString("vi-VN", { day: "2-digit", month: "2-digit", year: "numeric" })}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Cụm lọc trạng thái & Tìm kiếm học viên */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Lọc trạng thái Segmented Controls */}
            <div className="flex items-center rounded-xl border border-zinc-800/80 bg-zinc-900/90 p-1">
              {[
                { key: "ALL", label: "Tất cả" },
                { key: "SCHEDULED", label: "Sắp tới" },
                { key: "COMPLETED", label: "Hoàn thành" },
              ].map((s) => (
                <button
                  key={s.key}
                  type="button"
                  onClick={() => setStatusFilter(s.key)}
                  className={cn(
                    "rounded-lg px-3 py-1 text-xs font-semibold transition-all",
                    statusFilter === s.key
                      ? "bg-emerald-500 text-zinc-950 shadow-sm"
                      : "text-zinc-400 hover:text-white hover:bg-zinc-800/50"
                  )}
                >
                  {s.label}
                </button>
              ))}
            </div>

            {/* Ô tìm kiếm học viên có nút xóa nhanh */}
            <div className="relative min-w-52">
              <Search className="absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-zinc-400" />
              <Input
                placeholder="Tìm học viên, SĐT..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="h-8.5 rounded-xl border-zinc-800 bg-zinc-900/90 pl-9 pr-7 text-xs text-white placeholder:text-zinc-500 focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/50"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white"
                >
                  <X className="size-3" />
                </button>
              )}
            </div>
          </div>
        </div>

        {/* 3. LƯỚI LỊCH (BÀN CỜ 8 HÀNG SLOT × 7 CỘT NGÀY - KHÔNG CÓ CỘT PHỤ BÊN TRÁI) */}
        {isLoading && !data ? (
          <div className="flex h-96 flex-col items-center justify-center rounded-2xl border border-zinc-800 bg-[#0c1424]/50 p-8 text-center">
            <RefreshCw className="size-8 animate-spin text-emerald-400" />
            <p className="mt-3 text-sm font-medium text-zinc-400">
              Đang tải lịch huấn luyện viên...
            </p>
          </div>
        ) : view === "month" ? (
          <ScheduleCalendar
            initialMonth={currentDate}
            events={
              data?.sessions.map((s) => ({
                day: new Date(s.startTime).getDate(),
                label: `${s.customer.fullName} (${s.package.name})`,
                time: formatTime(s.startTime),
                tone:
                  s.status === "COMPLETED"
                    ? "cyan"
                    : s.status === "SCHEDULED"
                    ? "primary"
                    : "warning",
              })) || []
            }
          />
        ) : (
          /* BÀN CỜ 7 CỘT NGÀY TRẢI ĐỀU 100% MÀN HÌNH - 8 HÀNG SLOT CỐ ĐỊNH */
          <div className="overflow-x-auto rounded-2xl border border-[#1a2438] bg-[#0c1424]/90 shadow-xl">
            <table className="w-full min-w-240 border-collapse text-left text-xs table-fixed">
              <thead>
                <tr className="border-b border-zinc-800 bg-[#0f172a]/95">
                  {weekDays.map((col) => (
                    <th
                      key={col.date}
                      className={cn(
                        "w-[14.28%] p-3.5 font-bold border-r border-zinc-800/60 last:border-r-0 transition-colors",
                        col.isToday
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "text-zinc-300"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <span className="block text-xs font-bold">{col.dayName}</span>
                          <span className="block text-[11px] font-normal text-zinc-400">
                            {col.displayDate}
                          </span>
                        </div>
                        {col.isToday && (
                          <span className="rounded-md bg-emerald-500/20 px-1.5 py-0.5 text-[10px] font-bold text-emerald-400">
                            Hôm nay
                          </span>
                        )}
                        {col.isDayOff && (
                          <span className="rounded-md bg-rose-500/20 px-1.5 py-0.5 text-[10px] font-bold text-rose-400">
                            Nghỉ
                          </span>
                        )}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {STANDARD_SLOTS.map((slot) => (
                  <tr key={slot.slotNumber} className="hover:bg-zinc-800/20 transition-colors">
                    {/* 7 CỘT NGÀY CHO TỪNG SLOT - ĐÚNG 7 CỘT KHÔNG CÓ CỘT PHỤ BÊN TRÁI */}
                    {weekDays.map((col) => {
                      const s = findSessionInSlot(col.sessions, slot);
                      return (
                        <td
                          key={col.date}
                          className={cn(
                            "w-[14.28%] p-1.5 border-r border-zinc-800/60 last:border-r-0 align-top h-36 min-h-36",
                            col.isToday && "bg-emerald-500/2"
                          )}
                        >
                          {s ? (() => {
                            const timeStatus = getSessionTimeStatus(s.startTime, s.endTime);
                            const isPastScheduled = s.status === "SCHEDULED" && timeStatus === "ended";
                            const isActiveScheduled = s.status === "SCHEDULED" && timeStatus === "active";
                            const isUpcomingScheduled = s.status === "SCHEDULED" && timeStatus === "upcoming";
                            const isCompleted = s.status === "COMPLETED";

                            // Tông màu êm dịu, không chói mắt chuẩn Dark Mode
                            const theme = isCompleted
                              ? {
                                  cardBorder: "border-zinc-800 hover:border-cyan-500/40",
                                  cardBg: "bg-zinc-900/60 hover:bg-zinc-900/80",
                                  timeColor: "text-zinc-300",
                                }
                              : isPastScheduled
                              ? {
                                  cardBorder: "border-zinc-800 hover:border-amber-500/40",
                                  cardBg: "bg-zinc-900/60 hover:bg-zinc-900/80",
                                  timeColor: "text-zinc-300",
                                }
                              : isActiveScheduled
                              ? {
                                  cardBorder: "border-emerald-500/40 hover:border-emerald-500/60",
                                  cardBg: "bg-emerald-950/15 hover:bg-emerald-950/25",
                                  timeColor: "text-emerald-400",
                                }
                              : {
                                  cardBorder: "border-zinc-800 hover:border-zinc-700",
                                  cardBg: "bg-zinc-900/60 hover:bg-zinc-900/80",
                                  timeColor: "text-zinc-300",
                                };

                            return (
                              /* THẺ BUỔI TẬP HIỂN THỊ NỔI BẬT & TINH TẾ */
                              <div
                                onClick={() => setSelectedSession(s)}
                                className={cn(
                                  "group cursor-pointer rounded-xl border p-2.5 transition-all hover:scale-[1.01] hover:shadow-lg h-full flex flex-col justify-between overflow-hidden",
                                  theme.cardBorder,
                                  theme.cardBg
                                )}
                              >
                                <div>
                                  {/* 1. KHUNG GIỜ TẬP (Màu sắc dịu mát) */}
                                  <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold text-zinc-300">
                                    <Clock className="size-3 text-zinc-400 shrink-0" />
                                    <span>
                                      {formatTime(s.startTime)} – {formatTime(s.endTime)}
                                    </span>
                                  </div>

                                  {/* 2. TRẠNG THÁI NẰM NGAY PHÍA DƯỚI THỜI GIAN (Dịu nhẹ, không chói) */}
                                  <div className="mt-1">
                                    <span
                                      className={cn(
                                        "inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] font-medium whitespace-nowrap border",
                                        isCompleted
                                          ? "border-cyan-500/30 bg-cyan-500/10 text-cyan-300"
                                          : isPastScheduled
                                          ? "border-amber-500/30 bg-amber-500/10 text-amber-300/90"
                                          : s.status === "SCHEDULED"
                                          ? timeStatus === "active"
                                            ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                                            : "border-emerald-500/30 bg-emerald-500/10 text-emerald-400"
                                          : "border-zinc-700/60 bg-zinc-800 text-zinc-400"
                                      )}
                                    >
                                      <span className="size-1 rounded-full bg-current" />
                                      {isCompleted
                                        ? "Hoàn thành"
                                        : isPastScheduled
                                        ? "Chờ xác nhận"
                                        : s.status === "SCHEDULED"
                                        ? timeStatus === "active"
                                          ? "Đang diễn ra"
                                          : "Sắp diễn ra"
                                        : s.status === "RESCHEDULED"
                                        ? "Đã dời"
                                        : "Đã hủy"}
                                    </span>
                                  </div>

                                  {/* 3. THÔNG TIN HỌC VIÊN & GÓI TẬP */}
                                  <div className="mt-2 flex items-center gap-2">
                                    <Avatar
                                      name={s.customer.fullName}
                                      src={s.customer.avatarUrl || undefined}
                                      className="size-7 shrink-0 border border-zinc-700/80"
                                    />
                                    <div className="min-w-0 flex-1">
                                      <p className="truncate text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                                        {s.customer.fullName}
                                      </p>
                                      <p className="truncate text-[10px] text-zinc-400 mt-0.5">
                                        {s.package.name}
                                      </p>
                                    </div>
                                  </div>
                                </div>

                                {/* 4. NÚT DƯỚI CÙNG (RỘNG FULL Ô, MÀU SẮC DỊU MẮT, ÊM ÁI) */}
                                <div className="mt-2 border-t border-zinc-800/60 pt-1.5">
                                  {isPastScheduled ? (
                                    /* Nút Xác nhận: Có border màu vàng sắc nét, nền trầm dịu không chói */
                                    <Link
                                      href={`/trainer/sessions/${s.sessionId}/verify`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-amber-500/60 bg-amber-500/10 py-1 text-[10px] font-bold text-amber-300 hover:bg-amber-500/20 hover:border-amber-400 transition-all text-center shadow-xs"
                                      title="Nhấn để xác thực hoàn thành ca tập"
                                    >
                                      <span>Xác nhận →</span>
                                    </Link>
                                  ) : isUpcomingScheduled ? (
                                    /* Nút Chưa tới giờ: Tông xám dịu */
                                    <button
                                      type="button"
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        toast.info(
                                          `Chưa tới giờ tập! Ca tập bắt đầu lúc ${formatTime(s.startTime)}. Chỉ mở trước 15 phút.`
                                        );
                                      }}
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-zinc-700/50 bg-zinc-800/50 py-1 text-[10px] font-medium text-zinc-400 hover:border-zinc-600 hover:text-white transition-all cursor-pointer text-center"
                                      title={`Bắt đầu lúc ${formatTime(s.startTime)} (Chỉ mở trước 15 phút)`}
                                    >
                                      <Lock className="size-2.5 text-zinc-400 shrink-0" />
                                      <span>Chưa tới giờ</span>
                                    </button>
                                  ) : isActiveScheduled ? (
                                    /* Nút Dạy ngay khi đến giờ */
                                    <Link
                                      href={`/trainer/live-sessions/${s.sessionId}`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-emerald-500/40 bg-emerald-500/15 py-1 text-[10px] font-bold text-emerald-300 hover:bg-emerald-500/25 transition-all animate-pulse text-center"
                                    >
                                      <span>Dạy ngay →</span>
                                    </Link>
                                  ) : isCompleted ? (
                                    <Link
                                      href={`/trainer/sessions/${s.sessionId}/feedback`}
                                      onClick={(e) => e.stopPropagation()}
                                      className="flex w-full items-center justify-center gap-1 rounded-md border border-zinc-700/70 bg-zinc-800/70 py-1 text-[10px] font-semibold text-zinc-200 hover:border-cyan-500/40 hover:bg-cyan-500/10 hover:text-cyan-300 transition-all text-center"
                                    >
                                      <span>Đánh giá →</span>
                                    </Link>
                                  ) : (
                                    <div className="text-[10px] text-zinc-500 font-mono text-center py-0.5">
                                      Slot {slot.slotNumber}
                                    </div>
                                  )}
                                </div>
                              </div>
                            );
                          })() : col.isDayOff ? (
                            <div className="flex h-full min-h-32 items-center justify-center rounded-lg border border-dashed border-rose-500/20 bg-rose-500/5 text-rose-400/60 text-[11px]">
                              Nghỉ phép
                            </div>
                          ) : (
                            /* Ô SLOT TRỐNG: Hiển thị mờ khung giờ của slot đó */
                            <div className="flex h-full min-h-32 flex-col items-center justify-center rounded-lg border border-dashed border-zinc-800/40 p-1 text-zinc-700 hover:border-zinc-700/60 hover:bg-zinc-800/10 transition-colors">
                              <span className="text-[10px] font-mono text-zinc-600">
                                {slot.startTime} – {slot.endTime}
                              </span>
                              <span className="text-[10px] text-zinc-700 mt-0.5">—</span>
                            </div>
                          )}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* 4. MODAL CHI TIẾT CA TẬP (SESSION DETAIL MODAL) */}
        {selectedSession && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm animate-in fade-in">
            <div className="relative w-full max-w-lg rounded-3xl border border-zinc-800 bg-[#0c1424] p-6 shadow-2xl text-white">
              {/* Nút đóng */}
              <button
                type="button"
                onClick={() => setSelectedSession(null)}
                className="absolute right-4 top-4 rounded-xl p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white"
              >
                <X className="size-5" />
              </button>

              {/* Tiêu đề modal */}
              <div className="flex items-center gap-3">
                <div className="flex size-10 items-center justify-center rounded-2xl bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                  <CalendarDays className="size-5" />
                </div>
                <div>
                  <h3 className="text-lg font-bold">Chi tiết ca tập PT</h3>
                  <p className="text-xs text-zinc-400">
                    Mã ca: {selectedSession.sessionId.slice(0, 8)}...
                  </p>
                </div>
              </div>

              {/* Nội dung chi tiết */}
              <div className="mt-5 space-y-4">
                {/* Khung giờ & Trạng thái */}
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs text-zinc-400">Thời gian ca tập</p>
                      <p className="mt-0.5 text-base font-bold text-emerald-400">
                        {formatTime(selectedSession.startTime)} –{" "}
                        {formatTime(selectedSession.endTime)}
                      </p>
                      <p className="text-xs text-zinc-400">
                        {formatFullDate(selectedSession.startTime)}
                      </p>
                    </div>
                    <StatusBadge status={selectedSession.status.toLowerCase()} />
                  </div>
                </div>

                {/* Thông tin học viên */}
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-4">
                  <div className="flex items-center gap-3">
                    <Avatar
                      name={selectedSession.customer.fullName}
                      src={selectedSession.customer.avatarUrl || undefined}
                      className="size-12 shrink-0 border border-zinc-700"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-xs text-zinc-400">Học viên</p>
                      <h4 className="text-base font-bold text-white truncate">
                        {selectedSession.customer.fullName}
                      </h4>
                      <p className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                        <span>Mã: {selectedSession.customer.customerCode}</span>
                        {selectedSession.customer.phone && (
                          <span className="flex items-center gap-1 text-emerald-400">
                            <Phone className="size-3" />
                            {selectedSession.customer.phone}
                          </span>
                        )}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Thông tin gói & giáo án */}
                <div className="grid grid-cols-2 gap-3">
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3.5">
                    <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                      <PackageIcon className="size-3 text-emerald-400" /> Gói tập
                    </span>
                    <p className="mt-1 text-xs font-bold text-white truncate">
                      {selectedSession.package.name}
                    </p>
                    <p className="mt-0.5 text-[11px] text-emerald-400">
                      Còn {selectedSession.package.remainingSessions} /{" "}
                      {selectedSession.package.totalSessions} buổi
                    </p>
                  </div>

                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3.5">
                    <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                      <Activity className="size-3 text-cyan-400" /> Giáo án
                    </span>
                    <p className="mt-1 text-xs font-bold text-white truncate">
                      {selectedSession.workoutPlanTitle || "Tự do theo giáo án HLV"}
                    </p>
                    <p className="mt-0.5 text-[11px] text-zinc-400">
                      RPE: {selectedSession.rpeScore ?? "Chưa đánh giá"}
                    </p>
                  </div>
                </div>

                {/* Kiểm tra quy định buổi tập */}
                <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 space-y-2 text-xs">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="size-4 text-emerald-400" />
                      Quy định đặt lịch (trước tối thiểu 12 tiếng):
                    </span>
                    <span className="font-bold text-emerald-400">Đạt chuẩn</span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="flex items-center gap-1.5">
                      <ShieldCheck className="size-4 text-cyan-400" />
                      Xác nhận buổi tập (OTP kép & Chữ ký điện tử):
                    </span>
                    <span
                      className={cn(
                        "font-bold",
                        selectedSession.isVerifiedCompleted
                          ? "text-cyan-400"
                          : "text-zinc-500"
                      )}
                    >
                      {selectedSession.isVerifiedCompleted
                        ? "Đã xác thực kép"
                        : "Chờ hoàn thành ca"}
                    </span>
                  </div>
                </div>

                {/* Ghi chú ca tập */}
                {selectedSession.sessionNotes && (
                  <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-3 text-xs text-zinc-300">
                    <span className="font-bold text-zinc-400">Ghi chú:</span>{" "}
                    {selectedSession.sessionNotes}
                  </div>
                )}
              </div>

              {/* Nút hành động modal */}
              <div className="mt-6 flex items-center justify-end gap-2.5">
                <Button
                  variant="outline"
                  onClick={() => setSelectedSession(null)}
                >
                  Đóng
                </Button>
                {selectedSession.status === "SCHEDULED" ? (() => {
                  const modalTimeStatus = getSessionTimeStatus(
                    selectedSession.startTime,
                    selectedSession.endTime
                  );
                  if (modalTimeStatus === "upcoming") {
                    return (
                      <Button
                        disabled
                        className="cursor-not-allowed bg-zinc-800 text-zinc-500 border border-zinc-700/60 font-semibold"
                        title="Chỉ mở trước giờ bắt đầu 15 phút"
                      >
                        <Lock className="size-3.5 mr-1.5 text-zinc-500" />
                        Chưa tới giờ tập ({formatTime(selectedSession.startTime)})
                      </Button>
                    );
                  }
                  if (modalTimeStatus === "ended") {
                    return (
                      <ButtonLink
                        to={`/trainer/sessions/${selectedSession.sessionId}/verify`}
                        className="bg-amber-500 font-bold text-zinc-950 hover:bg-amber-400 shadow-md"
                      >
                        Xác nhận hoàn thành buổi tập
                      </ButtonLink>
                    );
                  }
                  return (
                    <ButtonLink
                      to={`/trainer/live-sessions/${selectedSession.sessionId}`}
                      className="bg-emerald-500 font-bold text-zinc-950 hover:bg-emerald-400 shadow-md"
                    >
                      Bắt đầu ca dạy
                    </ButtonLink>
                  );
                })() : selectedSession.status === "COMPLETED" ? (
                  <ButtonLink
                    to={`/trainer/sessions/${selectedSession.sessionId}/feedback`}
                    className="bg-cyan-500 font-bold text-zinc-950 hover:bg-cyan-400 shadow-md"
                  >
                    Xem & Đánh giá buổi tập
                  </ButtonLink>
                ) : null}
              </div>
            </div>
          </div>
        )}
      </div>
    </OPage>
  );
}
