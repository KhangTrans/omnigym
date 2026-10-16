"use client";

import { useEffect, useState, use } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  UserCheck,
  Users,
  AlertTriangle,
  X,
  CreditCard,
  Check,
  Loader2,
  Info,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";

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
  maxClients?: number;
  isFullyBooked?: boolean;
  joinedDate: string;
  certificates: Certificate[];
  packages: PackageItem[];
  reviews: Review[];
}

interface AvailabilitySlot {
  id?: string;
  dayOfWeek: number;
  dayLabel?: string;
  startTime: string;
  endTime: string;
  note?: string;
}

interface TrainerPublicSchedule {
  trainerId: string;
  trainerName: string;
  activeClientsCount: number;
  maxClients: number;
  isFullyBooked: boolean;
  busySessions: Array<{
    sessionId: string;
    startTime: string;
    endTime: string;
  }>;
  dayOffs: Array<{
    id: string;
    offDate: string | null;
    dayOfWeek: number | null;
    reason: string | null;
  }>;
}

const DAY_LABELS: Record<number, string> = {
  2: "Thứ 2",
  3: "Thứ 3",
  4: "Thứ 4",
  5: "Thứ 5",
  6: "Thứ 6",
  7: "Thứ 7",
  8: "Chủ nhật",
};

export default function TrainerDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { isSignedIn } = useAuth();
  const resolvedParams = use(params);
  const trainerId = resolvedParams.id;

  const [trainer, setTrainer] = useState<TrainerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);

  // Modal checkout & tương thích lịch
  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(null);
  const [isCheckingSchedule, setIsCheckingSchedule] = useState(false);
  const [memberSlots, setMemberSlots] = useState<AvailabilitySlot[]>([]);
  const [matchingSlotsCount, setMatchingSlotsCount] = useState<number>(0);
  const [showLowCompatibilityModal, setShowLowCompatibilityModal] = useState(false);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    const mainEl = document.querySelector("main");
    if (mainEl) {
      mainEl.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }
  };

  const scrollToPackages = () => {
    const el = document.getElementById("pt-packages");
    if (el) {
      el.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  };

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    scrollToTop();
    if (!trainerId) return;

    let isMounted = true;

    fetch(`/api/trainers/${trainerId}`, { cache: "no-store" })
      .then(async (res) => {
        if (!isMounted) return;
        if (res.status === 404) {
          setIsNotFound(true);
          setTrainer(null);
          return;
        }
        if (!res.ok) {
          throw new Error(`Máy chủ phản hồi mã lỗi ${res.status}`);
        }
        const data: TrainerDetail = await res.json();
        if (isMounted) {
          setTrainer(data);
        }
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Lỗi khi tải hồ sơ HLV:", msg);
        setError("Không thể tải thông tin hồ sơ huấn luyện viên từ máy chủ.");
      })
      .finally(() => {
        if (isMounted) {
          setLoading(false);
        }
      });

    return () => {
      isMounted = false;
    };
  }, [trainerId, reloadKey]);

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

  // Chuyển đổi "HH:mm" thành phút trong ngày
  const timeToMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  // Thuật toán kiểm tra độ tương thích lịch giữa Hội viên (UC-14.2) và HLV
  const handleSelectPackage = async (pkg: PackageItem) => {
    if (!isSignedIn) {
      router.push(`/login?redirect=${encodeURIComponent(`/huan-luyen-vien/${trainerId}#pt-packages`)}`);
      return;
    }

    const maxLimit =
      trainer?.maxClients ||
      (trainer?.trainerTier === "MASTER" ? 18 : trainer?.trainerTier === "SENIOR" ? 14 : 10);
    const isCoachFullyBooked =
      trainer?.isFullyBooked || (trainer?.activeClients ?? 0) >= maxLimit;

    if (isCoachFullyBooked) {
      alert("Huấn luyện viên hiện đã đạt giới hạn học viên tối đa. Vui lòng chọn HLV khác!");
      return;
    }

    setSelectedPackage(pkg);
    setIsCheckingSchedule(true);
    setCheckoutError(null);

    try {
      // 1. Lấy lịch rảnh của hội viên (UC-14.2)
      let customerSlots: AvailabilitySlot[] = [];
      try {
        const availRes = await api.get<{ data: AvailabilitySlot[] }>(
          "/api/customer-availabilities/my-availability"
        );
        customerSlots = Array.isArray(availRes?.data) ? availRes.data : [];
      } catch (err) {
        console.warn("Chưa lấy được lịch rảnh hội viên:", err);
      }
      setMemberSlots(customerSlots);

      // 2. Lấy lịch bận và ngày nghỉ 14 ngày của HLV
      let trainerSchedule: TrainerPublicSchedule | null = null;
      try {
        const schedRes = await fetch(`/api/trainers/${trainerId}/schedule`, {
          cache: "no-store",
        });
        if (schedRes.ok) {
          trainerSchedule = await schedRes.json();
        }
      } catch (err) {
        console.warn("Chưa lấy được lịch HLV:", err);
      }

      // 3. So sánh đối chiếu khung giờ rảnh hàng tuần với lịch làm việc của HLV
      if (customerSlots.length === 0) {
        setMatchingSlotsCount(0);
        // Khách hàng chưa thiết lập khung giờ rảnh (UC-14.2) -> Bật cảnh báo để khách hàng biết và thiết lập
        setShowLowCompatibilityModal(true);
      } else {
        let matchCount = 0;
        const busySessions = trainerSchedule?.busySessions || [];
        const dayOffs = trainerSchedule?.dayOffs || [];

        customerSlots.forEach((slot) => {
          const slotJsDay = slot.dayOfWeek === 8 ? 0 : slot.dayOfWeek - 1;
          const isRecurringDayOff = dayOffs.some(
            (d) => d.dayOfWeek !== null && d.dayOfWeek === slotJsDay
          );
          if (isRecurringDayOff) return;

          const slotStartMin = timeToMinutes(slot.startTime);
          const slotEndMin = timeToMinutes(slot.endTime);

          const hasConflict = busySessions.some((b) => {
            const bDate = new Date(b.startTime);
            if (bDate.getDay() !== slotJsDay) return false;
            const bStartMin = bDate.getHours() * 60 + bDate.getMinutes();
            const bEndDate = new Date(b.endTime);
            const bEndMin = bEndDate.getHours() * 60 + bEndDate.getMinutes();
            return Math.max(slotStartMin, bStartMin) < Math.min(slotEndMin, bEndMin);
          });

          if (!hasConflict) {
            matchCount++;
          }
        });

        setMatchingSlotsCount(matchCount);

        // Quy tắc BR-096: Nếu số ca trùng khớp < 2 ca/tuần -> Bật cảnh báo tương thích lịch thấp
        if (matchCount < 2) {
          setShowLowCompatibilityModal(true);
        } else {
          setShowCheckoutModal(true);
        }
      }
    } catch (err) {
      console.error("Lỗi khi kiểm tra lịch:", err);
      setShowCheckoutModal(true);
    } finally {
      setIsCheckingSchedule(false);
    }
  };

  // Xác nhận chuyển sang cổng thanh toán PayOS VietQR
  const handleProceedPayment = async () => {
    if (!selectedPackage || !trainer) return;
    setIsSubmittingCheckout(true);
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
        packageId: selectedPackage.id,
        trainerId: trainer.id,
        returnUrl: `${origin}/payment/success`,
        cancelUrl: `${origin}/payment/cancel`,
      });

      if (res?.data?.checkoutUrl) {
        window.location.assign(res.data.checkoutUrl);
      } else {
        throw new Error(res?.message || "Không nhận được đường dẫn thanh toán từ cổng PayOS");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("Lỗi khi thanh toán PayOS:", msg);
      setCheckoutError(msg || "Đã xảy ra lỗi trong quá trình tạo đơn thanh toán.");
      setIsSubmittingCheckout(false);
    }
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

  // 2. Trạng thái Không tìm thấy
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

  // 3. Trạng thái Lỗi mạng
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
            onClick={() => setReloadKey((prev) => prev + 1)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-sm hover:bg-emerald-600 transition-all cursor-pointer"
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

  const tierLabel =
    trainer.trainerTier === "MASTER"
      ? "Master Coach"
      : trainer.trainerTier === "SENIOR"
      ? "Senior Coach"
      : "Junior Coach";

  const maxClientsLimit =
    trainer.maxClients ||
    (trainer.trainerTier === "MASTER" ? 18 : trainer.trainerTier === "SENIOR" ? 14 : 10);
  const isFullyBooked =
    trainer.isFullyBooked || (trainer.activeClients ?? 0) >= maxClientsLimit;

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
      <div className="relative rounded-3xl border border-[#1a2438] bg-gradient-to-b from-[#0d1527] via-[#090f1d] to-[#070b13] p-6 md:p-8 space-y-6 shadow-2xl overflow-hidden">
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
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-emerald-500/20 to-teal-600/30 text-white text-4xl font-black">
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

              {/* Huy hiệu cấp bậc HLV */}
              <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1">
                <Award className="w-3.5 h-3.5" /> {tierLabel}
              </span>

              {/* Huy hiệu công suất HLV (BR-097, BR-098) */}
              {isFullyBooked ? (
                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1">
                  <AlertCircle className="w-3.5 h-3.5" /> Đã kín lịch ({trainer.activeClients}/{maxClientsLimit} học viên)
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5" /> Đang nhận học viên ({trainer.activeClients}/{maxClientsLimit} học viên)
                </span>
              )}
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
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Cấp bậc chuyên môn</span>
                </div>
                <div className="text-base font-black text-white">
                  {tierLabel.replace(" Coach", "")}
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
                  Đã được Ban Quản Lý OmniGym đối soát và phê duyệt hợp lệ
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

          {/* Các gói huấn luyện PT mở bán lọc theo Tier HLV */}
          <div
            id="pt-packages"
            className="rounded-3xl border border-[#1a2438] bg-[#0d1527] p-6 md:p-8 space-y-5 shadow-xl scroll-mt-24"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Dumbbell className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-black text-white">
                    Gói Huấn Luyện Dành Cho {tierLabel} (Kèm 1:1)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Lộ trình chuẩn hóa tối ưu hóa mục tiêu theo cấp bậc chuyên môn
                  </p>
                </div>
              </div>

              {isFullyBooked && (
                <span className="px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  HLV Đã Kín Lịch
                </span>
              )}
            </div>

            {/* Thông báo quyền lợi phòng gym & cộng dồn hạn thẻ */}
            <div className="p-4 rounded-2xl bg-emerald-500/5 border border-emerald-500/20 space-y-1.5 text-xs">
              <div className="flex items-center gap-2 font-bold text-emerald-400">
                <Sparkles className="w-4 h-4" />
                <span>Quyền lợi đặc quyền khi mua gói Huấn luyện viên</span>
              </div>
              <p className="text-zinc-300 leading-relaxed text-[11px]">
                • <strong>Toàn quyền vào phòng gym:</strong> Miễn phí sử dụng toàn bộ trang thiết bị và tiện ích trong suốt thời hạn gói PT.
              </p>
              <p className="text-zinc-300 leading-relaxed text-[11px]">
                • <strong>Chính sách cộng dồn nối tiếp:</strong> Nếu bạn đang có thẻ hội viên còn hạn, thời hạn gói PT sẽ được tự động cộng dồn nối tiếp vào sau ngày hết hạn của thẻ cũ.
              </p>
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
                    className={`p-5 rounded-2xl border space-y-4 flex flex-col justify-between transition-all shadow-md ${
                      isFullyBooked
                        ? "bg-[#070b13]/40 border-zinc-800/50 opacity-70"
                        : "bg-[#070b13]/60 border-zinc-800/80 hover:border-emerald-500/30"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[10px] font-bold uppercase text-emerald-400 tracking-wider">
                        <span>{pkg.totalSessions} buổi • {pkg.durationDays} ngày</span>
                        <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-[9px]">
                          {tierLabel}
                        </span>
                      </div>
                      <h3 className="text-sm font-black text-white leading-tight min-h-10 line-clamp-2">
                        {pkg.name}
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        Bao gồm quyền vào phòng gym và kèm riêng 1:1 theo giáo án chuẩn hóa.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-zinc-800/80 space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-zinc-400">Giá trọn gói:</span>
                        <span className="text-lg font-black text-white font-mono">
                          {formatVND(pkg.price)}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isFullyBooked || isCheckingSchedule}
                          onClick={() => handleSelectPackage(pkg)}
                          className={`w-full py-2.5 rounded-xl text-xs font-black transition-all shadow-sm flex items-center justify-center gap-1.5 ${
                            isFullyBooked
                              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50"
                              : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20 cursor-pointer"
                          }`}
                        >
                          {isCheckingSchedule && selectedPackage?.id === pkg.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Đang kiểm tra lịch...</span>
                            </>
                          ) : isFullyBooked ? (
                            <span>HLV Đã Kín Lịch</span>
                          ) : (
                            <>
                              <span>Mua gói PT này</span>
                              <ChevronRight className="w-3.5 h-3.5" />
                            </>
                          )}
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

            {/* Trạng thái công suất */}
            <div className="p-3.5 rounded-2xl bg-[#070b13] border border-zinc-800/80 space-y-1">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Công suất học viên:</span>
                <span className="font-bold text-white">
                  {trainer.activeClients} / {maxClientsLimit} học viên
                </span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-zinc-800 overflow-hidden">
                <div
                  className={`h-full rounded-full transition-all ${
                    isFullyBooked ? "bg-rose-500" : "bg-emerald-500"
                  }`}
                  style={{
                    width: `${Math.min(
                      100,
                      Math.round(((trainer.activeClients || 0) / maxClientsLimit) * 100)
                    )}%`,
                  }}
                />
              </div>
              <p className="text-[10px] text-zinc-500 pt-1">
                {isFullyBooked
                  ? "HLV đã đạt số học viên tối đa và tạm ngừng nhận thêm để đảm bảo chất lượng giảng dạy."
                  : "HLV đang sẵn sàng nhận học viên mới và lên giáo án kèm 1:1."}
              </p>
            </div>

            {/* Nút hành động */}
            <div className="space-y-3">
              <button
                type="button"
                onClick={scrollToPackages}
                className="w-full py-3.5 px-4 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-sm transition-all flex items-center justify-center gap-2 text-center shadow-lg shadow-emerald-500/20 cursor-pointer active:scale-[0.98]"
              >
                <Calendar className="w-4 h-4" />
                <span>Xem gói tập & Đăng ký</span>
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
                <span>Toàn quyền ra vào và tập luyện tại phòng gym</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Thiết kế thực đơn dinh dưỡng cá nhân hóa</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Tự động cộng dồn sau ngày hết hạn thẻ cũ</span>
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

      {/* ================= MODAL CẢNH BÁO TƯƠNG THÍCH LỊCH THẤP (BR-096) ================= */}
      {showLowCompatibilityModal && selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="max-w-md w-full bg-[#0d1527] border border-amber-500/40 rounded-3xl p-6 sm:p-7 shadow-2xl space-y-5 relative">
            <button
              onClick={() => setShowLowCompatibilityModal(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-14 h-14 rounded-2xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center mx-auto shadow-lg shadow-amber-500/10">
              <AlertTriangle className="w-7 h-7" />
            </div>

            <div className="text-center space-y-2">
              <h3 className="text-lg font-black text-white">
                {memberSlots.length === 0
                  ? "Bạn Chưa Thiết Lập Giờ Rảnh"
                  : "Mức Độ Tương Thích Lịch Thấp"}
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {memberSlots.length === 0 ? (
                  <>
                    Bạn chưa lưu khung giờ rảnh hàng tuần nào trên hệ thống. Để đảm bảo lịch hẹn tập luyện 1-1 với Huấn luyện viên <strong>{trainer.fullName}</strong> không bị trùng lặp, bạn nên cập nhật trước khung giờ rảnh.
                  </>
                ) : (
                  <>
                    Khung giờ rảnh của bạn và Huấn luyện viên <strong>{trainer.fullName}</strong> chỉ trùng khớp{" "}
                    <span className="text-amber-400 font-bold font-mono">
                      {matchingSlotsCount} ca/tuần
                    </span>{" "}
                    (ít hơn 2 ca/tuần theo khuyến nghị).
                  </>
                )}
              </p>
              <p className="text-[11px] text-zinc-400">
                {memberSlots.length === 0
                  ? "Bạn vẫn có thể tiếp tục thanh toán và cập nhật lại lịch rảnh sau trong trang hồ sơ cá nhân."
                  : "Bạn có thể gặp khó khăn khi sắp xếp lịch hẹn tập cố định cùng Huấn luyện viên."}
              </p>
            </div>

            {/* Chi tiết lịch rảnh của bạn */}
            {memberSlots.length > 0 && (
              <div className="p-3.5 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-2 text-xs">
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  Lịch rảnh đã lưu của bạn:
                </div>
                <div className="space-y-1.5">
                  {memberSlots.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-[11px] text-zinc-300 py-0.5 border-b border-zinc-800/50 last:border-0"
                    >
                      <span className="font-semibold text-emerald-400">
                        {DAY_LABELS[s.dayOfWeek] || `Thứ ${s.dayOfWeek}`}:
                      </span>
                      <span className="font-mono">
                        {s.startTime} - {s.endTime}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowLowCompatibilityModal(false);
                  router.push("/profile?tab=availability");
                }}
                className="py-3 px-4 rounded-xl border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 hover:text-white font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Cập nhật lịch rảnh</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setShowLowCompatibilityModal(false);
                  setShowCheckoutModal(true);
                }}
                className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black text-xs text-center transition-all shadow-md shadow-amber-500/20 cursor-pointer"
              >
                <span>Vẫn tiếp tục mua</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ================= MODAL XÁC NHẬN ĐƠN HÀNG PT CHECKOUT ================= */}
      {showCheckoutModal && selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in duration-200">
          <div className="max-w-lg w-full bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 relative max-h-[90vh] overflow-y-auto">
            <button
              disabled={isSubmittingCheckout}
              onClick={() => setShowCheckoutModal(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white cursor-pointer disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-1.5 text-center sm:text-left">
              <div className="text-[10px] font-black uppercase tracking-wider text-emerald-400">
                Xác nhận đăng ký dịch vụ
              </div>
              <h2 className="text-xl font-black text-white">
                Mua Gói Huấn Luyện Viên Cá Nhân
              </h2>
            </div>

            {/* Tóm tắt đơn hàng */}
            <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800/80 space-y-3.5 text-xs">
              {/* Thông tin HLV */}
              <div className="flex items-center gap-3 pb-3 border-b border-zinc-800">
                <div className="w-12 h-12 rounded-xl overflow-hidden bg-zinc-800 border border-emerald-500/30 shrink-0">
                  {trainer.avatarUrl ? (
                    <img
                      src={trainer.avatarUrl}
                      alt={trainer.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-emerald-400 font-bold">
                      {getInitials(trainer.fullName)}
                    </div>
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-wider">
                    Huấn luyện viên phụ trách
                  </div>
                  <div className="text-sm font-black text-white">{trainer.fullName}</div>
                  <div className="text-[11px] text-emerald-400 font-semibold">
                    {tierLabel} • {trainer.specialization}
                  </div>
                </div>
              </div>

              {/* Thông tin gói */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Gói tập đăng ký:</span>
                  <span className="font-bold text-white text-right">{selectedPackage.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Số buổi tập kèm 1:1:</span>
                  <span className="font-bold text-emerald-400 font-mono">
                    {selectedPackage.totalSessions} buổi
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Thời hạn sử dụng:</span>
                  <span className="font-bold text-zinc-200">
                    {selectedPackage.durationDays} ngày
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Quyền lợi phòng gym:</span>
                  <span className="font-bold text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Toàn quyền ra vào
                  </span>
                </div>
              </div>

              {/* Chính sách cộng dồn */}
              <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 space-y-1 text-[11px] text-zinc-300">
                <div className="font-bold text-emerald-400 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" />
                  <span>Chính sách cộng dồn hạn thẻ</span>
                </div>
                <p className="leading-relaxed">
                  Nếu bạn đang sở hữu thẻ hội viên còn hiệu lực, thời hạn sử dụng phòng tập của gói PT sẽ tự động cộng dồn nối tiếp vào sau ngày hết hạn của thẻ cũ.
                </p>
              </div>

              {/* Tổng tiền */}
              <div className="pt-2 border-t border-zinc-800 flex items-baseline justify-between">
                <span className="text-sm font-bold text-white">Tổng thanh toán:</span>
                <span className="text-2xl font-black text-emerald-400 font-mono">
                  {formatVND(selectedPackage.price)}
                </span>
              </div>
            </div>

            {/* Thông báo lỗi thanh toán nếu có */}
            {checkoutError && (
              <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 flex items-start gap-2">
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

            {/* Hành động */}
            <div className="space-y-2.5 pt-1">
              <button
                disabled={isSubmittingCheckout}
                onClick={handleProceedPayment}
                className="w-full py-3.5 px-4 rounded-xl bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 text-zinc-950 font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer disabled:cursor-not-allowed"
              >
                {isSubmittingCheckout ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Đang kết nối cổng PayOS...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Thanh Toán VietQR Qua PayOS</span>
                  </>
                )}
              </button>

              <button
                disabled={isSubmittingCheckout}
                onClick={() => setShowCheckoutModal(false)}
                className="w-full py-2.5 px-4 text-xs font-bold text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Đổi gói khác / Hủy bỏ
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
