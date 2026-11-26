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
} from "lucide-react";
import { GymLoader } from "@/components/ui/gym-loader";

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
          console.warn("Unable to sync cancelled order status:", res.status);
        }
      })
      .catch((err) => {
        if (!isMounted) return;
        console.warn("Error syncing cancelled order status:", err);
      });

    return () => {
      isMounted = false;
    };
  }, [orderCode]);

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-md w-full bg-[#111622] border border-white/[0.07] rounded-2xl p-6 sm:p-8 shadow-2xl relative space-y-6">
        <div className="text-center space-y-2.5">
          <div className="w-14 h-14 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-rose-400 flex items-center justify-center mx-auto shadow-xs">
            <XCircle className="w-7 h-7" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">Payment Incomplete</h1>
          <p className="text-zinc-400 text-xs sm:text-sm leading-relaxed">
            The membership package payment was cancelled or no response was received from the payment gateway.
          </p>
        </div>

        {orderCode && (
          <div className="bg-[#090d14] p-3 rounded-xl border border-white/[0.08] text-xs flex justify-between items-center">
            <span className="text-zinc-400">Order Code:</span>
            <span className="font-mono font-medium text-zinc-200 tabular-nums">INV-{orderCode}</span>
          </div>
        )}

        <div className="space-y-2 text-xs text-zinc-400 bg-[#090d14] p-4 rounded-xl border border-white/[0.08]">
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <span>Your account has not been charged for this order.</span>
          </div>
          <div className="flex items-start gap-2">
            <HelpCircle className="w-4 h-4 text-zinc-500 shrink-0 mt-0.5" />
            <span>You can choose another membership package or try an alternative payment method.</span>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <Link
            href="/packages"
            className="w-full py-2.5 px-4 rounded-xl bg-zinc-100 text-zinc-950 font-semibold text-xs hover:bg-white transition-all flex items-center justify-center gap-2 shadow-xs"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Review Membership Packages</span>
          </Link>

          <Link
            href="/"
            className="w-full py-2.5 px-4 rounded-xl border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white hover:bg-white/[0.04] font-medium text-xs transition-all flex items-center justify-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Home</span>
          </Link>
        </div>

        <div className="pt-2 border-t border-white/[0.06] flex items-center justify-center gap-2 text-xs text-zinc-400">
          <Phone className="w-3.5 h-3.5 text-zinc-400" />
          <span>Customer Support: <strong className="text-white tabular-nums">1900 8888</strong></span>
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
          <GymLoader size="lg" />
        </div>
      }
    >
      <PaymentCancelContent />
    </Suspense>
  );
}
