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
            <div className="h-64 bg-[#111622] rounded-xl border border-white/[0.08]" />
            <div className="h-48 bg-[#111622] rounded-xl border border-white/[0.08]" />
            <div className="h-48 bg-[#111622] rounded-xl border border-white/[0.08]" />
          </div>
          <div className="h-96 bg-[#111622] rounded-xl border border-white/[0.08]" />
        </div>
      </div>
    );
  }

  // 2. Trạng thái Không tìm thấy
  if (isNotFound) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-sm">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white">Gói tập không tồn tại hoặc đã ngừng phát hành</h2>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            Gói dịch vụ bạn đang tìm kiếm có thể đã kết thúc thời gian mở bán hoặc đường dẫn không chính xác.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/goi-tap"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-all shadow-xs"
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
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto shadow-sm">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white">Đã xảy ra sự cố khi tải dữ liệu</h2>
          <p className="text-xs text-zinc-400">{error || "Không thể truy xuất thông tin gói tập."}</p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={fetchPackageDetail}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-xs hover:bg-emerald-400 transition-all cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Thử lại</span>
          </button>
          <Link
            href="/goi-tap"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 font-medium text-xs hover:text-white transition-all"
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
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* CỘT TRÁI: THÔNG TIN CHI TIẾT, ĐẶC QUYỀN & CHÍNH SÁCH */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="relative rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-5 overflow-hidden">
            <div className="relative space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {isPT ? (
                  <>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                      Gói luyện tập PT 1-kèm-1
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 tabular-nums">
                      {pkg.totalSessions} buổi tập
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide uppercase bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
                      {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <BadgeCheck className="w-3.5 h-3.5" /> Thẻ hội viên chính thức
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide uppercase bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
                      {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                    </span>
                  </>
                )}
              </div>

              <div>
                <h1 className="text-xl md:text-2xl font-semibold text-white tracking-tight leading-snug">
                  {pkg.name}
                </h1>
                {pkg.description && (
                  <p className="text-xs text-zinc-400 mt-2 leading-relaxed">
                    {pkg.description}
                  </p>
                )}
              </div>

              {/* Thông số nhanh 4 thẻ */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/[0.06]">
                <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Thời hạn</span>
                  </div>
                  <div className="text-xs font-semibold text-white tabular-nums">
                    {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Số buổi tập" : "Số buổi"}</span>
                  </div>
                  <div className="text-xs font-semibold text-white tabular-nums">
                    {isPT ? `${pkg.totalSessions} buổi 1-1` : "Không giới hạn"}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Hình thức" : "Giờ mở cửa"}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">
                    {isPT ? "Kèm riêng 1-1" : "05:30 - 22:00"}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Đặt lịch hẹn" : "Điểm danh"}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">
                    {isPT ? "Linh hoạt theo HLV" : "FaceID & QR"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Khối Đặc Quyền Luyện Tập / Hội Viên (100% từ Database) */}
          {rawBenefits.length > 0 && (
            <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {isPT
                      ? "Đặc quyền luyện tập cùng HLV cá nhân"
                      : "Đặc quyền hội viên"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {isPT
                      ? "Giáo án và sự đồng hành chuyên sâu trong suốt quá trình tập luyện"
                      : "Trải nghiệm tiện nghi theo cấu hình quyền lợi của gói"}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                {rawBenefits.map((benefit, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs text-zinc-300 leading-relaxed"
                  >
                    <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                    <span>{benefit}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Khối Cơ sở vật chất & Phân khu tập luyện (100% từ Database) */}
          {rawPrivileges.length > 0 && (
            <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Dumbbell className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Không gian & Phân khu áp dụng</h2>
                  <p className="text-xs text-zinc-400">Khu vực trang thiết bị tập luyện áp dụng cho gói dịch vụ này</p>
                </div>
              </div>

              <div className="space-y-2 pt-1">
                {rawPrivileges.map((facility, idx) => (
                  <div
                    key={idx}
                    className="flex items-start gap-3 p-3 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs text-zinc-300"
                  >
                    <div className="w-5 h-5 rounded-md flex items-center justify-center shrink-0 mt-0.5 text-[10px] font-medium bg-emerald-500/10 text-emerald-400">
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
            <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {isPT ? "Chính sách & Quy định luyện tập PT" : "Chính sách & Quy định sử dụng"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Minh bạch điều khoản để đảm bảo quyền lợi tốt nhất cho học viên
                  </p>
                </div>
              </div>

              <div className="space-y-2.5 pt-1">
                {pkg.termsAndPolicies.map((policy, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1"
                  >
                    <h3 className="text-xs font-semibold flex items-center gap-1.5 text-emerald-400">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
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
        <div className="lg:col-span-1 lg:sticky lg:top-24 space-y-4">
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-5">
            <div className="space-y-1 pb-3 border-b border-white/[0.06]">
              <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-400">
                {isPT ? "Bảng giá dịch vụ PT kèm 1:1" : "Bảng giá niêm yết"}
              </div>
              <div className="text-base font-semibold text-white leading-snug">{pkg.name}</div>
            </div>

            <div className="space-y-3">
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xs font-medium text-zinc-300">Tổng thanh toán:</span>
                <div className="text-right">
                  <div className="text-2xl font-semibold text-white tabular-nums">{formatVND(pkg.price)}</div>
                  <div className="text-[10px] text-zinc-500">Đã bao gồm toàn bộ dịch vụ niêm yết</div>
                </div>
              </div>

              {isPT && pkg.totalSessions > 0 && (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs">
                  <span className="text-zinc-400">Đơn giá tương đương:</span>
                  <span className="font-medium text-emerald-400 tabular-nums">
                    {formatVND(Math.round(pkg.price / pkg.totalSessions))}/buổi
                  </span>
                </div>
              )}
            </div>

            {isPT && designatedTrainer && (
              <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-emerald-400">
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
                <div className="text-sm font-semibold text-white">{designatedTrainer.fullName}</div>
              </div>
            )}

            {activePackageLimitReached && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2 leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  Bạn đang sở hữu tối đa 2 gói {isPT ? "tập PT" : "thẻ hội viên"} còn hiệu lực (bao gồm 1 gói đang sử dụng và 1 gói gia hạn nối tiếp theo quy định BR-025). Vui lòng hoàn thành các gói hiện tại trước khi mua thêm.
                </span>
              </div>
            )}

            <button
              onClick={handleActionClick}
              disabled={activePackageLimitReached}
              className={`w-full py-3 rounded-lg font-semibold text-xs tracking-wide transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer ${
                activePackageLimitReached
                  ? "opacity-50 cursor-not-allowed bg-zinc-800 text-zinc-400 border border-zinc-700"
                  : "bg-zinc-100 hover:bg-white text-zinc-950"
              }`}
            >
              <span>
                {activePackageLimitReached
                  ? "Đã đạt giới hạn tối đa 2 gói"
                  : isPT && !trainerId
                    ? "Chọn HLV & Đăng ký"
                    : isPT
                      ? "Đăng ký gói PT ngay"
                      : "Đăng ký mua gói ngay"}
              </span>
              {!activePackageLimitReached && <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="space-y-2 pt-2 border-t border-white/[0.06] text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span>
                  {isPT
                    ? "Kích hoạt hợp đồng từ buổi tập đầu tiên"
                    : "Kích hoạt tự động khi điểm danh lần đầu"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span>
                  {isPT
                    ? "Hỗ trợ bảo lưu số buổi linh hoạt đến 30 ngày"
                    : "Hỗ trợ bảo lưu linh hoạt theo kỳ hạn"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span>Thanh toán bảo mật trực tuyến qua PayOS & VNPay</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08] flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-white">Cần tư vấn trực tiếp?</div>
                <div className="text-[11px] text-zinc-400">
                  Hotline lễ tân: <strong className="text-emerald-400 tabular-nums">1900 8888</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL MUA GÓI TẬP */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl max-w-md w-full p-5 sm:p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-semibold text-white">
                {isPT ? "Xác nhận đăng ký gói PT 1-kèm-1" : "Xác nhận đăng ký gói tập"}
              </h3>
              <button
                onClick={() => {
                  if (!isCheckingOut) setShowCheckoutModal(false);
                }}
                disabled={isCheckingOut}
                className="text-zinc-500 hover:text-white text-base font-bold disabled:opacity-50 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-2.5 bg-[#090d14] p-3.5 rounded-lg border border-white/[0.08]">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Gói đăng ký:</span>
                <span className="font-semibold text-white text-right">{pkg.name}</span>
              </div>
              {isPT && (
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Số buổi tập kèm:</span>
                  <span className="font-medium text-emerald-400 tabular-nums">{pkg.totalSessions} buổi kèm 1-1</span>
                </div>
              )}
              {trainerId && (
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Huấn luyện viên:</span>
                  <span className="font-medium text-emerald-400">Kèm riêng theo chỉ định</span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Thời hạn sử dụng:</span>
                <span className="font-medium text-emerald-400">
                  {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                </span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-white/[0.06]">
                <span className="text-zinc-300 font-medium">Thành tiền:</span>
                <span className="font-semibold text-white tabular-nums text-sm">{formatVND(pkg.price)}</span>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <div className="p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-xs leading-relaxed text-emerald-300">
                Thanh toán trực tuyến quét mã VietQR tự động qua cổng <strong>PayOS</strong>. Gói tập sẽ được kích hoạt ngay khi giao dịch hoàn tất.
              </div>

              {isPT && (
                <div className="p-3 rounded-lg border border-amber-500/25 bg-amber-500/5 text-[11px] text-amber-300/90 leading-relaxed flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Lưu ý an toàn thể chất:</strong> Sau khi thanh toán, bạn cần hoàn tất bản khảo sát thể trạng (khoảng 2 phút) để Huấn luyện viên nắm rõ tiền sử chấn thương và kích hoạt quyền đặt lịch tập luyện.
                  </span>
                </div>
              )}
            </div>

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => setShowCheckoutModal(false)}
                disabled={isCheckingOut}
                className="flex-1 py-2.5 rounded-lg border border-white/[0.08] text-xs font-medium text-zinc-400 hover:text-white hover:bg-white/[0.04] transition-all disabled:opacity-50 cursor-pointer"
              >
                Đóng
              </button>
              <button
                onClick={handleProceedToPayment}
                disabled={isCheckingOut}
                className="flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-2 bg-zinc-100 hover:bg-white text-zinc-950 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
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
