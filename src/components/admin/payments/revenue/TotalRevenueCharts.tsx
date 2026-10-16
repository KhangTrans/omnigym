"use client";

import React from "react";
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
} from "recharts";
import {
  CreditCard,
  Award,
  Layers,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import {
  TotalRevenueTrendPoint,
  TotalRevenueSource,
  TotalRevenueTopPackage,
} from "./types";

interface TotalRevenueChartsProps {
  trend: TotalRevenueTrendPoint[];
  revenueBySource: TotalRevenueSource[];
  topRevenuePackages: TotalRevenueTopPackage[];
  loading?: boolean;
}

const SOURCE_COLORS = ["#3b82f6", "#f59e0b", "#10b981", "#8b5cf6"];

export function TotalRevenueCharts({
  trend,
  revenueBySource,
  topRevenuePackages,
  loading,
}: TotalRevenueChartsProps) {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const formatShortCurrency = (val: number) => {
    if (val >= 1000000000) {
      return `${(val / 1000000000).toFixed(1)}B`;
    }
    if (val >= 1000000) {
      return `${(val / 1000000).toFixed(0)}M`;
    }
    if (val >= 1000) {
      return `${(val / 1000).toFixed(0)}K`;
    }
    return String(val);
  };

  const pieData = revenueBySource.map((s, index) => ({
    name: s.typeName,
    value: s.revenue,
    percentage: s.percentage,
    color: s.type === "PT" ? "#f59e0b" : "#3b82f6",
  }));

  return (
    <div className="space-y-6">
      {/* 1. Main Row: Trend Chart (8 cols) + Revenue Breakdown Pie (4 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left: Stacked Area Revenue Trend Chart */}
        <div className="lg:col-span-8 rounded-3xl p-5 sm:p-6 border border-[#1a2438] bg-[#0c1424]/90 shadow-2xl flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <h3 className="font-extrabold text-white text-base sm:text-lg">
                  Xu Hướng Doanh Thu Phân Tách Theo Nguồn Thu
                </h3>
              </div>
              <p className="text-xs text-zinc-400 mt-1">
                Theo dõi diễn biến song song giữa doanh thu Gói Hội Viên & Gói Huấn Luyện Viên PT
              </p>
            </div>
            <div className="flex items-center gap-3 text-xs shrink-0">
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-blue-500 shadow-sm shadow-blue-500/50" />
                <span className="text-zinc-300 font-semibold">Gói Hội Viên</span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-md bg-amber-500 shadow-sm shadow-amber-500/50" />
                <span className="text-zinc-300 font-semibold">Gói PT</span>
              </div>
            </div>
          </div>

          <div className="h-72 sm:h-80 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart
                data={trend}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient id="colorMembership" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="colorPT" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f59e0b" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#f59e0b" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#1a273e"
                  vertical={false}
                />
                <XAxis
                  dataKey="label"
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "#1e2e4a" }}
                />
                <YAxis
                  stroke="#64748b"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: "#1e2e4a" }}
                  tickFormatter={formatShortCurrency}
                />
                <Tooltip
                  formatter={(val: any, name: any) => [
                    formatCurrency(Number(val)),
                    name === "membershipRevenue"
                      ? "Gói Hội Viên"
                      : name === "ptRevenue"
                      ? "Gói PT"
                      : "Doanh thu gộp",
                  ]}
                  labelFormatter={(lbl) => `Kỳ: ${lbl}`}
                  contentStyle={{
                    backgroundColor: "#0b1322",
                    borderColor: "#1e2e4a",
                    borderRadius: "0.75rem",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="membershipRevenue"
                  stroke="#3b82f6"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorMembership)"
                  name="membershipRevenue"
                  stackId="1"
                />
                <Area
                  type="monotone"
                  dataKey="ptRevenue"
                  stroke="#f59e0b"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#colorPT)"
                  name="ptRevenue"
                  stackId="1"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Right: Donut Chart Breakdown */}
        <div className="lg:col-span-4 rounded-3xl p-5 sm:p-6 border border-[#1a2438] bg-[#0c1424]/90 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <Layers className="w-5 h-5 text-amber-400" />
              <h3 className="font-extrabold text-white text-base">
                Cơ Cấu Nguồn Thu
              </h3>
            </div>
            <p className="text-xs text-zinc-400">
              Tỷ trọng doanh thu giữa Thẻ Hội Viên và Dịch vụ Huấn Luyện PT
            </p>
          </div>

          <div className="h-56 relative flex items-center justify-center my-2">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={85}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => formatCurrency(Number(val))}
                  contentStyle={{
                    backgroundColor: "#0b1322",
                    borderColor: "#1e2e4a",
                    borderRadius: "0.75rem",
                    color: "#fff",
                    fontSize: "12px",
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          {/* Breakdown legend cards */}
          <div className="space-y-2 pt-2 border-t border-zinc-800/80">
            {pieData.map((item) => (
              <div
                key={item.name}
                className="flex items-center justify-between text-xs p-2 rounded-xl bg-zinc-950/40 border border-zinc-800/50"
              >
                <div className="flex items-center gap-2">
                  <span
                    className="w-3 h-3 rounded-full shrink-0"
                    style={{ backgroundColor: item.color }}
                  />
                  <span className="text-zinc-200 font-semibold truncate max-w-[140px]">
                    {item.name}
                  </span>
                </div>
                <div className="text-right">
                  <span className="font-bold text-white block">
                    {formatCurrency(item.value)}
                  </span>
                  <span className="text-[10px] text-zinc-400">
                    {item.percentage}% tổng thu
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 2. Top Selling Packages */}
      {topRevenuePackages.length > 0 && (
        <div className="rounded-3xl p-5 sm:p-6 border border-[#1a2438] bg-[#0c1424]/90 shadow-2xl space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-amber-400" />
              <h3 className="font-extrabold text-white text-base">
                Top Gói Tập Đóng Góp Doanh Thu Lớn Nhất
              </h3>
            </div>
            <span className="text-xs text-zinc-400">
              Top 5 dịch vụ bán chạy nhất
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
            {topRevenuePackages.map((pkg, idx) => (
              <div
                key={pkg.packageId}
                className="p-3.5 rounded-2xl bg-zinc-950/50 border border-zinc-800/60 hover:border-zinc-700 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-1 mb-1.5">
                    <span
                      className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full ${
                        pkg.packageType === "PT"
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                          : "bg-blue-500/15 text-blue-400 border border-blue-500/30"
                      }`}
                    >
                      {pkg.packageType === "PT" ? "Gói PT" : "Thẻ Hội Viên"}
                    </span>
                    <span className="text-[10px] font-bold text-zinc-500">
                      #{idx + 1}
                    </span>
                  </div>
                  <h4
                    className="text-xs font-bold text-white line-clamp-1"
                    title={pkg.packageName}
                  >
                    {pkg.packageName}
                  </h4>
                </div>

                <div className="mt-3 pt-2 border-t border-zinc-800/80">
                  <div className="text-sm font-black text-emerald-400">
                    {formatCurrency(pkg.totalRevenue)}
                  </div>
                  <div className="flex items-center justify-between text-[10px] text-zinc-400 mt-0.5">
                    <span>{pkg.unitsSold} đơn đã bán</span>
                    <span>{pkg.percentage}% tổng</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
