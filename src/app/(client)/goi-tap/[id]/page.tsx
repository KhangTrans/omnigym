"use client";

import { useEffect, useState, use, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import SelectTrainerModal from "@/components/client/packages/SelectTrainerModal";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import {
  ArrowLeft,
  ArrowRight,
  Clock,
  Sparkles,
  Calendar,
  AlertCircle,
  RefreshCw,
  Phone,
  CheckCircle2,
  Dumbbell,
  ChevronRight,
  HelpCircle,
  BadgeCheck,
  UserCheck,
  Loader2,
  ShieldCheck,
} from "lucide-react";

interface PolicyItem {
  title: string;
  content: string;
}

/**
 * Model chi tiết gói tập lấy 100% từ Database do Admin quản trị
 */
interface PackageDetail {
  id: string;
  name: string;
  type: "MEMBERSHIP" | "PT";
  price: number;
  durationDays: number;
  totalSessions: number;
  isActive: boolean;
  trainerTier?: string;
  durationDisplay?: string;
  description?: string;
  benefits?: string[];
  facilityPrivileges?: string[];
  termsAndPolicies?: PolicyItem[];
}

/**
 * Giao diện hiển thị chi tiết gói tập (PackageDetailPage - Hỗ trợ cả Membership & PT)
 */
function PackageDetailContent({
  packageId,
}: {
  packageId: string;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const trainerId = searchParams.get("trainerId");
  const { isSignedIn } = useAuth();

  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [showSelectTrainerModal, setShowSelectTrainerModal] = useState(false);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [designatedTrainer, setDesignatedTrainer] = useState<{ id: string; fullName: string; trainerTier?: string } | null>(null);
  const [activePackageLimitReached, setActivePackageLimitReached] = useState(false);

  useEffect(() => {
    if (!isSignedIn || !pkg) return;
    api
      .get<{ data: any[] }>("/api/payments/my-purchased-packages")
      .then((res) => {
        const list = res?.data || [];
        const now = new Date();
        const activeCount = list.filter((cp) => {
          if (cp.status !== "ACTIVE") return false;
          if (new Date(cp.end_date) < now) return false;
          if (pkg.type === "PT") {
            return cp.packages?.type === "PT" && cp.remaining_sessions > 0;
          } else {
            return cp.packages?.type === "MEMBERSHIP";
          }
        }).length;
        setActivePackageLimitReached(activeCount >= 2);
      })
      .catch(() => {});
  }, [isSignedIn, pkg]);

  useEffect(() => {
    if (trainerId) {
      fetch(`/api/trainers/${trainerId}`)
        .then((res) => (res.ok ? res.json() : null))
        .then((data) => {
          if (data) setDesignatedTrainer(data);
        })
        .catch(() => {});
    } else {
      setDesignatedTrainer(null);
    }
  }, [trainerId]);

  const fetchPackageDetail = async () => {
    setLoading(true);
    setError(null);
    setIsNotFound(false);

    try {
      const res = await fetch(`/api/packages/${packageId}`, {
        cache: "no-store",
      });

      if (res.status === 404) {
        setIsNotFound(true);
        setPkg(null);
        return;
      }

      if (!res.ok) {
        throw new Error(`Máy chủ phản hồi mã lỗi ${res.status}`);
      }

      const data: PackageDetail = await res.json();
      setPkg(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi";
      console.error("Lỗi khi tải thông tin gói tập:", message);
      setError("Không thể tải thông tin chi tiết gói tập từ máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const mainEl = document.querySelector("main");
    if (mainEl) {
      mainEl.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  };

  useEffect(() => {
    scrollToTop();
    if (packageId) {
      fetchPackageDetail();
    }
  }, [packageId]);

  useEffect(() => {
    if (!loading) {
      scrollToTop();
    }
  }, [loading]);

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const handleActionClick = () => {
    if (pkg?.type === "PT" && !trainerId) {
      setShowSelectTrainerModal(true);
      return;
    }

    if (!isSignedIn) {
      const redirectUrl = trainerId
        ? `/goi-tap/${packageId}?trainerId=${trainerId}`
        : `/goi-tap/${packageId}`;
      router.push(`/login?redirect=${encodeURIComponent(redirectUrl)}`);
    } else {
      setCheckoutError(null);
      setShowCheckoutModal(true);
    }
  };

  const handleProceedToPayment = async () => {
    if (!isSignedIn) {
      router.push(`/login?redirect=/goi-tap/${packageId}`);
      return;
    }

    setIsCheckingOut(true);
    setCheckoutError(null);

    try {
      const origin = typeof window !== "undefined" ? window.location.origin : "";
      const res = await api.post<{
        statusCode: number;
        message: string;
        data: {
          checkoutUrl: string;
          orderCode: number;
          transactionId: string;
        };
      }>("/api/payments/checkout-membership", {
        packageId,
        trainerId: trainerId || undefined,
        returnUrl: `${origin}/payment/success`,
        cancelUrl: `${origin}/payment/cancel`,
      });

      if (res?.data?.checkoutUrl) {
        window.location.href = res.data.checkoutUrl;
      } else {
        throw new Error(res?.message || "Không thể tạo liên kết thanh toán");
      }
    } catch (err: unknown) {
      console.error("Lỗi khi tiến hành thanh toán:", err);
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi";
      setCheckoutError(
        message ||
          "Đã xảy ra lỗi khi tạo liên kết thanh toán PayOS. Vui lòng thử lại sau."
      );
      setIsCheckingOut(false);
    }
  };

  // 1. Trạng thái Loading (Skeleton)
  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto pb-16 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded w-1/3" />
        <div className="h-10 bg-zinc-800 rounded w-1/4" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-64 bg-[#0d1527] rounded-3xl border border-zinc-800" />
            <div className="h-48 bg-[#0d1527] rounded-3xl border border-zinc-800" />
            <div className="h-48 bg-[#0d1527] rounded-3xl border border-zinc-800" />
          </div>
          <div className="h-96 bg-[#0d1527] rounded-3xl border border-zinc-800" />
        </div>
      </div>
    );
  }

  // 2. Trạng thái Không tìm thấy
  if (isNotFound) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/5">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Gói tập không tồn tại hoặc đã ngừng phát hành</h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Gói dịch vụ bạn đang tìm kiếm có thể đã kết thúc thời gian mở bán hoặc đường dẫn không chính xác.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/goi-tap"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-sm transition-all shadow-lg shadow-emerald-500/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Xem danh mục gói tập đang mở bán</span>
          </Link>
        </div>
      </div>
    );
  }

  // 3. Trạng thái Lỗi kết nối
  if (error || !pkg) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto shadow-lg shadow-red-500/5">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Đã xảy ra sự cố khi tải dữ liệu</h2>
          <p className="text-sm text-zinc-400">{error || "Không thể truy xuất thông tin gói tập."}</p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={fetchPackageDetail}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-sm hover:bg-emerald-600 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Thử lại</span>
          </button>
          <Link
            href="/goi-tap"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-800 bg-[#070b13] text-zinc-300 font-bold text-sm hover:text-white transition-all"
          >
            <span>Quay lại Gói tập</span>
          </Link>
        </div>
      </div>
    );
  }

  const isPT = pkg.type === "PT";
  const isGold = !isPT && pkg.durationDays >= 365;
  const rawBenefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
  const rawPrivileges = Array.isArray(pkg.facilityPrivileges) ? pkg.facilityPrivileges : [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20 text-zinc-300">
      {/* 1. THANH ĐIỀU HƯỚNG BREADCRUMB */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
          <Link href="/" className="hover:text-emerald-400 transition-colors">
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <Link href="/goi-tap" className="hover:text-emerald-400 transition-colors">
            Gói tập
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-200 truncate max-w-xs">{pkg.name}</span>
        </div>

        <Link
          href="/goi-tap"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại danh mục</span>
        </Link>
      </div>

      {/* 2. KHUNG CHI TIẾT CHÍNH (2 CỘT) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* CỘT TRÁI: THÔNG TIN CHI TIẾT, ĐẶC QUYỀN & CHÍNH SÁCH */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div
            className={`relative rounded-3xl border p-6 md:p-8 space-y-6 shadow-2xl overflow-hidden ${
              isPT
                ? "bg-linear-to-b from-[#101c30] via-[#090f1d] to-[#070b13] border-emerald-500/40 ring-1 ring-emerald-500/20"
                : isGold
                  ? "bg-linear-to-b from-[#101c30] via-[#090f1d] to-[#070b13] border-emerald-500/40 ring-1 ring-emerald-500/20"
                  : "bg-linear-to-b from-[#0d1527] to-[#070b13] border-[#1a2438]"
            }`}
          >
            {/* Background Glow */}
            <div
              className={`absolute top-0 right-0 w-80 h-80 rounded-full blur-3xl pointer-events-none ${
                isPT ? "bg-emerald-500/10" : "bg-emerald-500/5"
              }`}
            />

            <div className="relative space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                {isPT ? (
                  <>
                    <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Gói Luyện Tập PT 1-kèm-1
                    </span>
                    <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wide uppercase bg-emerald-500/15 text-emerald-300 border border-emerald-500/30">
                      {pkg.totalSessions} Buổi Tập
                    </span>
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-zinc-800/80 text-zinc-300 border border-zinc-700/50">
                      {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <BadgeCheck className="w-3.5 h-3.5" /> Thẻ Hội Viên Chính Thức
                    </span>
                    <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-zinc-800/80 text-zinc-300 border border-zinc-700/50">
                      {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                    </span>
                  </>
                )}
              </div>

              <div>
                <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
                  {pkg.name}
                </h1>
                {pkg.description && (
                  <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                    {pkg.description}
                  </p>
                )}
              </div>

              {/* Thông số nhanh 4 thẻ */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-zinc-800/80">
                <div className="p-3.5 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    <Clock className={`w-3.5 h-3.5 ${isPT ? "text-emerald-400" : "text-emerald-400"}`} />
                    <span>Thời hạn</span>
                  </div>
                  <div className="text-sm font-black text-white">
                    {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Số buổi tập" : "Số buổi"}</span>
                  </div>
                  <div className="text-sm font-black text-white">
                    {isPT ? `${pkg.totalSessions} buổi 1-1` : "Không giới hạn"}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Hình thức" : "Giờ mở cửa"}</span>
                  </div>
                  <div className="text-sm font-black text-white">
                    {isPT ? "Kèm riêng 1-1" : "05:30 - 22:00"}
                  </div>
                </div>

                <div className="p-3.5 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Đặt lịch hẹn" : "Điểm danh"}</span>
                  </div>
                  <div className="text-sm font-black text-white">
                    {isPT ? "Linh hoạt theo HLV" : "FaceID & QR"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Khối Đặc Quyền Luyện Tập / Hội Viên (100% từ Database) */}
          {rawBenefits.length > 0 && (
            <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isPT
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                  }`}
                >
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">
                    {isPT
                      ? "Đặc Quyền Luyện Tập Cùng Huấn Luyện Viên Cá Nhân"
                      : "Đặc Quyền Hội Viên Dành Riêng Cho Bạn"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {isPT
                      ? "Giáo án và sự đồng hành chuyên sâu trong suốt quá trình tập luyện"
                      : "Trải nghiệm tiện nghi theo cấu hình quyền lợi của gói"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {rawBenefits.map((benefit, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#070b13]/70 border border-zinc-800/70 text-xs text-zinc-300 leading-relaxed"
                  >
                    <CheckCircle2
                      className={`w-4 h-4 shrink-0 mt-0.5 ${
                        isPT ? "text-emerald-400" : "text-emerald-400"
                      }`}
                    />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Khối Cơ sở vật chất & Phân khu tập luyện (100% từ Database) */}
          {rawPrivileges.length > 0 && (
            <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isPT
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                  }`}
                >
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">Không Gian & Phân Khu Được Phép Vào</h2>
                  <p className="text-xs text-zinc-400">Khu vực trang thiết bị tập luyện áp dụng cho gói dịch vụ này</p>
                </div>
              </div>

              <div className="space-y-2.5 pt-2">
                {rawPrivileges.map((facility, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#070b13]/50 border border-zinc-800/60 text-xs text-zinc-300"
                  >
                    <div
                      className={`w-5 h-5 rounded-lg flex items-center justify-center shrink-0 mt-0.5 font-mono text-[10px] font-bold ${
                        isPT
                          ? "bg-emerald-500/10 text-emerald-400"
                          : "bg-emerald-500/10 text-emerald-400"
                      }`}
                    >
                      {idx + 1}
                    </div>
                    <span className="leading-relaxed">{facility}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Khối Điều khoản & Chính sách */}
          {pkg.termsAndPolicies && pkg.termsAndPolicies.length > 0 && (
            <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl">
              <div className="flex items-center gap-2.5">
                <div
                  className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                    isPT
                      ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                  }`}
                >
                  <HelpCircle className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">
                    {isPT ? "Chính Sách & Quy Định Luyện Tập PT" : "Chính Sách & Quy Định Sử Dụng"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Minh bạch điều khoản để đảm bảo quyền lợi tốt nhất cho học viên
                  </p>
                </div>
              </div>

              <div className="space-y-3 pt-2">
                {pkg.termsAndPolicies.map((policy, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-2xl bg-[#070b13]/60 border border-zinc-800/70 space-y-1.5"
                  >
                    <h3
                      className={`text-xs font-bold flex items-center gap-1.5 ${
                        isPT ? "text-emerald-400" : "text-emerald-400"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          isPT ? "bg-emerald-500" : "bg-emerald-400"
                        }`}
                      />
                      {policy.title}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed pl-3">{policy.content}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* CỘT PHẢI: KHUNG ĐẶT MUA / THANH TOÁN (STICKY PANEL) */}
        <div className="lg:col-span-1 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-7 space-y-6 shadow-2xl">
            <div className="space-y-1 pb-4 border-b border-zinc-800/80">
              <div
                className={`text-[10px] font-bold uppercase tracking-wider ${
                  isPT ? "text-emerald-400" : "text-emerald-400"
                }`}
              >
                {isPT ? "Bảng giá dịch vụ PT kèm 1-1" : "Bảng giá niêm yết chính thức"}
              </div>
              <div className="text-base font-black text-white leading-tight">{pkg.name}</div>
            </div>

            <div className="space-y-3">
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xs font-bold text-zinc-300">Tổng thanh toán:</span>
                <div className="text-right">
                  <div className="text-2xl font-black text-white font-mono">{formatVND(pkg.price)}</div>
                  <div className="text-[10px] text-zinc-500">Đã bao gồm toàn bộ dịch vụ niêm yết</div>
                </div>
              </div>

              {isPT && pkg.totalSessions > 0 && (
                <div className="flex items-center justify-between p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs">
                  <span className="text-zinc-400">Đơn giá tương đương:</span>
                  <span className="font-mono font-black text-emerald-300">
                    {formatVND(Math.round(pkg.price / pkg.totalSessions))}/buổi
                  </span>
                </div>
              )}
            </div>

            {isPT && designatedTrainer && (
              <div className="p-3.5 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 space-y-1.5">
                <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                  <span className="flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" /> HLV hướng dẫn
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSelectTrainerModal(true)}
                    className="text-zinc-400 hover:text-white underline cursor-pointer"
                  >
                    Đổi HLV
                  </button>
                </div>
                <div className="text-sm font-black text-white">{designatedTrainer.fullName}</div>
              </div>
            )}

            {activePackageLimitReached && (
              <div className="p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2 leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  Bạn đang sở hữu tối đa 2 gói {isPT ? "tập PT" : "thẻ hội viên"} còn hiệu lực (bao gồm 1 gói đang sử dụng và 1 gói gia hạn nối tiếp theo quy định BR-025). Vui lòng hoàn thành các gói hiện tại trước khi mua thêm.
                </span>
              </div>
            )}

            <button
              onClick={handleActionClick}
              disabled={activePackageLimitReached}
              className={`w-full py-4 rounded-2xl font-black text-sm tracking-wide transition-all duration-200 flex items-center justify-center gap-2 shadow-xl ${
                activePackageLimitReached
                  ? "opacity-50 cursor-not-allowed bg-zinc-800 text-zinc-400 border border-zinc-700"
                  : isPT
                    ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20 cursor-pointer active:scale-[0.98]"
                    : isGold
                      ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20 cursor-pointer active:scale-[0.98]"
                      : "bg-emerald-600 hover:bg-emerald-500 text-white shadow-emerald-600/10 cursor-pointer active:scale-[0.98]"
              }`}
            >
              <span>
                {activePackageLimitReached
                  ? "Đã đạt giới hạn tối đa 2 gói"
                  : isPT && !trainerId
                    ? "Chọn Huấn Luyện Viên & Đăng Ký"
                    : isPT
                      ? "Đăng ký gói PT ngay"
                      : "Đăng ký mua gói ngay"}
              </span>
              {!activePackageLimitReached && <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="space-y-2.5 pt-2 border-t border-zinc-800/80 text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${isPT ? "text-emerald-400" : "text-emerald-400"}`}
                />
                <span>
                  {isPT
                    ? "Kích hoạt hợp đồng từ buổi tập đầu tiên"
                    : "Kích hoạt tự động khi điểm danh lần đầu"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${isPT ? "text-emerald-400" : "text-emerald-400"}`}
                />
                <span>
                  {isPT
                    ? "Hỗ trợ bảo lưu số buổi linh hoạt đến 30 ngày"
                    : "Hỗ trợ bảo lưu linh hoạt theo kỳ hạn"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2
                  className={`w-3.5 h-3.5 shrink-0 ${isPT ? "text-emerald-400" : "text-emerald-400"}`}
                />
                <span>Thanh toán bảo mật trực tuyến qua PayOS & VNPay</span>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#070b13] border border-[#17223b] flex items-center gap-3">
              <div
                className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                  isPT
                    ? "bg-emerald-500/10 text-emerald-400"
                    : "bg-emerald-500/10 text-emerald-400"
                }`}
              >
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <div className="text-[11px] font-bold text-white">Cần tư vấn trực tiếp?</div>
                <div className="text-[11px] text-zinc-400">
                  Liên hệ lễ tân phòng gym:{" "}
                  <strong className={isPT ? "text-emerald-400" : "text-emerald-400"}>1900 8888</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL MUA GÓI TẬP (UC-18) */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <h3 className="text-lg font-black text-white">
                {isPT ? "Xác nhận đăng ký gói PT 1-kèm-1" : "Xác nhận đăng ký gói tập"}
              </h3>
              <button
                onClick={() => {
                  if (!isCheckingOut) setShowCheckoutModal(false);
                }}
                disabled={isCheckingOut}
                className="text-zinc-500 hover:text-white text-lg font-bold disabled:opacity-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-3 bg-[#070b13] p-4 rounded-2xl border border-zinc-800/80">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Gói đăng ký:</span>
                <span className="font-bold text-white text-right">{pkg.name}</span>
              </div>
              {isPT && (
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Số buổi tập kèm:</span>
                  <span className="font-bold text-emerald-400">{pkg.totalSessions} buổi kèm 1-1</span>
                </div>
              )}
              {trainerId && (
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Huấn luyện viên:</span>
                  <span className="font-bold text-emerald-400">Kèm riêng theo chỉ định</span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Thời hạn sử dụng:</span>
                <span className={`font-bold ${isPT ? "text-emerald-400" : "text-emerald-400"}`}>
                  {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                </span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-zinc-800">
                <span className="text-zinc-300 font-bold">Thành tiền:</span>
                <span className="font-black text-white font-mono text-base">{formatVND(pkg.price)}</span>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <div
                className={`p-3.5 rounded-xl border text-xs leading-relaxed ${
                  isPT
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                    : "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                }`}
              >
                Thanh toán trực tuyến quét mã VietQR tự động qua cổng <strong>PayOS</strong>. Gói tập sẽ được kích hoạt ngay khi giao dịch hoàn tất.
              </div>

              {isPT && (
                <div className="p-3 rounded-xl border border-amber-500/25 bg-amber-500/5 text-[11px] text-amber-300/90 leading-relaxed flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Lưu ý an toàn thể chất:</strong> Sau khi thanh toán, bạn cần hoàn tất bản khảo sát thể trạng (khoảng 2 phút) để Huấn luyện viên nắm rõ tiền sử chấn thương và kích hoạt quyền đặt lịch tập luyện.
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-3">
              <button
                onClick={() => setShowCheckoutModal(false)}
                disabled={isCheckingOut}
                className="flex-1 py-3 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all disabled:opacity-50 cursor-pointer"
              >
                Đóng
              </button>
              <button
                onClick={handleProceedToPayment}
                disabled={isCheckingOut}
                className={`flex-1 py-3 rounded-xl text-xs font-black transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer ${
                  isPT
                    ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
                    : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
                }`}
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang kết nối...</span>
                  </>
                ) : (
                  <span>Tiến hành thanh toán</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Chọn HLV khi mua gói PT */}
      <SelectTrainerModal
        isOpen={showSelectTrainerModal}
        onClose={() => setShowSelectTrainerModal(false)}
        packageItem={pkg}
        formatVND={formatVND}
      />
    </div>
  );
}

export default function PackageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        </div>
      }
    >
      <PackageDetailContent packageId={resolvedParams.id} />
    </Suspense>
  );
}
