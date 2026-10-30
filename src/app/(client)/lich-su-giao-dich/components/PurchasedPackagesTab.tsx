"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Clock,
  Dumbbell,
  CheckCircle2,
  AlertCircle,
  XCircle,
  RotateCcw,
  Sparkles,
  CreditCard,
  Copy,
  ChevronRight,
  Loader2,
  Calendar,
  Receipt,
  User,
} from "lucide-react";
import { toast } from "@/lib/toast";
import { api } from "@/lib/api-client";
import { formatCurrency } from "@/lib/format";
import { PurchasedPackageItem } from "../types";

interface PurchasedPackagesTabProps {
  packages: PurchasedPackageItem[];
  isLoading: boolean;
  onRefresh?: () => void;
}

interface OrderStatusResult {
  orderCode: number;
  status: string;
  checkoutUrl?: string | null;
}

export default function PurchasedPackagesTab({
  packages,
  isLoading,
  onRefresh,
}: PurchasedPackagesTabProps) {
  const router = useRouter();
  const [loadingOrderCode, setLoadingOrderCode] = useState<number | null>(null);

  const handlePayNow = async (item: PurchasedPackageItem) => {
    const invoice = item.latestInvoice;
    if (!invoice?.orderCode) return;

    setLoadingOrderCode(invoice.orderCode);
    try {
      const res = await api.get<{ data: OrderStatusResult }>(
        `/api/payments/status/${invoice.orderCode}`
      );
      const statusData = res?.data;

      if (statusData?.status === "PAID") {
        toast.success("This order has already been paid successfully!");
        router.push(`/payment/success?orderCode=${invoice.orderCode}`);
        return;
      }

      if (statusData?.status === "CANCELLED") {
        toast.warning("This order was cancelled on the payment gateway.");
        if (onRefresh) onRefresh();
        return;
      }

      const targetUrl =
        statusData?.checkoutUrl ||
        invoice.checkoutUrl ||
        (invoice.transactionRef
          ? `https://pay.payos.vn/web/${invoice.transactionRef}`
          : null);

      if (targetUrl) {
        window.location.assign(targetUrl);
      } else {
        toast.error("Payment link not found. Please re-order the package.");
      }
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to verify payment status";
      toast.error(msg);
    } finally {
      setLoadingOrderCode(null);
    }
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
      });
    } catch {
      return dateStr;
    }
  };

  const formatDateTime = (dateStr?: string | Date | null) => {
    if (!dateStr) return "";
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    } catch {
      return String(dateStr);
    }
  };

  const handleCopy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast.success(`Copied ${label}: ${text}`);
  };

  if (isLoading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        <p className="text-xs font-semibold uppercase tracking-wider">
          Loading packages and transactions...
        </p>
      </div>
    );
  }

  if (packages.length === 0) {
    return (
      <div className="bg-[#0e131f] border border-white/[0.08] rounded-xl p-6 sm:p-10 text-center space-y-4">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-zinc-800/80 border border-zinc-700 mx-auto flex items-center justify-center text-zinc-400">
          <Dumbbell className="w-6 h-6 sm:w-7 sm:h-7" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm sm:text-base font-extrabold text-white">
            No Packages Found
          </h4>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            You haven&apos;t enrolled in any membership or personal training package yet, or no results match your current filter.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/goi-tap"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs transition-colors shadow-lg shadow-emerald-500/20"
          >
            <span>Explore OmniGym Packages</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  const renderStatusBadge = (item: PurchasedPackageItem) => {
    const invoice = item.latestInvoice;
    const isCancelled = item.status === "CANCELLED" || invoice?.paymentStatus === "CANCELLED";
    const isPaid = !isCancelled && (invoice?.paymentStatus === "PAID" || item.status === "ACTIVE");
    const isPending = !isCancelled && !isPaid && (item.status === "PENDING" || invoice?.paymentStatus === "PENDING");

    if (isPaid) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
          <CheckCircle2 className="w-3 h-3 shrink-0" />
          <span>Paid</span>
        </span>
      );
    }
    if (isPending) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30 shrink-0">
          <Clock className="w-3 h-3 shrink-0" />
          <span>Pending</span>
        </span>
      );
    }
    if (isCancelled) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-400 border border-zinc-700 shrink-0">
          <XCircle className="w-3 h-3 shrink-0" />
          <span>Cancelled</span>
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-800 text-zinc-400 border border-zinc-700 shrink-0">
        <AlertCircle className="w-3 h-3 shrink-0" />
        <span>Expired</span>
      </span>
    );
  };

  const renderActionButton = (item: PurchasedPackageItem) => {
    const isPT = item.packageType === "PT";
    const invoice = item.latestInvoice;
    const isCancelled = item.status === "CANCELLED" || invoice?.paymentStatus === "CANCELLED";
    const isPaid = !isCancelled && (invoice?.paymentStatus === "PAID" || item.status === "ACTIVE");
    const isPending = !isCancelled && !isPaid && (item.status === "PENDING" || invoice?.paymentStatus === "PENDING");
    const isExpired = !isCancelled && (item.isExpired || item.status === "EXPIRED");

    if (isPending && invoice?.orderCode) {
      return (
        <button
          type="button"
          onClick={() => handlePayNow(item)}
          disabled={loadingOrderCode === invoice.orderCode}
          className="inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-zinc-950 text-xs font-bold transition-colors cursor-pointer shadow-sm w-full sm:w-auto"
        >
          {loadingOrderCode === invoice.orderCode ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <CreditCard className="w-3.5 h-3.5" />
          )}
          <span>Pay Now</span>
        </button>
      );
    }

    if (isCancelled) {
      return (
        <Link
          href={isPT && item.trainer ? `/huan-luyen-vien/${item.trainer.id}` : `/goi-tap`}
          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-400 hover:text-emerald-300 text-xs font-semibold border border-zinc-700 transition-colors w-full sm:w-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Re-order</span>
        </Link>
      );
    }

    if (isExpired || item.isExpiringSoon) {
      return (
        <Link
          href="/goi-tap"
          className="inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-400 hover:text-emerald-300 text-xs font-semibold border border-zinc-700 transition-colors w-full sm:w-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Renew</span>
        </Link>
      );
    }

    return null;
  };

  return (
    <div className="space-y-4">
      {/* 1. Mobile Cards View (< 768px): Highly responsive and readable */}
      <div className="block md:hidden space-y-3.5">
        {packages.map((item) => {
          const isPT = item.packageType === "PT";
          const invoice = item.latestInvoice;
          const isCancelled = item.status === "CANCELLED" || invoice?.paymentStatus === "CANCELLED";
          const isExpired = !isCancelled && (item.isExpired || item.status === "EXPIRED");

          return (
            <div
              key={item.id}
              className="bg-[#0e131f] border border-white/[0.08] rounded-xl p-4 space-y-3.5"
            >
              {/* Card Header: Type, Title, and Status */}
              <div className="flex items-start justify-between gap-2 border-b border-white/[0.06] pb-3">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
                        isPT
                          ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                          : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                      }`}
                    >
                      <Dumbbell className="w-2.5 h-2.5 shrink-0" />
                      <span>{isPT ? "1:1 PT" : "Membership"}</span>
                    </span>
                  </div>
                  <h4 className="font-bold text-white text-sm leading-snug">
                    {item.packageName}
                  </h4>
                  {isPT && item.trainer && (
                    <p className="text-[11px] text-zinc-400 flex items-center gap-1">
                      <User className="w-3 h-3 text-purple-400 shrink-0" />
                      <span>Trainer: <strong className="text-zinc-200">{item.trainer.fullName}</strong></span>
                    </p>
                  )}
                </div>
                {renderStatusBadge(item)}
              </div>

              {/* Card Details Grid */}
              <div className="grid grid-cols-2 gap-2.5 text-xs">
                {/* Invoice Code */}
                <div className="space-y-0.5">
                  <span className="text-[10px] text-zinc-500 uppercase font-semibold">
                    Invoice
                  </span>
                  {invoice ? (
                    <div className="flex items-center gap-1">
                      <span className="font-mono text-emerald-400 font-bold text-[11px]">
                        {invoice.invoiceCode}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleCopy(invoice.invoiceCode, "Invoice code")}
                        className="text-zinc-500 hover:text-emerald-400 transition p-0.5 cursor-pointer"
                        title="Copy code"
                      >
                        <Copy className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-zinc-500">—</span>
                  )}
                </div>

                {/* Amount */}
                <div className="space-y-0.5 text-right">
                  <span className="text-[10px] text-zinc-500 uppercase font-semibold">
                    Amount
                  </span>
                  <p className="font-bold text-emerald-400 text-xs">
                    {formatCurrency(item.actualPrice)}
                  </p>
                </div>

                {/* Validity */}
                <div className="col-span-2 space-y-1 bg-[#090d14] p-2.5 rounded-lg border border-white/[0.04]">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-400 flex items-center gap-1">
                      <Calendar className="w-3 h-3 text-zinc-500 shrink-0" />
                      <span>Validity</span>
                    </span>
                    <span className="text-zinc-300 font-medium">
                      {formatDate(item.startDate)} → {formatDate(item.endDate)}
                    </span>
                  </div>

                  {item.status === "ACTIVE" && !isExpired && (
                    <div className="flex items-center justify-between text-[10px] pt-0.5">
                      <span className="text-zinc-500">Remaining</span>
                      <span
                        className={`font-semibold ${
                          item.isExpiringSoon ? "text-amber-400" : "text-emerald-400"
                        }`}
                      >
                        {item.isExpiringSoon
                          ? `Expiring soon (${item.daysRemaining} days)`
                          : `${item.daysRemaining} days left`}
                      </span>
                    </div>
                  )}
                </div>

                {/* PT Session Progress (if PT) */}
                {isPT && (
                  <div className="col-span-2 space-y-1 bg-[#090d14] p-2.5 rounded-lg border border-white/[0.04]">
                    <div className="flex items-center justify-between text-[11px]">
                      <span className="text-zinc-400">Sessions Left</span>
                      <span className="font-bold text-emerald-400 tabular-nums">
                        {item.remainingSessions} / {item.totalSessions} ({item.sessionProgressPercent}%)
                      </span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                      <div
                        className="h-full bg-emerald-500 rounded-full"
                        style={{ width: `${Math.min(100, Math.max(5, item.sessionProgressPercent))}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Button (if any) */}
              {renderActionButton(item) && (
                <div className="pt-1 border-t border-white/[0.06]">
                  {renderActionButton(item)}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* 2. Desktop Table View (>= 768px): Clean, tabular, with horizontal scroll protection */}
      <div className="hidden md:block bg-[#0e131f] border border-white/[0.08] rounded-xl overflow-hidden">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left text-xs border-collapse min-w-[960px]">
            <thead>
              <tr className="bg-[#090d14] border-b border-white/[0.08] text-zinc-400 font-medium uppercase tracking-wider text-[10px]">
                <th className="py-3 px-4 whitespace-nowrap min-w-[160px]">Invoice & Date</th>
                <th className="py-3 px-4 whitespace-nowrap min-w-[240px]">Service Package</th>
                <th className="py-3 px-4 whitespace-nowrap min-w-[170px]">Remaining Sessions</th>
                <th className="py-3 px-4 whitespace-nowrap min-w-[200px]">Validity / Expiry</th>
                <th className="py-3 px-4 whitespace-nowrap min-w-[130px] text-right">Amount</th>
                <th className="py-3 px-4 whitespace-nowrap min-w-[110px] text-center">Status</th>
                <th className="py-3 px-4 whitespace-nowrap min-w-[110px] text-center">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.06]">
              {packages.map((item) => {
                const isPT = item.packageType === "PT";
                const invoice = item.latestInvoice;
                const isCancelled = item.status === "CANCELLED" || invoice?.paymentStatus === "CANCELLED";
                const isExpired = !isCancelled && (item.isExpired || item.status === "EXPIRED");

                return (
                  <tr
                    key={item.id}
                    className="hover:bg-white/[0.02] transition-colors group"
                  >
                    {/* Column 1: Invoice & Date */}
                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      {invoice ? (
                        <div className="space-y-1">
                          <div className="flex items-center gap-1.5 whitespace-nowrap">
                            <span className="font-mono font-bold text-emerald-400 text-xs whitespace-nowrap">
                              {invoice.invoiceCode}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(invoice.invoiceCode, "Invoice code")}
                              className="text-zinc-500 hover:text-emerald-400 transition p-0.5 cursor-pointer"
                              title="Copy invoice code"
                            >
                              <Copy className="w-3 h-3" />
                            </button>
                          </div>
                          <p className="text-[11px] text-zinc-400 whitespace-nowrap">
                            {formatDateTime(invoice.paymentTime || item.startDate)}
                          </p>
                        </div>
                      ) : (
                        <span className="text-zinc-500 font-mono text-xs whitespace-nowrap">—</span>
                      )}
                    </td>

                    {/* Column 2: Service Package & Trainer */}
                    <td className="py-3.5 px-4 align-middle">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider whitespace-nowrap border ${
                              isPT
                                ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                                : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                            }`}
                          >
                            <Dumbbell className="w-2.5 h-2.5 shrink-0" />
                            <span>{isPT ? "1:1 PT" : "Membership"}</span>
                          </span>
                        </div>
                        <p className="font-bold text-white text-xs sm:text-sm whitespace-nowrap">
                          {item.packageName}
                        </p>
                        {isPT && item.trainer && (
                          <p className="text-[11px] text-purple-300 font-medium whitespace-nowrap">
                            Trainer: <span className="font-semibold text-white">{item.trainer.fullName}</span>
                          </p>
                        )}
                      </div>
                    </td>

                    {/* Column 3: Remaining Sessions */}
                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      {isPT ? (
                        <div className="space-y-1 max-w-[160px]">
                          <div className="flex items-center justify-between text-xs whitespace-nowrap gap-2">
                            <span className="font-semibold text-emerald-400 tabular-nums whitespace-nowrap">
                              {item.remainingSessions} / {item.totalSessions} sessions
                            </span>
                            <span className="text-[10px] text-zinc-400 tabular-nums whitespace-nowrap">
                              {item.sessionProgressPercent}%
                            </span>
                          </div>
                          <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                            <div
                              className="h-full bg-emerald-500 rounded-full"
                              style={{ width: `${Math.min(100, Math.max(5, item.sessionProgressPercent))}%` }}
                            />
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1.5 text-xs text-zinc-300 whitespace-nowrap">
                          <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="font-semibold whitespace-nowrap">Unlimited Access</span>
                        </div>
                      )}
                    </td>

                    {/* Column 4: Expiry */}
                    <td className="py-3.5 px-4 align-middle whitespace-nowrap">
                      <div className="space-y-1 text-xs">
                        <p className="text-zinc-300 font-medium whitespace-nowrap">
                          {formatDate(item.startDate)} → {formatDate(item.endDate)}
                        </p>
                        {item.status === "ACTIVE" && !isExpired && (
                          <span
                            className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded whitespace-nowrap ${
                              item.isExpiringSoon
                                ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                                : "text-zinc-400 bg-zinc-800/80"
                            }`}
                          >
                            {item.isExpiringSoon ? `Expiring soon (${item.daysRemaining}d)` : `${item.daysRemaining} days left`}
                          </span>
                        )}
                        {isExpired && (
                          <span className="text-[10px] font-bold text-red-400 whitespace-nowrap">
                            Expired
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Column 5: Amount */}
                    <td className="py-3.5 px-4 align-middle text-right whitespace-nowrap">
                      <p className="font-black text-white text-xs sm:text-sm text-emerald-400 whitespace-nowrap">
                        {formatCurrency(item.actualPrice)}
                      </p>
                      <p className="text-[10px] text-zinc-400 uppercase font-mono mt-0.5 whitespace-nowrap">
                        {invoice?.paymentMethod === "PAYOS" ? "PayOS" : invoice?.paymentMethod || "PAYOS"}
                      </p>
                    </td>

                    {/* Column 6: Payment Status */}
                    <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                      {renderStatusBadge(item)}
                    </td>

                    {/* Column 7: Actions */}
                    <td className="py-3.5 px-4 align-middle text-center whitespace-nowrap">
                      {renderActionButton(item) || (
                        <span className="text-zinc-600 text-xs whitespace-nowrap">—</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
