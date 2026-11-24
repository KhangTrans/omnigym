"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  TrendingUp,
  TrendingDown,
  Users,
  GraduationCap,
  AlertTriangle,
  DollarSign,
  ChevronRight,
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Activity,
  Receipt,
  CreditCard,
  Calendar,
  Layers,
  QrCode,
  Trophy,
} from "lucide-react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from "recharts";
import { api } from "@/lib/api-client";
import { formatCurrency, formatDateTime, formatNumber } from "@/lib/format";
import { useDashboardLiveData } from "@/components/admin/dashboard/useDashboardLiveData";
import { useAuth } from "@/app/AuthProvider";
import { Skeleton } from "@/components/ui/skeleton";
import { TopTrainersPodium } from "@/components/admin/trainers/ranking/TopTrainersPodium";
import StaffDashboardView from "@/components/admin/dashboard/StaffDashboardView";
import {
  TopTrainersResponse,
  TopTrainerItem,
} from "@/components/admin/trainers/ranking/types";

interface DashboardPaymentStats {
  summary: {
    grossRevenue: number;
    netCashFlow: number;
    totalRefunded: number;
    totalPaidTransactions: number;
    pendingTransactions: number;
    refundedTransactions: number;
    averageOrderValue: number;
    cashlessRatio: number;
    periodGrowthRate: number | null;
    transactionGrowthRate: number | null;
  };
  trend: Array<{
    period: string;
    label: string;
    inflow: number;
    outflow: number;
    netFlow: number;
    transactionCount: number;
  }>;
  revenueBySource: Array<{
    type: string;
    typeName: string;
    revenue: number;
    percentage: number;
    transactionCount: number;
  }>;
  topPackages: Array<{
    packageId: string;
    packageName: string;
    packageType: string;
    price: number;
    subscriptionsCount: number;
    totalRevenue: number;
    percentage: number;
  }>;
}

const SOURCE_COLORS = ["#10b981", "#6366f1", "#f59e0b"];

