"use client";

import { useEffect, useState, Suspense } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  Loader2,
  AlertCircle,
  XCircle,
  ExternalLink,
  RotateCcw,
  CreditCard,
} from "lucide-react";
import { api } from "@/lib/api-client";

interface OrderStatusData {
  orderCode: number;
  status: string;
  invoiceCode?: string;
  amount?: number;
  packageName?: string;
  checkoutUrl?: string | null;
}

function PaymentCheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const orderCodeStr = searchParams.get("orderCode");

  const [loading, setLoading] = useState(Boolean(orderCodeStr));
  const [orderData, setOrderData] = useState<OrderStatusData | null>(null);
  const [error, setError] = useState<string | null>(
    !orderCodeStr
      ? "Không tìm thấy mã đơn hàng thanh toán."
      : isNaN(Number(orderCodeStr))
      ? "Mã đơn hàng không hợp lệ."
      : null
  );

  useEffect(() => {
    if (!orderCodeStr || isNaN(Number(orderCodeStr))) return;

    const orderCode = Number(orderCodeStr);
    let isMounted = true;
    api
      .get<{ data: OrderStatusData }>(`/api/payments/status/${orderCode}`)
      .then((res) => {
        if (!isMounted) return;
        const data = res?.data;
        if (!data) {
          setError("Không thể tải thông tin đơn hàng.");
          return;
        }

        setOrderData(data);

        // 1. Đã thanh toán -> chuyển success
        if (data.status === "PAID") {
          router.replace(`/payment/success?orderCode=${orderCode}`);
          return;
        }

        // 2. Còn PENDING và có checkoutUrl -> chuyển PayOS
        if (data.status === "PENDING" && data.checkoutUrl) {
          window.location.assign(data.checkoutUrl);
          return;
        }
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : "Đã xảy ra lỗi kết nối";
        setError(msg);
      })
      .finally(() => {
        if (isMounted) setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, [orderCodeStr, router]);

  const formatVND = (amount?: number) => {
    if (!amount) return "0 đ";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
        <p className="text-zinc-400 text-sm">
          Đang kết nối cổng thanh toán PayOS VietQR...
        </p>
      </div>
    );
  }

  if (error || !orderData) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-[#111622] border border-white/[0.07] rounded-2xl p-6 sm:p-8 text-center space-y-5">
          <AlertCircle className="w-12 h-12 text-rose-400 mx-auto" />
          <h2 className="text-xl font-bold text-white tracking-tight">Lỗi thanh toán</h2>
          <p className="text-xs text-zinc-400 leading-relaxed">
            {error || "Không tìm thấy thông tin đơn hàng."}
          </p>
          <div className="pt-2 flex flex-col gap-2">
            <Link
              href="/lich-su-giao-dich"
              className="py-2.5 px-4 rounded-xl bg-white/[0.06] hover:bg-white/[0.1] text-xs font-medium text-white transition-colors border border-white/[0.08]"
            >
              Xem lịch sử đơn hàng
            </Link>
            <Link
              href="/goi-tap"
              className="py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-white text-xs font-semibold text-zinc-950 transition-colors shadow-xs"
            >
              Chọn lại gói tập
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Đơn hàng đã bị hủy
  if (orderData.status === "CANCELLED") {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-[#111622] border border-white/[0.07] rounded-2xl p-6 sm:p-8 shadow-2xl text-center space-y-6">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-rose-400 flex items-center justify-center mx-auto">
            <XCircle className="w-7 h-7" />
          </div>
          <div className="space-y-1.5">
            <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
              Đơn hàng đã bị hủy
            </h1>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Giao dịch <strong className="text-white tabular-nums">INV-{orderData.orderCode}</strong> cho gói{" "}
              <strong className="text-white">{orderData.packageName}</strong> đã bị hủy trên cổng PayOS.
            </p>
          </div>

          <div className="pt-2 flex flex-col gap-2.5">
            <Link
              href="/goi-tap"
              className="py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-white text-xs font-semibold text-zinc-950 transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt mua lại gói tập</span>
            </Link>
            <Link
              href="/lich-su-giao-dich"
              className="py-2.5 px-4 rounded-xl border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.04] text-xs font-medium text-zinc-300 transition-colors"
            >
              Quay lại danh sách gói đã mua
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Đơn hàng PENDING nhưng chưa tự động chuyển
  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#111622] border border-white/[0.07] rounded-2xl p-6 sm:p-8 space-y-6">
        <div className="text-center space-y-2">
          <CreditCard className="w-10 h-10 text-amber-400 mx-auto" />
          <h1 className="text-xl font-bold text-white tracking-tight">
            Tiếp tục thanh toán đơn hàng
          </h1>
          <p className="text-xs text-zinc-400">
            Mã hóa đơn: <strong className="text-white tabular-nums">INV-{orderData.orderCode}</strong>
          </p>
        </div>

        <div className="bg-[#090d14] p-4 rounded-xl border border-white/[0.08] space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-zinc-400">Gói đăng ký:</span>
            <span className="font-semibold text-white text-right">
              {orderData.packageName}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-zinc-400">Số tiền thanh toán:</span>
            <span className="font-mono font-bold text-emerald-400 text-sm tabular-nums">
              {formatVND(orderData.amount)}
            </span>
          </div>
        </div>

        {orderData.checkoutUrl ? (
          <a
            href={orderData.checkoutUrl}
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
          >
            <span>Mở cổng thanh toán VietQR PayOS</span>
            <ExternalLink className="w-4 h-4" />
          </a>
        ) : (
          <div className="space-y-2">
            <p className="text-xs text-amber-400 text-center">
              Liên kết thanh toán đã hết hạn. Vui lòng đặt lại gói mới.
            </p>
            <Link
              href="/goi-tap"
              className="w-full py-2.5 px-4 rounded-xl bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.04] text-white font-medium text-xs flex items-center justify-center gap-1.5"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Đặt mua lại gói</span>
            </Link>
          </div>
        )}

        <div className="text-center pt-1">
          <Link
            href="/lich-su-giao-dich"
            className="text-xs text-zinc-500 hover:text-zinc-300 transition-colors"
          >
            ← Quay lại lịch sử giao dịch
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCheckoutPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      }
    >
      <PaymentCheckoutContent />
    </Suspense>
  );
}
