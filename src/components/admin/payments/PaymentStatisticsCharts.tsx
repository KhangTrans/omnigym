"use client";

import React, { useState, useMemo } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
} from "recharts";
import {
  TrendingUp,
  PieChart as PieChartIcon,
  BarChart3,
  CreditCard,
  Layers,
  Sparkles,
  Info,
  Activity,
  CheckCircle2,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface TrendPoint {
  period: string;
  label: string;
  inflow: number;
  outflow: number;
  netFlow: number;
  transactionCount: number;
}

export interface RevenueSource {
  type: string;
  typeName: string;
  revenue: number;
  percentage: number;
  transactionCount: number;
}

export interface PaymentMethodItem {
  method: string;
  methodName: string;
  revenue: number;
  percentage: number;
  transactionCount: number;
}

export interface PaymentStatusItem {
  status: string;
  statusName: string;
  revenue: number;
  percentage: number;
  transactionCount: number;
}

interface PaymentStatisticsChartsProps {
  trend: TrendPoint[];
  revenueBySource: RevenueSource[];
  paymentMethodBreakdown?: PaymentMethodItem[];
  statusBreakdown?: PaymentStatusItem[];
  conversionRate?: number;
  loading: boolean;
}

const SOURCE_COLORS = ["#10b981", "#6366f1", "#f59e0b", "#ec4899"];
const METHOD_COLORS: Record<string, string> = {
  PAYOS: "#06b6d4", // Cyan
  VNPAY: "#3b82f6", // Blue
  CASH: "#10b981", // Emerald
};
const STATUS_COLORS: Record<string, string> = {
  PAID: "#10b981", // Emerald (Thành công)
  PENDING: "#f59e0b", // Amber (Chờ quét mã)
  REFUNDED: "#f43f5e", // Rose (Hoàn tiền)
};

export function PaymentStatisticsCharts({
  trend,
  revenueBySource,
  paymentMethodBreakdown = [],
  statusBreakdown = [],
  conversionRate,
  loading,
}: PaymentStatisticsChartsProps) {
  const [activeMetric, setActiveMetric] = useState<"all" | "inflow" | "netFlow">("all");

  // Dữ liệu cơ cấu trạng thái giao dịch & tỷ lệ chuyển đổi
  const effectiveStatusBreakdown: PaymentStatusItem[] = useMemo(() => {
    if (statusBreakdown && statusBreakdown.length > 0) {
      return statusBreakdown;
    }
    return [];
  }, [statusBreakdown]);

  const displayConversionRate = useMemo(() => {
    if (conversionRate !== undefined && conversionRate !== null) {
      return conversionRate;
    }
    const total = effectiveStatusBreakdown.reduce(
      (acc, item) => acc + item.transactionCount,
      0,
    );
    const paid =
      effectiveStatusBreakdown.find((item) => item.status === "PAID")
        ?.transactionCount || 0;
    return total > 0 ? Number(((paid / total) * 100).toFixed(1)) : 0;
  }, [conversionRate, effectiveStatusBreakdown]);

  const formatCurrency = (val: number) => {
    if (val >= 1_000_000_000) {
      return `${(val / 1_000_000_000).toFixed(1)} Tỷ ₫`;
    }
    if (val >= 1_000_000) {
      return `${(val / 1_000_000).toFixed(1)} Tr ₫`;
    }
    if (val >= 1_000) {
      return `${(val / 1_000).toFixed(0)}k ₫`;
    }
    return `${val} ₫`;
  };

  const formatFullCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val);
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="p-5 bg-[#111622] border border-white/[0.07] rounded-xl">
          <Skeleton className="h-6 w-48 bg-white/[0.05] mb-4" />
          <Skeleton className="h-72 w-full bg-white/[0.05] rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl">
            <Skeleton className="h-6 w-48 bg-white/[0.05] mb-4" />
            <Skeleton className="h-64 w-full bg-white/[0.05] rounded-lg" />
          </div>
          <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl">
            <Skeleton className="h-6 w-48 bg-white/[0.05] mb-4" />
            <Skeleton className="h-64 w-full bg-white/[0.05] rounded-lg" />
          </div>
        </div>
      </div>
    );
  }

  // Custom Tooltip cho biểu đồ dòng tiền xu hướng
  const CustomTrendTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const data: TrendPoint = payload[0].payload;
      return (
        <div className="bg-[#111622] border border-white/[0.08] p-3 rounded-lg shadow-xl text-xs space-y-2 min-w-[200px]">
          <div className="font-semibold text-zinc-200 border-b border-white/[0.08] pb-1.5 flex items-center justify-between">
            <span>Mốc: {data.label}</span>
            <span className="text-zinc-400 font-normal tabular-nums">{data.transactionCount} giao dịch</span>
          </div>
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1.5 text-emerald-400">
                <span className="size-2 rounded-full bg-emerald-400" />
                Doanh thu thu vào:
              </span>
              <span className="font-semibold text-white tabular-nums">
                {formatFullCurrency(data.inflow)}
              </span>
            </div>
            {data.outflow > 0 && (
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="size-2 rounded-full bg-rose-400" />
                  Tiền hoàn trả:
                </span>
                <span className="font-semibold text-rose-300 tabular-nums">
                  -{formatFullCurrency(data.outflow)}
                </span>
              </div>
            )}
            <div className="flex items-center justify-between border-t border-white/[0.08] pt-1.5">
              <span className="flex items-center gap-1.5 text-cyan-400 font-medium">
                <span className="size-2 rounded-full bg-cyan-400" />
                Dòng tiền ròng:
              </span>
              <span className="font-bold text-cyan-300 tabular-nums">
                {formatFullCurrency(data.netFlow)}
              </span>
            </div>
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6">
      {/* 1. Biểu đồ diện tích xu hướng dòng tiền (Cash Flow Trend AreaChart) */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-6">
          <div>
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <TrendingUp className="w-4 h-4" />
              </div>
              <h3 className="text-base sm:text-lg font-semibold text-white">
                Xu Hướng Dòng Tiền Theo Mốc Thời Gian
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Phân tích biến động dòng tiền thu vào (Inflow), hoàn trả và dòng tiền ròng thực tế
            </p>
          </div>

          {/* Quick metric toggles */}
          <div className="flex items-center bg-[#090d14] border border-white/[0.08] p-1 rounded-lg text-xs overflow-x-auto no-scrollbar shrink-0 max-w-full">
            <button
              onClick={() => setActiveMetric("all")}
              className={`px-3 py-1.5 rounded-md transition-colors font-medium ${
                activeMetric === "all"
                  ? "bg-white/[0.08] text-white border border-white/10"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Tất cả chỉ số
            </button>
            <button
              onClick={() => setActiveMetric("inflow")}
              className={`px-3 py-1.5 rounded-md transition-colors font-medium ${
                activeMetric === "inflow"
                  ? "bg-white/[0.08] text-white border border-white/10"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Doanh thu gộp
            </button>
            <button
              onClick={() => setActiveMetric("netFlow")}
              className={`px-3 py-1.5 rounded-md transition-colors font-medium ${
                activeMetric === "netFlow"
                  ? "bg-white/[0.08] text-white border border-white/10"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Dòng tiền ròng
            </button>
          </div>
        </div>

        {trend.length === 0 ? (
          <div className="h-72 flex flex-col items-center justify-center text-zinc-500 text-sm">
            <Info className="w-8 h-8 mb-2 opacity-50" />
            Không có dữ liệu dòng tiền trong khoảng thời gian này
          </div>
        ) : (
          <div className="h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trend}
                margin={{ top: 10, right: 10, left: 10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorInflow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorNetFlow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorOutflow" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f43f5e" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="rgba(255,255,255,0.05)"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                />
                <YAxis
                  stroke="#71717a"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  tickFormatter={formatCurrency}
                />
                <Tooltip content={<CustomTrendTooltip />} />
                <Legend
                  verticalAlign="top"
                  align="right"
                  height={36}
                  iconType="circle"
                  formatter={(val) => {
                    const map: Record<string, string> = {
                      inflow: "Doanh thu vào",
                      netFlow: "Dòng tiền ròng",
                      outflow: "Tiền hoàn trả",
                    };
                    return (
                      <span className="text-xs text-zinc-300 font-medium">
                        {map[val] || val}
                      </span>
                    );
                  }}
                />
                {(activeMetric === "all" || activeMetric === "inflow") && (
                  <Area
                    type="monotone"
                    dataKey="inflow"
                    stroke="#10b981"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorInflow)"
                    name="inflow"
                  />
                )}
                {(activeMetric === "all" || activeMetric === "netFlow") && (
                  <Area
                    type="monotone"
                    dataKey="netFlow"
                    stroke="#06b6d4"
                    strokeWidth={2}
                    fillOpacity={1}
                    fill="url(#colorNetFlow)"
                    name="netFlow"
                  />
                )}
                {activeMetric === "all" && (
                  <Area
                    type="monotone"
                    dataKey="outflow"
                    stroke="#f43f5e"
                    strokeWidth={1.5}
                    fillOpacity={1}
                    fill="url(#colorOutflow)"
                    name="outflow"
                  />
                )}
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* 2. Hai cột: Cơ cấu nguồn thu (Pie) & Trạng thái chuyển đổi (Bar) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 lg:gap-6">
        {/* Cột 1: Cơ cấu các nguồn thu của trung tâm (Donut Chart) */}
        <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <div className="p-2 rounded-lg bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                <PieChartIcon className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-semibold text-white">
                  Cơ Cấu Nguồn Thu Của Trung Tâm
                </h3>
                <p className="text-xs text-zinc-400">
                  Tỷ trọng đóng góp giữa Gói Hội Viên và Gói PT (Huấn Luyện Viên)
                </p>
              </div>
            </div>

            <div className="h-60 sm:h-64 relative flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={revenueBySource}
                    dataKey="revenue"
                    nameKey="typeName"
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={85}
                    paddingAngle={4}
                  >
                    {revenueBySource.map((entry, index) => (
                      <Cell
                        key={`cell-${index}`}
                        fill={SOURCE_COLORS[index % SOURCE_COLORS.length]}
                        stroke="#111622"
                        strokeWidth={2}
                      />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(value: any, name: any, item: any) => [
                      `${formatFullCurrency(Number(value))} (${item.payload.percentage}%)`,
                      name,
                    ]}
                    contentStyle={{
                      backgroundColor: "#111622",
                      borderColor: "rgba(255,255,255,0.08)",
                      borderRadius: "0.5rem",
                      color: "#fff",
                      fontSize: "12px",
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Breakdown List */}
          <div className="mt-4 grid grid-cols-2 gap-2 sm:gap-3 pt-3 border-t border-white/[0.08]">
            {revenueBySource.map((source, idx) => (
              <div
                key={source.type}
                className="p-2.5 sm:p-3 bg-[#090d14] border border-white/[0.08] rounded-lg min-w-0"
              >
                <div className="flex items-center gap-1.5 sm:gap-2">
                  <span
                    className="size-2 sm:size-2.5 rounded-full shrink-0"
                    style={{
                      backgroundColor:
                        SOURCE_COLORS[idx % SOURCE_COLORS.length],
                    }}
                  />
                  <span className="text-[11px] sm:text-xs text-zinc-300 font-medium truncate">
                    {source.typeName}
                  </span>
                </div>
                <div className="mt-1 sm:mt-1.5 flex items-baseline justify-between gap-1">
                  <span className="text-xs sm:text-sm font-semibold text-white truncate tabular-nums">
                    {formatCurrency(source.revenue)}
                  </span>
                  <span className="text-[11px] sm:text-xs font-semibold text-emerald-400 shrink-0 tabular-nums">
                    {source.percentage}%
                  </span>
                </div>
                <div className="text-[10px] sm:text-[11px] text-zinc-500 mt-0.5 truncate tabular-nums">
                  {source.transactionCount} lượt đăng ký
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Cột 2: Phân tích trạng thái đơn hàng & Tỷ lệ chuyển đổi qua PayOS */}
        <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-semibold text-white">
                    Tỷ Lệ Chuyển Đổi & Trạng Thái Giao Dịch
                  </h3>
                  <p className="text-xs text-zinc-400">
                    Phân tích số đơn thanh toán thành công (PAID) vs chờ quét PayOS (PENDING)
                  </p>
                </div>
              </div>

              {/* Conversion Rate Badge */}
              <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold shrink-0 tabular-nums">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Hoàn tất: {displayConversionRate}%</span>
              </div>
            </div>

            <div className="h-60 sm:h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={effectiveStatusBreakdown}
                  margin={{ top: 15, right: 10, left: 10, bottom: 0 }}
                >
                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="rgba(255,255,255,0.05)"
                    vertical={false}
                  />
                  <XAxis
                    dataKey="statusName"
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
                    tickFormatter={formatCurrency}
                  />
                  <Tooltip
                    cursor={{ fill: "rgba(255, 255, 255, 0.04)", radius: 6 }}
                    content={({ active, payload }) => {
                      if (!active || !payload?.length) return null;
                      const item: PaymentStatusItem = payload[0].payload;
                      const isPaid = item.status === "PAID";
                      const isPending = item.status === "PENDING";
                      return (
                        <div className="bg-[#111622] border border-white/[0.08] p-3 rounded-lg shadow-xl text-xs space-y-1.5">
                          <div className="font-semibold text-white flex items-center justify-between gap-4 border-b border-white/[0.08] pb-1.5">
                            <span>{item.statusName}</span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-300 font-mono">
                              {item.status}
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4 text-zinc-300">
                            <span>Số lượng đơn:</span>
                            <span className="font-semibold text-white tabular-nums">
                              {item.transactionCount} đơn ({item.percentage}%)
                            </span>
                          </div>
                          <div className="flex items-center justify-between gap-4 text-zinc-300">
                            <span>
                              {isPending
                                ? "Tiền đang chờ:"
                                : isPaid
                                  ? "Doanh thu thực:"
                                  : "Tiền hoàn trả:"}
                            </span>
                            <span
                              className={`font-semibold tabular-nums ${
                                isPaid
                                  ? "text-emerald-400"
                                  : isPending
                                    ? "text-amber-400"
                                    : "text-rose-400"
                              }`}
                            >
                              {formatFullCurrency(item.revenue)}
                            </span>
                          </div>
                        </div>
                      );
                    }}
                  />
                  <Bar
                    dataKey="revenue"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={50}
                  >
                    {effectiveStatusBreakdown.map((entry) => (
                      <Cell
                        key={entry.status}
                        fill={STATUS_COLORS[entry.status] || "#3b82f6"}
                      />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Breakdown cards */}
          <div className="mt-4 grid grid-cols-3 gap-1.5 sm:gap-2 pt-3 border-t border-white/[0.08]">
            {effectiveStatusBreakdown.map((item) => {
              const isPaid = item.status === "PAID";
              const isPending = item.status === "PENDING";
              return (
                <div
                  key={item.status}
                  className="p-1.5 sm:p-2.5 bg-[#090d14] border border-white/[0.08] rounded-lg text-center min-w-0"
                >
                  <div className="text-[10px] sm:text-[11px] text-zinc-400 font-medium truncate flex items-center justify-center gap-1">
                    <span
                      className="size-1.5 rounded-full shrink-0"
                      style={{
                        backgroundColor:
                          STATUS_COLORS[item.status] || "#3b82f6",
                      }}
                    />
                    <span className="truncate">{item.statusName}</span>
                  </div>
                  <div
                    className={`mt-1 text-[11px] sm:text-xs font-semibold truncate tabular-nums ${
                      isPaid
                        ? "text-emerald-400"
                        : isPending
                          ? "text-amber-300"
                          : "text-rose-400"
                    }`}
                  >
                    {formatCurrency(item.revenue)}
                  </div>
                  <div className="text-[9px] sm:text-[10px] text-zinc-400 font-medium mt-0.5 truncate tabular-nums">
                    {item.transactionCount} đơn ({item.percentage}%)
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
