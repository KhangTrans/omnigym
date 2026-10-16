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
  Sparkles,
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
import { Skeleton } from "@/components/ui/skeleton";
import { TopTrainersPodium } from "@/components/admin/trainers/ranking/TopTrainersPodium";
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
  }, [timeRange]);

  const fetchTodayCheckIns = useCallback(async () => {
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
  }, []);

  useEffect(() => {
    fetchDashboardStats(timeRange);
  }, [timeRange, fetchDashboardStats]);

  useEffect(() => {
    fetchTodayCheckIns();
  }, [fetchTodayCheckIns]);

  // Top 3 Trainers (UC-57.4)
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
    fetchTopTrainers();
  }, [fetchTopTrainers]);

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatShortCurrency = (val: number) => {
    if (val >= 1_000_000_000) return `${(val / 1_000_000_000).toFixed(1)} Tỷ`;
    if (val >= 1_000_000) return `${(val / 1_000_000).toFixed(1)} Tr`;
    if (val >= 1_000) return `${(val / 1_000).toFixed(0)}k`;
    return `${val}đ`;
  };

  const recentActivities = [
    { text: "HLV Phạm Hoàng D ứng tuyển làm PT", time: "10 phút trước", type: "system" },
    { text: "Học viên Lê Minh Quân gia hạn gói tập qua PayOS", time: "1 giờ trước", type: "success" },
    { text: "Cổng PayOS ghi nhận thanh toán hóa đơn mới", time: "2 giờ trước", type: "success" },
    { text: "Hệ thống kiểm tra 27 giao dịch đang chờ xử lý", time: "5 giờ trước", type: "warning" },
  ];

  const grossRevenue = stats?.summary?.grossRevenue ?? 0;
  const growthRate = stats?.summary?.periodGrowthRate;
  const isPositiveGrowth = growthRate !== null && growthRate !== undefined && growthRate >= 0;

  return (
    <div className="space-y-8 animate-fade-in pb-20 text-zinc-300">
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
            <span>Admin Control Center</span>
          </h1>
          <p className="text-zinc-400 text-sm mt-1">
            Trung tâm quản trị vận hành, phân tích tài chính PayOS & cơ cấu nguồn thu
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/payments/statistics"
            className="px-3.5 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-all"
          >
            <TrendingUp className="w-3.5 h-3.5" />
            Báo Cáo Tài Chính Chuyên Sâu
          </Link>
          <div className="bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3 py-2 flex items-center gap-2">
            <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
            <span className="text-xs font-bold text-white">Live</span>
          </div>
        </div>
      </div>

      {/* Grid Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-5">
        {/* Số Lượt Check-in Hôm Nay */}
        <Link
          href="/admin/check-in/statistics"
          className="glass-panel p-5 rounded-2xl border border-rose-500/30 bg-rose-500/5 flex flex-col justify-between h-36 hover:border-rose-500/60 hover:bg-rose-500/10 transition-all duration-300 group cursor-pointer"
        >
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-rose-300 uppercase font-black tracking-wider flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-rose-400 animate-pulse" />
              Check-in Hôm Nay
            </span>
            <div className="w-8 h-8 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400 group-hover:scale-110 transition-transform">
              <QrCode className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            {isCheckInLoading ? (
              <Skeleton className="h-8 w-20 bg-zinc-800" />
            ) : (
              <p className="text-2xl font-black text-white flex items-baseline gap-1.5">
                <span>{todayCheckIns.totalToday}</span>
                <span className="text-xs font-semibold text-zinc-400">lượt vào</span>
              </p>
            )}
            <p className="text-xs text-rose-400 font-semibold flex items-center gap-1 mt-1">
              <span>{todayCheckIns.uniqueMembers} hội viên đến tập</span>
              <ArrowUpRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform" />
            </p>
          </div>
        </Link>

        {/* Doanh thu thực tế từ PayOS */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-between h-36 hover:border-emerald-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Doanh thu thực tế ({timeRange === "THIS_MONTH" ? "Tháng này" : timeRange === "LAST_7_DAYS" ? "7 ngày qua" : "30 ngày"})
            </span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <DollarSign className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            {loading ? (
              <Skeleton className="h-8 w-32 bg-zinc-800" />
            ) : (
              <p className="text-2xl font-black text-white">
                {formatCurrency(grossRevenue)}
              </p>
            )}
            <p className="text-xs text-emerald-400 font-bold flex items-center gap-1 mt-1">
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
                  <span className="text-zinc-500 font-medium">vs kỳ trước</span>
                </>
              ) : (
                <span className="text-zinc-400 font-normal">
                  {stats?.summary?.totalPaidTransactions ?? 0} đơn thanh toán
                </span>
              )}
            </p>
          </div>
        </div>

        {/* Đơn hàng qua Cổng PayOS */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-between h-36 hover:border-cyan-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Thanh toán PayOS (QR)
            </span>
            <div className="w-8 h-8 rounded-lg bg-cyan-500/10 flex items-center justify-center text-cyan-400">
              <CreditCard className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            {loading ? (
              <Skeleton className="h-8 w-24 bg-zinc-800" />
            ) : (
              <p className="text-2xl font-black text-white">
                {stats?.summary?.totalPaidTransactions ?? 0} Đã Thu
              </p>
            )}
            <p className="text-xs text-amber-400 font-medium flex items-center gap-1 mt-1">
              <span>{stats?.summary?.pendingTransactions ?? 0} đơn đang chờ xử lý</span>
            </p>
          </div>
        </div>

        {/* Tổng Hội Viên */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-between h-36 hover:border-blue-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Tổng hội viên
            </span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
              <Users className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black text-white">324 Thành viên</p>
            <p className="text-xs text-zinc-400 font-bold flex items-center gap-0.5 mt-1">
              <Zap className="w-3.5 h-3.5 text-blue-400" /> +42{" "}
              <span className="text-zinc-500 font-medium">đăng ký mới tuần này</span>
            </p>
          </div>
        </div>

        {/* Tổng HLV */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-between h-36 hover:border-amber-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              HLV Hoạt động
            </span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black text-white">16 PT</p>
            <p className="text-xs text-amber-500 font-bold flex items-center gap-0.5 mt-1">
              <AlertTriangle className="w-3.5 h-3.5" /> 2 hồ sơ{" "}
              <span className="text-zinc-500 font-medium">mới chờ duyệt</span>
            </p>
          </div>
        </div>
      </div>

      {/* Main analytical contents layout split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left pane: Real Live Cash Flow Chart Analysis (8 cols) */}
        <div className="lg:col-span-8 glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col space-y-6">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
            <div>
              <h3 className="font-extrabold text-white text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-emerald-400" />
                Thống Kê Dòng Tiền & Doanh Thu Thực Tế
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Dữ liệu trực tiếp từ cổng thanh toán PayOS theo mốc thời gian
              </p>
            </div>

            {/* Quick Time Range Preset Switcher */}
            <div className="flex items-center gap-1 bg-[#070e1b] border border-[#1e2e4a] p-1 rounded-xl text-xs">
              {[
                { id: "LAST_7_DAYS", label: "7 Ngày" },
                { id: "LAST_30_DAYS", label: "30 Ngày" },
                { id: "THIS_MONTH", label: "Tháng Này" },
                { id: "THIS_YEAR", label: "Năm Nay" },
              ].map((preset) => (
                <button
                  key={preset.id}
                  onClick={() => setTimeRange(preset.id)}
                  className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
                    timeRange === preset.id
                      ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>

          {/* Real Recharts Interactive Chart */}
          <div className="h-72 w-full pt-2">
            {loading ? (
              <Skeleton className="h-full w-full bg-zinc-800 rounded-xl" />
            ) : !stats || stats.trend.length === 0 ? (
              <div className="h-full flex items-center justify-center text-slate-500 text-xs">
                Chưa có dữ liệu giao dịch trong khoảng thời gian này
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
                    formatter={(val: any) => [formatCurrency(Number(val)), "Doanh thu"]}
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
                    name="Doanh thu"
                  />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Quick source breakdown footer bar */}
          <div className="pt-4 border-t border-[#1a2438] flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-4">
              {stats?.revenueBySource?.map((src, i) => (
                <div key={src.type} className="flex items-center gap-2">
                  <span
                    className="size-2 rounded-full"
                    style={{ backgroundColor: SOURCE_COLORS[i % SOURCE_COLORS.length] }}
                  />
                  <span className="text-slate-300 font-medium">{src.typeName}:</span>
                  <span className="text-white font-bold">{formatCurrency(src.revenue)}</span>
                  <span className="text-emerald-400">({src.percentage}%)</span>
                </div>
              ))}
            </div>

            <Link
              href="/admin/payments/statistics"
              className="text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1 transition-colors"
            >
              Xem đầy đủ biểu đồ cơ cấu <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>

        {/* Right pane: System Logs activity feed (4 cols) */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col space-y-5">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-white text-base">Hoạt động gần đây</h3>
            <span className="text-[11px] text-zinc-400">Hôm nay</span>
          </div>

          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {recentActivities.map((act, index) => (
              <div
                key={index}
                className="flex gap-3 items-start text-xs border-b border-[#1a2438]/40 pb-3 last:border-b-0"
              >
                <span
                  className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                    act.type === "success"
                      ? "bg-emerald-500"
                      : act.type === "warning"
                      ? "bg-amber-500"
                      : "bg-blue-500"
                  }`}
                />
                <div className="space-y-1">
                  <p className="font-medium text-zinc-200 leading-snug">{act.text}</p>
                  <span className="text-[10px] text-zinc-500 block">{act.time}</span>
                </div>
              </div>
            ))}
          </div>

          <Link
            href="/admin/payments"
            className="w-full py-2.5 bg-[#121c32]/50 hover:bg-[#121c32] border border-[#1a2b4b]/60 text-zinc-300 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            Quản lý danh sách giao dịch <ArrowUpRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Top 3 Huấn Luyện Viên Xuất Sắc Nhất Tháng (UC-57.4) */}
      <div className="bg-[#0b1322] border border-[#1a273e] rounded-2xl p-4 sm:p-5 shadow-xl relative overflow-hidden space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#1a273e]/60 pb-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400 shrink-0">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <h3 className="font-bold text-white text-sm sm:text-base">Top 3 Huấn Luyện Viên Xuất Sắc</h3>
                <span className="text-[9px] sm:text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/30 text-amber-400 font-semibold uppercase tracking-wider">
                  Tháng Này
                </span>
              </div>
              <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
                Vinh danh các huấn luyện viên dẫn đầu về giờ dạy hoàn thành, doanh thu gói PT và đánh giá học viên
              </p>
            </div>
          </div>
          <Link
            href="/admin/trainers"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#121c32] hover:bg-[#1a273e] border border-[#1a273e] text-zinc-300 hover:text-white rounded-xl text-xs font-semibold transition-all cursor-pointer w-fit shrink-0 self-start sm:self-auto"
          >
            <span>Xem Danh Sách HLV</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {isTopTrainersLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-4">
            <Skeleton className="h-64 rounded-2xl bg-zinc-900/50" />
            <Skeleton className="h-72 rounded-2xl bg-zinc-900/50" />
            <Skeleton className="h-64 rounded-2xl bg-zinc-900/50" />
          </div>
        ) : topTrainers.length > 0 ? (
          <TopTrainersPodium rankings={topTrainers} />
        ) : (
          <div className="py-8 text-center text-zinc-500 text-xs">
            Chưa có đủ dữ liệu xếp hạng huấn luyện viên trong tháng này.
          </div>
        )}
      </div>
    </div>
  );
}
