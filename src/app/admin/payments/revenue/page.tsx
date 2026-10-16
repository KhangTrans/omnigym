"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  ChevronRight,
  TrendingUp,
  Receipt,
  Download,
  Printer,
  RefreshCw,
  AlertCircle,
  BarChart3,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import { TotalRevenueKPI } from "@/components/admin/payments/revenue/TotalRevenueKPI";
import { TotalRevenueCharts } from "@/components/admin/payments/revenue/TotalRevenueCharts";
import { TotalRevenueFilter } from "@/components/admin/payments/revenue/TotalRevenueFilter";
import { TotalRevenueTable } from "@/components/admin/payments/revenue/TotalRevenueTable";
import {
  TotalRevenueData,
  TotalRevenueFilterState,
} from "@/components/admin/payments/revenue/types";

export default function TotalRevenuePage() {
  const [data, setData] = useState<TotalRevenueData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [filters, setFilters] = useState<TotalRevenueFilterState>({
    timeRange: "THIS_MONTH",
    startDate: "",
    endDate: "",
    groupBy: undefined,
  });

  const fetchRevenue = useCallback(async (currentFilters = filters) => {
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

      const res = await api.get<TotalRevenueData>("/api/payments/total-revenue", {
        params: queryParams,
      });

      setData(res);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        setError(err.message || "Không thể tải báo cáo tổng doanh thu.");
      } else if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Đã xảy ra lỗi không xác định khi kết nối máy chủ.");
      }
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchRevenue();
  }, [fetchRevenue]);

  const handleFilterChange = (newFilters: TotalRevenueFilterState) => {
    setFilters(newFilters);
    if (
      newFilters.timeRange !== "CUSTOM" ||
      (newFilters.startDate && newFilters.endDate)
    ) {
      fetchRevenue(newFilters);
    }
  };

  const handleExportCSV = () => {
    if (!data) return;

    const summarySection = [
      ["BÁO CÁO TỔNG DOANH THU PHÒNG TẬP OMNIGYM (UC-57.2)"],
      [`Thời gian xuất: ${new Date().toLocaleString("vi-VN")}`],
      [`Kỳ báo cáo: ${data.timeRangeInfo.timeRange} (Từ ${data.timeRangeInfo.startDate.slice(0, 10)} đến ${data.timeRangeInfo.endDate.slice(0, 10)})`],
      [],
      ["CHỈ SỐ TỔNG QUAN (VND)"],
      ["Doanh thu gộp (Gross Revenue)", data.summary.grossRevenue],
      ["Tiền hoàn trả (Total Refunded)", data.summary.totalRefunded],
      ["Doanh thu thuần thực thu (Net Revenue)", data.summary.netRevenue],
      ["Doanh thu Thẻ Hội viên", data.summary.membershipRevenue],
      ["Tỷ trọng Thẻ Hội viên (%)", data.summary.membershipPercentage],
      ["Số lượng Thẻ Hội viên bán được", data.summary.membershipTransactions],
      ["Doanh thu Gói Huấn luyện viên PT", data.summary.ptRevenue],
      ["Tỷ trọng Gói Huấn luyện viên PT (%)", data.summary.ptPercentage],
      ["Số lượng Hợp đồng PT bán được", data.summary.ptTransactions],
      ["Tăng trưởng so với kỳ trước (%)", data.summary.periodGrowthRate ?? "N/A"],
      ["Giá trị đơn bình quân AOV", data.summary.averageOrderValue],
      [],
      ["CHI TIẾT DOANH THU THEO MỐC THỜI GIAN"],
      [
        "Mốc thời gian",
        "Nhãn hiển thị",
        "Doanh thu Thẻ Hội viên (VND)",
        "Doanh thu Gói PT (VND)",
        "Doanh thu Thuần (VND)",
        "Hoàn trả (VND)",
        "Số giao dịch",
      ],
      ...data.trend.map((point) => [
        point.period,
        point.label,
        point.membershipRevenue,
        point.ptRevenue,
        point.netRevenue,
        point.refunded,
        point.transactionCount,
      ]),
      [],
      ["TOP GÓI DỊCH VỤ ĐÓNG GÓP DOANH THU CAO NHẤT"],
      ["Tên gói", "Phân loại", "Số lượt bán", "Doanh thu (VND)", "Tỷ trọng (%)"],
      ...data.topRevenuePackages.map((pkg) => [
        `"${pkg.packageName.replace(/"/g, '""')}"`,
        pkg.packageType === "PT" ? "Gói PT" : "Thẻ Hội viên",
        pkg.unitsSold,
        pkg.totalRevenue,
        pkg.percentage,
      ]),
    ];

    const csvContent =
      "\uFEFF" + summarySection.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.setAttribute(
      "download",
      `OmniGym_Tong_Doanh_Thu_${data.timeRangeInfo.timeRange}_${new Date().toISOString().slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    if (typeof window !== "undefined") {
      window.print();
    }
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
              Thanh toán & Doanh thu
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-white font-medium">Tổng Doanh Thu Phòng Tập</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2.5">
            <BarChart3 className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-400 shrink-0" />
            <span>Báo Cáo Tổng Doanh Thu Phòng Tập</span>
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Giám sát tổng doanh thu theo kỳ báo cáo (ngày/tháng/quý/năm), cơ cấu thu từ Thẻ hội viên & Huấn luyện viên PT
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            onClick={() => fetchRevenue()}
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
            onClick={handlePrint}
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

      {/* 2. Tab Navigation Switcher between Revenue, Statistics and Payment List */}
      <div className="flex items-center gap-2 border-b border-slate-800 overflow-x-auto no-scrollbar">
        <div className="pb-3 px-3 text-xs font-semibold border-b-2 border-emerald-500 text-emerald-400 flex items-center gap-2 whitespace-nowrap shrink-0">
          <BarChart3 className="w-4 h-4" />
          Tổng Doanh Thu Phòng Tập
        </div>
        <Link
          href="/admin/payments/statistics"
          className="pb-3 px-3 text-xs font-semibold border-b-2 border-transparent text-slate-400 hover:text-white transition-all flex items-center gap-2 whitespace-nowrap shrink-0"
        >
          <TrendingUp className="w-4 h-4" />
          Cơ Cấu Dòng Tiền
        </Link>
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
            onClick={() => fetchRevenue()}
            className="ml-auto underline hover:text-white font-medium cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* 4. Bộ Lọc Thời Gian Theo Kỳ (Hôm nay, 7 ngày, 30 ngày, Tháng, Quý, Năm, Tùy chỉnh) */}
      <TotalRevenueFilter
        filters={filters}
        onChange={handleFilterChange}
        onRefresh={() => fetchRevenue()}
        loading={loading}
      />

      {/* 5. 4 Thẻ KPI Chỉ Số Tài Chính Cốt Lõi */}
      <TotalRevenueKPI summary={data?.summary} loading={loading} />

      {/* 6. Biểu Đồ Trực Quan (Stacked Area Trend + Donut Share + Top Packages) */}
      <TotalRevenueCharts
        trend={data?.trend || []}
        revenueBySource={data?.revenueBySource || []}
        topRevenuePackages={data?.topRevenuePackages || []}
        loading={loading}
      />

      {/* 7. Bảng Kê Chi Tiết Doanh Thu Theo Mốc Thời Gian (Search, Sort, Pagination) */}
      <TotalRevenueTable
        trend={data?.trend || []}
        loading={loading}
        onExportCSV={handleExportCSV}
      />
    </div>
  );
}
