"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/AuthProvider";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ShieldCheck,
  Zap,
  Clock,
  Sparkles,
  Calendar,
  CreditCard,
  AlertCircle,
  RefreshCw,
  Phone,
  CheckCircle2,
  TrendingDown,
  Dumbbell,
  ChevronRight,
  HelpCircle,
  BadgeCheck,
} from "lucide-react";

interface PolicyItem {
  title: string;
  content: string;
}

interface PackageDetail {
  id: string;
  name: string;
  type: "MEMBERSHIP" | "PT";
  price: number;
  durationDays: number;
  totalSessions: number;
  isActive: boolean;
  durationDisplay?: string;
  description?: string;
  benefits?: string[];
  facilityPrivileges?: string[];
  termsAndPolicies?: PolicyItem[];
  originalPrice?: number;
  discountPercent?: number;
  savedAmount?: number;
}

export default function PackageDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const packageId = resolvedParams.id;
  const router = useRouter();
  const { isSignedIn, user } = useAuth();

  const [pkg, setPkg] = useState<PackageDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);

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
    } catch (err: any) {
      console.error("Lỗi khi tải thông tin gói tập:", err.message);
      setError("Không thể tải thông tin chi tiết gói thẻ hội viên từ máy chủ.");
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
    if (!isSignedIn) {
      router.push(`/login?redirect=/cua-hang/${packageId}`);
    } else {
      setShowCheckoutModal(true);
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

  // 2. Trạng thái Không tìm thấy (EX-01)
  if (isNotFound) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/5">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Gói thẻ không tồn tại hoặc đã ngừng phát hành</h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Gói thẻ hội viên bạn đang tìm kiếm có thể đã kết thúc thời gian mở bán hoặc đường dẫn không chính xác.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/cua-hang"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-sm transition-all shadow-lg shadow-emerald-500/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Xem danh mục gói tập đang mở bán</span>
          </Link>
        </div>
      </div>
    );
  }

  // 3. Trạng thái Lỗi kết nối (EX-02)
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
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-sm hover:bg-emerald-600 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Thử lại</span>
          </button>
          <Link
            href="/cua-hang"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-800 bg-[#070b13] text-zinc-300 font-bold text-sm hover:text-white transition-all"
          >
            <span>Quay lại Cửa hàng</span>
          </Link>
        </div>
      </div>
    );
  }

  const isGold = pkg.durationDays >= 365;

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20">
      {/* 1. THANH ĐIỀU HƯỚNG BREADCRUMB */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
          <Link href="/" className="hover:text-emerald-400 transition-colors">
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <Link href="/cua-hang" className="hover:text-emerald-400 transition-colors">
            Cửa hàng
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-200 truncate max-w-xs">{pkg.name}</span>
        </div>

        <Link
          href="/cua-hang"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại Cửa hàng</span>
        </Link>
      </div>

      {/* 2. KHUNG CHI TIẾT CHÍNH (2 CỘT) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* CỘT TRÁI: THÔNG TIN CHI TIẾT, ĐẶC QUYỀN & CHÍNH SÁCH */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div
            className={`relative rounded-3xl border p-6 md:p-8 space-y-6 shadow-2xl overflow-hidden ${
              isGold
                ? "bg-linear-to-b from-[#101c30] via-[#090f1d] to-[#070b13] border-emerald-500/40 ring-1 ring-emerald-500/20"
                : "bg-linear-to-b from-[#0d1527] to-[#070b13] border-[#1a2438]"
            }`}
          >
            {/* Background Glow */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

            <div className="relative space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="px-3 py-1 rounded-full text-[11px] font-black tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                  <BadgeCheck className="w-3.5 h-3.5" /> Thẻ Hội Viên Chính Thức
                </span>
                <span className="px-3 py-1 rounded-full text-[11px] font-bold tracking-wide uppercase bg-zinc-800/80 text-zinc-300 border border-zinc-700/50">
                  {pkg.durationDisplay || `${pkg.durationDays} ngày`}
                </span>
                {pkg.discountPercent && pkg.discountPercent > 0 && (
                  <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase bg-amber-500 text-zinc-950 flex items-center gap-1 shadow-md">
                    <TrendingDown className="w-3.5 h-3.5" /> Tiết kiệm {pkg.discountPercent}%
                  </span>
                )}
              </div>

              <div>
                <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
                  {pkg.name}
                </h1>
                <p className="text-sm text-zinc-300 mt-2 leading-relaxed">
                  {pkg.description}
                </p>
              </div>

              {/* Thông số nhanh */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-zinc-800/80">
                <div className="p-3 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Thời hạn</span>
                  </div>
                  <div className="text-sm font-black text-white">{pkg.durationDisplay}</div>
                </div>

                <div className="p-3 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Số buổi</span>
                  </div>
                  <div className="text-sm font-black text-white">Không giới hạn</div>
                </div>

                <div className="p-3 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Giờ mở cửa</span>
                  </div>
                  <div className="text-sm font-black text-white">05:30 - 22:00</div>
                </div>

                <div className="p-3 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    <Zap className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Điểm danh</span>
                  </div>
                  <div className="text-sm font-black text-white">FaceID & QR</div>
                </div>
              </div>
            </div>
          </div>

          {/* Khối Đặc quyền hội viên */}
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Đặc Quyền Hội Viên Dành Riêng Cho Bạn</h2>
                <p className="text-xs text-zinc-400">Trải nghiệm không giới hạn mọi tiện nghi cao cấp tại OmniGym</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {(pkg.benefits || []).map((benefit, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#070b13]/70 border border-zinc-800/70 text-xs text-zinc-300 leading-relaxed"
                >
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{benefit}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Khối Cơ sở vật chất & Khu vực tập luyện */}
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Không Gian & Thiết Bị Tập Luyện</h2>
                <p className="text-xs text-zinc-400">Trang thiết bị chuẩn quốc tế đáp ứng mọi cấp độ tập thể hình</p>
              </div>
            </div>

            <div className="space-y-2.5 pt-2">
              {(pkg.facilityPrivileges || []).map((facility, idx) => (
                <div
                  key={idx}
                  className="flex items-start gap-3 p-3.5 rounded-2xl bg-[#070b13]/50 border border-zinc-800/60 text-xs text-zinc-300"
                >
                  <div className="w-5 h-5 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5 font-mono text-[10px] font-bold">
                    {idx + 1}
                  </div>
                  <span className="leading-relaxed">{facility}</span>
                </div>
              ))}
            </div>
          </div>

          {/* Khối Điều khoản & Chính sách */}
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Chính Sách & Quy Định Sử Dụng</h2>
                <p className="text-xs text-zinc-400">Minh bạch điều khoản để đảm bảo quyền lợi tốt nhất cho hội viên</p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {(pkg.termsAndPolicies || []).map((policy, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-[#070b13]/60 border border-zinc-800/70 space-y-1.5"
                >
                  <h3 className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    {policy.title}
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed pl-3">{policy.content}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CỘT PHẢI: KHUNG ĐẶT MUA / THANH TOÁN (STICKY PANEL) */}
        <div className="lg:col-span-1 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-7 space-y-6 shadow-2xl">
            <div className="space-y-1 pb-4 border-b border-zinc-800/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Bảng giá niêm yết chính thức
              </div>
              <div className="text-base font-black text-white leading-tight">{pkg.name}</div>
            </div>

            <div className="space-y-3">
              {pkg.originalPrice && pkg.originalPrice > pkg.price && (
                <div className="flex items-center justify-between text-xs text-zinc-500">
                  <span>Giá tháng cơ sở:</span>
                  <span className="line-through">{formatVND(pkg.originalPrice)}</span>
                </div>
              )}

              {pkg.savedAmount && pkg.savedAmount > 0 && (
                <div className="flex items-center justify-between text-xs font-semibold text-amber-400">
                  <span>Tiết kiệm chiết khấu:</span>
                  <span>-{formatVND(pkg.savedAmount)}</span>
                </div>
              )}

              <div className="flex items-baseline justify-between pt-2 border-t border-zinc-800/80">
                <span className="text-xs font-bold text-zinc-300">Tổng thanh toán:</span>
                <div className="text-right">
                  <span className="text-2xl font-black text-white tracking-tight">
                    {formatVND(pkg.price)}
                  </span>
                  <div className="text-[10px] text-zinc-500">Đã bao gồm toàn bộ dịch vụ niêm yết</div>
                </div>
              </div>
            </div>

            {/* Nút hành động chính */}
            <div className="space-y-3 pt-2">
              <button
                onClick={handleActionClick}
                className={`w-full py-3.5 px-4 rounded-2xl text-sm font-black transition-all flex items-center justify-center gap-2 text-center shadow-lg ${
                  isGold
                    ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
                    : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
                }`}
              >
                <span>{isSignedIn ? "Đăng ký mua gói ngay" : "Đăng nhập để đăng ký mua"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center text-[11px] text-zinc-400">
                {isSignedIn ? (
                  <span>Tài khoản: <strong className="text-zinc-200">{user?.fullName || user?.email}</strong></span>
                ) : (
                  <span>Chưa có tài khoản? Khách vãng lai đăng ký nhanh chóng trong 1 phút.</span>
                )}
              </div>
            </div>

            {/* Cam kết an tâm */}
            <div className="pt-4 border-t border-zinc-800/80 space-y-2.5">
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Kích hoạt tự động khi điểm danh lần đầu</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Hỗ trợ bảo lưu linh hoạt theo kỳ hạn</span>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Thanh toán bảo mật trực tuyến qua PayOS & VNPay</span>
              </div>
            </div>

            {/* Hỗ trợ nhanh */}
            <div className="p-3.5 rounded-2xl bg-[#070b13] border border-zinc-800/80 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-zinc-800/80 text-emerald-400 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="text-[11px] space-y-0.5">
                <div className="font-bold text-zinc-200">Cần tư vấn trực tiếp?</div>
                <div className="text-zinc-400">Liên hệ lễ tân phòng gym: <strong className="text-white">1900 8888</strong></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 4. MODAL XÁC NHẬN ĐĂNG KÝ (DÀNH CHO HỘI VIÊN ĐÃ ĐĂNG NHẬP) */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl max-w-md w-full p-6 space-y-5 shadow-2xl relative">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">Xác Nhận Đăng Ký Gói Thẻ</h3>
                <p className="text-xs text-zinc-400">Chuẩn bị thông tin kích hoạt thẻ hội viên</p>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800/80 space-y-2 text-xs">
              <div className="flex justify-between text-zinc-400">
                <span>Gói thẻ:</span>
                <span className="font-bold text-white">{pkg.name}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Thời hạn:</span>
                <span className="font-bold text-white">{pkg.durationDisplay}</span>
              </div>
              <div className="flex justify-between text-zinc-400">
                <span>Hội viên:</span>
                <span className="font-bold text-emerald-400">{user?.fullName || user?.email}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-800 text-sm font-black">
                <span className="text-zinc-200">Số tiền:</span>
                <span className="text-emerald-400">{formatVND(pkg.price)}</span>
              </div>
            </div>

            <p className="text-[11px] text-zinc-400 leading-relaxed">
              Bạn có thể tiến hành thanh toán chuyển khoản qua cổng trực tuyến PayOS/VNPay hoặc quét mã QR đối soát thanh toán tại quầy lễ tân để kích hoạt thẻ ngay lập tức.
            </p>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowCheckoutModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-800 bg-[#070b13] text-zinc-300 font-bold text-xs hover:text-white transition-all"
              >
                Đóng lại
              </button>
              <button
                onClick={() => {
                  alert(
                    `Hệ thống đã ghi nhận yêu cầu đăng ký "${pkg.name}". Vui lòng liên hệ quầy lễ tân hoặc chờ cổng thanh toán trực tuyến xử lý!`
                  );
                  setShowCheckoutModal(false);
                }}
                className="flex-1 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs transition-all shadow-md shadow-emerald-500/20"
              >
                Xác nhận đăng ký
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
