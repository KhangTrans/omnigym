"use client";

import { Clock, CheckCircle2, XCircle, Banknote, ShieldAlert } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { formatCurrency, formatNumber } from "@/lib/format";
import { RefundStats } from "./types";

interface RefundSummaryCardsProps {
  stats: RefundStats | null;
  loading: boolean;
}

export function RefundSummaryCards({ stats, loading }: RefundSummaryCardsProps) {
  if (loading) {
    return (
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
        {[1, 2, 3, 4, 5].map((i) => (
          <div
            key={i}
            className="p-4 bg-[#111622] border border-white/[0.07] rounded-xl shadow-xs"
          >
            <div className="flex items-start justify-between">
              <Skeleton className="h-3.5 w-20 bg-white/[0.05]" />
              <Skeleton className="size-7 rounded-lg bg-white/[0.05]" />
            </div>
            <div className="mt-3">
              <Skeleton className="h-6 w-16 bg-white/[0.05]" />
            </div>
            <Skeleton className="mt-2 h-2.5 w-24 bg-white/[0.05]" />
          </div>
        ))}
      </div>
    );
  }

  const cards = [
    {
      title: "Total Requests",
      value: stats ? formatNumber(stats.total) : "0",
      description: "All refund tickets submitted",
      icon: ShieldAlert,
      badge: null,
      color: "text-zinc-200",
      bgColor: "bg-white/[0.04]",
      borderColor: "border-white/[0.08]",
    },
    {
      title: "Pending Review",
      value: stats ? formatNumber(stats.pending) : "0",
      description: "Requires Manager audit",
      icon: Clock,
      badge: stats && stats.pending > 0 ? "Action Needed" : null,
      color: "text-amber-400",
      bgColor: "bg-amber-500/10",
      borderColor: "border-amber-500/30",
    },
    {
      title: "Pre-Approved",
      value: stats ? formatNumber(stats.approved) : "0",
      description: "Awaiting Admin payout",
      icon: CheckCircle2,
      badge: null,
      color: "text-sky-400",
      bgColor: "bg-sky-500/10",
      borderColor: "border-sky-500/30",
    },
    {
      title: "Disbursed",
      value: stats ? formatNumber(stats.processed) : "0",
      description: stats ? `${formatCurrency(stats.totalRefundAmount)} paid` : "Completed payouts",
      icon: Banknote,
      badge: null,
      color: "text-emerald-400",
      bgColor: "bg-emerald-500/10",
      borderColor: "border-emerald-500/30",
    },
    {
      title: "Declined",
      value: stats ? formatNumber(stats.rejected) : "0",
      description: "Declined requests",
      icon: XCircle,
      badge: null,
      color: "text-rose-400",
      bgColor: "bg-rose-500/10",
      borderColor: "border-rose-500/30",
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
      {cards.map((card, idx) => {
        const Icon = card.icon;
        return (
          <div
            key={idx}
            className={`p-3.5 sm:p-4 rounded-xl border bg-[#111622] ${card.borderColor} shadow-xs flex flex-col justify-between space-y-2`}
          >
            <div className="flex items-center justify-between gap-1.5">
              <span className="text-[11px] font-semibold text-zinc-400 truncate uppercase tracking-wider">
                {card.title}
              </span>
              <span className={`p-1.5 rounded-lg ${card.bgColor} ${card.color} shrink-0`}>
                <Icon size={14} />
              </span>
            </div>

            <div>
              <div className="flex items-baseline gap-2">
                <span className={`text-xl sm:text-2xl font-black tabular-nums tracking-tight ${card.color}`}>
                  {card.value}
                </span>
                {card.badge && (
                  <span className="text-[9px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 animate-pulse">
                    {card.badge}
                  </span>
                )}
              </div>
              <p className="text-[10px] sm:text-[11px] text-zinc-500 truncate mt-0.5" title={card.description}>
                {card.description}
              </p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
