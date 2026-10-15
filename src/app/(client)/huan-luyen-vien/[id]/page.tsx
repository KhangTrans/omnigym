"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import {
  ArrowLeft,
  Star,
  Award,
  Calendar,
  MessageSquare,
  CheckCircle2,
  Clock,
  Dumbbell,
  ShieldCheck,
  ChevronRight,
  RefreshCw,
  AlertCircle,
  Sparkles,
  Phone,
  Mail,
  UserCheck,
  Loader2,
} from "lucide-react";

interface Certificate {
  id: string;
  name: string;
  issuer: string;
  certificateUrl?: string | null;
  issueDate: string;
  expiryDate?: string | null;
  status: string;
}

interface Review {
  id: string;
  customerName: string;
  customerAvatar?: string | null;
  rating: number;
  comment?: string | null;
  replyComment?: string | null;
  createdAt: string;
}

interface PackageItem {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  totalSessions: number;
}

interface TrainerDetail {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string | null;
  specialization: string;
  experienceYears: number;
  trainerTier?: string;
  bio: string | null;
  approvalStatus: string;
  ratingAvg: number;
  reviewCount: number;
  completedSessions: number;
  activeClients: number;
  joinedDate: string;
  certificates: Certificate[];
  packages: PackageItem[];
  reviews: Review[];
}

