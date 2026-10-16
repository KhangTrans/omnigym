"use client";

import { Receipt, DollarSign, Clock } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface PaymentSummaryData {
  totalTransactions: number;
  totalRevenue: number;
  cashCount: number;
  onlineCount: number;
  paidCount: number;
  pendingCount: number;
  refundedCount: number;
}

interface PaymentSummaryCardsProps {
  summary: PaymentSummaryData | null;
  loading: boolean;
}

export function PaymentSummaryCards({ summary, loading }: PaymentSummaryCardsProps) {
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
        {[1, 2, 3].map((i) => (
          <div
            key={i}
            className="p-4 sm:p-5 bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl backdrop-blur-sm"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-4 w-28 bg-zinc-800" />
              <Skeleton className="size-8 rounded-lg bg-zinc-800" />
            </div>
            <div className="mt-3">
              <Skeleton className="h-8 w-36 bg-zinc-800" />
            </div>
            <Skeleton className="mt-2 h-3 w-20 bg-zinc-800" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Tổng số giao dịch",
      value: summary ? summary.totalTransactions.toLocaleString("vi-VN") : "0",
      description: summary
        ? `${summary.paidCount} thành công, ${summary.pendingCount} đang chờ`
        : "Đang tải dữ liệu",
      icon: Receipt,
      iconColor: "text-blue-400",
      iconBg: "bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Doanh thu thực thu",
      value: summary ? formatCurrency(summary.totalRevenue) : "0 ₫",
      description: "Tổng tiền thu từ các giao dịch thành công",
      icon: DollarSign,
      iconColor: "text-emerald-400",
      iconBg: "bg-emerald-500/10 border-emerald-500/20",
      highlight: true,
    },
    {
      title: "Chờ thanh toán",
      value: summary ? `${summary.pendingCount.toLocaleString("vi-VN")} đơn` : "0 đơn",
      description: "Đang chờ hội viên quét mã QR PayOS",
      icon: Clock,
      iconColor: "text-amber-400",
      iconBg: "bg-amber-500/10 border-amber-500/20",
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`p-4 sm:p-5 bg-[#0c1424]/70 border rounded-2xl backdrop-blur-sm transition-all duration-200 hover:border-zinc-700 min-w-0 ${
              card.highlight
                ? "border-emerald-500/30 bg-emerald-950/10"
                : "border-[#1a2438]"
            }`}
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-[11px] sm:text-xs font-medium uppercase tracking-wider text-zinc-400 truncate">
                {card.title}
              </p>
              <span
                className={`grid size-8 place-items-center rounded-lg border shrink-0 ${card.iconBg} ${card.iconColor}`}
              >
                <Icon size={16} />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <p
                className={`text-xl sm:text-2xl font-bold tracking-tight truncate ${
                  card.highlight ? "text-emerald-400 font-display" : "text-white"
                }`}
              >
                {card.value}
              </p>
            </div>
            <p className="mt-2 text-xs text-zinc-500 truncate">
              {card.description}
            </p>
          </div>
        );
      })}
    </div>
  );
}
