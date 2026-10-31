"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import {
  RefreshCw,
  AlertCircle,
  Calendar,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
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

export default function PaymentStatisticsTab() {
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

  // Dữ liệu bảng kê đã sắp xếp (mặc định periods mới nhất hiển thị trước)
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

  const fetchStatistics = useCallback(
    async (currentFilters = filters) => {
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

        const res = await api.get<StatisticsResponseData>(
          "/api/payments/statistics",
          {
            params: queryParams,
          }
        );

        setData(res);
      } catch (err: unknown) {
        if (err instanceof ApiError) {
          setError(err.message || "Unable to load payment statistics.");
        } else if (err instanceof Error) {
          setError(err.message || "An unknown error occurred.");
        } else {
          setError("An unknown error occurred.");
        }
      } finally {
        setLoading(false);
      }
    },
    [filters]
  );

  useEffect(() => {
    fetchStatistics();
  }, [fetchStatistics]);

  const handleFilterChange = (newFilters: FilterState) => {
    setFilters(newFilters);
    if (
      newFilters.timeRange !== "CUSTOM" ||
      (newFilters.startDate && newFilters.endDate)
    ) {
      fetchStatistics(newFilters);
    }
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

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="space-y-6">
      {/* Quick Action Toolbar for Statistics */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-[#111622] p-3.5 sm:px-4 rounded-xl border border-white/[0.07]">
        <div className="text-xs text-zinc-400">
          Analyze revenue fluctuations, income sources, and cash flow movements
          {data && (
            <span className="ml-2 px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300">
              Total {formatCurrency(data.summary.grossRevenue)}
            </span>
          )}
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => fetchStatistics()}
          disabled={loading}
          className="h-8 border-white/[0.08] bg-[#090d14] hover:bg-white/[0.08] text-zinc-300 hover:text-white rounded-lg text-xs cursor-pointer self-end sm:self-auto shrink-0"
        >
          <RefreshCw
            className={`w-3.5 h-3.5 mr-1.5 ${loading ? "animate-spin" : ""}`}
          />
          Refresh
        </Button>
      </div>

      {/* Error Banner */}
      {error && (
        <div className="p-4 bg-rose-500/10 border border-rose-500/30 rounded-2xl flex items-center gap-3 text-rose-300 text-xs">
          <AlertCircle className="w-5 h-5 shrink-0" />
          <span>{error}</span>
          <button
            onClick={() => fetchStatistics()}
            className="ml-auto underline hover:text-white font-medium cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Filter Component */}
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
              Reporting from{" "}
              <strong className="text-white">
                {new Date(data.timeRangeInfo.startDate).toLocaleDateString("vi-VN")}
              </strong>{" "}
              to{" "}
              <strong className="text-white">
                {new Date(data.timeRangeInfo.endDate).toLocaleDateString("vi-VN")}
              </strong>{" "}
              (Group cycle: {data.timeRangeInfo.groupBy === "DAY" ? "By Day" : data.timeRangeInfo.groupBy === "WEEK" ? "By Week" : "By Month"})
            </span>
          </div>
          <div className="flex items-center gap-3 text-slate-300">
            <span>
              Completed:{" "}
              <strong className="text-emerald-400">
                {data.summary.totalPaidTransactions} orders
              </strong>
            </span>
            <span>•</span>
            <span>
              Pending:{" "}
              <strong className="text-amber-400">
                {data.summary.pendingTransactions} orders
              </strong>
            </span>
          </div>
        </div>
      )}

      {/* Financial KPI Cards */}
      <PaymentStatisticsKPI
        summary={data?.summary || null}
        loading={loading}
      />

      {/* Interactive Visual Charts */}
      <PaymentStatisticsCharts
        trend={data?.trend || []}
        revenueBySource={data?.revenueBySource || []}
        paymentMethodBreakdown={data?.paymentMethodBreakdown || []}
        statusBreakdown={data?.statusBreakdown || []}
        conversionRate={data?.summary?.conversionRate}
        loading={loading}
      />

      {/* Top Packages Ranking & Breakdown Table */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Top Packages Ranking */}
        <div className="lg:col-span-5 xl:col-span-5">
          <PaymentStatisticsTopPackages
            topPackages={data?.topPackages || []}
            loading={loading}
          />
        </div>

        {/* Right: Detailed Breakdown by Time Period Table */}
        <div className="lg:col-span-7 xl:col-span-7 p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
              <div>
                <h3 className="text-base font-semibold text-white">
                  Cash Flow Breakdown by Time Period
                </h3>
                <p className="text-xs text-zinc-400">
                  Itemized incoming revenue, refunds, and net cash flow by selected cycle
                </p>
              </div>

              {/* Controls: Sort Order & Page Size */}
              <div className="flex items-center gap-2 shrink-0">
                <button
                  onClick={() => setSortOrder((prev) => (prev === "desc" ? "asc" : "desc"))}
                  className="px-2.5 py-1.5 bg-[#090d14] border border-white/[0.08] hover:border-white/20 rounded-lg text-xs text-zinc-300 flex items-center gap-1.5 transition-colors cursor-pointer"
                  title="Change sort order"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-zinc-400" />
                  <span>{sortOrder === "desc" ? "Newest first" : "Oldest first"}</span>
                </button>

                <select
                  value={tablePageSize}
                  onChange={(e) => {
                    setTablePageSize(Number(e.target.value));
                    setTablePage(1);
                  }}
                  className="h-8 px-2 bg-[#090d14] border border-white/[0.08] rounded-lg text-xs text-zinc-300 focus:outline-none focus:border-white/25 cursor-pointer"
                >
                  <option value={5}>5 rows</option>
                  <option value={8}>8 rows</option>
                  <option value={12}>12 rows</option>
                  <option value={20}>20 rows</option>
                </select>
              </div>
            </div>

            <div className="overflow-x-auto -mx-4 sm:mx-0 px-4 sm:px-0">
              <table className="w-full text-left text-xs min-w-[540px]">
                <thead className="bg-white/[0.02] text-zinc-400 font-semibold border-b border-white/[0.07]">
                  <tr>
                    <th className="py-3 px-3 sm:px-4 whitespace-nowrap">Time Period</th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">Inflow</th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">Refunds</th>
                    <th className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">Net Flow</th>
                    <th className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">Transactions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.04]">
                  {paginatedTrend.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-8 text-center text-zinc-500">
                        No data available for this time range
                      </td>
                    </tr>
                  )}
                  {paginatedTrend.map((point) => (
                    <tr
                      key={point.period}
                      className="hover:bg-white/[0.02] transition-colors"
                    >
                      <td className="py-3 px-3 sm:px-4 font-medium text-zinc-200 whitespace-nowrap">
                        {point.label}{" "}
                        <span className="text-zinc-500 text-[11px] font-mono">
                          ({point.period})
                        </span>
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-semibold text-emerald-400 whitespace-nowrap tabular-nums">
                        {formatCurrency(point.inflow)}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-medium text-rose-400 whitespace-nowrap tabular-nums">
                        {point.outflow > 0 ? `-${formatCurrency(point.outflow)}` : "0 ₫"}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-right font-semibold text-zinc-100 whitespace-nowrap tabular-nums">
                        {formatCurrency(point.netFlow)}
                      </td>
                      <td className="py-3 px-3 sm:px-4 text-center text-zinc-300 font-medium whitespace-nowrap tabular-nums">
                        <span className="px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08]">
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
            <div className="mt-4 pt-3.5 border-t border-white/[0.07] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
              <div>
                Showing{" "}
                <span className="text-white font-medium tabular-nums">
                  {(tablePage - 1) * tablePageSize + 1}
                </span>{" "}
                -{" "}
                <span className="text-white font-medium tabular-nums">
                  {Math.min(tablePage * tablePageSize, sortedTrend.length)}
                </span>{" "}
                of{" "}
                <span className="text-white font-medium tabular-nums">{sortedTrend.length}</span>{" "}
                periods
              </div>

              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTablePage((p) => Math.max(p - 1, 1))}
                  disabled={tablePage <= 1}
                  className="h-8 px-2.5 bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-40 rounded-lg text-xs cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5 mr-1" />
                  Previous
                </Button>

                <span className="px-2.5 py-1 bg-white/[0.04] border border-white/[0.08] rounded-lg text-xs font-medium text-zinc-300 tabular-nums">
                  {tablePage} / {totalTablePages}
                </span>

                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setTablePage((p) => Math.min(p + 1, totalTablePages))}
                  disabled={tablePage >= totalTablePages}
                  className="h-8 px-2.5 bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-40 rounded-lg text-xs cursor-pointer"
                >
                  Next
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
