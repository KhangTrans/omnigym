"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  QrCode,
  Users,
  CreditCard,
  TrendingUp,
  Activity,
  CheckCircle2,
  Clock,
  ArrowRight,
  Search,
  Receipt,
  Sparkles,
  Plus,
  Phone,
  ShieldCheck,
  RotateCcw,
  AlertCircle,
  ExternalLink,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";
import { api } from "@/lib/api-client";
import { useAuth } from "@/app/AuthProvider";

interface TodayCheckInLog {
  chkId: string;
  checkInTime: string;
  method: string;
  status: string;
  customer: {
    id: string;
    fullName: string;
    customerCode: string;
    avatarUrl?: string | null;
    phone?: string | null;
    packageName?: string;
  };
}

interface PaymentTransaction {
  pay_id: string;
  invoice_code: string;
  amount: number;
  payment_method: string;
  status: string;
  payment_time: string;
  customerName: string;
  customerCode: string;
  packageName: string;
}

interface CustomerSummary {
  cus_id: string;
  customer_code: string;
  accounts?: {
    fullName?: string;
    phone?: string;
    avatarUrl?: string;
  };
  created_at?: string;
  status?: string;
}

export default function StaffDashboardView() {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);

  // Check-in metrics & logs
  const [todayCheckIns, setTodayCheckIns] = useState<{
    totalToday: number;
    uniqueMembers: number;
    peakHour: string;
    successRate: number;
    logs: TodayCheckInLog[];
    hourlyDensity: Array<{ hour: number; count: number }>;
  }>({
    totalToday: 0,
    uniqueMembers: 0,
    peakHour: "17:00 - 18:00",
    successRate: 100,
    logs: [],
    hourlyDensity: [],
  });

  // Recent payments
  const [recentTransactions, setRecentTransactions] = useState<PaymentTransaction[]>([]);
  const [paymentTotalCount, setPaymentTotalCount] = useState<number>(0);

  // Customer statistics
  const [customerStats, setCustomerStats] = useState<{
    total: number;
    active: number;
    recentCustomers: CustomerSummary[];
  }>({
    total: 0,
    active: 0,
    recentCustomers: [],
  });

  const fetchData = useCallback(async () => {
    setLoading(true);
    try {
      // 1. Fetch Today Check-in Logs & Stats
      const todayLogsPromise = api
        .get<any>("/api/check-in/today-logs?limit=5")
        .catch(() => null);

      // 2. Fetch Check-in Density / Statistics for peak hour & 24h curve
      const checkinStatsPromise = api
        .get<any>("/api/check-in/statistics?timeRange=LAST_7_DAYS")
        .catch(() => null);

      // 3. Fetch Recent Payments for receptionist cashier desk
      const paymentsPromise = api
        .get<any>("/api/payments/transactions?limit=5")
        .catch(() => null);

      // 4. Fetch Customer Summary
      const customersPromise = api
        .get<any>("/api/customers?limit=4")
        .catch(() => null);

      const [todayLogsRes, checkinStatsRes, paymentsRes, customersRes] =
        await Promise.all([
          todayLogsPromise,
          checkinStatsPromise,
          paymentsPromise,
          customersPromise,
        ]);

      // Parse Today Check-in
      const totalToday =
        todayLogsRes?.data?.totalToday ?? todayLogsRes?.totalToday ?? 0;
      const uniqueMembers =
        todayLogsRes?.data?.uniqueMembers ?? todayLogsRes?.uniqueMembers ?? 0;
      const logs = (todayLogsRes?.data?.logs || todayLogsRes?.logs || []).slice(
        0,
        5
      );

      // Parse Density Stats
      const peakHour =
        checkinStatsRes?.data?.summary?.peakHour ||
        checkinStatsRes?.summary?.peakHour ||
        "17:00 - 18:00";
      const totalCheckIns =
        checkinStatsRes?.data?.summary?.totalCheckIns || 0;
      const successCount =
        checkinStatsRes?.data?.summary?.successCount || 0;
      const successRate =
        totalCheckIns > 0 ? Math.round((successCount / totalCheckIns) * 100) : 100;

      const hourlyDensity =
        checkinStatsRes?.data?.hourlyDensity ||
        checkinStatsRes?.hourlyDensity ||
        [];

      setTodayCheckIns({
        totalToday,
        uniqueMembers,
        peakHour,
        successRate,
        logs,
        hourlyDensity,
      });

      // Parse Payments
      if (paymentsRes?.data && Array.isArray(paymentsRes.data)) {
        setRecentTransactions(paymentsRes.data.slice(0, 5));
        setPaymentTotalCount(paymentsRes.pagination?.total || paymentsRes.data.length);
      }

      // Parse Customers
      if (customersRes) {
        setCustomerStats({
          total: customersRes.summaryStats?.total || customersRes.meta?.total || 0,
          active: customersRes.summaryStats?.active || 0,
          recentCustomers: Array.isArray(customersRes.data)
            ? customersRes.data.slice(0, 4)
            : [],
        });
      }
    } catch (err) {
      console.error("Lỗi khi tải dữ liệu Staff Dashboard:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  // Hourly Density Data for Chart
  const chartData = React.useMemo(() => {
    if (todayCheckIns.hourlyDensity && todayCheckIns.hourlyDensity.length > 0) {
      return todayCheckIns.hourlyDensity
        .filter((item) => item.hour >= 5 && item.hour <= 22)
        .map((item) => ({
          hourLabel: `${item.hour}h`,
          lượt: item.count,
        }));
    }
    // Fallback template hours from 05:00 to 22:00
    return [
      { hourLabel: "6h", lượt: 4 },
      { hourLabel: "8h", lượt: 12 },
      { hourLabel: "10h", lượt: 8 },
      { hourLabel: "12h", lượt: 6 },
      { hourLabel: "14h", lượt: 9 },
      { hourLabel: "16h", lượt: 18 },
      { hourLabel: "18h", lượt: 28 },
      { hourLabel: "20h", lượt: 16 },
      { hourLabel: "22h", lượt: 5 },
    ];
  }, [todayCheckIns.hourlyDensity]);

  const staffName = user?.fullName || "Nhân viên Lễ tân";

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* 1. WELCOME BANNER & QUICK ACTIONS */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-[#0c1421] via-[#0d1627] to-[#0a121d] border border-white/[0.08] p-5 sm:p-6 shadow-xl">
        <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-10 left-1/3 w-80 h-80 bg-teal-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-5">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              Ca trực lễ tân đang hoạt động
            </div>
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Xin chào, {staffName} 👋
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
              Bàn làm việc quầy lễ tân: Quản lý điểm danh vào cổng, tra cứu hồ sơ khách hàng và lập hóa đơn thu phí nhanh chóng.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <Link
              href="/admin/check-in"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-600 hover:from-emerald-400 hover:to-teal-500 text-zinc-950 font-bold text-xs shadow-lg shadow-emerald-500/20 transition-all cursor-pointer active:scale-95"
            >
              <QrCode className="w-4 h-4 text-zinc-950" />
              <span>Quét mã Check-in</span>
            </Link>

            <Link
              href="/admin/payments"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 hover:text-white font-semibold text-xs transition-all shadow-sm cursor-pointer"
            >
              <Receipt className="w-4 h-4 text-emerald-400" />
              <span>Lập hóa đơn</span>
            </Link>

            <Link
              href="/admin/customers"
              className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-200 hover:text-white font-semibold text-xs transition-all shadow-sm cursor-pointer"
            >
              <Search className="w-4 h-4 text-zinc-400" />
              <span>Tra cứu khách</span>
            </Link>

            <button
              onClick={fetchData}
              title="Làm mới dữ liệu"
              className="p-2.5 rounded-xl bg-zinc-900/90 hover:bg-zinc-800 border border-zinc-700/80 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            >
              <RotateCcw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
            </button>
          </div>
        </div>
      </div>

      {/* 2. FOUR KEY METRICS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1: Check-in Today */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0f141f] border border-white/[0.08] shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Khách vào hôm nay
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shadow-sm">
              <Activity className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight tabular-nums">
                {todayCheckIns.totalToday}
              </span>
              <span className="text-xs text-zinc-400 font-medium">lượt vào</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1.5">
              <span className="text-emerald-400 font-semibold">{todayCheckIns.uniqueMembers}</span> hội viên độc lập đến tập
            </p>
          </div>
        </div>

        {/* Metric 2: Turnstile Success Rate */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0f141f] border border-white/[0.08] shadow-sm relative overflow-hidden group hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Tỷ lệ hợp lệ vào cổng
            </span>
            <div className="w-9 h-9 rounded-xl bg-teal-500/10 border border-teal-500/20 flex items-center justify-center text-teal-400 shadow-sm">
              <ShieldCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-teal-400 tracking-tight tabular-nums">
                {todayCheckIns.successRate}%
              </span>
              <span className="text-xs text-zinc-400 font-medium">hợp lệ</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              Đối soát tự động qua Turnstile QR
            </p>
          </div>
        </div>

        {/* Metric 3: Peak Hour Forecast */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0f141f] border border-white/[0.08] shadow-sm relative overflow-hidden group hover:border-amber-500/30 transition-all">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Khung giờ cao điểm
            </span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shadow-sm">
              <Clock className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-xl sm:text-2xl font-bold text-amber-300 tracking-tight">
                {todayCheckIns.peakHour}
              </span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1">
              Dự báo lưu lượng khách đông nhất
            </p>
          </div>
        </div>

        {/* Metric 4: Total Gym Members */}
        <div className="p-4 sm:p-5 rounded-2xl bg-[#0f141f] border border-white/[0.08] shadow-sm relative overflow-hidden group hover:border-blue-500/30 transition-all">
          <div className="flex items-center justify-between text-zinc-400">
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              Tổng hội viên phòng tập
            </span>
            <div className="w-9 h-9 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400 shadow-sm">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <div className="flex items-baseline gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold text-blue-400 tracking-tight tabular-nums">
                {customerStats.total}
              </span>
              <span className="text-xs text-zinc-400 font-medium">hội viên</span>
            </div>
            <p className="text-[11px] text-zinc-500 mt-1 flex items-center gap-1.5">
              <span className="text-emerald-400 font-semibold">{customerStats.active}</span> đang hoạt động
            </p>
          </div>
        </div>
      </div>

      {/* 3. MAIN SECTION: HOURLY DENSITY CHART & LIVE LOGS FEED */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Density Chart & Live Check-in Feed */}
        <div className="lg:col-span-7 space-y-6">
          {/* Hourly Traffic Curve */}
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-white/[0.08] shadow-sm space-y-4">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Mật độ lưu lượng khách trong ngày
                </h3>
                <p className="text-xs text-zinc-400">
                  Phân bố số lượt check-in theo khung giờ 06h - 22h
                </p>
              </div>
              <Link
                href="/admin/check-in?tab=statistics"
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
              >
                <span>Xem phân tích chi tiết</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="h-56 w-full pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="staffDensityGradient" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#27272a" vertical={false} />
                  <XAxis
                    dataKey="hourLabel"
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={{ stroke: "#27272a" }}
                  />
                  <YAxis
                    stroke="#71717a"
                    fontSize={11}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "#18181b",
                      border: "1px solid #3f3f46",
                      borderRadius: "8px",
                      fontSize: "12px",
                      color: "#f4f4f5",
                    }}
                    formatter={(value: any) => [`${value} lượt check-in`, "Lưu lượng"]}
                  />
                  <Area
                    type="monotone"
                    dataKey="lượt"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#staffDensityGradient)"
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Live Recent Check-in Logs */}
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-white/[0.08] shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <QrCode className="w-4 h-4 text-emerald-400" />
                  Điểm danh gần đây (Live Feed)
                </h3>
                <p className="text-xs text-zinc-400">
                  Danh sách khách vừa quét mã thành công tại cổng xoay
                </p>
              </div>
              <Link
                href="/admin/check-in"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-semibold transition-colors"
              >
                <span>Mở máy quét</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {todayCheckIns.logs.length > 0 ? (
                todayCheckIns.logs.map((log) => {
                  const checkInDate = new Date(log.checkInTime);
                  const timeFormatted = isNaN(checkInDate.getTime())
                    ? log.checkInTime
                    : checkInDate.toLocaleTimeString("vi-VN", {
                        hour: "2-digit",
                        minute: "2-digit",
                        second: "2-digit",
                      });

                  return (
                    <div
                      key={log.chkId}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-white/[0.02] px-2 rounded-lg transition-colors"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="w-9 h-9 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
                          {log.customer?.fullName
                            ? log.customer.fullName
                                .split(" ")
                                .filter(Boolean)
                                .slice(-1)[0][0]
                            : "HV"}
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-semibold text-white truncate">
                            {log.customer?.fullName || "Hội viên OmniGym"}
                          </p>
                          <p className="text-[11px] text-zinc-400 truncate flex items-center gap-1.5 mt-0.5">
                            <span className="font-mono text-zinc-300">
                              {log.customer?.customerCode || "CUS-LIVE"}
                            </span>
                            <span>•</span>
                            <span className="text-emerald-400/90 font-medium">
                              {log.customer?.packageName || "Gói tập hợp lệ"}
                            </span>
                          </p>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <CheckCircle2 className="w-3 h-3" />
                          Hợp lệ
                        </span>
                        <p className="text-[10px] text-zinc-500 font-mono mt-1">
                          {timeFormatted}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center text-zinc-500 text-xs italic">
                  Chưa có lượt check-in nào trong ca hôm nay.
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Recent Payments & New Members */}
        <div className="lg:col-span-5 space-y-6">
          {/* Recent Payments at Desk */}
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-white/[0.08] shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Receipt className="w-4 h-4 text-emerald-400" />
                  Giao dịch quầy thu ngân gần đây
                </h3>
                <p className="text-xs text-zinc-400">
                  Hóa đơn đóng phí & gia hạn gói tập
                </p>
              </div>
              <Link
                href="/admin/payments"
                className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1"
              >
                <span>Xem tất cả</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="divide-y divide-white/[0.06]">
              {recentTransactions.length > 0 ? (
                recentTransactions.map((tx) => {
                  const txDate = new Date(tx.payment_time);
                  const timeFormatted = isNaN(txDate.getTime())
                    ? tx.payment_time
                    : txDate.toLocaleDateString("vi-VN", {
                        day: "2-digit",
                        month: "2-digit",
                        hour: "2-digit",
                        minute: "2-digit",
                      });

                  return (
                    <div
                      key={tx.pay_id}
                      className="py-3 flex items-center justify-between gap-3 hover:bg-white/[0.02] px-2 rounded-lg transition-colors"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-xs font-semibold text-zinc-200">
                            {tx.invoice_code || "INV-000"}
                          </span>
                          <span
                            className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                              tx.status === "PAID"
                                ? "bg-emerald-500/15 text-emerald-400"
                                : "bg-amber-500/15 text-amber-400"
                            }`}
                          >
                            {tx.status === "PAID" ? "Đã thu" : "Chờ thu"}
                          </span>
                        </div>
                        <p className="text-xs text-white font-medium truncate mt-0.5">
                          {tx.customerName}
                        </p>
                        <p className="text-[10px] text-zinc-500 truncate">
                          {tx.packageName} • {tx.payment_method}
                        </p>
                      </div>

                      <div className="text-right shrink-0">
                        <p className="text-xs font-bold text-emerald-400 tabular-nums">
                          {new Intl.NumberFormat("vi-VN", {
                            style: "currency",
                            currency: "VND",
                          }).format(tx.amount || 0)}
                        </p>
                        <p className="text-[10px] text-zinc-500 font-mono mt-0.5">
                          {timeFormatted}
                        </p>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="py-8 text-center text-zinc-500 text-xs italic">
                  Chưa có giao dịch thanh toán nào được ghi nhận.
                </div>
              )}
            </div>
          </div>

          {/* New Members Showcase */}
          <div className="p-5 rounded-2xl bg-[#0f141f] border border-white/[0.08] shadow-sm space-y-3.5">
            <div className="flex items-center justify-between">
              <div className="space-y-0.5">
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-400" />
                  Hội viên mới đăng ký
                </h3>
                <p className="text-xs text-zinc-400">
                  Khách hàng mới cần chăm sóc & tư vấn
                </p>
              </div>
              <Link
                href="/admin/customers"
                className="text-xs text-blue-400 hover:text-blue-300 font-medium flex items-center gap-1"
              >
                <span>Danh sách khách</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {customerStats.recentCustomers.length > 0 ? (
                customerStats.recentCustomers.map((cus) => (
                  <div
                    key={cus.cus_id}
                    className="p-3 rounded-xl bg-black/30 border border-white/[0.05] hover:border-white/10 flex items-center justify-between gap-3 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-8 h-8 rounded-full bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400 shrink-0">
                        {cus.accounts?.fullName ? cus.accounts.fullName[0] : "K"}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-zinc-200 truncate">
                          {cus.accounts?.fullName || "Khách hàng mới"}
                        </p>
                        <p className="text-[10px] text-zinc-400 font-mono">
                          {cus.customer_code} • {cus.accounts?.phone || "Chưa có SĐT"}
                        </p>
                      </div>
                    </div>

                    <Link
                      href="/admin/customers"
                      className="p-1.5 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white transition-colors"
                      title="Xem chi tiết"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                ))
              ) : (
                <div className="py-6 text-center text-zinc-500 text-xs italic">
                  Chưa có hội viên mới nào trong danh sách.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
