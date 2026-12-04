"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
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
  ArrowLeft,
  AlertCircle,
  AlertTriangle,
  Check,
  Info,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import {
  checkTrainerCompatibility,
  ContestedSlotItem,
  ContestedMatchItem,
} from "@/lib/schedule-compatibility";
import { QuickAvailabilityPicker } from "@/components/customer/onboarding/QuickAvailabilityPicker";
import { useActivePtPackage } from "@/hooks/useActivePtPackage";
import ConfirmPTPackageModal from "./ConfirmPTPackageModal";

export interface TrainerOption {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  specialization: string;
  trainerTier?: string;
  ratingAvg: number;
  totalReviews: number;
  activeClients?: number;
  maxClients?: number;
  isFullyBooked?: boolean;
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

interface AvailabilitySlot {
  id?: string;
  dayOfWeek: number;
  dayLabel?: string;
  startTime: string;
  endTime: string;
  note?: string;
}

interface BusySession {
  sessionId: string;
  startTime: string;
  endTime: string;
}

const DAY_LABELS: Record<number, string> = {
  2: "Monday",
  3: "Tuesday",
  4: "Wednesday",
  5: "Thursday",
  6: "Friday",
  7: "Saturday",
  8: "Sunday",
};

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
  const [mounted, setMounted] = useState(false);
  const { activePtPackage } = useActivePtPackage(isOpen && isSignedIn);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Schedule compatibility checking UC-14.2
  const [isCheckingSchedule, setIsCheckingSchedule] = useState(false);
  const [memberSlots, setMemberSlots] = useState<AvailabilitySlot[]>([]);
  const [matchingSlotsCount, setMatchingSlotsCount] = useState<number>(0);
  const [pendingTrainer, setPendingTrainer] = useState<TrainerOption | null>(null);
  const [showWarningModal, setShowWarningModal] = useState(false);
  const [showInlinePicker, setShowInlinePicker] = useState(false);
  const [pendingBusySessions, setPendingBusySessions] = useState<BusySession[]>([]);
  const [pendingContestedSlots, setPendingContestedSlots] = useState<ContestedSlotItem[]>([]);
  const [scheduleNotice, setScheduleNotice] = useState<{
    highCount: number;
    moderateCount: number;
    slots: ContestedMatchItem[];
  } | null>(null);

  const handleClose = () => {
    setConfirmingTrainer(null);
    setPendingTrainer(null);
    setShowWarningModal(false);
    setShowInlinePicker(false);
    setScheduleNotice(null);
    setCheckoutError(null);
    setIsCheckingOut(false);
    onClose();
  };

