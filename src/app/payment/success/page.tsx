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
      <div className="max-w-xl w-full bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 sm:p-10 shadow-2xl relative overflow-hidden space-y-8">
        {/* Glow hiệu ứng nền */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-emerald-500/10 blur-[100px] pointer-events-none rounded-full" />

        {/* Header thành công */}
        <div className="text-center space-y-3 relative">
          <div className="w-20 h-20 rounded-full bg-emerald-500/20 border-2 border-emerald-500/40 text-emerald-400 flex items-center justify-center mx-auto shadow-xl shadow-emerald-500/20 animate-in zoom-in-75 duration-300">
            <CheckCircle2 className="w-10 h-10" />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Thanh Toán Thành Công!
          </h1>
          <p className="text-zinc-400 text-xs sm:text-sm max-w-sm mx-auto leading-relaxed">
            Hợp đồng thẻ hội viên của bạn đã được kích hoạt thành công trên hệ thống OmniGym.
          </p>
        </div>

        {/* Thông tin hóa đơn & Gói tập */}
        <div className="bg-[#070b13]/80 border border-zinc-800/80 rounded-2xl p-5 space-y-4 shadow-inner">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-xs">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Receipt className="w-3.5 h-3.5 text-zinc-500" />
              Mã giao dịch / Hóa đơn:
            </span>
            <span className="font-mono font-bold text-white">
              {orderData?.invoiceCode || (orderCode ? `INV-${orderCode}` : "N/A")}
            </span>
          </div>

          <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-xs">
            <span className="text-zinc-400 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              {orderData?.packageType === "PT" ? "Gói Huấn luyện viên:" : "Gói thẻ hội viên:"}
            </span>
            <span className="font-bold text-emerald-400 text-right">
              {orderData?.packageName || "Gói dịch vụ OmniGym"}
            </span>
          </div>

          {orderData?.packageType === "PT" && (
            <>
              {orderData?.trainerName && (
                <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-xs">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5 text-blue-400" />
                    Huấn luyện viên phụ trách:
                  </span>
                  <span className="font-bold text-white text-right">
                    {orderData.trainerName}
                  </span>
                </div>
              )}
              {orderData?.totalSessions && (
                <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-xs">
                  <span className="text-zinc-400 flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                    Số buổi tập được cấp:
                  </span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {orderData.totalSessions} buổi kèm riêng 1:1
                  </span>
                </div>
              )}
            </>
          )}

          {orderData?.amount && (
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800 text-xs">
              <span className="text-zinc-400">Số tiền đã thanh toán:</span>
              <span className="font-mono font-black text-white text-base">
                {formatVND(orderData.amount)}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">
                Kích hoạt từ
              </div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                {formatDate(orderData?.startDate || new Date().toISOString())}
              </div>
            </div>
            <div className="p-3 rounded-xl bg-zinc-900/60 border border-zinc-800">
              <div className="text-[10px] text-zinc-500 uppercase tracking-wider mb-1">
                Có hạn đến
              </div>
              <div className="font-bold text-white flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-rose-400" />
                {formatDate(orderData?.endDate)}
              </div>
            </div>
          </div>
        </div>

        {/* KHỐI HÀNH ĐỘNG TIẾP THEO: KHẢO SÁT THỂ TRẠNG BAN ĐẦU */}
        {!hasCompletedAssessment && !checkingAssessment && (
          <div className="p-5 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-[#0c1424] to-[#070b13] border-2 border-emerald-500/40 space-y-3.5 shadow-xl animate-in fade-in zoom-in-95 duration-300">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                <HeartPulse className="w-5 h-5 animate-pulse" />
              </div>
              <div className="space-y-1">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                  <span>Bước tiếp theo quan trọng</span>
                </div>
                <h3 className="text-sm sm:text-base font-black text-white">
                  Thiết lập hồ sơ thể trạng để bắt đầu đặt lịch tập cùng HLV
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed">
                  Để Huấn luyện viên nắm rõ tiền sử bệnh lý, chấn thương xương khớp và mục tiêu hình thể của bạn nhằm thiết kế giáo án an toàn và phù hợp nhất, vui lòng hoàn tất bài khảo sát thể trạng ngắn.
                </p>
              </div>
            </div>

            <div className="pt-1">
              <Link
                href="/khao-sat-suc-khoe?returnUrl=/profile?tab=availability"
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/25 cursor-pointer"
              >
                <span>Làm khảo sát thể trạng ngay (Khoảng 2 phút)</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* Cam kết quyền lợi */}
        <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300 flex items-start gap-3">
          <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed">
            Bạn có thể xuất trình mã QR cá nhân tại quầy lễ tân chi nhánh để điểm danh vào phòng tập ngay hôm nay!
          </span>
        </div>

        {/* Nút điều hướng */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          <Link
            href="/dashboard"
            className="py-3.5 px-4 rounded-xl bg-emerald-500 text-zinc-950 font-black text-xs hover:bg-emerald-600 transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
          >
            <span>Vào Dashboard</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/profile"
            className="py-3.5 px-4 rounded-xl border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800/60 font-bold text-xs transition-all flex items-center justify-center gap-2"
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
