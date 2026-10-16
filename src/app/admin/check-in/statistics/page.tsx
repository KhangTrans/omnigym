"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  TrendingUp,
  QrCode,
  Download,
  Printer,
  RotateCcw,
  AlertCircle,
  Calendar,
  Layers,
  Sparkles,
  ArrowUpDown,
  Search,
  FileSpreadsheet,
  ChevronLeft,
  ChevronRight,
  Clock,
  Users,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import {
  CheckInStatisticsResponse,
  CheckInStatisticsData,
  CheckInFilterState,
  CheckInDailyTrendItem,
} from "@/components/admin/check-in/types";
import { CheckInStatisticsKPI } from "@/components/admin/check-in/CheckInStatisticsKPI";
import { CheckInHourlyDensityChart } from "@/components/admin/check-in/CheckInHourlyDensityChart";
import { CheckInDailyTrendChart } from "@/components/admin/check-in/CheckInDailyTrendChart";
import { CheckInDayOfWeekChart } from "@/components/admin/check-in/CheckInDayOfWeekChart";
import { CheckInStatisticsFilter } from "@/components/admin/check-in/CheckInStatisticsFilter";

export default function CheckInStatisticsPage() {
  const [data, setData] = useState<CheckInStatisticsData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<CheckInFilterState>({
    timeRange: "LAST_30_DAYS",
    startDate: "",
    endDate: "",
    method: "ALL",
    status: "ALL",
  });

  // Table pagination & search
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(8);
  const [sortField, setSortField] = useState<keyof CheckInDailyTrendItem>("date");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Fetch data
  const fetchData = useCallback(async (customFilters = filters) => {
    try {
      setLoading(true);
      setError(null);

      const params = new URLSearchParams();
      if (customFilters.specificDate) {
        params.append("specificDate", customFilters.specificDate);
      } else {
        // Send both timeRange and preset to ensure 100% backend compatibility
        params.append("timeRange", customFilters.timeRange);
        params.append("preset", customFilters.timeRange);

        if (customFilters.timeRange === "CUSTOM") {
          const s = customFilters.startDate || new Date(Date.now() - 6 * 86400000).toISOString().slice(0, 10);
          const e = customFilters.endDate || new Date().toISOString().slice(0, 10);
          params.append("startDate", s);
          params.append("endDate", e);
        }
      }

      if (customFilters.method && customFilters.method !== "ALL") {
        params.append("method", customFilters.method);
      }
      if (customFilters.status && customFilters.status !== "ALL") {
        params.append("status", customFilters.status);
      }

      const queryString = params.toString() ? `?${params.toString()}` : "";
      const res = await api.get<CheckInStatisticsResponse>(
        `/api/check-in/statistics${queryString}`
      );

      if (res && res.data) {
        setData(res.data);
      } else {
        throw new Error("Dữ liệu thống kê không hợp lệ từ máy chủ");
      }
    } catch (err: unknown) {
      console.error("Lỗi khi tải thống kê check-in:", err);
      let msg = "Không thể tải báo cáo mật độ lưu lượng check-in.";
      if (err instanceof ApiError) {
        msg = err.message;
      } else if (err instanceof Error) {
        msg = err.message;
      }
      setError(msg);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchData(filters);
  }, [fetchData, filters]);

  const handleFilterChange = (newFilters: CheckInFilterState) => {
    setFilters(newFilters);
    setCurrentPage(1);
  };

  // Export CSV
  const handleExportCSV = () => {
    if (!data || !data.dailyTrend || data.dailyTrend.length === 0) return;

    const headers = [
      "Ngày (YYYY-MM-DD)",
      "Thứ trong tuần",
      "Tổng lượt check-in",
      "Hội viên độc lập",
      "Lượt hợp lệ",
      "Hết hạn/Từ chối",
      "Khung giờ đỉnh",
    ];

    const rows = data.dailyTrend.map((row) => [
      row.date,
      row.dayOfWeek,
      row.checkIns,
      row.uniqueMembers,
      row.successCount,
      row.expiredCount,
      row.peakHour,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `omnigym_checkin_density_${data.timeRangeInfo.startDate.slice(0, 10)}_to_${data.timeRangeInfo.endDate.slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter & sort daily table data
  const filteredDailyTable = useMemo(() => {
    if (!data?.dailyTrend) return [];
    let list = [...data.dailyTrend];

    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      list = list.filter(
        (item) =>
          item.date.includes(q) ||
          item.dayOfWeek.toLowerCase().includes(q) ||
          item.peakHour.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];
      if (valA === undefined || valB === undefined) return 0;
      if (valA < valB) return sortOrder === "asc" ? -1 : 1;
      if (valA > valB) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return list;
  }, [data?.dailyTrend, searchTerm, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredDailyTable.length / pageSize) || 1;
  const paginatedTable = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredDailyTable.slice(start, start + pageSize);
  }, [filteredDailyTable, currentPage, pageSize]);

  const toggleSort = (field: keyof CheckInDailyTrendItem) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  return (
    <div className="space-y-5 sm:space-y-6 max-w-7xl mx-auto pb-12 px-2 sm:px-4 lg:px-6">
      {/* Top Banner & Control Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111827] border border-zinc-800 p-4 sm:p-5 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/15 text-rose-400 border border-rose-500/30">
              PHÂN TÍCH LƯU LƯỢNG & MẬT ĐỘ
            </span>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-900 border border-zinc-800 text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-rose-400 animate-pulse" />
              Peak Hour Analytics
            </div>
          </div>
          <h1 className="text-lg sm:text-xl font-black text-white tracking-wide">
            Giám Sát Mật Độ Lưu Lượng Check-in
          </h1>
          <p className="text-xs text-zinc-400">
            Biểu đồ phân bổ 24 khung giờ cao điểm, xu hướng theo ngày và gợi ý điều phối nhân sự, máy móc tối ưu.
          </p>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={!data || loading}
            className="px-3 py-2 rounded-xl text-xs font-bold border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center gap-2 cursor-pointer disabled:opacity-50"
            title="Xuất file CSV báo cáo"
          >
            <Download className="w-4 h-4 text-emerald-400" />
            <span className="hidden xs:inline">Xuất CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-2 rounded-xl text-xs font-bold border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center gap-2 cursor-pointer"
            title="In trang báo cáo"
          >
            <Printer className="w-4 h-4 text-blue-400" />
            <span className="hidden xs:inline">In báo cáo</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs Switcher (Scrollable on mobile/tablet) */}
      <div className="flex border-b border-zinc-800 overflow-x-auto no-scrollbar whitespace-nowrap">
        <Link
          href="/admin/check-in"
          className="flex items-center gap-2 px-4 sm:px-5 py-3 text-xs sm:text-sm font-semibold text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent transition-colors shrink-0"
        >
          <QrCode className="w-4 h-4 text-emerald-400" />
          <span>Quét Mã & Điểm Danh Trực Tiếp</span>
        </Link>
        <div className="flex items-center gap-2 px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold text-white border-b-2 border-rose-500 bg-rose-500/5 shrink-0">
          <TrendingUp className="w-4 h-4 text-rose-400" />
          <span>Mật Độ & Khung Giờ Cao Điểm</span>
          {data && (
            <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300">
              {data.summary.totalCheckIns} lượt
            </span>
          )}
        </div>
      </div>

      {/* Filter Component */}
      <CheckInStatisticsFilter
        filters={filters}
        onChange={handleFilterChange}
        onRefresh={() => fetchData(filters)}
        loading={loading}
      />

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-300">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchData(filters)}
            className="px-2.5 py-1 rounded bg-rose-500/20 hover:bg-rose-500/30 font-bold transition-colors cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* KPI Cards */}
      <CheckInStatisticsKPI
        summary={data ? data.summary : null}
        loading={loading}
      />

      {/* 24-Hour Density Chart */}
      <CheckInHourlyDensityChart
        data={data?.hourlyDensity || []}
        loading={loading}
      />

      {/* Daily Traffic Trend Area Chart */}
      <CheckInDailyTrendChart
        data={data?.dailyTrend || []}
        loading={loading}
      />

      {/* Day of Week & Breakdown Chart */}
      <CheckInDayOfWeekChart
        dayOfWeekData={data?.dayOfWeekBreakdown || []}
        methodData={data?.methodBreakdown || []}
        statusData={data?.statusBreakdown || []}
        loading={loading}
      />

      {/* Detailed Daily Breakdown Table */}
      <div className="p-4 sm:p-5 lg:p-6 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm shadow-xl space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-[#1a2438]">
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <FileSpreadsheet className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
                Bảng Kê Chi Tiết Lưu Lượng Theo Ngày
              </h3>
              <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
                Dữ liệu phân rã chi tiết số lượt điểm danh, hội viên độc lập và khung giờ đông nhất từng ngày
              </p>
            </div>
          </div>

          {/* Search bar */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo ngày, thứ..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-zinc-900 border border-zinc-800 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
            />
          </div>
        </div>

        {/* Table with responsive horizontal scrolling */}
        <div className="overflow-x-auto rounded-xl border border-zinc-800/80">
          <table className="w-full text-xs text-left min-w-[650px]">
            <thead className="bg-zinc-900/90 text-zinc-400 font-semibold border-b border-zinc-800">
              <tr>
                <th
                  onClick={() => toggleSort("date")}
                  className="py-3 px-3 sm:px-4 cursor-pointer hover:text-white"
                >
                  <div className="flex items-center gap-1.5">
                    <span>Ngày</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 sm:px-4">Thứ</th>
                <th
                  onClick={() => toggleSort("checkIns")}
                  className="py-3 px-3 sm:px-4 cursor-pointer hover:text-white text-right"
                >
                  <div className="flex items-center justify-end gap-1.5">
                    <span>Tổng lượt</span>
                    <ArrowUpDown className="w-3 h-3" />
                  </div>
                </th>
                <th className="py-3 px-3 sm:px-4 text-right">Hội viên độc lập</th>
                <th className="py-3 px-3 sm:px-4 text-right">Hợp lệ</th>
                <th className="py-3 px-3 sm:px-4 text-right">Hết hạn / Từ chối</th>
                <th className="py-3 px-3 sm:px-4 text-center">Khung giờ đông nhất</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/60 text-zinc-300">
              {paginatedTable.length > 0 ? (
                paginatedTable.map((row) => (
                  <tr
                    key={row.date}
                    className="hover:bg-zinc-800/30 transition-colors"
                  >
                    <td className="py-3 px-3 sm:px-4 font-mono font-bold text-white whitespace-nowrap">
                      {row.date}
                    </td>
                    <td className="py-3 px-3 sm:px-4 font-semibold text-zinc-300 whitespace-nowrap">
                      {row.dayOfWeek}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-right font-black text-white">
                      {row.checkIns}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-right font-medium text-zinc-200">
                      {row.uniqueMembers}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-right font-semibold text-emerald-400">
                      {row.successCount}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-right">
                      {row.expiredCount > 0 ? (
                        <span className="font-bold text-rose-400">
                          {row.expiredCount}
                        </span>
                      ) : (
                        <span className="text-zinc-600">0</span>
                      )}
                    </td>
                    <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                      <span className="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-500/10 border border-amber-500/20 text-amber-300">
                        {row.peakHour}
                      </span>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={7}
                    className="py-8 text-center text-zinc-500 italic"
                  >
                    Không tìm thấy dữ liệu check-in trong chu kỳ đã chọn
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination controls */}
        {totalPages > 1 && (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-400 pt-2">
            <span>
              Trang {currentPage} / {totalPages} (Tổng cộng{" "}
              {filteredDailyTable.length} ngày)
            </span>
            <div className="flex items-center gap-1.5 self-end sm:self-auto">
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 disabled:opacity-40 cursor-pointer"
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