export default function AdminDashboardPage() {
  const { user, loading: authLoading } = useAuth();
  const role = (user?.role || "").toUpperCase();
  const roles = (user?.roles || []).map((r) => r.toUpperCase());
  const allRoles = Array.from(new Set([role, ...roles]));

  const isManagerOrAdmin =
    allRoles.includes("ADMIN") ||
    allRoles.includes("SYSTEM_ADMIN") ||
    allRoles.includes("MANAGER");

  const isStaffOnly = allRoles.includes("STAFF") && !isManagerOrAdmin;

  const [stats, setStats] = useState<DashboardPaymentStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [timeRange, setTimeRange] = useState<string>("THIS_MONTH");

  // State số lượt check-in hôm nay
  const [todayCheckIns, setTodayCheckIns] = useState<{
    totalToday: number;
    uniqueMembers: number;
    peakHour?: string;
  }>({ totalToday: 0, uniqueMembers: 0 });
  const [isCheckInLoading, setIsCheckInLoading] = useState<boolean>(true);

  const fetchDashboardStats = useCallback(async (preset = timeRange) => {
    if (isStaffOnly) return;
    setLoading(true);
    try {
      const res = await api.get<any>("/api/payments/statistics", {
        params: { timeRange: preset },
      });
      setStats(res);
    } catch (err) {
      console.error("Lỗi khi tải thống kê doanh thu cho dashboard:", err);
    } finally {
      setLoading(false);
    }
  }, [timeRange, isStaffOnly]);

  const fetchTodayCheckIns = useCallback(async () => {
    if (isStaffOnly) return;
    try {
      setIsCheckInLoading(true);
      const res = await api.get<any>("/api/check-in/statistics", {
        params: { preset: "TODAY", timeRange: "TODAY" },
      });
      if (res?.data?.summary) {
        setTodayCheckIns({
          totalToday: res.data.summary.totalCheckIns ?? 0,
          uniqueMembers: res.data.summary.uniqueMembers ?? 0,
          peakHour: res.data.summary.peakHour,
        });
      }
    } catch (err) {
      console.error("Lỗi khi tải số lượt check-in hôm nay:", err);
    } finally {
      setIsCheckInLoading(false);
    }
  }, [isStaffOnly]);

  // Top 3 Trainers
  const [topTrainers, setTopTrainers] = useState<TopTrainerItem[]>([]);
  const [isTopTrainersLoading, setIsTopTrainersLoading] = useState(false);

  const fetchTopTrainers = useCallback(async () => {
    try {
      setIsTopTrainersLoading(true);
      const res = await api.get<TopTrainersResponse>(
        "/api/trainers/admin/top-trainers?timeRange=THIS_MONTH"
      );
      if (res && res.rankings) {
        setTopTrainers(res.rankings);
      }
    } catch (err) {
      console.error("Lỗi khi tải Top 3 HLV trên Dashboard:", err);
    } finally {
      setIsTopTrainersLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && !isStaffOnly) {
      fetchDashboardStats(timeRange);
    }
  }, [timeRange, fetchDashboardStats, authLoading, isStaffOnly]);

  useEffect(() => {
    if (!authLoading && !isStaffOnly) {
      fetchTodayCheckIns();
    }
  }, [fetchTodayCheckIns, authLoading, isStaffOnly]);

  useEffect(() => {
    if (!authLoading && !isStaffOnly) {
      fetchTopTrainers();
    }
  }, [fetchTopTrainers, authLoading, isStaffOnly]);

  const live = useDashboardLiveData(!authLoading && isManagerOrAdmin);

  if (isStaffOnly) {
    return <StaffDashboardView />;
  }

  const formatShortCurrency = (val: number) => {
    if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)}B`;
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)}M`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
    return `${val} VND`;
  };

  const recentActivities = [...(live.members?.activities ?? []), ...(live.transactions ?? [])]
    .sort((a, b) => Date.parse(b.time) - Date.parse(a.time))
    .slice(0, 4);

  const grossRevenue = stats?.summary?.grossRevenue ?? 0;
  const growthRate = stats?.summary?.periodGrowthRate;
  const isPositiveGrowth = growthRate !== null && growthRate !== undefined && growthRate >= 0;

  return (
    <div className="space-y-6 animate-fade-in pb-16 text-zinc-300">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
            <span>Operations Management Center</span>
          </h1>
          <p className="text-zinc-400 text-xs mt-1">
            Operational KPI overview, PayOS financial analytics & gym visitor traffic
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Link
            href="/admin/payments?tab=statistics"
            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-200 rounded-lg text-xs font-medium flex items-center gap-1.5 transition-colors"
          >
            <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
            <span>Financial Reports</span>
          </Link>
          <div className="bg-[#111622] border border-white/[0.08] rounded-lg px-2.5 py-1.5 flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            <span className="text-xs font-medium text-white">Live</span>
          </div>
        </div>
      </div>

      {/* Grid Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5 sm:gap-4">
        {/* Số Lượt Check-in Hôm Nay */}
        <Link
          href="/admin/check-in/statistics"
          className="bg-[#111622] p-4 sm:p-5 rounded-xl border border-white/[0.07] flex flex-col justify-between h-36 hover:border-emerald-500/30 transition-colors group cursor-pointer"
        >
          <div className="flex justify-between items-start">
            <span className="text-xs text-zinc-400 font-medium">
              Today&apos;s Check-ins
            </span>
            <QrCode className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            {isCheckInLoading ? (
              <Skeleton className="h-7 w-20 bg-zinc-800" />
            ) : (
              <p className="text-2xl font-bold text-white tabular-nums flex items-baseline gap-1.5">
                <span>{todayCheckIns.totalToday}</span>
                <span className="text-xs font-normal text-zinc-400">entries</span>
              </p>
            )}
            <p className="text-xs text-emerald-400 font-medium flex items-center gap-1 mt-1">
              <span>{todayCheckIns.uniqueMembers} members checked in</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </p>
          </div>
        </Link>

        {/* Doanh thu thực tế từ PayOS */}
        <div className="bg-[#111622] p-4 sm:p-5 rounded-xl border border-white/[0.07] flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs text-zinc-400 font-medium truncate">
              Revenue ({timeRange === "THIS_MONTH" ? "This Month" : timeRange === "LAST_7_DAYS" ? "7 Days" : "30 Days"})
            </span>
            <DollarSign className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            {loading ? (
              <Skeleton className="h-7 w-32 bg-zinc-800" />
            ) : (
              <p className="text-2xl font-bold text-white tabular-nums">
                {formatCurrency(grossRevenue)}
              </p>
            )}
            <p className="text-xs text-emerald-400 font-medium flex items-center gap-1 mt-1">
              {growthRate !== null && growthRate !== undefined ? (
                <>
                  {isPositiveGrowth ? (
                    <TrendingUp className="w-3.5 h-3.5" />
                  ) : (
                    <TrendingDown className="w-3.5 h-3.5 text-rose-400" />
                  )}
                  <span className={isPositiveGrowth ? "text-emerald-400" : "text-rose-400"}>
                    {growthRate > 0 ? `+${growthRate}%` : `${growthRate}%`}
                  </span>
                  <span className="text-zinc-500 font-normal">vs prev period</span>
                </>
              ) : (
                <span className="text-zinc-400 font-normal">
                  {stats?.summary?.totalPaidTransactions ?? 0} paid orders
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Đơn hàng qua Cổng PayOS */}
        <div className="bg-[#111622] p-4 sm:p-5 rounded-xl border border-white/[0.07] flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs text-zinc-400 font-medium">
              PayOS Payments
            </span>
            <CreditCard className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            {loading ? (
              <Skeleton className="h-7 w-24 bg-zinc-800" />
            ) : (
              <p className="text-2xl font-bold text-white tabular-nums">
                {stats?.summary?.totalPaidTransactions ?? 0} orders
              </p>
            )}
            <p className="text-xs text-amber-400 font-medium flex items-center gap-1 mt-1">
              <span>{stats?.summary?.pendingTransactions ?? 0} pending orders</span>
            </p>
          </div>
        </div>

        {/* Tổng Hội Viên */}
        <div className="bg-[#111622] p-4 sm:p-5 rounded-xl border border-white/[0.07] flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs text-zinc-400 font-medium">
              Total Members
            </span>
            <Users className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white tabular-nums">{live.members ? `${formatNumber(live.members.total)} Members` : live.memberError ? "Unavailable" : "Loading..."}</p>
            <p className="text-xs text-zinc-400 font-medium flex items-center gap-1 mt-1">
              <span className="text-zinc-500">{live.members ? `${formatNumber(live.members.recentCount)} new in the last 7 days` : live.memberError ? "Could not load customer data" : "Loading customer data..."}</span>
            </p>
          </div>
        </div>

        {/* Tổng HLV */}
        <div className="bg-[#111622] p-4 sm:p-5 rounded-xl border border-white/[0.07] flex flex-col justify-between h-36">
          <div className="flex justify-between items-start">
            <span className="text-xs text-zinc-400 font-medium">
              Active Trainers
            </span>
            <GraduationCap className="w-4 h-4 text-zinc-400" />
          </div>
          <div>
            <p className="text-2xl font-bold text-white tabular-nums">{live.trainers ? `${formatNumber(live.trainers.activeTrainers)} PTs` : live.trainerError ? "Unavailable" : "Loading..."}</p>
            <p className="text-xs text-amber-400 font-medium flex items-center gap-1 mt-1">
              <span>{live.trainers ? `${formatNumber(live.trainers.pendingTrainers)} trainer profiles pending approval` : live.trainerError ? "Could not load trainer data" : "Loading trainer data..."}</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main analytical contents layout split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left pane: Real Live Cash Flow Chart Analysis (8 cols) */}
        <div className="lg:col-span-8 rounded-2xl p-6 border border-white/[0.07] bg-[#111622] flex flex-col space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Cash Flow & Actual Revenue Statistics
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Real-time data from PayOS payment gateway by time range
              </p>
            </div>

            {/* Quick Time Range Preset Switcher */}
            <div className="flex items-center gap-1 bg-[#090d14] border border-white/[0.08] p-1 rounded-xl text-xs">
              {[
                { id: "LAST_7_DAYS", label: "7 Days" },
                { id: "LAST_30_DAYS", label: "30 Days" },
                { id: "THIS_MONTH", label: "This Month" },
                { id: "THIS_YEAR", label: "This Year" },
              ].map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setTimeRange(preset.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                    timeRange === preset.id
                      ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                      : "text-zinc-400 hover:text-white hover:bg-white/[0.04]"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Real Recharts Interactive Chart */}
          <div className="h-72 sm:h-80 xl:h-[340px] w-full pt-2">
            {loading ? (
              <Skeleton className="h-full w-full bg-zinc-800 rounded-xl" />
            ) : !stats || stats.trend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                No transaction data available for this time range
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart
                  data={stats.trend}
                  margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
                >
                  <defs>
                    <linearGradient id="dashColorInflow" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1a273e" vertical={false} />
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
                    formatter={(val: any) => [formatCurrency(Number(val)), "Revenue"]}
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
                    dataKey="inflow"
                    stroke="#10b981"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#dashColorInflow)"
                    name="Revenue"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Quick source breakdown footer bar */}
          <div className="pt-4 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              {stats?.revenueBySource?.map((src, i) => (
                <div key={src.type} className="flex items-center gap-2">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: SOURCE_COLORS[i % SOURCE_COLORS.length] }}
                  />
                  <span className="text-zinc-400 font-medium">{src.typeName}:</span>
                  <span className="text-white font-bold tabular-nums">{formatCurrency(src.revenue)}</span>
                  <span className="text-emerald-400 tabular-nums">({src.percentage}%)</span>
                </div>
              ))}
            </div>

            <Link
              href="/admin/payments?tab=statistics"
              className="text-zinc-300 hover:text-white font-medium flex items-center gap-1 transition-colors"
            >
              View full structure charts <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right pane: System Logs activity feed (4 cols) */}
        <div className="lg:col-span-4 rounded-2xl p-6 border border-white/[0.07] bg-[#111622] flex flex-col space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-white text-base">Recent Activities</h3>
            <span className="text-[11px] text-zinc-500">Registrations & transactions</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {!live.members && !live.memberError || !live.transactions && !live.transactionError ? (
              <p className="text-xs text-zinc-500">Loading recent activity...</p>
            ) : recentActivities.length === 0 ? (
              <p className="text-xs text-zinc-500">No recent registrations or transactions available.</p>
            ) : recentActivities.map((act) => (
              <div key={act.id} className="flex gap-3 items-start text-xs border-b border-white/[0.05] pb-3 last:border-b-0">
                <span className="w-2 h-2 rounded-full mt-1.5 shrink-0 bg-emerald-500" />
                <div className="space-y-1">
                  <p className="font-medium text-zinc-200 leading-snug">{act.text}</p>
                  <span className="text-[10px] text-zinc-500 block">{formatDateTime(act.time)}</span>
                </div>
              </div>
            ))}
            {(live.memberError || live.transactionError) && (
              <p className="text-xs text-amber-400">Some activity data could not be loaded.</p>
            )}
          </div>

          <Link
            href="/admin/payments"
            className="w-full py-2.5 bg-[#090d14] hover:bg-white/[0.05] border border-white/[0.08] text-zinc-300 hover:text-white rounded-xl text-xs font-semibold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Manage Transaction Records <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Top 3 Huấn Luyện Viên Xuất Sắc Nhất Tháng  */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-white text-sm sm:text-base">Top 3 Outstanding Personal Trainers</h3>
                <span className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold uppercase tracking-wider">
                  This Month
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
                Honoring leading personal trainers in completed sessions, PT package revenue, and client ratings
              </p>
            </div>
          </div>
          <Link
            href="/admin/trainers"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#090d14] hover:bg-white/[0.05] border border-white/[0.08] text-zinc-300 hover:text-white rounded-xl text-xs font-semibold transition-all cursor-pointer w-fit shrink-0 self-start sm:self-auto"
          >
            <span>View Trainer Directory</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {isTopTrainersLoading || topTrainers.length > 0 ? (
          <TopTrainersPodium rankings={topTrainers} isLoading={isTopTrainersLoading} />
        ) : (
          <div className="py-8 text-center text-zinc-500 text-xs">
            Insufficient trainer ranking data for this month.
          </div>
        )}
      </div>
    </div>
  );
}
