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
  AlertTriangle,
  Check,
  Info,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";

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

interface DayOff {
  id: string;
  dayOfWeek: number | null;
  offDate: string | null;
  reason?: string | null;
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
  const [selectedTier, setSelectedTier] = useState<string>("JUNIOR");
  const [confirmingTrainer, setConfirmingTrainer] = useState<TrainerOption | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  // Schedule compatibility checking UC-14.2
  const [isCheckingSchedule, setIsCheckingSchedule] = useState(false);
  const [memberSlots, setMemberSlots] = useState<AvailabilitySlot[]>([]);
  const [matchingSlotsCount, setMatchingSlotsCount] = useState<number>(0);
  const [pendingTrainer, setPendingTrainer] = useState<TrainerOption | null>(null);
  const [showWarningModal, setShowWarningModal] = useState(false);

  const handleClose = () => {
    setConfirmingTrainer(null);
    setPendingTrainer(null);
    setShowWarningModal(false);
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

    // 2. Lọc theo tab tier (3 tier: JUNIOR, SENIOR, MASTER)
    if (!requiredTier && t.trainerTier !== selectedTier) {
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

  const timeToMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  // Bước 1: Khách hàng click "Chọn HLV này" -> Kiểm tra lịch rảnh UC-14.2 & công suất
  const handleSelectTrainer = async (trainer: TrainerOption) => {
    if (!isSignedIn) {
      router.push(`/login?redirect=/goi-tap?packageId=${packageItem.id}&trainerId=${trainer.id}`);
      return;
    }

    if (trainer.isFullyBooked) {
      alert("This trainer has reached their maximum client capacity. Please select another trainer!");
      return;
    }

    setCheckoutError(null);
    setIsCheckingSchedule(true);
    setShowWarningModal(false);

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

      // 2. Fetch trainer 14-day busy schedule
      let busySessions: BusySession[] = [];
      let dayOffs: DayOff[] = [];
      try {
        const schedRes = await api.get<{ busySessions?: BusySession[]; dayOffs?: DayOff[] }>(
          `/api/trainers/${trainer.id}/schedule`
        );
        busySessions = schedRes?.busySessions || [];
        dayOffs = schedRes?.dayOffs || [];
      } catch (err) {
        console.warn("Unable to fetch trainer schedule:", err);
      }

      // 3. Match slots
      if (customerSlots.length === 0) {
        // Customer has not set availability -> trigger warning
        setMatchingSlotsCount(0);
        setPendingTrainer(trainer);
        setShowWarningModal(true);
      } else {
        let matchCount = 0;
        customerSlots.forEach((slot) => {
          const slotJsDay = slot.dayOfWeek === 8 ? 0 : slot.dayOfWeek - 1;
          const isRecurringDayOff = dayOffs.some(
            (d) => d.dayOfWeek !== null && d.dayOfWeek === slotJsDay
          );
          if (isRecurringDayOff) return;

          const slotStartMin = timeToMinutes(slot.startTime);
          const slotEndMin = timeToMinutes(slot.endTime);

          const hasConflict = busySessions.some((b: BusySession) => {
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
        if (matchCount < 2) {
          // Less than 2 matches/week -> trigger warning
          setPendingTrainer(trainer);
          setShowWarningModal(true);
        } else {
          // 2 or more matches -> straight to confirmation popup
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

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-[#111622] border border-white/[0.08] rounded-2xl max-w-2xl w-full p-5 sm:p-6 space-y-5 shadow-2xl relative my-auto animate-in zoom-in-95 duration-200">
        {/* Close button */}
        <button
          onClick={handleClose}
          disabled={isCheckingOut}
          className="absolute top-5 right-5 w-7 h-7 rounded-lg bg-zinc-800/80 hover:bg-zinc-700 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-50"
        >
          <X className="w-4 h-4" />
        </button>

        {/* SCREEN 2: CONFIRM PT ENROLLMENT WITH SELECTED TRAINER */}
        {confirmingTrainer ? (
          <div className="space-y-5 animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center gap-2 pb-3 border-b border-white/[0.07]">
              <button
                type="button"
                onClick={() => {
                  setConfirmingTrainer(null);
                }}
                disabled={isCheckingOut}
                className="p-1 rounded-lg hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
              </button>
              <h3 className="text-base font-semibold text-white">
                Confirm 1-on-1 PT Package Enrollment
              </h3>
            </div>

            <div className="space-y-3 bg-[#090d14] p-4 rounded-xl border border-white/[0.07] text-xs">
              <div className="flex justify-between">
                <span className="text-zinc-400">Package:</span>
                <span className="font-bold text-white text-right">{packageItem.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-zinc-400">Trainer:</span>
                <span className="font-bold text-emerald-400">
                  {confirmingTrainer.fullName} ({confirmingTrainer.trainerTier === "MASTER" ? "Master" : confirmingTrainer.trainerTier === "SENIOR" ? "Senior" : "Junior"})
                </span>
              </div>
              {packageItem.totalSessions ? (
                <div className="flex justify-between">
                  <span className="text-zinc-400">Training Sessions:</span>
                  <span className="font-bold text-emerald-400 font-mono">{packageItem.totalSessions} 1-on-1 sessions</span>
                </div>
              ) : null}
              {packageItem.durationDays ? (
                <div className="flex justify-between">
                  <span className="text-zinc-400">Validity Period:</span>
                  <span className="font-bold text-zinc-200">{packageItem.durationDays} days</span>
                </div>
              ) : null}
              <div className="flex justify-between">
                <span className="text-zinc-400">Gym Access Benefit:</span>
                <span className="font-bold text-emerald-400 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Full Facility Access
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-zinc-800">
                <span className="text-zinc-300 font-bold">Total Amount:</span>
                <span className="font-black text-white font-mono text-base">{formatVND(packageItem.price)}</span>
              </div>
            </div>

            {/* Extension policy */}
            <div className="p-3 rounded-xl bg-emerald-500/5 border border-emerald-500/15 space-y-1 text-[11px] text-zinc-300">
              <div className="font-bold text-emerald-400 flex items-center gap-1">
                <Info className="w-3.5 h-3.5" />
                <span>Membership Extension Policy</span>
              </div>
              <p className="leading-relaxed">
                If you have an active gym membership, the gym access duration from this PT package will automatically extend following your existing expiration date.
              </p>
            </div>

            {checkoutError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 text-xs text-rose-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => {
                  setConfirmingTrainer(null);
                }}
                disabled={isCheckingOut}
                className="flex-1 py-3 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-all disabled:opacity-50 cursor-pointer"
              >
                Choose Another Trainer
              </button>
              <button
                type="button"
                onClick={handleConfirmCheckout}
                disabled={isCheckingOut || isCheckingSchedule}
                className="flex-1 py-3 rounded-xl text-xs font-black transition-all shadow-lg flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Connecting to PayOS...</span>
                  </>
                ) : isCheckingSchedule ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Checking schedule...</span>
                  </>
                ) : (
                  <span>Proceed to VietQR Checkout</span>
                )}
              </button>
            </div>
          </div>
        ) : (
          /* SCREEN 1: ELIGIBLE TRAINERS LIST */
          <>
            {/* Modal Header */}
            <div className="space-y-2 pr-8">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                <span>Trainer Selection Step</span>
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

              {/* If package does not specify tier, show 3 tiers */}
              {!requiredTier ? (
                <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
                  {[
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

                  return (
                    <div
                      key={coach.id}
                      className={`p-3.5 rounded-xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 group ${
                        isCoachFullyBooked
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
                          href={`/huan-luyen-vien/${coach.id}`}
                          target="_blank"
                          className="px-3 py-2 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-zinc-900/60 hover:bg-zinc-800 text-[11px] font-bold text-zinc-300 hover:text-white transition-all text-center"
                        >
                          Profile
                        </Link>

                        <button
                          type="button"
                          disabled={isCoachFullyBooked}
                          onClick={() => handleSelectTrainer(coach)}
                          className={`px-4 py-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                            isCoachFullyBooked
                              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-zinc-700/50"
                              : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-md shadow-emerald-500/20 cursor-pointer"
                          }`}
                        >
                          {isCoachFullyBooked ? (
                            <span>Fully Booked</span>
                          ) : (
                            <>
                              <span>Select Trainer</span>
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
          </>
        )}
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

            <div className="text-center space-y-2">
              <h3 className="text-base font-semibold text-white">
                {memberSlots.length === 0
                  ? "Availability Hours Not Set"
                  : "Low Schedule Compatibility"}
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {memberSlots.length === 0 ? (
                  <>
                    You haven't set your weekly available hours in the system yet. To avoid scheduling conflicts with Coach <strong>{pendingTrainer.fullName}</strong>, we recommend setting your availability first.
                  </>
                ) : (
                  <>
                    Your available hours and Coach <strong>{pendingTrainer.fullName}</strong>'s schedule only match{" "}
                    <span className="text-amber-400 font-semibold font-mono tabular-nums">
                      {matchingSlotsCount} slots/week
                    </span>{" "}
                    (recommended minimum is 2 slots/week).
                  </>
                )}
              </p>
              <p className="text-[11px] text-zinc-400">
                {memberSlots.length === 0
                  ? "You can still proceed with checkout and update your availability later in your profile."
                  : "You may encounter difficulties scheduling recurring workout sessions with this trainer."}
              </p>
            </div>

            {/* Saved availability detail */}
            {memberSlots.length > 0 && (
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  setShowWarningModal(false);
                  onClose();
                  router.push("/profile?tab=availability");
                }}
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
          </div>
        </div>
      )}
    </div>
  );
}
