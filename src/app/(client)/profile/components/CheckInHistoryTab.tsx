"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  History,
  Calendar,
  Clock,
  CheckCircle2,
  AlertCircle,
  QrCode,
  ScanFace,
  UserCheck,
  RefreshCw,
  Dumbbell,
  Zap,
  Flame,
  ChevronLeft,
  ChevronRight,
  Filter,
  DoorOpen,
  XCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api-client";

export interface CheckInLogItem {
  chkId: string;
  checkInTime: string;
  checkOutTime: string | null;
  durationMinutes: number | null;
  method: "QR" | "FACE" | "MANUAL" | string;
  status: "SUCCESS" | "EXPIRED" | string;
  gateName: string;
  staffName: string | null;
}

export interface CheckInHistorySummary {
  totalCheckIns: number;
  thisMonthCheckIns: number;
  thisWeekCheckIns: number;
  lastCheckInTime: string | null;
  currentStreakDays: number;
}

export interface CheckInHistoryResponse {
  summary: CheckInHistorySummary;
  logs: CheckInLogItem[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

interface CheckInHistoryTabProps {
  onToast?: (msg: string) => void;
  onOpenQrModal?: () => void;
}

export default function CheckInHistoryTab({
  onToast,
  onOpenQrModal,
}: CheckInHistoryTabProps) {
  const [data, setData] = useState<CheckInHistoryResponse | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isRefreshing, setIsRefreshing] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [page, setPage] = useState<number>(1);
  const [limit] = useState<number>(10);
  const [startDate, setStartDate] = useState<string>("");
  const [endDate, setEndDate] = useState<string>("");
  const [method, setMethod] = useState<string>("ALL");
  const [status, setStatus] = useState<string>("ALL");
  const [activePreset, setActivePreset] = useState<"all" | "today" | "week" | "month">("all");

  const fetchHistory = useCallback(
    async (isManualRefresh: boolean = false) => {
      if (isManualRefresh) {
        setIsRefreshing(true);
      } else {
        setIsLoading(true);
      }
      setError(null);

      try {
        const params: Record<string, string | number> = {
          page,
          limit,
        };
        if (startDate) params.startDate = startDate;
        if (endDate) params.endDate = endDate;
        if (method !== "ALL") params.method = method;
        if (status !== "ALL") params.status = status;

        const res = await api.get<CheckInHistoryResponse>(
          "/api/check-in/history",
          { params }
        );
        setData(res);
        if (isManualRefresh && onToast) {
          onToast("Đã cập nhật lịch sử điểm danh mới nhất");
        }
      } catch (err: any) {
        console.error("Lỗi tải lịch sử check-in:", err);
        setError(
          err?.message || "Không thể tải lịch sử điểm danh. Vui lòng thử lại sau."
        );
      } finally {
        setIsLoading(false);
        setIsRefreshing(false);
      }
    },
    [page, limit, startDate, endDate, method, status, onToast]
  );

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory]);

  // Bộ lọc nhanh theo mốc thời gian
  const handleSelectPreset = (preset: "all" | "today" | "week" | "month") => {
    setActivePreset(preset);
    setPage(1);

    const now = new Date();
    const toISODate = (d: Date) => d.toISOString().split("T")[0];

    if (preset === "all") {
      setStartDate("");
      setEndDate("");
    } else if (preset === "today") {
      const todayStr = toISODate(now);
      setStartDate(todayStr);
      setEndDate(todayStr);
    } else if (preset === "week") {
      const currentDay = now.getDay();
      const diffToMonday = currentDay === 0 ? -6 : 1 - currentDay;
      const monday = new Date(now);
      monday.setDate(now.getDate() + diffToMonday);
      setStartDate(toISODate(monday));
      setEndDate(toISODate(now));
    } else if (preset === "month") {
      const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
      setStartDate(toISODate(firstDay));
      setEndDate(toISODate(now));
    }
  };

  const handleResetFilters = () => {
    setStartDate("");
    setEndDate("");
    setMethod("ALL");
    setStatus("ALL");
    setActivePreset("all");
    setPage(1);
  };

  // Định dạng ngày giờ thân thiện với người dùng
  const formatFriendlyDate = (isoString?: string | null) => {
    if (!isoString) return { dateStr: "--", dayOfWeek: "", timeStr: "--", isToday: false };
    try {
      const d = new Date(isoString);
      const now = new Date();
      const isToday =
        d.getDate() === now.getDate() &&
        d.getMonth() === now.getMonth() &&
        d.getFullYear() === now.getFullYear();

      const days = [
        "Chủ Nhật",
        "Thứ Hai",
        "Thứ Ba",
        "Thứ Tư",
        "Thứ Năm",
        "Thứ Sáu",
        "Thứ Bảy",
      ];
      const dayOfWeek = days[d.getDay()];

      const dateStr = d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      });

      const timeStr = d.toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
      });

      return { dateStr, dayOfWeek, timeStr, isToday };
    } catch {
      return { dateStr: isoString, dayOfWeek: "", timeStr: "", isToday: false };
    }
  };

  const formatDuration = (mins?: number | null) => {
    if (!mins || mins <= 0) return "--";
    const hours = Math.floor(mins / 60);
    const remainingMins = mins % 60;
    if (hours > 0) {
      return `${hours}h ${remainingMins > 0 ? `${remainingMins}m` : ""}`;
    }
    return `${mins} phút`;
  };

  return (
    <div className="space-y-6">
      {/* 1. Header Banner & Quick Action */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-5 sm:p-6 relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <History className="w-5 h-5" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight">
                Lịch sử điểm danh
              </h3>
            </div>
            <p className="text-xs text-zinc-400 max-w-2xl leading-relaxed">
              Nhật ký chi tiết các lần đến phòng tập rèn luyện thể chất, thời gian vào/ra,
              cổng check-in và trạng thái ghi nhận hợp lệ vào hệ thống OmniGym.
            </p>
          </div>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => fetchHistory(true)}
              disabled={isLoading || isRefreshing}
              className="px-3.5 py-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 hover:text-white text-xs font-medium flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer border border-white/[0.08]"
              title="Làm mới dữ liệu"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${
                  isRefreshing ? "animate-spin text-emerald-400" : ""
                }`}
              />
              <span>Làm mới</span>
            </button>

            {onOpenQrModal && (
              <button
                type="button"
                onClick={onOpenQrModal}
                className="px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold flex items-center gap-1.5 transition shadow-xs cursor-pointer"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>Mở mã check-in</span>
              </button>
            )}
          </div>
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Tổng lượt tập */}
        <div className="p-4 rounded-xl bg-[#111622] border border-white/[0.07] relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Tổng lượt tập</span>
            <div className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Dumbbell className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
              {data?.summary?.totalCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-500 font-medium">buổi</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            Toàn bộ quá trình rèn luyện
          </p>
        </div>

        {/* Tháng này */}
        <div className="p-4 rounded-xl bg-[#111622] border border-white/[0.07] relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Tháng này</span>
            <div className="p-1.5 rounded-md bg-sky-500/10 text-sky-400 border border-sky-500/20">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
              {data?.summary?.thisMonthCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-500 font-medium">buổi</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 tabular-nums">
            Tháng {new Date().getMonth() + 1}/{new Date().getFullYear()}
          </p>
        </div>

        {/* Tuần này */}
        <div className="p-4 rounded-xl bg-[#111622] border border-white/[0.07] relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Tuần này</span>
            <div className="p-1.5 rounded-md bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
              {data?.summary?.thisWeekCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-500 font-medium">buổi</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1">
            Duy trì đều đặn 3-5 buổi/tuần
          </p>
        </div>

        {/* Chuỗi rèn luyện liên tiếp */}
        <div className="p-4 rounded-xl bg-[#111622] border border-white/[0.07] relative overflow-hidden group hover:border-white/20 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-medium">
            <span>Chuỗi đều đặn</span>
            <div className="p-1.5 rounded-md bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className="text-2xl sm:text-3xl font-semibold text-white tabular-nums tracking-tight">
              {data?.summary?.currentStreakDays ?? 0}
            </span>
            <span className="text-xs text-zinc-500 font-medium">ngày</span>
          </div>
          <p className="text-[11px] text-zinc-500 mt-1 truncate tabular-nums">
            {data?.summary?.lastCheckInTime
              ? `Gần nhất: ${
                  formatFriendlyDate(data.summary.lastCheckInTime).dateStr
                }`
              : "Chưa có lượt tập"}
          </p>
        </div>
      </div>

      {/* 3. Filter Bar */}
      <div className="p-4 sm:p-5 rounded-xl bg-[#111622] border border-white/[0.07] space-y-4">
        {/* Hàng 1: Tiêu đề bộ lọc & Nút chọn nhanh (Presets) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.06] pb-3">
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-300">
            <Filter className="w-3.5 h-3.5 text-emerald-400" />
            <span>Bộ lọc tra cứu</span>
          </div>

          {/* Quick preset tabs */}
          <div className="flex items-center gap-1 bg-[#090d14] p-1 rounded-lg border border-white/[0.08]">
            <button
              type="button"
              onClick={() => handleSelectPreset("all")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                activePreset === "all"
                  ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tất cả
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset("today")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                activePreset === "today"
                  ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Hôm nay
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset("week")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                activePreset === "week"
                  ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tuần này
            </button>
            <button
              type="button"
              onClick={() => handleSelectPreset("month")}
              className={`px-2.5 py-1 rounded-md text-[11px] font-medium transition cursor-pointer ${
                activePreset === "month"
                  ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tháng này
            </button>
          </div>

          {(startDate || endDate || method !== "ALL" || status !== "ALL") && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="text-xs text-zinc-400 hover:text-white flex items-center gap-1 cursor-pointer font-medium transition"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Xóa bộ lọc</span>
            </button>
          )}
        </div>

        {/* Hàng 2: Form chọn ngày & thuộc tính */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Từ ngày */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1 font-medium">
              Từ ngày
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setActivePreset("all");
                setPage(1);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 transition cursor-pointer"
            />
          </div>

          {/* Đến ngày */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1 font-medium">
              Đến ngày
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setActivePreset("all");
                setPage(1);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 transition cursor-pointer"
            />
          </div>

          {/* Phương thức quét */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1 font-medium">
              Phương thức
            </label>
            <select
              value={method}
              onChange={(e) => {
                setMethod(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 transition cursor-pointer"
            >
              <option value="ALL">Tất cả phương thức</option>
              <option value="QR">Mã QR Code</option>
              <option value="FACE">Nhận diện Face ID</option>
              <option value="MANUAL">Quầy Lễ Tân (Thủ công)</option>
            </select>
          </div>

          {/* Trạng thái ghi nhận */}
          <div>
            <label className="block text-[11px] text-zinc-400 mb-1 font-medium">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-white/20 transition cursor-pointer"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="SUCCESS">Hợp lệ (SUCCESS)</option>
              <option value="EXPIRED">Không hợp lệ / Hết hạn</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Danh Sách Chi Tiết Điểm Danh */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl overflow-hidden">
        {/* Header danh sách */}
        <div className="p-4 sm:p-5 border-b border-white/[0.06] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DoorOpen className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-semibold text-white tracking-wide">
              Nhật ký đến phòng tập
            </h4>
            {data?.pagination?.total !== undefined && (
              <span className="px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 tabular-nums">
                {data.pagination.total} lượt
              </span>
            )}
          </div>
        </div>

        {/* Nội dung dữ liệu */}
        {isLoading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-7 h-7 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-zinc-400">Đang tải lịch sử điểm danh...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
            <p className="text-xs text-red-300">{error}</p>
            <button
              onClick={() => fetchHistory(false)}
              className="px-4 py-1.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-300 text-xs font-medium hover:bg-red-500/20 transition cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : !data || data.logs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-400 flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h5 className="text-sm font-semibold text-white">
              Chưa có dữ liệu điểm danh
            </h5>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
              Chưa tìm thấy lượt check-in nào phù hợp với bộ lọc hiện tại. Hãy xuất
              trình mã QR khi đến phòng tập để ghi nhận lịch sử rèn luyện!
            </p>
            {onOpenQrModal && (
              <button
                type="button"
                onClick={onOpenQrModal}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold transition cursor-pointer shadow-xs"
              >
                <QrCode className="w-4 h-4" />
                <span>Xem thẻ hội viên & mã QR</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse min-w-[880px]">
              <thead>
                <tr className="bg-[#090d14] text-[11px] font-medium uppercase tracking-wider text-zinc-400 border-b border-white/[0.08]">
                  <th className="py-3 px-4 whitespace-nowrap min-w-[170px]">Ngày tập</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[110px]">Giờ vào (In)</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[140px]">Giờ ra (Out)</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[100px]">Thời lượng</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[210px]">Cổng check-in / quầy</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[110px]">Phương thức</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[110px] text-right">Trạng thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05] text-xs">
                {data.logs.map((log) => {
                  const checkInTimeFormatted = formatFriendlyDate(
                    log.checkInTime
                  );
                  const checkOutTimeFormatted = log.checkOutTime
                    ? formatFriendlyDate(log.checkOutTime)
                    : null;

                  return (
                    <tr
                      key={log.chkId}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      {/* Ngày tập */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-medium text-white">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                            <Calendar className="w-4 h-4" />
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5">
                              <p className="font-semibold text-white whitespace-nowrap tabular-nums">
                                {checkInTimeFormatted.dateStr}
                              </p>
                              {checkInTimeFormatted.isToday && (
                                <span className="px-1.5 py-0.2 rounded text-[9px] font-medium uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                  Hôm nay
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] text-zinc-400 mt-0.5 whitespace-nowrap">
                              {checkInTimeFormatted.dayOfWeek}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Giờ vào */}
                      <td className="py-3.5 px-4 whitespace-nowrap font-medium text-emerald-400 tabular-nums">
                        <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
                          <Clock className="w-3.5 h-3.5 text-emerald-500/80 shrink-0" />
                          {checkInTimeFormatted.timeStr}
                        </span>
                      </td>

                      {/* Giờ ra */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-zinc-300 tabular-nums">
                        {checkOutTimeFormatted ? (
                          <span className="inline-flex items-center gap-1.5 text-zinc-200 font-medium whitespace-nowrap">
                            <Clock className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                            {checkOutTimeFormatted.timeStr}
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium text-sky-400 bg-sky-500/10 border border-sky-500/20 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-sky-400 animate-pulse shrink-0" />
                            Đang tập luyện
                          </span>
                        )}
                      </td>

                      {/* Thời lượng */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-zinc-300 tabular-nums">
                        <span className="px-2 py-0.5 rounded-md bg-[#090d14] border border-white/[0.08] text-[11px] text-zinc-200 font-medium whitespace-nowrap">
                          {formatDuration(log.durationMinutes)}
                        </span>
                      </td>

                      {/* Cổng Check-in / Quầy */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-zinc-300">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                            <DoorOpen className="w-3.5 h-3.5" />
                          </div>
                          <div className="flex flex-col">
                            <span className="font-medium text-white whitespace-nowrap">
                              {log.gateName}
                            </span>
                            {log.staffName ? (
                              <span className="text-[11px] text-zinc-400 mt-0.5 whitespace-nowrap">
                                Tiếp nhận: {log.staffName}
                              </span>
                            ) : (
                              <span className="text-[10px] text-zinc-500 mt-0.5 whitespace-nowrap">
                                Cổng tự động nhận diện
                              </span>
                            )}
                          </div>
                        </div>
                      </td>

                      {/* Phương thức quét */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {log.method === "QR" && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                            <QrCode className="w-3.5 h-3.5 shrink-0" />
                            <span>QR Code</span>
                          </span>
                        )}
                        {log.method === "FACE" && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
                            <ScanFace className="w-3.5 h-3.5 shrink-0" />
                            <span>Face ID</span>
                          </span>
                        )}
                        {log.method === "MANUAL" && (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-sky-500/10 text-sky-400 border border-sky-500/20 whitespace-nowrap">
                            <UserCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>Thủ công</span>
                          </span>
                        )}
                        {log.method !== "QR" &&
                          log.method !== "FACE" &&
                          log.method !== "MANUAL" && (
                            <span className="text-zinc-400 text-xs whitespace-nowrap">
                              {log.method}
                            </span>
                          )}
                      </td>

                      {/* Trạng thái hợp lệ */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-right">
                        {log.status === "SUCCESS" ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>Hợp lệ</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-red-500/10 text-red-400 border border-red-500/20 whitespace-nowrap">
                            <AlertCircle className="w-3.5 h-3.5 text-red-400 shrink-0" />
                            <span>Không hợp lệ</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer phân trang */}
        {data && data.pagination.totalPages > 1 && (
          <div className="p-4 border-t border-white/[0.06] flex items-center justify-between text-xs text-zinc-400 bg-[#090d14]">
            <span className="tabular-nums">
              Hiển thị trang <strong className="text-white">{data.pagination.page}</strong> /{" "}
              {data.pagination.totalPages} (Tổng {data.pagination.total} lượt)
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || isLoading}
                className="p-1.5 rounded-lg bg-[#111622] hover:bg-white/[0.06] disabled:opacity-40 text-zinc-300 transition cursor-pointer border border-white/[0.08]"
                title="Trang trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="tabular-nums px-2.5 py-1 rounded-lg bg-[#111622] text-white border border-white/[0.08] text-xs font-medium">
                {page}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                }
                disabled={page >= data.pagination.totalPages || isLoading}
                className="p-1.5 rounded-lg bg-[#111622] hover:bg-white/[0.06] disabled:opacity-40 text-zinc-300 transition cursor-pointer border border-white/[0.08]"
                title="Trang kế tiếp"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
