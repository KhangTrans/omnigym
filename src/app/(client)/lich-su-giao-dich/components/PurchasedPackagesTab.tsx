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
} from "lucide-react";
import { toast } from "@/lib/toast";
import { api } from "@/lib/api-client";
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
      // 1. Kiểm tra trạng thái đơn hàng thời gian thực từ API
      const res = await api.get<{ data: OrderStatusResult }>(`/api/payments/status/${invoice.orderCode}`);
      const statusData = res?.data;

      if (statusData?.status === "PAID") {
        toast.success("Đơn hàng này đã được thanh toán thành công!");
        router.push(`/payment/success?orderCode=${invoice.orderCode}`);
        return;
      }

      if (statusData?.status === "CANCELLED") {
        toast.warning("Đơn hàng này đã bị hủy trên cổng PayOS.");
        if (onRefresh) onRefresh();
        return;
      }

      // 2. Nếu đơn còn hiệu lực PENDING, chuyển hướng tới PayOS checkoutUrl
      const targetUrl =
        statusData?.checkoutUrl ||
        invoice.checkoutUrl ||
        (invoice.transactionRef ? `https://pay.payos.vn/web/${invoice.transactionRef}` : null);

      if (targetUrl) {
        window.location.assign(targetUrl);
      } else {
        toast.error("Không tìm thấy liên kết thanh toán. Vui lòng đặt lại gói.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Đã xảy ra lỗi kiểm tra thanh toán";
      toast.error(msg);
    } finally {
      setLoadingOrderCode(null);
    }
  };
  const formatVND = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val);
  };

  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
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
      return d.toLocaleDateString("vi-VN", {
        day: "2-digit",
        month: "2-digit",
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
    toast.success(`Đã sao chép ${label}: ${text}`);
  };

  if (isLoading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        <p className="text-xs font-semibold uppercase tracking-wider">
          Đang tải danh sách gói dịch vụ và giao dịch...
        </p>
      </div>
    );
  }

  if (packages.length === 0) {
    return (
      <div className="bg-[#111827]/70 border border-zinc-800 rounded-2xl p-6 sm:p-10 text-center space-y-4">
        <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-2xl bg-zinc-800/80 border border-zinc-700 mx-auto flex items-center justify-center text-zinc-400">
          <Dumbbell className="w-6 h-6 sm:w-7 sm:h-7" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm sm:text-base font-extrabold text-white">
            Chưa tìm thấy gói tập nào
          </h4>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Bạn chưa đăng ký gói thẻ hội viên hoặc gói huấn luyện viên nào, hoặc không có kết quả phù hợp với bộ lọc hiện tại.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/goi-tap"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs transition-colors shadow-lg shadow-emerald-500/20"
          >
            <span>Khám phá các gói tập OmniGym</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#111827] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs border-collapse min-w-[900px]">
          <thead>
            <tr className="bg-[#0b1120] border-b border-zinc-800 text-zinc-400 font-bold uppercase tracking-wider text-[11px]">
              <th className="p-4">Mã HĐ & Ngày GD</th>
              <th className="p-4">Gói Dịch Vụ</th>
              <th className="p-4">Số Buổi Còn Lại</th>
              <th className="p-4">Hạn Sử Dụng</th>
              <th className="p-4 text-right">Số Tiền</th>
              <th className="p-4 text-center">Trạng Thái</th>
              <th className="p-4 text-center">Thao Tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/80">
            {packages.map((item) => {
              const isPT = item.packageType === "PT";
              const invoice = item.latestInvoice;
              const isCancelled = item.status === "CANCELLED" || invoice?.paymentStatus === "CANCELLED";
              const isPaid = !isCancelled && (invoice?.paymentStatus === "PAID" || item.status === "ACTIVE");
              const isPending = !isCancelled && !isPaid && (item.status === "PENDING" || invoice?.paymentStatus === "PENDING");
              const isExpired = !isCancelled && (item.isExpired || item.status === "EXPIRED");

              return (
                <tr
                  key={item.id}
                  className="hover:bg-slate-900/50 transition-colors group"
                >
                  {/* Cột 1: Mã hóa đơn & Ngày GD */}
                  <td className="p-4 align-top">
                    {invoice ? (
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="font-mono font-bold text-emerald-400 text-xs">
                            {invoice.invoiceCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopy(invoice.invoiceCode, "Mã hóa đơn")}
                            className="text-zinc-500 hover:text-emerald-400 transition-colors p-0.5 cursor-pointer"
                            title="Sao chép mã"
                          >
                            <Copy className="w-3 h-3" />
                          </button>
                        </div>
                        <p className="text-[11px] text-zinc-400">
                          {formatDateTime(invoice.paymentTime || item.startDate)}
                        </p>
                      </div>
                    ) : (
                      <span className="text-zinc-500 font-mono text-xs">—</span>
                    )}
                  </td>

                  {/* Cột 2: Gói Dịch Vụ & HLV */}
                  <td className="p-4 align-top">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider border ${
                            isPT
                              ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                              : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          }`}
                        >
                          <Dumbbell className="w-2.5 h-2.5 shrink-0" />
                          <span>{isPT ? "Gói PT 1:1" : "Thẻ Hội Viên"}</span>
                        </span>
                      </div>
                      <p className="font-bold text-white text-xs sm:text-sm">
                        {item.packageName}
                      </p>
                      {isPT && item.trainer && (
                        <p className="text-[11px] text-purple-300 font-medium">
                          HLV: <span className="font-semibold text-white">{item.trainer.fullName}</span>
                          {item.trainer.specialization ? ` (${item.trainer.specialization})` : ""}
                        </p>
                      )}
                    </div>
                  </td>

                  {/* Cột 3: Số Buổi Còn Lại */}
                  <td className="p-4 align-top">
                    {isPT ? (
                      <div className="space-y-1.5 max-w-[180px]">
                        <div className="flex items-center justify-between text-xs">
                          <span className="font-extrabold text-emerald-300 font-mono">
                            {item.remainingSessions} / {item.totalSessions} buổi
                          </span>
                          <span className="text-[10px] text-zinc-400">
                            {item.sessionProgressPercent}%
                          </span>
                        </div>
                        <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                          <div
                            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
                            style={{ width: `${Math.min(100, Math.max(5, item.sessionProgressPercent))}%` }}
                          />
                        </div>
                        <p className="text-[10px] text-zinc-400">
                          Đã tập: {item.usedSessions} buổi
                        </p>
                      </div>
                    ) : (
                      <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                        <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="font-semibold">Không giới hạn</span>
                      </div>
                    )}
                  </td>

                  {/* Cột 4: Hạn Sử Dụng */}
                  <td className="p-4 align-top">
                    <div className="space-y-1 text-xs">
                      <p className="text-zinc-300 font-medium">
                        {formatDate(item.startDate)} → {formatDate(item.endDate)}
                      </p>
                      {item.status === "ACTIVE" && !isExpired && (
                        <span
                          className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${
                            item.isExpiringSoon
                              ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                              : "text-zinc-400 bg-zinc-800/80"
                          }`}
                        >
                          {item.isExpiringSoon ? `Sắp hết hạn (${item.daysRemaining} ngày)` : `Còn ${item.daysRemaining} ngày`}
                        </span>
                      )}
                      {isExpired && (
                        <span className="text-[10px] font-bold text-red-400">
                          Đã hết hạn
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Cột 5: Số Tiền & Cổng TT */}
                  <td className="p-4 align-top text-right">
                    <p className="font-black text-white text-sm text-emerald-400">
                      {formatVND(item.actualPrice)}
                    </p>
                    <p className="text-[10px] text-zinc-400 uppercase font-mono mt-0.5">
                      {invoice?.paymentMethod === "PAYOS" ? "PayOS (QR)" : invoice?.paymentMethod || "PAYOS"}
                    </p>
                  </td>

                  {/* Cột 6: Trạng Thái Thanh Toán */}
                  <td className="p-4 align-top text-center">
                    {isPaid ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle2 className="w-3 h-3 shrink-0" />
                        <span>Đã thanh toán</span>
                      </span>
                    ) : isPending ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/15 text-amber-400 border border-amber-500/30">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>Chờ thanh toán</span>
                      </span>
                    ) : isCancelled ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-zinc-800 text-zinc-400 border border-zinc-700">
                        <XCircle className="w-3 h-3 shrink-0" />
                        <span>Đã hủy</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-zinc-800 text-zinc-400 border border-zinc-700">
                        <AlertCircle className="w-3 h-3 shrink-0" />
                        <span>Đã hết hạn</span>
                      </span>
                    )}
                  </td>

                  {/* Cột 7: Thao Tác */}
                  <td className="p-4 align-top text-center">
                    {isPending && invoice?.orderCode ? (
                      <button
                        type="button"
                        onClick={() => handlePayNow(item)}
                        disabled={loadingOrderCode === invoice.orderCode}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-zinc-950 text-[11px] font-black transition-colors cursor-pointer shadow-sm"
                      >
                        {loadingOrderCode === invoice.orderCode ? (
                          <Loader2 className="w-3 h-3 animate-spin" />
                        ) : (
                          <CreditCard className="w-3 h-3" />
                        )}
                        <span>Thanh toán</span>
                      </button>
                    ) : isCancelled ? (
                      <Link
                        href={isPT && item.trainer ? `/huan-luyen-vien/${item.trainer.id}` : `/goi-tap`}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-400 hover:text-emerald-300 text-[11px] font-bold border border-zinc-700 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Mua lại</span>
                      </Link>
                    ) : (isExpired || item.isExpiringSoon) ? (
                      <Link
                        href="/goi-tap"
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-emerald-400 hover:text-emerald-300 text-[11px] font-bold border border-zinc-700 transition-colors"
                      >
                        <RotateCcw className="w-3 h-3" />
                        <span>Gia hạn</span>
                      </Link>
                    ) : (
                      <span className="text-zinc-600 text-xs">—</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
