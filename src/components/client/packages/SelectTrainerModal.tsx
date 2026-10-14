"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  X,
  Search,
  Star,
  CheckCircle2,
  ArrowRight,
  Loader2,
  Users,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";

export interface TrainerOption {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  specialization: string;
  trainerTier?: string;
  ratingAvg: number;
  totalReviews: number;
  bio?: string | null;
  verifiedCertificates?: { name: string; issuingOrg: string }[];
}

export interface PackageSelectTarget {
  id: string;
  name: string;
  price: number;
  durationDays?: number;
  totalSessions?: number;
  trainerTier?: string;
}

interface SelectTrainerModalProps {
  isOpen: boolean;
  onClose: () => void;
  packageItem: PackageSelectTarget | null;
  formatVND: (amount: number) => string;
}

export default function SelectTrainerModal({
  isOpen,
  onClose,
  packageItem,
  formatVND,
}: SelectTrainerModalProps) {
  const router = useRouter();
  const { isSignedIn } = useAuth();

  const [trainers, setTrainers] = useState<TrainerOption[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTier, setSelectedTier] = useState<string>("ALL");
  const [confirmingTrainer, setConfirmingTrainer] = useState<TrainerOption | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Fetch approved trainers
  useEffect(() => {
    if (!isOpen) {
      setConfirmingTrainer(null);
      setCheckoutError(null);
      setIsCheckingOut(false);
      return;
    }

    let ignore = false;
    async function loadTrainers() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/trainers", { cache: "no-store" });
        if (!res.ok) {
          throw new Error(`Máy chủ phản hồi mã lỗi ${res.status}`);
        }
        const data: TrainerOption[] = await res.json();
        if (!ignore) {
          setTrainers(data);
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message = err instanceof Error ? err.message : "Đã xảy ra lỗi";
          setError(message || "Không thể tải danh sách huấn luyện viên.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadTrainers();
    return () => {
      ignore = true;
    };
  }, [isOpen]);

  if (!isOpen || !packageItem) return null;

  // Lọc HLV theo tier của gói (nếu gói chỉ định JUNIOR/SENIOR/MASTER)
  const requiredTier = packageItem.trainerTier && packageItem.trainerTier !== "ALL"
    ? packageItem.trainerTier
    : null;

  const filteredTrainers = trainers.filter((t) => {
    // 1. Lọc theo tier gói tập
    if (requiredTier && t.trainerTier && t.trainerTier !== requiredTier) {
      return false;
    }

    // 2. Lọc theo tab tier chọn thủ công (nếu gói là ALL)
    if (!requiredTier && selectedTier !== "ALL" && t.trainerTier !== selectedTier) {
      return false;
    }

    // 3. Tìm kiếm theo tên hoặc chuyên môn
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = t.fullName.toLowerCase().includes(q);
      const matchSpec = t.specialization?.toLowerCase().includes(q);
      return matchName || matchSpec;
    }

    return true;
  });

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  // Bước 1: Khách hàng click "Chọn HLV này" -> Mở màn hình xác nhận popup
  const handleSelectTrainer = (trainer: TrainerOption) => {
    if (!isSignedIn) {
      router.push(`/login?redirect=/goi-tap/${packageItem.id}?trainerId=${trainer.id}`);
      return;
    }
    setCheckoutError(null);
    setConfirmingTrainer(trainer);
  };

  // Bước 2: Khách hàng click "Tiến hành thanh toán" trong popup xác nhận -> Chuyển PayOS
  const handleConfirmCheckout = async () => {
    if (!confirmingTrainer) return;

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
        packageId: packageItem.id,
        trainerId: confirmingTrainer.id,
        returnUrl: `${origin}/payment/success`,
        cancelUrl: `${origin}/payment/cancel`,
      });

      if (res?.data?.checkoutUrl) {
        window.location.href = res.data.checkoutUrl;
      } else {
        throw new Error(res?.message || "Không thể tạo liên kết thanh toán");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi kết nối cổng thanh toán";
      setCheckoutError(message);
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl max-w-2xl w-full p-5 sm:p-7 space-y-5 shadow-2xl relative my-auto animate-in zoom-in-95 duration-200">
        {/* Nút đóng */}
        <button
          onClick={onClose}
          disabled={isCheckingOut}
          className="absolute top-5 right-5 w-8 h-8 rounded-full bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        {/* MÀN HÌNH 2: POPUP XÁC NHẬN ĐĂNG KÝ GÓI PT VỚI HLV ĐÃ CHỌN */}
        {confirmingTrainer ? (
          <div className="space-y-6 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 pb-3 border-b border-zinc-800">
              <button
                type="button"
                onClick={() => setConfirmingTrainer(null)}
                disabled={isCheckingOut}
                className="p-1.5 rounded-lg hover:bg-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h3 className="text-lg font-black text-white">
                Xác nhận đăng ký gói PT 1-kèm-1
              </h3>
            </div>

            <div className="space-y-3 bg-[#070b13] p-4 rounded-2xl border border-zinc-800/80">
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Gói đăng ký:</span>
                <span className="font-bold text-white text-right">{packageItem.name}</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Huấn luyện viên:</span>
                <span className="font-bold text-emerald-400">
                  {confirmingTrainer.fullName} ({confirmingTrainer.trainerTier === "MASTER" ? "Master" : confirmingTrainer.trainerTier === "SENIOR" ? "Senior" : "Junior"})
                </span>
              </div>
              {packageItem.totalSessions ? (
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Số buổi tập kèm:</span>
                  <span className="font-bold text-emerald-400">{packageItem.totalSessions} buổi kèm 1-1</span>
                </div>
              ) : null}
              {packageItem.durationDays ? (
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Thời hạn sử dụng:</span>
                  <span className="font-bold text-emerald-400">{packageItem.durationDays} ngày</span>
                </div>
              ) : null}
              <div className="flex justify-between text-xs pt-2 border-t border-zinc-800">
                <span className="text-zinc-300 font-bold">Thành tiền:</span>
                <span className="font-black text-white font-mono text-base">{formatVND(packageItem.price)}</span>
              </div>
            </div>

            {checkoutError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="p-3.5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-300 leading-relaxed">
              Thanh toán trực tuyến quét mã VietQR tự động qua cổng <strong>PayOS</strong>. Gói tập sẽ được kích hoạt ngay khi giao dịch hoàn tất.
            </div>

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setConfirmingTrainer(null)}
                disabled={isCheckingOut}
                className="flex-1 py-3 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all disabled:opacity-50 cursor-pointer"
              >
                Chọn lại HLV khác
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
        ) : (
          /* MÀN HÌNH 1: DANH SÁCH HUẤN LUYỆN VIÊN ĐỦ ĐIỀU KIỆN */
          <>
            {/* Modal Header */}
            <div className="space-y-2 pr-8">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Sparkles className="w-3 h-3" /> Bước chọn Huấn luyện viên
              </div>
              <h2 className="text-xl sm:text-2xl font-black text-white leading-tight">
                Chọn Huấn Luyện Viên Cá Nhân (PT)
              </h2>
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="font-bold text-zinc-300">Gói đăng ký:</span>
                <span className="px-2.5 py-0.5 rounded-lg bg-[#070b13] border border-zinc-800 text-emerald-400 font-extrabold">
                  {packageItem.name}
                </span>
                {packageItem.totalSessions ? (
                  <span className="text-zinc-400 font-medium">
                    • {packageItem.totalSessions} buổi kèm 1-1
                  </span>
                ) : null}
                <span className="text-emerald-400 font-mono font-black ml-auto">
                  {formatVND(packageItem.price)}
                </span>
              </div>
            </div>

            {/* Search & Tier Filters */}
            <div className="space-y-3 pt-1">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Tìm kiếm theo tên HLV, chuyên môn (Tăng cơ, Giảm mỡ...)"
                  className="w-full pl-9 pr-4 py-2.5 bg-[#070b13] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
              </div>

              {/* Nếu gói tập áp dụng mọi HLV thì cho phép lọc tab Cấp bậc */}
              {!requiredTier ? (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  {[
                    { id: "ALL", label: "Tất cả cấp bậc" },
                    { id: "MASTER", label: "Master" },
                    { id: "SENIOR", label: "Senior" },
                    { id: "JUNIOR", label: "Junior" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedTier(tab.id)}
                      className={`px-3 py-1 rounded-lg font-bold text-xs transition-all whitespace-nowrap cursor-pointer ${
                        selectedTier === tab.id
                          ? "bg-emerald-500 text-zinc-950 font-black shadow-md shadow-emerald-500/20"
                          : "bg-[#070b13] border border-zinc-800 text-zinc-400 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>
                    Gói tập này áp dụng cho cấp bậc Huấn luyện viên:{" "}
                    <strong className="text-white uppercase font-black">{requiredTier}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Danh sách Huấn luyện viên */}
            <div className="max-h-[50vh] overflow-y-auto space-y-3 pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
              {loading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-4 rounded-2xl bg-[#070b13]/60 border border-zinc-800/80 animate-pulse flex items-center gap-3"
                    >
                      <div className="w-14 h-14 rounded-xl bg-zinc-800" />
                      <div className="space-y-2 flex-1">
                        <div className="h-4 bg-zinc-800 rounded w-1/3" />
                        <div className="h-3 bg-zinc-800 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="p-6 text-center text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-2xl">
                  {error}
                </div>
              ) : filteredTrainers.length === 0 ? (
                <div className="p-8 text-center text-xs text-zinc-500 bg-[#070b13]/40 border border-zinc-800/60 rounded-2xl space-y-2">
                  <Users className="w-8 h-8 mx-auto text-zinc-600" />
                  <p className="font-bold text-zinc-400">Không tìm thấy huấn luyện viên phù hợp</p>
                  <p className="text-[11px]">Vui lòng thử lại với từ khóa tìm kiếm hoặc cấp bậc khác.</p>
                </div>
              ) : (
                filteredTrainers.map((coach) => {
                  const tierName =
                    coach.trainerTier === "MASTER"
                      ? "Master"
                      : coach.trainerTier === "SENIOR"
                      ? "Senior"
                      : "Junior";

                  return (
                    <div
                      key={coach.id}
                      className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800/80 hover:border-emerald-500/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 group"
                    >
                      {/* Cột trái: Avatar + Tên + Chuyên môn */}
                      <div className="flex items-center gap-3.5 flex-1 min-w-0">
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0">
                          {coach.avatarUrl ? (
                            <img
                              src={coach.avatarUrl}
                              alt={coach.fullName}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-gradient-to-tr from-emerald-500/20 to-emerald-600/30 text-white font-black text-sm">
                              {getInitials(coach.fullName)}
                            </div>
                          )}
                        </div>

                        <div className="space-y-1 min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <h4 className="text-sm font-black text-white truncate group-hover:text-emerald-400 transition-colors">
                              {coach.fullName}
                            </h4>
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                              {tierName}
                            </span>
                          </div>

                          <p className="text-xs text-zinc-400 truncate">
                            {coach.specialization || "Huấn luyện viên thể hình chuyên nghiệp"}
                          </p>

                          <div className="flex items-center gap-3 text-[11px] text-zinc-500 pt-0.5">
                            <span className="flex items-center gap-1 text-amber-400 font-bold">
                              <Star className="w-3 h-3 fill-amber-400 stroke-none" />
                              {coach.ratingAvg?.toFixed(1) || "5.0"} ({coach.totalReviews || 0})
                            </span>
                            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-3 h-3" /> Đã duyệt bằng cấp
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Cột phải: Thao tác */}
                      <div className="flex items-center gap-2 sm:self-center shrink-0">
                        <Link
                          href={`/huan-luyen-vien/${coach.id}#pt-packages`}
                          target="_blank"
                          className="px-3 py-2 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-800 text-[11px] font-bold text-zinc-300 hover:text-white transition-all text-center"
                        >
                          Hồ sơ
                        </Link>

                        <button
                          type="button"
                          onClick={() => handleSelectTrainer(coach)}
                          className="px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <span>Chọn HLV này</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            {/* Footer info */}
            <div className="pt-2 border-t border-zinc-800/80 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-zinc-400">
              <span>
                Thanh toán trực tuyến bảo mật quét mã VietQR tự động qua cổng <strong>PayOS</strong>
              </span>
              <button
                onClick={onClose}
                className="text-xs text-zinc-500 hover:text-zinc-300 font-bold transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
