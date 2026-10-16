"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  ChevronRight,
  ChevronLeft,
  TrendingUp,
  Receipt,
  Download,
  Printer,
  RefreshCw,
  AlertCircle,
  Calendar,
  Layers,
  Sparkles,
  ArrowUpRight,
  FileSpreadsheet,
  ArrowUpDown,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  PaymentStatisticsKPI,
  PaymentStatisticsSummary,
} from "@/components/admin/payments/PaymentStatisticsKPI";
import {
  PaymentStatisticsCharts,
  TrendPoint,
  RevenueSource,
  PaymentMethodItem,
  PaymentStatusItem,
} from "@/components/admin/payments/PaymentStatisticsCharts";
import {
  PaymentStatisticsFilter,
  FilterState,
} from "@/components/admin/payments/PaymentStatisticsFilter";
import {
  PaymentStatisticsTopPackages,
  TopPackageItem,
} from "@/components/admin/payments/PaymentStatisticsTopPackages";

interface StatisticsResponseData {
  success: boolean;
  timeRangeInfo: {
    timeRange: string;
    startDate: string;
    endDate: string;
    groupBy: string;
    previousStartDate: string;
    previousEndDate: string;
  };
  summary: PaymentStatisticsSummary & {
    pendingRevenue?: number;
    conversionRate?: number;
  };
  trend: TrendPoint[];
  revenueBySource: RevenueSource[];
  paymentMethodBreakdown: PaymentMethodItem[];
  statusBreakdown?: PaymentStatusItem[];
  topPackages: TopPackageItem[];
}