  // Fetch approved trainers
  useEffect(() => {
    if (!isOpen) return;

    let ignore = false;
    async function loadTrainers() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch("/api/trainers", { cache: "no-store" });
        if (!res.ok) {
          throw new Error(`Server responded with error ${res.status}`);
        }
        const data: TrainerOption[] = await res.json();
        if (!ignore) {
          setTrainers(data);
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message = err instanceof Error ? err.message : "An error occurred";
          setError(message || "Unable to load trainer list.");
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

  // Lọc HLV theo đúng 3 cấp bậc: JUNIOR, SENIOR, MASTER (Bỏ ALL)
  const requiredTier = packageItem.trainerTier && packageItem.trainerTier !== "ALL"
    ? packageItem.trainerTier
    : null;

  const filteredTrainers = trainers.filter((t) => {
    // 1. Lọc theo tier gói tập nếu gói chỉ định cụ thể
    if (requiredTier && t.trainerTier && t.trainerTier !== requiredTier) {
      return false;
    }

    // 2. Lọc theo tab tier (ALL, JUNIOR, SENIOR, MASTER)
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

  // Bước 1: Khách hàng click "Chọn HLV này" -> Kiểm tra lịch rảnh UC-14.2 & công suất
  const handleSelectTrainer = async (trainer: TrainerOption) => {
    if (!isSignedIn) {
      router.push(`/login?redirect=/packages?packageId=${packageItem.id}&trainerId=${trainer.id}`);
      return;
    }

    const isSameActivePt = Boolean(
      activePtPackage?.trainerId && trainer.id === activePtPackage.trainerId
    );
    if (activePtPackage?.trainerId && !isSameActivePt) {
      return;
    }

    if (trainer.isFullyBooked && !isSameActivePt) {
      alert("This trainer has reached their maximum client capacity. Please select another trainer!");
      return;
    }

    setCheckoutError(null);
    setIsCheckingSchedule(true);
    setShowWarningModal(false);
    setShowInlinePicker(false);

    try {
      // 1. Fetch customer availability (UC-14.2)
      let customerSlots: AvailabilitySlot[] = [];
      try {
        const availRes = await api.get<{ data: AvailabilitySlot[] }>(
          "/api/customer-availabilities/my-availability"
        );
        customerSlots = Array.isArray(availRes?.data) ? availRes.data : [];
      } catch (err) {
        console.warn("Unable to fetch customer availability:", err);
      }
      setMemberSlots(customerSlots);

      // 2. Fetch trainer 14-day busy schedule + contested slots
      let busySessions: BusySession[] = [];
      let contestedSlots: ContestedSlotItem[] = [];
      try {
        const schedRes = await api.get<{
          busySessions?: BusySession[];
          contestedSlots?: ContestedSlotItem[];
        }>(`/api/trainers/${trainer.id}/schedule`);
        busySessions = schedRes?.busySessions || [];
        contestedSlots = schedRes?.contestedSlots || [];
      } catch (err) {
        console.warn("Unable to fetch trainer schedule:", err);
      }
      setPendingBusySessions(busySessions);
      setPendingContestedSlots(contestedSlots);

      // 3. Match slots using shared HCM schedule compatibility helper
      if (customerSlots.length === 0) {
        setMatchingSlotsCount(0);
        setScheduleNotice(null);
        setPendingTrainer(trainer);
        setShowWarningModal(true);
      } else {
        const compat = checkTrainerCompatibility(
          customerSlots,
          busySessions,
          contestedSlots
        );
        setMatchingSlotsCount(compat.matchedCount);
        setScheduleNotice(
          compat.contestedMatches.length > 0
            ? {
                highCount: compat.highContestedCount,
                moderateCount: compat.moderateContestedCount,
                slots: compat.contestedMatches,
              }
            : null
        );

        if (compat.matchedCount < 2) {
          setPendingTrainer(trainer);
          setShowWarningModal(true);
        } else {
          setConfirmingTrainer(trainer);
        }
      }
    } catch (err) {
      console.error("Schedule matching error:", err);
      setConfirmingTrainer(trainer);
    } finally {
      setIsCheckingSchedule(false);
    }
  };

  // Step 2: Customer clicks Proceed to payment in popup -> Redirect to PayOS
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
        throw new Error(res?.message || "Unable to create checkout link");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Payment gateway connection error";
      setCheckoutError(message);
      setIsCheckingOut(false);
    }
  };

  if (!isOpen || !mounted) return null;

  if (confirmingTrainer) {
    return (
      <ConfirmPTPackageModal
        isOpen={true}
        onClose={handleClose}
        packageItem={packageItem}
        trainer={confirmingTrainer}
        formatVND={formatVND}
        onConfirmCheckout={handleConfirmCheckout}
        isCheckingOut={isCheckingOut}
        checkoutError={checkoutError}
        onChangeTrainer={() => setConfirmingTrainer(null)}
        onEditAvailability={() => {
          setPendingTrainer(confirmingTrainer);
          setShowInlinePicker(true);
          setShowWarningModal(true);
          setConfirmingTrainer(null);
        }}
        scheduleNotice={scheduleNotice}
      />
    );
  }

  return createPortal(
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#111622] border border-white/[0.08] rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 shadow-2xl relative max-h-[90vh] overflow-y-auto my-auto animate-in zoom-in-95 duration-200">
        {/* Close button */}
        <button
          onClick={handleClose}
          disabled={isCheckingOut}
          className="absolute top-5 right-5 w-7 h-7 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Modal Header */}
        <div className="space-y-2 pr-8">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                  <span>Trainer Selection Step</span>
                </div>
                <Link
                  href={`/trainer-recommendation?pkgId=${packageItem.id}`}
                  onClick={handleClose}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Not sure? Try AI Coach Match</span>
                </Link>
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white leading-tight">
                Select Your Personal Trainer (PT)
              </h2>
              <div className="flex flex-wrap items-center gap-2 pt-0.5 text-xs">
                <span className="font-medium text-zinc-300">Package:</span>
                <span className="px-2 py-0.5 rounded-md bg-[#090d14] border border-white/[0.07] text-emerald-400 font-semibold">
                  {packageItem.name}
                </span>
                {packageItem.totalSessions ? (
                  <span className="text-zinc-400 font-normal">
                    • {packageItem.totalSessions} 1-on-1 sessions
                  </span>
                ) : null}
                <span className="text-emerald-400 font-mono font-bold ml-auto tabular-nums">
                  {formatVND(packageItem.price)}
                </span>
              </div>
            </div>

            {/* Search & Tier Filters */}
            <div className="space-y-2.5 pt-0.5">
              <div className="relative">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search by trainer name, specialty (Hypertrophy, Fat loss...)"
                  className="w-full pl-9 pr-4 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/30 rounded-lg text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
                />
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
              </div>

              {/* If package does not specify tier, show All Trainers + 3 tiers */}
              {!requiredTier ? (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  {[
                    { id: "ALL", label: "All Trainers" },
                    { id: "JUNIOR", label: "Junior Tier (Up to 10 clients)" },
                    { id: "SENIOR", label: "Senior Tier (Up to 14 clients)" },
                    { id: "MASTER", label: "Master Tier (Up to 18 clients)" },
                  ].map((tab) => (
                    <button
                      key={tab.id}
                      onClick={() => setSelectedTier(tab.id)}
                      className={`px-3 py-1 rounded-md font-medium text-xs transition-all whitespace-nowrap cursor-pointer ${
                        selectedTier === tab.id
                          ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                          : "bg-[#090d14] border border-white/[0.08] text-zinc-400 hover:text-white"
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs text-emerald-300">
                  <ShieldCheck className="w-4 h-4 shrink-0 text-emerald-400" />
                  <span>
                    This package only applies to trainers with tier:{" "}
                    <strong className="text-white uppercase font-semibold">{requiredTier}</strong>
                  </span>
                </div>
              )}
            </div>

            {/* Active 1:1 PT package guard banner */}
            {activePtPackage && (
              <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                <div className="flex items-start gap-2.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div className="space-y-0.5">
                    <p className="font-bold text-amber-300">
                      You currently have an active 1:1 PT package
                      {activePtPackage.trainerName ? ` with ${activePtPackage.trainerName}` : ""}
                    </p>
                    <p className="text-[11px] text-zinc-300 leading-relaxed">
                      <strong>{activePtPackage.packageName}</strong> ({activePtPackage.remainingSessions} sessions remaining). You can still renew with{" "}
                      <strong>{activePtPackage.trainerName || "your current trainer"}</strong>, while other trainers are locked until your current package ends.
                    </p>
                  </div>
                </div>
                <Link
                  href="/profile?tab=membership"
                  onClick={handleClose}
                  className="shrink-0 px-3 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-semibold text-[11px] transition text-center"
                >
                  View Package
                </Link>
              </div>
            )}

            {/* Trainers List */}
            <div className="max-h-[50vh] overflow-y-auto space-y-2.5 pr-1 scrollbar-thin scrollbar-thumb-zinc-800">
              {loading ? (
                <div className="space-y-2.5">
                  {[1, 2, 3].map((i) => (
                    <div
                      key={i}
                      className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] animate-pulse flex items-center gap-3"
                    >
                      <div className="w-12 h-12 rounded-lg bg-zinc-800" />
                      <div className="space-y-2 flex-1">
                        <div className="h-3.5 bg-zinc-800 rounded w-1/3" />
                        <div className="h-2.5 bg-zinc-800 rounded w-1/2" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : error ? (
                <div className="p-6 text-center text-xs text-rose-400 bg-rose-500/10 border border-rose-500/20 rounded-xl">
                  {error}
                </div>
              ) : filteredTrainers.length === 0 ? (
                <div className="p-8 text-center text-xs text-zinc-500 bg-[#090d14] border border-white/[0.07] rounded-xl space-y-2">
                  <Users className="w-7 h-7 mx-auto text-zinc-600" />
                  <p className="font-semibold text-zinc-400">No matching trainers found</p>
                  <p className="text-[11px]">Please try another search keyword or tier filter.</p>
                </div>
              ) : (
                filteredTrainers.map((coach) => {
                  const tierName =
                    coach.trainerTier === "MASTER"
                      ? "Master Coach"
                      : coach.trainerTier === "SENIOR"
                      ? "Senior Coach"
                      : "Junior Coach";

                  const maxLimit =
                    coach.maxClients ||
                    (coach.trainerTier === "MASTER"
                      ? 18
                      : coach.trainerTier === "SENIOR"
                      ? 14
                      : 10);
                  const isCoachFullyBooked =
                    coach.isFullyBooked || (coach.activeClients ?? 0) >= maxLimit;
                  const isLockedByOtherActivePt = Boolean(
                    activePtPackage?.trainerId && coach.id !== activePtPackage.trainerId
                  );
                  const isSameActivePt = Boolean(
                    activePtPackage?.trainerId && coach.id === activePtPackage.trainerId
                  );
                  const isBlockedFull = isCoachFullyBooked && !isSameActivePt;

                  return (
                    <div
                      key={coach.id}
                      className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group ${
                        isBlockedFull
                          ? "bg-[#090d14]/60 border-white/[0.04] opacity-60"
                          : "bg-[#090d14] border-white/[0.07] hover:border-white/20"
                      }`}
                    >
                      {/* Left: Avatar + Name + Specialization */}
                      <div className="flex items-center gap-3.5 flex-1 min-w-0">
                        <div className="relative w-14 h-14 rounded-xl overflow-hidden bg-zinc-900 border border-zinc-800 shrink-0">
                          {coach.avatarUrl ? (
                            <img
                              src={coach.avatarUrl}
                              alt={coach.fullName}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center bg-zinc-800 text-white font-semibold text-xs border border-white/[0.08]">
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
                            {coach.specialization || "Professional Fitness Trainer"}
                          </p>

                          <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-500 pt-0.5">
                            <span className="flex items-center gap-1 text-amber-400 font-bold">
                              <Star className="w-3 h-3 fill-amber-400 stroke-none" />
                              {coach.ratingAvg?.toFixed(1) || "5.0"} ({coach.totalReviews || 0})
                            </span>
                            <span className="flex items-center gap-1 text-emerald-400 font-semibold">
                              <CheckCircle2 className="w-3 h-3" /> Verified Certifications
                            </span>
                            {/* Client capacity */}
                            <span
                              className={`font-semibold ${
                                isCoachFullyBooked ? "text-rose-400" : "text-zinc-400"
                              }`}
                            >
                              {coach.activeClients ?? 0}/{maxLimit} clients
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-2 sm:self-center shrink-0">
                        <Link
                          href={`/trainers/${coach.id}`}
                          target="_blank"
                          className="px-3 py-2 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-800 text-[11px] font-bold text-zinc-300 hover:text-white transition-all text-center"
                        >
                          Profile
                        </Link>

                        <button
                          type="button"
                          disabled={isBlockedFull || isLockedByOtherActivePt}
                          onClick={() => handleSelectTrainer(coach)}
                          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                            isBlockedFull || isLockedByOtherActivePt
                              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50"
                              : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-md shadow-emerald-500/20 cursor-pointer"
                          }`}
                        >
                          {isBlockedFull ? (
                            <span>Fully Booked</span>
                          ) : isLockedByOtherActivePt ? (
                            <span>Locked</span>
                          ) : (
                            <>
                              <span>{isSameActivePt ? "Renew / Select" : "Select Trainer"}</span>
                              <ArrowRight className="w-3.5 h-3.5" />
                            </>
                          )}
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
                Secure online VietQR payment powered by <strong>PayOS</strong>
              </span>
              <button
                onClick={onClose}
                className="text-xs text-zinc-500 hover:text-zinc-300 font-bold transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
      </div>

      {/* ================= LOW SCHEDULE COMPATIBILITY WARNING MODAL ================= */}
      {showWarningModal && pendingTrainer && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="max-w-md w-full bg-[#111622] border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-5 relative">
            <button
              onClick={() => {
                setShowWarningModal(false);
                setPendingTrainer(null);
              }}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1.5">
              <h3 className="text-base font-semibold text-white">
                {memberSlots.length === 0
                  ? "Set Your Schedule"
                  : showInlinePicker && matchingSlotsCount >= 2
                  ? "Update Your Weekly Schedule"
                  : "Low Schedule Compatibility"}
              </h3>
              {!(showInlinePicker && matchingSlotsCount >= 2) && (
                <p className="text-xs text-zinc-400 leading-relaxed">
                  {memberSlots.length === 0 ? (
                    <>
                      Configure your profile &amp; weekly slots to match with{" "}
                      <strong className="text-zinc-200">{pendingTrainer.fullName}</strong>.
                    </>
                  ) : (
                    <>
                      Your schedule only matches{" "}
                      <span className="text-amber-400 font-semibold font-mono tabular-nums">
                        {matchingSlotsCount} slots/week
                      </span>{" "}
                      with <strong className="text-zinc-200">{pendingTrainer.fullName}</strong> (recommended &ge; 2).
                    </>
                  )}
                </p>
              )}
            </div>

            {/* Inline quick setup when availability is not set or user clicks Update Availability */}
            {memberSlots.length === 0 || showInlinePicker ? (
              <QuickAvailabilityPicker
                compact
                initialSlots={memberSlots}
                submitLabel="Save Availability"
                onSaved={(saved) => {
                  const normalized = saved.map((s, idx) => ({ id: s.id || String(idx), ...s }));
                  setMemberSlots(normalized);
                  const compat = checkTrainerCompatibility(
                    normalized,
                    pendingBusySessions,
                    pendingContestedSlots
                  );
                  setMatchingSlotsCount(compat.matchedCount);
                  setScheduleNotice(
                    compat.contestedMatches.length > 0
                      ? {
                          highCount: compat.highContestedCount,
                          moderateCount: compat.moderateContestedCount,
                          slots: compat.contestedMatches,
                        }
                      : null
                  );
                  setShowInlinePicker(false);
                  setConfirmingTrainer(pendingTrainer);
                  setShowWarningModal(false);
                  setPendingTrainer(null);
                }}
              />
            ) : (
              <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-2 text-xs">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Your saved availability:
                </div>
                <div className="space-y-1.5">
                  {memberSlots.map((s, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between text-[11px] text-zinc-300 py-0.5 border-b border-white/[0.05] last:border-0"
                    >
                      <span className="font-medium text-emerald-400">
                        {DAY_LABELS[s.dayOfWeek] || `Day ${s.dayOfWeek}`}:
                      </span>
                      <span className="font-mono tabular-nums">
                        {s.startTime} - {s.endTime}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {memberSlots.length === 0 || showInlinePicker ? (
              <button
                type="button"
                onClick={() => {
                  setShowInlinePicker(false);
                  setConfirmingTrainer(pendingTrainer);
                  setShowWarningModal(false);
                  setPendingTrainer(null);
                }}
                className="w-full py-2.5 px-4 rounded-xl border border-zinc-800 bg-zinc-900/60 hover:bg-zinc-800 text-zinc-400 hover:text-zinc-200 font-semibold text-xs text-center transition-all cursor-pointer"
              >
                Skip for now & Proceed Anyway
              </button>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowInlinePicker(true)}
                  className="py-3 px-4 rounded-xl border border-zinc-700 bg-zinc-800/80 hover:bg-zinc-800 text-zinc-200 hover:text-white font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Update Availability</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setConfirmingTrainer(pendingTrainer);
                    setShowWarningModal(false);
                    setPendingTrainer(null);
                  }}
                  className="py-3 px-4 rounded-xl bg-amber-500 hover:bg-amber-600 text-zinc-950 font-black text-xs text-center transition-all shadow-md shadow-amber-500/20 cursor-pointer"
                >
                  <span>Proceed Anyway</span>
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>,
    document.body
  );
}
