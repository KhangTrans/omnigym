"use client";

import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  Receipt,
  CreditCard,
  RotateCcw,
  Sparkles,
  ArrowUpRight,
  ShieldCheck,
} from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface PaymentStatisticsSummary {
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
}

interface PaymentStatisticsKPIProps {
  summary: PaymentStatisticsSummary | null;
  loading: boolean;
}

export function PaymentStatisticsKPI({
  summary,
  loading,
}: PaymentStatisticsKPIProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className="p-5 bg-[#111622] border border-white/[0.07] rounded-xl"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-4 w-28 bg-white/[0.05]" />
              <Skeleton className="size-9 rounded-lg bg-white/[0.05]" />
            </div>
            <div className="mt-3">
              <Skeleton className="h-8 w-36 bg-white/[0.05]" />
            </div>
            <Skeleton className="mt-2 h-3 w-24 bg-white/[0.05]" />
          </div>
        ))}
      </div>
    );
  }

  const grossRevenue = summary?.grossRevenue ?? 0;
  const netCashFlow = summary?.netCashFlow ?? 0;
  const totalRefunded = summary?.totalRefunded ?? 0;
  const paidCount = summary?.totalPaidTransactions ?? 0;
  const aov = summary?.averageOrderValue ?? 0;
  const cashlessRatio = summary?.cashlessRatio ?? 0;
  const growthRate = summary?.periodGrowthRate ?? null;
  const hasGrowthRate = growthRate !== null;
  const isPositiveGrowth = hasGrowthRate && growthRate >= 0;

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
      {/* Card 1: Doanh thu gộp (Gross Revenue) */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl hover:border-white/20 transition-colors">
        <div className="flex items-start justify-between">
          <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-zinc-400">
            Doanh Thu Gộp (Gross)
          </span>
          <div className="p-2 sm:p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
            <DollarSign className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-xl sm:text-2xl font-bold tracking-tight text-white tabular-nums">
            {formatCurrency(grossRevenue)}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-zinc-400">
            <span className="tabular-nums">{paidCount.toLocaleString("vi-VN")} đơn thanh toán</span>
            {hasGrowthRate && (
              <span
                className={`inline-flex items-center gap-1 font-semibold tabular-nums ${
                  isPositiveGrowth ? "text-emerald-400" : "text-rose-400"
                }`}
              >
                {isPositiveGrowth ? (
                  <TrendingUp className="w-3.5 h-3.5" />
                ) : (
                  <TrendingDown className="w-3.5 h-3.5" />
                )}
                {growthRate > 0 ? `+${growthRate}%` : `${growthRate}%`} kỳ trước
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Card 2: Dòng tiền ròng thực tế (Net Cash Flow) */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl hover:border-white/20 transition-colors">
        <div className="flex items-start justify-between">
          <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-zinc-400">
            Dòng Tiền Ròng (Net Cash)
          </span>
          <div className="p-2 sm:p-2.5 rounded-lg bg-cyan-500/10 border border-cyan-500/20 text-cyan-400">
            <ShieldCheck className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-xl sm:text-2xl font-bold tracking-tight text-white tabular-nums">
            {formatCurrency(netCashFlow)}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-zinc-400">
            <span>Thực thu sau hoàn</span>
            {totalRefunded > 0 ? (
              <span className="text-amber-400 font-medium flex items-center gap-1 tabular-nums">
                <RotateCcw className="w-3 h-3" />
                Đã hoàn: {formatCurrency(totalRefunded)}
              </span>
            ) : (
              <span className="text-zinc-500">Hoàn tiền: 0 ₫</span>
            )}
          </div>
        </div>
      </div>

      {/* Card 3: Giá trị trung bình đơn hàng (AOV) */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl hover:border-white/20 transition-colors">
        <div className="flex items-start justify-between">
          <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-zinc-400">
            Giá Trị Đơn Trung Bình (AOV)
          </span>
          <div className="p-2 sm:p-2.5 rounded-lg bg-violet-500/10 border border-violet-500/20 text-violet-400">
            <Receipt className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-xl sm:text-2xl font-bold tracking-tight text-white tabular-nums">
            {formatCurrency(aov)}
          </div>
          <div className="mt-2 flex flex-wrap items-center justify-between gap-1 text-xs text-zinc-400">
            <span>Doanh thu / Giao dịch</span>
            <span className="text-violet-300 font-medium tabular-nums">
              Chờ duyệt: {summary?.pendingTransactions ?? 0}
            </span>
          </div>
        </div>
      </div>

      {/* Card 4: Tỷ lệ thanh toán không tiền mặt (% Cashless) */}
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl hover:border-white/20 transition-colors">
        <div className="flex items-start justify-between">
          <span className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-zinc-400">
            Tỷ Lệ Không Tiền Mặt
          </span>
          <div className="p-2 sm:p-2.5 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
            <CreditCard className="w-4 h-4 sm:w-5 sm:h-5" />
          </div>
        </div>
        <div className="mt-3">
          <div className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-baseline gap-2 tabular-nums">
            <span>{cashlessRatio}%</span>
            <span className="text-xs font-normal text-zinc-400">
              (PayOS + VNPay)
            </span>
          </div>
          <div className="mt-2">
            <div className="w-full bg-white/[0.08] rounded-full h-1.5 overflow-hidden">
              <div
                className="bg-indigo-500 h-1.5 rounded-full transition-all duration-500"
                style={{ width: `${Math.min(Math.max(cashlessRatio, 0), 100)}%` }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