export default function PaymentStatisticsPage() {
  const [data, setData] = useState<StatisticsResponseData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<FilterState>({
    timeRange: "LAST_30_DAYS",
    startDate: "",
    endDate: "",
    groupBy: undefined,
    packageType: "ALL",
    paymentMethod: "ALL",
  });

  // State phân trang & sắp xếp cho Bảng Kê Chi Tiết Dòng Tiền
  const [tablePage, setTablePage] = useState<number>(1);
  const [tablePageSize, setTablePageSize] = useState<number>(8);
  const [sortOrder, setSortOrder] = useState<"desc" | "asc">("desc");

  // Dữ liệu bảng kê đã sắp xếp (mặc định mốc mới nhất hiển thị trước)
  const sortedTrend = useMemo(() => {
    if (!data?.trend) return [];
    const list = [...data.trend];
    if (sortOrder === "desc") {
      return list.reverse();
    }
    return list;
  }, [data?.trend, sortOrder]);

  const totalTablePages = Math.ceil(sortedTrend.length / tablePageSize) || 1;
  const paginatedTrend = useMemo(() => {
    const start = (tablePage - 1) * tablePageSize;
    return sortedTrend.slice(start, start + tablePageSize);
  }, [sortedTrend, tablePage, tablePageSize]);

  // Reset về trang 1 khi data hoặc filters thay đổi
  useEffect(() => {
    setTablePage(1);
  }, [data?.timeRangeInfo]);

  const fetchStatistics = useCallback(async (currentFilters = filters) => {
    setLoading(true);
    setError(null);

    try {
      const queryParams: Record<string, string> = {
        timeRange: currentFilters.timeRange,
      };

      if (currentFilters.timeRange === "CUSTOM") {
        if (currentFilters.startDate) {
          queryParams.startDate = currentFilters.startDate;
        }
        if (currentFilters.endDate) {
          queryParams.endDate = currentFilters.endDate;
        }
      }

      if (currentFilters.groupBy) {
        queryParams.groupBy = currentFilters.groupBy;
      }

      if (currentFilters.packageType && currentFilters.packageType !== "ALL") {
        queryParams.packageType = currentFilters.packageType;
      }

      if (
        currentFilters.paymentMethod &&
        currentFilters.paymentMethod !== "ALL"
      ) {
        queryParams.paymentMethod = currentFilters.paymentMethod;
      }

      const res = await api.get<StatisticsResponseData>("/api/payments/statistics", {
        params: queryParams,
      });

      setData(res);
    } catch (err: any) {
      if (err instanceof ApiError) {
        setError(err.message || "Không thể tải số liệu thống kê thanh toán.");
      } else {
        setError(err?.message || "Đã xảy ra lỗi không xác định.");
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchStatistics();
  }, []); // Run once on mount

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    if (
      newFilters.timeRange !== "CUSTOM" ||
      (newFilters.startDate && newFilters.endDate)
    ) {
      fetchStatistics(newFilters);
    }
  };

  const handleApplyFilter = () => {
    fetchStatistics(filters);
  };

  const handleResetFilter = () => {
    const resetValues: FilterState = {
      timeRange: "LAST_30_DAYS",
      startDate: "",
      endDate: "",
      groupBy: undefined,
      packageType: "ALL",
      paymentMethod: "ALL",
    };
    setFilters(resetValues);
    fetchStatistics(resetValues);
  };

  // Xuất file CSV báo cáo dòng tiền
  const handleExportCSV = () => {
    if (!data || !data.trend.length) return;

    const headers = [
      "Mốc thời gian",
      "Nhãn",
      "Doanh thu vào (VNĐ)",
      "Tiền hoàn trả (VNĐ)",
      "Dòng tiền ròng (VNĐ)",
      "Số lượng giao dịch",
    ];

    const rows = data.trend.map((point) => [
      point.period,
      point.label,
      point.inflow,
      point.outflow,
      point.netFlow,
      point.transactionCount,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `OmniGym_Payment_Statistics_${data.timeRangeInfo.timeRange}_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* 1. Header & Breadcrumb */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
            <Link
              href="/admin/dashboard"
              className="hover:text-emerald-400 transition-colors"
            >
              Quản trị
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link
              href="/admin/payments"
              className="hover:text-emerald-400 transition-colors"
            >
              Thanh toán & Giao dịch
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-medium">Báo Cáo Doanh Thu & Dòng Tiền</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <TrendingUp className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-400 shrink-0" />
            <span>Báo Cáo Tổng Doanh Thu & Dòng Tiền Phòng Tập</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Giám sát tổng doanh thu theo kỳ báo cáo (ngày/tháng/quý/năm), cơ cấu thu từ Thẻ hội viên & Huấn luyện viên PT, luân chuyển dòng tiền và xuất dữ liệu tài chính
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={() => fetchStatistics()}
            disabled={loading}
            className="h-9 border-[#1e2e4a] bg-[#0c1424] hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`}
            />
            Làm mới
          </Button>

          <Button
            variant="outline"
            onClick={() => {
              if (typeof window !== "undefined") window.print();
            }}
            disabled={loading || !data}
            className="h-9 border-[#1e2e4a] bg-[#0c1424] hover:bg-slate-800 text-slate-300 hover:text-white rounded-xl text-xs cursor-pointer"
          >
            <Printer className="w-3.5 h-3.5 mr-1.5" />
            In Báo Cáo
          </Button>

          <Button
            onClick={handleExportCSV}
            disabled={loading || !data}
            className="h-9 bg-emerald-500 hover:bg-emerald-600 text-slate-950 font-semibold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <Download className="w-3.5 h-3.5 mr-1.5" />
            Xuất Báo Cáo CSV
          </Button>
        </div>
      </div>

      {/* 2. Tab Navigation Switcher between Statistics and Payment List */}
      <div className="flex items-center gap-2 border-b border-slate-800 overflow-x-auto no-scrollbar">
        <div className="pb-3 px-3 text-xs font-semibold border-b-2 border-emerald-500 text-emerald-400 flex items-center gap-2 whitespace-nowrap shrink-0">
          <TrendingUp className="w-4 h-4" />
          Báo Cáo Doanh Thu & Dòng Tiền
        </div>
        <Link
          href="/admin/payments"
          className="pb-3 px-3 text-xs font-semibold border-b-2 border-transparent text-slate-400 hover:text-white transition-all flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <Receipt className="w-4 h-4" />
          Danh Sách Giao Dịch
        </Link>
      </div>

      {/* 3. Error Banner */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-3 text-rose-300 text-xs">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
          <button
            onClick={() => fetchStatistics()}
            className="ml-auto underline hover:text-white font-medium"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* 4. Bộ lọc đa chiều (Filter Component) */}
      <PaymentStatisticsFilter
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilter}
        loading={loading}
      />

      {/* Hiển thị chi tiết khoảng thời gian đang lọc */}
      {data?.timeRangeInfo && (
        <div className="flex flex-wrap items-center justify-between gap-y-2 px-4 py-2.5 bg-[#0a1220]/70 border border-[#172338] rounded-xl text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Calendar className="w-3.5 h-3.5 text-emerald-400" />
            <span>
              Đang thống kê từ{" "}
              <strong className="text-white">
                {new Date(data.timeRangeInfo.startDate).toLocaleDateString("vi-VN")}
              </strong>{" "}
              đến{" "}
              <strong className="text-white">
                {new Date(data.timeRangeInfo.endDate).toLocaleDateString("vi-VN")}
              </strong>{" "}
              (Chu kỳ nhóm: {data.timeRangeInfo.groupBy === "DAY" ? "Theo ngày" : data.timeRangeInfo.groupBy === "WEEK" ? "Theo tuần" : "Theo tháng"})
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-300">
            <span>
              Thành công:{" "}
              <strong className="text-emerald-400">
                {data.summary.totalPaidTransactions} đơn
              </strong>
            </span>
            <span>•</span>
            <span>
              Chờ thanh toán:{" "}
              <strong className="text-amber-400">
                {data.summary.pendingTransactions} đơn
              </strong>
            </span>
          </div>
        </div>
      )}

      {/* 5. Executive Financial KPI Cards */}
      <PaymentStatisticsKPI
        summary={data?.summary || null}
        loading={loading}
      />

      {/* 6. Interactive Visual Charts */}
      <PaymentStatisticsCharts
        trend={data?.trend || []}
        revenueBySource={data?.revenueBySource || []}
        paymentMethodBreakdown={data?.paymentMethodBreakdown || []}
        statusBreakdown={data?.statusBreakdown || []}
        conversionRate={data?.summary?.conversionRate}
        loading={loading}
      />

      {/* 7. Top Packages Ranking & Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Top Packages Ranking */}
        <div className="lg:col-span-5 xl:col-span-5">
          <PaymentStatisticsTopPackages
            topPackages={data?.topPackages || []}
            loading={loading}
          />
        </div>

        {/* Right: Detailed Breakdown by Time Period Table */}
        <div className="lg:col-span-7 xl:col-span-7 p-4 sm:p-6 bg-gradient-to-b from-[#0c1424]/90 to-[#0a101d] border border-[#1a2438] rounded-2xl shadow-xl flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-semibold text-white">
                  Bảng Kê Chi Tiết Dòng Tiền Theo Mốc Thời Gian
                </h3>
                <p className="text-xs text-slate-400">
                  Chi tiết doanh thu thu vào, tiền hoàn và dòng tiền ròng theo chu kỳ đã chọn
                </p>
              </div>

              {/* Controls: Sort Order & Page Size */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))}
                  className="px-2.5 py-1.5 bg-[#070e1b] border border-[#1e2e4a] hover:border-slate-600 rounded-xl text-xs text-slate-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Đổi thứ tự hiển thị"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{sortOrder === "desc" ? "Mới nhất trước" : "Cũ nhất trước"}</span>
                </button>

                <select
                  value={tablePageSize}
                  onChange={(e) => {
                    setTablePageSize(Number(e.target.value));
                    setTablePage(1);
                  }}
                  className="h-8 px-2 bg-[#070e1b] border border-[#1e2e4a] rounded-xl text-xs text-slate-300 focus:outline-none focus:border-emerald-500"
                >
                  <option value={5}>5 dòng</option>
                  <option value={8}>8 dòng</option>
                  <option value={12}>12 dòng</option>
                  <option value={20}>20 dòng</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
              <table className="w-full text-left text-xs min-w-[540px]">
                <thead className="bg-[#070e1b] text-slate-400 font-semibold border-b border-slate-800">
                  <tr>
                    <th className="py-3 px-3 sm:px-4 whitespace-nowrap">Mốc Thời Gian</th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">Doanh Thu Vào</th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">Tiền Hoàn Trả</th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">Dòng Tiền Ròng</th>
                    <th className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">Số Giao Dịch</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {paginatedTrend.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-slate-500">
                        Không có dữ liệu trong khoảng thời gian này
                      </td>
                    </tr>
                  )}
                  {paginatedTrend.map((point) => (
                    <tr
                      key={point.period}
                      className="hover:bg-slate-800/30 transition-colors"
                    >
                      <td className="py-3 px-3 sm:px-4 font-medium text-slate-200 whitespace-nowrap">
                        {point.label}{" "}
                        <span className="text-slate-500 text-[11px]">
                          ({point.period})
                        </span>
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-semibold text-emerald-400 whitespace-nowrap">
                        {formatCurrency(point.inflow)}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-medium text-rose-400 whitespace-nowrap">
                        {point.outflow > 0 ? `-${formatCurrency(point.outflow)}` : "0 ₫"}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-bold text-cyan-300 whitespace-nowrap">
                        {formatCurrency(point.netFlow)}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-center text-slate-300 font-medium whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-full bg-slate-800 border border-slate-700">
                          {point.transactionCount}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Pagination Footer */}
          {sortedTrend.length > 0 && (
            <div className="mt-4 pt-4 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
              <div>
                Hiển thị{" "}
                <span className="text-white font-medium">
                  {(tablePage - 1) * tablePageSize + 1}
                </span>{" "}
                -{" "}
                <span className="text-white font-medium">
                  {Math.min(tablePage * tablePageSize, sortedTrend.length)}
                </span>{" "}
                trên tổng số{" "}
                <span className="text-white font-medium">{sortedTrend.length}</span>{" "}
                mốc thời gian
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTablePage((p) => Math.max(p - 1, 1))}
                  disabled={tablePage <= 1}
                  className="h-8 sm:h-9 px-2.5 sm:px-3 bg-[#070e1b] border-[#1e2e4a] text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 rounded-lg text-xs cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                  Trước
                </Button>

                <span className="px-3 py-1 sm:py-1.5 bg-[#070e1b] border border-[#1e2e4a] rounded-lg text-xs font-semibold text-slate-300">
                  {tablePage} / {totalTablePages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTablePage((p) => Math.min(p + 1, totalTablePages))}
                  disabled={tablePage >= totalTablePages}
                  className="h-8 sm:h-9 px-2.5 sm:px-3 bg-[#070e1b] border-[#1e2e4a] text-slate-300 hover:text-white hover:bg-slate-800 disabled:opacity-40 rounded-lg text-xs cursor-pointer"
                >
                  Sau
                  <ChevronRight className="w-3.5 h-3.5 ml-1" />
                </Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
