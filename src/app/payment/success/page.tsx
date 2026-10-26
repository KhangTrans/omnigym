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
          throw new Error("Không thể tải thông tin đơn hàng");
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
        <p className="text-zinc-400 text-sm">Đang xác nhận kết quả thanh toán từ cổng PayOS...</p>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4 py-12">
      <div className="max-w-xl w-full bg-[#111622] border border-white/[0.07] rounded-2xl p-6 sm:p-9 shadow-2xl relative space-y-7">
        {/* Header thành công */}
        <div className="text-center space-y-2.5 relative">
          <div className="w-16 h-16 rounded-2xl bg-white/[0.04] border border-white/[0.08] text-emerald-400 flex items-center justify-center mx-auto shadow-sm">
            <CheckCircle2 className="w-8 h-8" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Thanh toán thành công
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed">
            Hợp đồng thẻ hội viên của bạn đã được kích hoạt thành công trên hệ thống OmniGym.
          </p>
        </div>

        {/* Thông tin hóa đơn & Gói tập */}
        <div className="bg-[#090d14] border border-white/[0.08] rounded-xl p-5 space-y-3.5">
          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-zinc-500" />
              Mã giao dịch / Hóa đơn:
            </span>
            <span className="font-mono font-medium text-white tabular-nums">
              {orderData?.invoiceCode || (orderCode ? `INV-${orderCode}` : "N/A")}
            </span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              {orderData?.packageType === "PT" ? "Gói HLV:" : "Gói thẻ hội viên:"}
            </span>
            <span className="font-semibold text-emerald-400 text-right">
              {orderData?.packageName || "Gói dịch vụ OmniGym"}
            </span>
          </div>

          {orderData?.packageType === "PT" && (
            <>
              {orderData?.trainerName && (
                <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    Huấn luyện viên phụ trách:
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
                    Số buổi tập:
                  </span>
                  <span className="font-semibold text-emerald-400 font-mono tabular-nums">
                    {orderData.totalSessions} buổi kèm 1:1
                  </span>
                </div>
              )}
            </>
          )}

          {orderData?.amount && (
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.06] text-xs">
              <span className="text-zinc-400">Số tiền đã thanh toán:</span>
              <span className="font-bold text-white text-base tabular-nums">
                {formatVND(orderData.amount)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="text-[10px] text-zinc-400 font-medium mb-1">
                Kích hoạt từ
              </div>
              <div className="font-medium text-white flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                {formatDate(orderData?.startDate || new Date().toISOString())}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-white/[0.02] border border-white/[0.06]">
              <div className="text-[10px] text-zinc-400 font-medium mb-1">
                Có hạn đến
              </div>
              <div className="font-medium text-white flex items-center gap-1.5 tabular-nums">
                <Calendar className="w-3.5 h-3.5 text-rose-400" />
                {formatDate(orderData?.endDate)}
              </div>
            </div>
          </div>
        </div>

        {/* KHỐI HÀNH ĐỘNG TIẾP THEO: KHẢO SÁT THỂ TRẠNG BAN ĐẦU */}
        {!hasCompletedAssessment && !checkingAssessment && (
          <div className="p-5 rounded-2xl bg-[#090d14] border border-white/[0.08] space-y-3.5">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <HeartPulse className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-emerald-400 text-[10px] font-medium">
                  <span>Bước tiếp theo quan trọng</span>
                </div>
                <h3 className="text-sm font-semibold text-white">
                  Thiết lập hồ sơ thể trạng để bắt đầu đặt lịch tập cùng HLV
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Để Huấn luyện viên nắm rõ tiền sử bệnh lý, chấn thương xương khớp và mục tiêu hình thể của bạn nhằm thiết kế giáo án an toàn và phù hợp nhất, vui lòng hoàn tất bài khảo sát thể trạng ngắn.
                </p>
              </div>
            </div>

            <div className="pt-1">
              <Link
                href="/khao-sat-suc-khoe?returnUrl=/profile?tab=availability"
                className="w-full py-2.5 px-4 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Làm khảo sát thể trạng ngay (khoảng 2 phút)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Cam kết quyền lợi */}
        <div className="p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.06] text-xs text-zinc-300 flex items-start gap-2.5">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed text-[11px] text-zinc-400">
            Bạn có thể xuất trình mã QR cá nhân tại quầy lễ tân chi nhánh để điểm danh vào phòng tập ngay hôm nay!
          </span>
        </div>

        {/* Nút điều hướng */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
          <Link
            href="/dashboard"
            className="py-2.5 px-4 rounded-xl bg-zinc-100 text-zinc-950 font-semibold text-xs hover:bg-white transition-all flex items-center justify-center gap-2 shadow-xs"
          >
            <span>Vào Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/profile"
            className="py-2.5 px-4 rounded-xl border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white hover:bg-white/[0.04] font-medium text-xs transition-all flex items-center justify-center gap-2"
          >
            <User className="w-4 h-4 text-zinc-400" />
            <span>Quản lý thẻ tập</span>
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
