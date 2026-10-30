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
            className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl shadow-xs"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-4 w-28 bg-white/[0.05]" />
              <Skeleton className="size-8 rounded-lg bg-white/[0.05]" />
            </div>
            <div className="mt-3">
              <Skeleton className="h-8 w-36 bg-white/[0.05]" />
            </div>
            <Skeleton className="mt-2 h-3 w-20 bg-white/[0.05]" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Transactions",
      value: summary ? summary.totalTransactions.toLocaleString("vi-VN") : "0",
      description: summary
        ? `${summary.paidCount} successful, ${summary.pendingCount} pending`
        : "Loading data...",
      icon: Receipt,
      highlight: false,
    },
    {
      title: "Realized Revenue",
      value: summary ? formatCurrency(summary.totalRevenue) : "0 ₫",
      description: "Total amount collected from successful transactions",
      icon: DollarSign,
      highlight: true,
    },
    {
      title: "Pending Payments",
      value: summary ? `${summary.pendingCount.toLocaleString("en-US")} orders` : "0 orders",
      description: "Awaiting member payment completion via PayOS",
      icon: Clock,
      highlight: false,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl shadow-xs transition-colors hover:border-white/[0.15] min-w-0"
          >
            <div className="flex items-start justify-between gap-3">
              <p className="text-xs font-medium text-zinc-400 truncate">
                {card.title}
              </p>
              <span
                className="grid size-8 place-items-center rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 shrink-0"
              >
                <Icon size={16} />
              </span>
            </div>
            <div className="mt-3 flex items-baseline gap-2">
              <p
                className={`text-xl sm:text-2xl font-bold tracking-tight truncate tabular-nums ${
                  card.highlight ? "text-emerald-400" : "text-white"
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
