"use client";

import { useEffect, useState, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  CheckCircle2,
  Calendar,
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Receipt,
  Loader2,
  User,
  Dumbbell,
  HeartPulse,
} from "lucide-react";

interface OrderStatusData {
  orderCode: number;
  status: string;
  invoiceCode: string;
  amount: number;
  packageName: string;
  packageType?: string;
  totalSessions?: number;
  trainerName?: string | null;
  startDate?: string;
  endDate?: string;
  paymentTime?: string;
}

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const orderCode = searchParams.get("orderCode");

  const [orderData, setOrderData] = useState<OrderStatusData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Trạng thái khảo sát thể trạng của hội viên
  const [hasCompletedAssessment, setHasCompletedAssessment] = useState<boolean>(true);
  const [checkingAssessment, setCheckingAssessment] = useState<boolean>(true);

  // Kiểm tra trạng thái khảo sát sức khỏe của hội viên
  useEffect(() => {
    let isMounted = true;

    async function checkAssessmentStatus() {
      try {
        const res = await fetch("/api/customers/me/assessment", {
          cache: "no-store",
        });
        if (res.ok) {
          const json = await res.json();
          if (isMounted && json?.data) {
            setHasCompletedAssessment(Boolean(json.data.isCompleted));
          }
        }
      } catch {
        // Fallback
      } finally {
        if (isMounted) setCheckingAssessment(false);
      }
    }

    checkAssessmentStatus();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    if (!orderCode) return;

    let isMounted = true;
    fetch(`/api/payments/status/${orderCode}`, { cache: "no-store" })
      .then(async (res) => {
        if (!isMounted) return;
        if (!res.ok) {
          throw new Error("Unable to load order details");
        }
        const json = await res.json();
        if (isMounted) {
          setOrderData(json.data);
        }
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Lỗi khi kiểm tra trạng thái đơn:", msg);
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [orderCode]);

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "N/A";
    return new Date(dateStr).toLocaleDateString("vi-VN", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    });
  };

  if (loading) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center space-y-4">
        <Loader2 className="w-10 h-10 text-emerald-400 animate-spin" />
        <p className="text-zinc-400 text-sm">Verifying payment status from gateway...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full bg-[#111622] border border-white/[0.07] rounded-2xl p-6 sm:p-9 shadow-2xl relative space-y-7">
        {/* Success Header */}
        <div className="text-center space-y-2.5 relative">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Payment Successful
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed">
            Your membership contract has been successfully activated on OmniGym.
          </p>
        </div>

        {/* Invoice & Package details */}
        <div className="bg-[#090d14] border border-white/[0.08] rounded-xl p-5 space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-zinc-500" />
              Transaction / Invoice Code:
            </span>
            <span className="font-mono font-medium text-white tabular-nums">
              {orderData?.invoiceCode || (orderCode ? `INV-${orderCode}` : "N/A")}
            </span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              {orderData?.packageType === "PT" ? "1-on-1 PT Package:" : "Membership Package:"}
            </span>
            <span className="font-semibold text-emerald-400 text-right">
              {orderData?.packageName || "OmniGym Service Package"}
            </span>
          </div>

          {orderData?.packageType === "PT" && (
            <>
              {orderData?.trainerName && (
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    Assigned Trainer:
                  </span>
                  <span className="font-medium text-white text-right">
                    {orderData.trainerName}
                  </span>
                </div>
              )}
              {orderData?.totalSessions && (
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                    Total Sessions:
                  </span>
                  <span className="font-semibold text-emerald-400 font-mono tabular-nums">
                    {orderData.totalSessions} 1-on-1 sessions
                  </span>
                </div>
              )}
            </>
          )}

          {orderData?.amount && (
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
              <span className="text-zinc-400">Total Paid Amount:</span>
              <span className="font-bold text-white text-base tabular-nums">
                {formatVND(orderData.amount)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="text-[10px] text-zinc-400 font-medium mb-1">
                Active From
              </div>
              <div className="font-medium text-white flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                {formatDate(orderData?.startDate || new Date().toISOString())}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="text-[10px] text-zinc-400 font-medium mb-1">
                Expires On
              </div>
              <div className="font-medium text-white flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-rose-400" />
                {formatDate(orderData?.endDate)}
              </div>
            </div>
          </div>
        </div>

        {/* Action: Initial Health Assessment */}
        {!hasCompletedAssessment && !checkingAssessment && (
          <div className="p-5 rounded-2xl bg-[#090d14] border border-white/[0.08] space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <HeartPulse className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-emerald-400 text-[10px] font-medium">
                  <span>Important Next Step</span>
                </div>
                <h3 className="text-sm font-semibold text-white">
                  Complete your health profile to book PT training sessions
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Help your Personal Trainer understand your medical history, injuries, and fitness goals to design a safe, effective, and tailored workout plan.
                </p>
              </div>
            </div>

            <div className="pt-1">
              <Link
                href="/health-assessment?returnUrl=/profile?tab=availability"
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Take Health Assessment Now (~2 mins)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Benefits notice */}
        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-zinc-300 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed text-[11px] text-zinc-400">
            You can present your personal QR code at any branch front desk to check in starting today!
          </span>
        </div>

        {/* Navigation buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <Link
            href="/dashboard"
            className="py-2.5 px-4 rounded-xl bg-zinc-100 text-zinc-950 font-semibold text-xs hover:bg-white transition-all flex items-center justify-center gap-2 shadow-xs"
          >
            <span>Go to Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/profile"
            className="py-2.5 px-4 rounded-xl border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white hover:bg-white/[0.04] font-medium text-xs transition-all flex items-center justify-center gap-2"
          >
            <User className="w-4 h-4 text-zinc-400" />
            <span>Manage Memberships</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function PaymentSuccessPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[70vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}
