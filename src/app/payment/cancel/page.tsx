"use client";

import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Suspense, useEffect } from "react";
import {
  XCircle,
  ArrowLeft,
  RotateCcw,
  Phone,
  HelpCircle,
  Loader2,
} from "lucide-react";

function PaymentCancelContent() {
  const searchParams = useSearchParams();
  const orderCode = searchParams.get("orderCode");

  // Tự động đồng bộ trạng thái đơn hàng bị hủy về Backend
  useEffect(() => {
    if (!orderCode) return;
    let isMounted = true;
    fetch(`/api/payments/status/${orderCode}`, { cache: "no-store" })
      .then(async (res) => {
        if (!isMounted) return;
        if (!res.ok) {
          console.warn("Không thể đồng bộ trạng thái đơn hủy:", res.status);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn("Lỗi khi đồng bộ trạng thái đơn hủy:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [orderCode]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 sm:p-9 shadow-2xl relative overflow-hidden space-y-7">
        <div className="text-center space-y-3">
          <div className="w-18 h-18 rounded-full bg-rose-500/10 border border-rose-500/30 text-rose-400 flex items-center justify-center mx-auto shadow-lg shadow-rose-500/10 p-4">
            <XCircle className="w-12 h-12" />
          </div>
          <h1 className="text-2xl font-black text-white">Thanh Toán Chưa Hoàn Tất</h1>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            Giao dịch mua gói thẻ hội viên đã bị hủy hoặc chưa nhận được phản hồi thanh toán từ ngân hàng.
          </p>
        </div>

        {orderCode && (
          <div className="bg-[#070b13] p-3.5 rounded-xl border border-zinc-800 text-xs flex justify-between items-center">
            <span className="text-zinc-400">Mã đơn hàng:</span>
            <span className="font-mono font-bold text-zinc-200">INV-{orderCode}</span>
          </div>
        )}

        <div className="space-y-2.5 text-xs text-zinc-400 bg-zinc-900/40 p-4 rounded-2xl border border-zinc-800/80">
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <span>Tài khoản của bạn chưa bị trừ tiền cho đơn hàng này.</span>
          </div>
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <span>Bạn có thể chọn lại gói thẻ hội viên phù hợp hoặc thử phương thức khác.</span>
          </div>
        </div>

        <div className="space-y-3 pt-2">
          <Link
            href="/goi-tap"
            className="w-full py-3.5 px-4 rounded-xl bg-emerald-500 text-zinc-950 font-black text-xs hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Xem lại danh sách gói tập</span>
          </Link>

          <Link
            href="/"
            className="w-full py-3.5 px-4 rounded-xl border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800/60 font-bold text-xs transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay về trang chủ</span>
          </Link>
        </div>

        <div className="pt-2 border-t border-zinc-800/80 flex items-center justify-center gap-2 text-xs text-zinc-400">
          <Phone className="w-3.5 h-3.5 text-emerald-400" />
          <span>Hỗ trợ kỹ thuật: <strong className="text-white">1900 8888</strong></span>
        </div>
      </div>
    </div>
  );
}

export default function PaymentCancelPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