export default function TrainerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const resolvedParams = use(params);
  const trainerId = resolvedParams.id;

  const router = useRouter();
  const { isSignedIn } = useAuth();
  const [trainer, setTrainer] = useState<TrainerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);
  const [selectedPackageForConfirm, setSelectedPackageForConfirm] = useState<PackageItem | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const scrollToPackages = () => {
    const el = document.getElementById("pt-packages");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const handleSelectPackage = (pkg: PackageItem) => {
    setCheckoutError(null);
    setSelectedPackageForConfirm(pkg);
  };

  const handleConfirmCheckout = async () => {
    if (!selectedPackageForConfirm) return;
    if (!isSignedIn) {
      router.push(`/login?redirect=${encodeURIComponent(`/huan-luyen-vien/${trainerId}#pt-packages`)}`);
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
        packageId: selectedPackageForConfirm.id,
        trainerId,
        returnUrl: `${origin}/payment/success`,
        cancelUrl: `${origin}/payment/cancel`,
      });

      if (res?.data?.checkoutUrl) {
        window.location.href = res.data.checkoutUrl;
      } else {
        throw new Error(res?.message || "Không thể tạo liên kết thanh toán");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi khi tạo liên kết thanh toán";
      setCheckoutError(message);
      setIsCheckingOut(false);
    }
  };

  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const mainEl = document.querySelector("main");
    if (mainEl) {
      mainEl.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  };

  const fetchTrainerDetail = async () => {
    setLoading(true);
    setError(null);
    setIsNotFound(false);

    try {
      const res = await fetch(`/api/trainers/${trainerId}`, {
        cache: "no-store",
      });

      if (res.status === 404) {
        setIsNotFound(true);
        setTrainer(null);
        return;
      }

      if (!res.ok) {
        throw new Error(`Máy chủ phản hồi mã lỗi ${res.status}`);
      }

      const data: TrainerDetail = await res.json();
      setTrainer(data);
    } catch (err: any) {
      console.error("Lỗi khi tải hồ sơ HLV:", err.message);
      setError("Không thể tải thông tin hồ sơ huấn luyện viên từ máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    scrollToTop();
    if (trainerId) {
      fetchTrainerDetail();
    }
  }, [trainerId]);

  useEffect(() => {
    if (!loading) {
      if (typeof window !== "undefined" && window.location.hash === "#pt-packages") {
        setTimeout(() => {
          scrollToPackages();
        }, 150);
      } else {
        scrollToTop();
      }
    }
  }, [loading]);

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // 1. Trạng thái Loading (Skeleton)
  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto pb-16 animate-pulse">
        <div className="h-4 bg-zinc-800 rounded w-1/4" />
        <div className="h-64 bg-[#0d1527] rounded-3xl border border-zinc-800" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2 space-y-6">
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
          <h2 className="text-2xl font-black text-white">
            Huấn luyện viên không tồn tại hoặc đã ngừng hoạt động
          </h2>
          <p className="text-sm text-zinc-400 max-w-md mx-auto">
            Hồ sơ HLV bạn đang tìm kiếm có thể đã được gỡ khỏi danh mục hoặc đường dẫn không chính xác.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/huan-luyen-vien"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-sm transition-all shadow-lg shadow-emerald-500/20"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Xem danh sách Huấn luyện viên</span>
          </Link>
        </div>
      </div>
    );
  }

  // 3. Trạng thái Lỗi mạng (EX-02)
  if (error || !trainer) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto shadow-lg shadow-red-500/5">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">Đã xảy ra sự cố khi tải dữ liệu</h2>
          <p className="text-sm text-zinc-400">{error || "Không thể truy xuất thông tin hồ sơ HLV."}</p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={fetchTrainerDetail}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-sm hover:bg-emerald-600 transition-all"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Thử lại</span>
          </button>
          <Link
            href="/huan-luyen-vien"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-zinc-800 bg-[#070b13] text-zinc-300 font-bold text-sm hover:text-white transition-all"
          >
            <span>Quay lại danh sách HLV</span>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20">
      {/* 1. Thanh Breadcrumb & Nút Quay lại */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
          <Link href="/" className="hover:text-emerald-400 transition-colors">
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <Link href="/huan-luyen-vien" className="hover:text-emerald-400 transition-colors">
            Huấn luyện viên
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-200 truncate max-w-xs">{trainer.fullName}</span>
        </div>

        <Link
          href="/huan-luyen-vien"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại danh sách Huấn luyện viên</span>
        </Link>
      </div>

      {/* 2. Hero Profile Header Card */}
      <div className="relative rounded-3xl border border-[#1a2438] bg-linear-to-b from-[#0d1527] via-[#090f1d] to-[#070b13] p-6 md:p-8 space-y-6 shadow-2xl overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />

        <div className="relative flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
          {/* Avatar chân dung */}
          <div className="relative w-36 h-36 md:w-44 md:h-44 rounded-2xl overflow-hidden border-2 border-emerald-500/40 bg-zinc-900 shadow-2xl shrink-0">
            {trainer.avatarUrl ? (
              <img
                src={trainer.avatarUrl}
                alt={trainer.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-emerald-500/20 to-emerald-600/30 text-white text-4xl font-black">
                {getInitials(trainer.fullName)}
              </div>
            )}
            <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/80 backdrop-blur-md text-[10px] font-bold text-emerald-400 border border-emerald-500/30">
              Active Trainer
            </div>
          </div>

          {/* Thông tin chính */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5" /> Đã kiểm duyệt bằng cấp
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight leading-tight">
              {trainer.fullName}
            </h1>

            <p className="text-xs font-black uppercase tracking-wider text-emerald-400">
              {trainer.specialization}
            </p>

            {/* Dải thống kê 4 ô */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3">
              <div className="p-3 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-0.5">
                <div className="flex items-center justify-center md:justify-start gap-1 text-[11px] text-zinc-400">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>Đánh giá</span>
                </div>
                <div className="text-base font-black text-white">
                  {trainer.ratingAvg.toFixed(1)} <span className="text-xs text-zinc-500">/ 5.0</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-0.5">
                <div className="flex items-center justify-center md:justify-start gap-1 text-[11px] text-zinc-400">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Học viên đánh giá</span>
                </div>
                <div className="text-base font-black text-white">
                  {trainer.reviewCount} <span className="text-xs text-zinc-500">lượt</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-0.5">
                <div className="flex items-center justify-center md:justify-start gap-1 text-[11px] text-zinc-400">
                  <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Buổi dạy hoàn thành</span>
                </div>
                <div className="text-base font-black text-white">
                  {trainer.completedSessions} <span className="text-xs text-zinc-500">buổi</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-0.5">
                <div className="flex items-center justify-center md:justify-start gap-1 text-[11px] text-zinc-400">
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Cấp bậc HLV</span>
                </div>
                <div className="text-base font-black text-white">
                  {trainer.trainerTier === "MASTER"
                    ? "Master"
                    : trainer.trainerTier === "SENIOR"
                    ? "Senior"
                    : "Junior"}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Bố cục 2 cột chính */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* CỘT TRÁI (2 CỘT): TIỂU SỬ, CHỨNG CHỈ, GÓI PT, ĐÁNH GIÁ */}
        <div className="lg:col-span-2 space-y-6">
          {/* Tiểu sử & Triết lý huấn luyện */}
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-4 shadow-xl">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">Tiểu Sử & Triết Lý Huấn Luyện</h2>
                <p className="text-xs text-zinc-400">Quá trình rèn luyện và phương pháp tiếp cận khoa học</p>
              </div>
            </div>

            <p className="text-xs md:text-sm text-zinc-300 leading-relaxed pt-2">
              {trainer.bio ||
                "Huấn luyện viên tận tâm, thiết kế lộ trình rèn luyện cá nhân hóa theo thể trạng và mục tiêu của từng học viên."}
            </p>
          </div>

          {/* Danh sách Chứng chỉ quốc tế đã kiểm duyệt */}
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">
                  Chứng Chỉ Chuyên Môn Quốc Tế ({trainer.certificates.length})
                </h2>
                <p className="text-xs text-zinc-400">
                  Đã được Ban Quản Lý OmniGym đối soát và phê duyệt hợp lệ (BR-009)
                </p>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              {trainer.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-4 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-bold text-white">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{cert.name}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400 pl-6">
                      Cấp bởi: <strong className="text-zinc-300">{cert.issuer}</strong>
                    </div>
                  </div>

                  <span className="self-start sm:self-center px-2.5 py-1 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-black uppercase tracking-wider">
                    {cert.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Các gói huấn luyện PT mở bán */}
          <div
            id="pt-packages"
            className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl scroll-mt-24"
          >
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Dumbbell className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-lg font-black text-white">
                  Gói Huấn Luyện PT Kèm 1:1 Đang Nhận Dạy
                </h2>
                <p className="text-xs text-zinc-400">Lộ trình thiết kế chuyên biệt tối ưu hóa mục tiêu</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {trainer.packages.length === 0 ? (
                <div className="col-span-full p-6 text-center text-xs text-zinc-500 bg-[#070b13]/40 rounded-2xl border border-zinc-800/60">
                  Huấn luyện viên hiện chưa mở bán gói tập kèm riêng. Vui lòng quay lại sau.
                </div>
              ) : (
                trainer.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="p-5 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-4 flex flex-col justify-between hover:border-emerald-500/30 transition-all shadow-md"
                  >
                    <div className="space-y-1.5">
                      <div className="text-[10px] font-bold uppercase text-emerald-400 tracking-wider">
                        {pkg.totalSessions} buổi • {pkg.durationDays} ngày
                      </div>
                      <h3 className="text-sm font-black text-white leading-tight min-h-10 line-clamp-2">
                        {pkg.name}
                      </h3>
                    </div>

                    <div className="pt-3 border-t border-zinc-800/80 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-zinc-400">Giá trọn gói:</span>
                        <span className="text-lg font-black text-white font-mono">
                          {formatVND(pkg.price)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/goi-tap/${pkg.id}?trainerId=${trainer.id}`}
                          className="flex-1 py-2 rounded-xl border border-zinc-800 bg-[#0c1220] hover:border-emerald-500/40 text-zinc-300 hover:text-white text-xs font-bold text-center transition-all flex items-center justify-center gap-1"
                        >
                          <span>Xem chi tiết</span>
                          <ChevronRight className="w-3.5 h-3.5" />
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleSelectPackage(pkg)}
                          className="flex-1 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black transition-all shadow-sm shadow-emerald-500/20 text-center flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Chọn gói</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Đánh giá & Nhận xét từ học viên */}
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Star className="w-5 h-5 fill-emerald-400" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">Đánh Giá Từ Học Viên</h2>
                  <p className="text-xs text-zinc-400">
                    Phản hồi chân thực từ những học viên đã đồng hành cùng HLV
                  </p>
                </div>
              </div>

              <div className="text-right">
                <div className="text-base font-black text-amber-400 flex items-center gap-1">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{trainer.ratingAvg.toFixed(1)}</span>
                </div>
                <div className="text-[10px] text-zinc-500">{trainer.reviewCount} lượt nhận xét</div>
              </div>
            </div>

            <div className="space-y-3.5 pt-2">
              {trainer.reviews.length === 0 ? (
                <div className="text-xs text-zinc-500 p-4 text-center">
                  Chưa có nhận xét nào cho huấn luyện viên này.
                </div>
              ) : (
                trainer.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-4 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-bold text-white border border-zinc-700">
                          {rev.customerName.slice(0, 1)}
                        </div>
                        <div>
                          <div className="text-xs font-bold text-white">{rev.customerName}</div>
                          <div className="text-[10px] text-zinc-500">
                            {new Date(rev.createdAt).toLocaleDateString("vi-VN")}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-0.5 text-amber-400">
                        {Array.from({ length: rev.rating }).map((_, i) => (
                          <Star key={i} className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                        ))}
                      </div>
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed pl-10">
                      {rev.comment}
                    </p>

                    {rev.replyComment && (
                      <div className="ml-10 p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/10 text-xs text-emerald-300/90 space-y-1">
                        <div className="font-bold text-[10px] uppercase text-emerald-400">
                          Phản hồi từ HLV:
                        </div>
                        <p>{rev.replyComment}</p>
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

        {/* CỘT PHẢI (1 CỘT): STICKY ACTION PANEL */}
        <div className="lg:col-span-1 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-7 space-y-6 shadow-2xl">
            <div className="space-y-1 pb-4 border-b border-zinc-800/80">
              <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-400">
                Đồng hành cùng Huấn luyện viên
              </div>
              <h3 className="text-base font-black text-white leading-tight">
                {trainer.fullName}
              </h3>
            </div>

            {/* Nút hành động */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={scrollToPackages}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-sm transition-all flex items-center justify-center gap-2 text-center shadow-lg shadow-emerald-500/20 cursor-pointer active:scale-[0.98]"
              >
                <Calendar className="w-4 h-4" />
                <span>Đặt lịch tập kèm 1:1</span>
              </button>

              <Link
                href={`/tin-nhan?coach=${trainer.id}`}
                className="w-full py-3 px-4 rounded-2xl bg-[#070b13] border border-zinc-800 hover:border-emerald-500/40 text-zinc-200 hover:text-white font-bold text-xs transition-all flex items-center justify-center gap-2 text-center"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>Nhắn tin tư vấn trực tiếp</span>
              </Link>
            </div>

            {/* Thông tin phòng tập & Cam kết */}
            <div className="pt-4 border-t border-zinc-800/80 space-y-2.5 text-[11px] text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>100% kèm riêng 1:1 chỉnh chuẩn kỹ thuật</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Thiết kế thực đơn dinh dưỡng cá nhân hóa</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Theo dõi và đo chỉ số InBody định kỳ</span>
              </div>
            </div>

            {/* Hỗ trợ nhanh */}
            <div className="p-3.5 rounded-2xl bg-[#070b13] border border-zinc-800/80 flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-zinc-800/80 text-emerald-400 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div className="text-[11px] space-y-0.5">
                <div className="font-bold text-zinc-200">Cần tư vấn trực tiếp?</div>
                <div className="text-zinc-400">
                  Lễ tân phòng gym: <strong className="text-white">1900 8888</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* POPUP XÁC NHẬN ĐĂNG KÝ GÓI PT 1-KÈM-1 */}
      {selectedPackageForConfirm && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl max-w-md w-full p-6 space-y-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <h3 className="text-lg font-black text-white">
                Xác nhận đăng ký gói PT 1-kèm-1
              </h3>
              <button
                type="button"
                onClick={() => {
                  if (!isCheckingOut) setSelectedPackageForConfirm(null);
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
                <span className="font-bold text-white text-right">{selectedPackageForConfirm.name}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Huấn luyện viên:</span>
                <span className="font-bold text-emerald-400">{trainer.fullName}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Số buổi tập kèm:</span>
                <span className="font-bold text-emerald-400">{selectedPackageForConfirm.totalSessions} buổi kèm 1-1</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Thời hạn sử dụng:</span>
                <span className="font-bold text-emerald-400">
                  {selectedPackageForConfirm.durationDays} ngày
                </span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-zinc-800">
                <span className="text-zinc-300 font-bold">Thành tiền:</span>
                <span className="font-black text-white font-mono text-base">{formatVND(selectedPackageForConfirm.price)}</span>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="space-y-2.5">
              <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-300 leading-relaxed">
                Thanh toán trực tuyến quét mã VietQR tự động qua cổng <strong>PayOS</strong>. Gói tập sẽ được kích hoạt ngay khi giao dịch hoàn tất.
              </div>

              <div className="p-3 rounded-xl border border-amber-500/25 bg-amber-500/5 text-[11px] text-amber-300/90 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong>Lưu ý an toàn thể chất:</strong> Sau khi thanh toán, bạn cần hoàn tất bản khảo sát thể trạng (khoảng 2 phút) để Huấn luyện viên nắm rõ tiền sử chấn thương và kích hoạt quyền đặt lịch tập luyện.
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setSelectedPackageForConfirm(null)}
                disabled={isCheckingOut}
                className="flex-1 py-3 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all disabled:opacity-50 cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={handleConfirmCheckout}
                disabled={isCheckingOut}
                className="flex-1 py-3 rounded-xl text-xs font-black transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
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
    </div>
  );
}
