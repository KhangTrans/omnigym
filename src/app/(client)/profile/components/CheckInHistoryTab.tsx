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
  ArrowRightLeft,
  XCircle,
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
          onToast("Đã làm mới dữ liệu lịch sử điểm danh");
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

  const handleResetFilters = () => {
    setStartDate("");
    setEndDate("");
    setMethod("ALL");
    setStatus("ALL");
    setPage(1);
  };

  const formatDateTime = (isoString?: string | null) => {
    if (!isoString) return { dateStr: "--", timeStr: "--" };
    try {
      const d = new Date(isoString);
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
      return { dateStr, timeStr };
    } catch {
      return { dateStr: isoString, timeStr: "" };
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
      {/* 1. Header & Quick Action */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-4 sm:p-6 shadow-md">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <History className="w-5 h-5" />
            </span>
            <h3 className="text-base sm:text-lg font-extrabold text-white">
              Lịch Sử Điểm Danh Rèn Luyện (UC-22)
            </h3>
          </div>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl">
            Theo dõi chi tiết các lần đến phòng tập rèn luyện thể chất, ngày giờ vào/ra,
            cổng check-in và trạng thái ghi nhận hợp lệ vào hệ thống OmniGym.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => fetchHistory(true)}
            disabled={isLoading || isRefreshing}
            className="px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-semibold flex items-center gap-1.5 transition disabled:opacity-50 cursor-pointer border border-zinc-700/60"
            title="Làm mới dữ liệu"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-emerald-400" : ""}`}
            />
            <span>Làm mới</span>
          </button>

          {onOpenQrModal && (
            <button
              type="button"
              onClick={onOpenQrModal}
              className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black flex items-center gap-1.5 transition shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              <QrCode className="w-3.5 h-3.5" />
              <span>Mở Mã Check-in</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. KPI Summary Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        {/* Tổng buổi tập */}
        <div className="p-4 rounded-2xl bg-[#0f172a] border border-emerald-500/20 shadow-md relative overflow-hidden group hover:border-emerald-500/40 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>Tổng lượt tập</span>
            <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Dumbbell className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono">
              {data?.summary?.totalCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-400">buổi</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-1">
            Toàn bộ lịch sử rèn luyện
          </p>
        </div>

        {/* Tháng này */}
        <div className="p-4 rounded-2xl bg-[#0f172a] border border-blue-500/20 shadow-md relative overflow-hidden group hover:border-blue-500/40 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>Tháng này</span>
            <div className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <Calendar className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono">
              {data?.summary?.thisMonthCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-400">buổi</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-1">
            Tháng {new Date().getMonth() + 1}/{new Date().getFullYear()}
          </p>
        </div>

        {/* Tuần này */}
        <div className="p-4 rounded-2xl bg-[#0f172a] border border-amber-500/20 shadow-md relative overflow-hidden group hover:border-amber-500/40 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>Tuần này</span>
            <div className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Zap className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono">
              {data?.summary?.thisWeekCheckIns ?? 0}
            </span>
            <span className="text-xs text-zinc-400">buổi</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-1">
            Duy trì tần suất lý tưởng
          </p>
        </div>

        {/* Chuỗi rèn luyện liên tiếp */}
        <div className="p-4 rounded-2xl bg-[#0f172a] border border-orange-500/20 shadow-md relative overflow-hidden group hover:border-orange-500/40 transition">
          <div className="flex items-center justify-between text-zinc-400 text-xs font-bold">
            <span>Chuỗi đều đặn</span>
            <div className="p-1.5 rounded-lg bg-orange-500/10 text-orange-400 border border-orange-500/20">
              <Flame className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-2 flex items-baseline gap-1">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono">
              {data?.summary?.currentStreakDays ?? 0}
            </span>
            <span className="text-xs text-zinc-400">ngày</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-1">
            {data?.summary?.lastCheckInTime
              ? `Gần nhất: ${formatDateTime(data.summary.lastCheckInTime).dateStr}`
              : "Chưa có lượt tập"}
          </p>
        </div>
      </div>

      {/* 3. Filter Bar */}
      <div className="p-4 rounded-2xl bg-[#1e293b]/70 border border-zinc-800/60 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
            <Filter className="w-3.5 h-3.5 text-emerald-400" />
            <span>Bộ lọc tra cứu lịch sử</span>
          </div>
          {(startDate || endDate || method !== "ALL" || status !== "ALL") && (
            <button
              onClick={handleResetFilters}
              className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
            >
              <XCircle className="w-3.5 h-3.5" />
              <span>Xóa bộ lọc</span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
          {/* Ngày bắt đầu */}
          <div>
            <label className="block text-[10px] text-zinc-400 mb-1 font-semibold">
              Từ ngày
            </label>
            <input
              type="date"
              value={startDate}
              onChange={(e) => {
                setStartDate(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0a101f] border border-zinc-700/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          {/* Ngày kết thúc */}
          <div>
            <label className="block text-[10px] text-zinc-400 mb-1 font-semibold">
              Đến ngày
            </label>
            <input
              type="date"
              value={endDate}
              onChange={(e) => {
                setEndDate(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0a101f] border border-zinc-700/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
            />
          </div>

          {/* Phương thức check-in */}
          <div>
            <label className="block text-[10px] text-zinc-400 mb-1 font-semibold">
              Phương thức
            </label>
            <select
              value={method}
              onChange={(e) => {
                setMethod(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0a101f] border border-zinc-700/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
            >
              <option value="ALL">Tất cả phương thức</option>
              <option value="QR">Mã QR Code</option>
              <option value="FACE">Nhận diện Face ID</option>
              <option value="MANUAL">Quầy Lễ Tân (Thủ công)</option>
            </select>
          </div>

          {/* Trạng thái */}
          <div>
            <label className="block text-[10px] text-zinc-400 mb-1 font-semibold">
              Trạng thái
            </label>
            <select
              value={status}
              onChange={(e) => {
                setStatus(e.target.value);
                setPage(1);
              }}
              className="w-full bg-[#0a101f] border border-zinc-700/60 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="SUCCESS">Hợp lệ (SUCCESS)</option>
              <option value="EXPIRED">Không hợp lệ / Hết hạn</option>
            </select>
          </div>
        </div>
      </div>

      {/* 4. Danh sách chi tiết Check-in */}
      <div className="bg-[#1e293b] border border-zinc-800/50 rounded-2xl overflow-hidden shadow-md">
        {/* Header danh sách */}
        <div className="p-4 sm:p-5 border-b border-zinc-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <DoorOpen className="w-4 h-4 text-emerald-400" />
            <h4 className="text-sm font-bold text-white">
              Chi Tiết Các Lượt Điểm Danh
            </h4>
            {data?.pagination?.total !== undefined && (
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                {data.pagination.total} lượt
              </span>
            )}
          </div>
        </div>

        {/* Nội dung bảng / Thẻ */}
        {isLoading ? (
          <div className="py-16 text-center space-y-3">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto" />
            <p className="text-xs text-zinc-400">Đang tải lịch sử điểm danh...</p>
          </div>
        ) : error ? (
          <div className="p-8 text-center space-y-3">
            <AlertCircle className="w-8 h-8 text-red-400 mx-auto" />
            <p className="text-xs text-red-300">{error}</p>
            <button
              onClick={() => fetchHistory(false)}
              className="px-4 py-1.5 rounded-xl bg-red-500/20 border border-red-500/30 text-red-300 text-xs font-semibold hover:bg-red-500/30 transition cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : !data || data.logs.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-2xl bg-zinc-800/60 border border-zinc-700/60 text-zinc-400 flex items-center justify-center mx-auto">
              <Calendar className="w-6 h-6" />
            </div>
            <h5 className="text-sm font-bold text-white">
              Chưa có dữ liệu điểm danh
            </h5>
            <p className="text-xs text-zinc-400 max-w-sm mx-auto">
              Chưa tìm thấy lượt check-in nào phù hợp với bộ lọc hiện tại. Hãy xuất
              trình mã QR khi đến phòng tập để ghi nhận lịch sử rèn luyện!
            </p>
            {onOpenQrModal && (
              <button
                type="button"
                onClick={onOpenQrModal}
                className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black transition cursor-pointer shadow-md shadow-emerald-500/10"
              >
                <QrCode className="w-4 h-4" />
                <span>Xem Thẻ Hội Viên & Mã QR</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#0f172a] text-[11px] font-extrabold uppercase tracking-wider text-zinc-400 border-b border-zinc-800">
                  <th className="py-3 px-4">Ngày Điểm Danh</th>
                  <th className="py-3 px-4">Giờ Vào (In)</th>
                  <th className="py-3 px-4">Giờ Ra (Out)</th>
                  <th className="py-3 px-4">Thời Lượng</th>
                  <th className="py-3 px-4">Cổng Check-in / Quầy</th>
                  <th className="py-3 px-4">Phương Thức</th>
                  <th className="py-3 px-4 text-right">Trạng Thái</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60 text-xs">
                {data.logs.map((log) => {
                  const checkInTimeFormatted = formatDateTime(log.checkInTime);
                  const checkOutTimeFormatted = log.checkOutTime
                    ? formatDateTime(log.checkOutTime)
                    : null;

                  return (
                    <tr
                      key={log.chkId}
                      className="hover:bg-[#0a101f]/60 transition-colors group"
                    >
                      {/* Ngày điểm danh */}
                      <td className="py-3.5 px-4 font-medium text-white">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
                            <Calendar className="w-3.5 h-3.5" />
                          </div>
                          <div>
                            <p className="font-bold text-white">
                              {checkInTimeFormatted.dateStr}
                            </p>
                            <p className="text-[10px] text-zinc-400 font-mono">
                              ID: {log.chkId.slice(0, 8)}...
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Giờ vào */}
                      <td className="py-3.5 px-4 font-mono font-bold text-emerald-400">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3 text-emerald-500/70" />
                          {checkInTimeFormatted.timeStr}
                        </span>
                      </td>

                      {/* Giờ ra */}
                      <td className="py-3.5 px-4 font-mono text-zinc-300">
                        {checkOutTimeFormatted ? (
                          <span className="flex items-center gap-1 text-zinc-300 font-bold">
                            <Clock className="w-3 h-3 text-zinc-500" />
                            {checkOutTimeFormatted.timeStr}
                          </span>
                        ) : (
                          <span className="text-[10px] text-zinc-400 italic">
                            Chưa checkout
                          </span>
                        )}
                      </td>

                      {/* Thời lượng */}
                      <td className="py-3.5 px-4 font-mono text-zinc-300">
                        <span className="px-2 py-0.5 rounded-md bg-zinc-800/80 border border-zinc-700/60 text-[11px] text-zinc-200 font-semibold">
                          {formatDuration(log.durationMinutes)}
                        </span>
                      </td>

                      {/* Cổng Check-in / Quầy */}
                      <td className="py-3.5 px-4 text-zinc-300">
                        <div className="flex flex-col">
                          <span className="font-semibold text-white flex items-center gap-1">
                            <DoorOpen className="w-3 h-3 text-emerald-400 shrink-0" />
                            {log.gateName}
                          </span>
                          {log.staffName && (
                            <span className="text-[10px] text-zinc-400">
                              Lễ tân: {log.staffName}
                            </span>
                          )}
                        </div>
                      </td>

                      {/* Phương thức */}
                      <td className="py-3.5 px-4">
                        {log.method === "QR" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                            <QrCode className="w-3 h-3" />
                            <span>QR Code</span>
                          </span>
                        )}
                        {log.method === "FACE" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase bg-purple-500/10 text-purple-400 border border-purple-500/30">
                            <ScanFace className="w-3 h-3" />
                            <span>Face ID</span>
                          </span>
                        )}
                        {log.method === "MANUAL" && (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-[10px] font-black uppercase bg-blue-500/10 text-blue-400 border border-blue-500/30">
                            <UserCheck className="w-3 h-3" />
                            <span>Thủ Công</span>
                          </span>
                        )}
                        {log.method !== "QR" &&
                          log.method !== "FACE" &&
                          log.method !== "MANUAL" && (
                            <span className="text-zinc-400 text-[11px]">
                              {log.method}
                            </span>
                          )}
                      </td>

                      {/* Trạng thái hợp lệ */}
                      <td className="py-3.5 px-4 text-right">
                        {log.status === "SUCCESS" ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-emerald-950/60 text-emerald-300 border border-emerald-500/40">
                            <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                            <span>Hợp lệ</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10.5px] font-bold bg-red-950/60 text-red-300 border border-red-500/40">
                            <AlertCircle className="w-3 h-3 text-red-400" />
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
          <div className="p-4 border-t border-zinc-800 flex items-center justify-between text-xs text-zinc-400 bg-[#0f172a]">
            <span>
              Hiển thị trang <strong>{data.pagination.page}</strong> /{" "}
              {data.pagination.totalPages} (Tổng {data.pagination.total} lượt)
            </span>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page <= 1 || isLoading}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:hover:bg-zinc-800 text-zinc-300 transition cursor-pointer"
                title="Trang trước"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="font-mono px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 text-xs">
                {page}
              </span>
              <button
                type="button"
                onClick={() =>
                  setPage((p) => Math.min(data.pagination.totalPages, p + 1))
                }
                disabled={page >= data.pagination.totalPages || isLoading}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 disabled:opacity-40 disabled:hover:bg-zinc-800 text-zinc-300 transition cursor-pointer"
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
