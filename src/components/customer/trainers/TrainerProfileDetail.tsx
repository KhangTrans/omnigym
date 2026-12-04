"use client";

import { useEffect, useState, use } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Star,
  Edit3,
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
import {
  checkTrainerCompatibility,
  ContestedSlotItem,
  ContestedMatchItem,
} from "@/lib/schedule-compatibility";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import { QuickAvailabilityPicker } from "@/components/customer/onboarding/QuickAvailabilityPicker";
import { useActivePtPackage } from "@/hooks/useActivePtPackage";
import { cn } from "@/lib/utils";
import ConfirmPTPackageModal from "@/components/customer/packages/ConfirmPTPackageModal";
import TrainerReviewModal from "./TrainerReviewModal";
import { ExpandableText } from "@/components/ui/expandable-text";
import { formatCurrency, formatVND } from "@/lib/format";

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
  customerId?: string;
  customerName: string;
  customerAvatar?: string | null;
  packageId?: string | null;
  packageName?: string | null;
  rating: number;
  comment?: string | null;
  replyComment?: string | null;
  editCount?: number;
  isEdited?: boolean;
  updatedAt?: string | null;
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
  contestedSlots?: ContestedSlotItem[];
  dayOffs?: Array<{
    id: string;
    offDate: string | null;
    dayOfWeek: number | null;
    reason: string | null;
  }>;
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

export default function TrainerProfileDetail({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const router = useRouter();
  const { isSignedIn, user } = useAuth();
  const resolvedParams = use(params);
  const trainerId = resolvedParams.id;

  const [trainer, setTrainer] = useState<TrainerDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isNotFound, setIsNotFound] = useState(false);

  const [selectedPackage, setSelectedPackage] = useState<PackageItem | null>(null);
  const { activePtPackage } = useActivePtPackage(isSignedIn);
  const [isCheckingSchedule, setIsCheckingSchedule] = useState(false);
  const [memberSlots, setMemberSlots] = useState<AvailabilitySlot[]>([]);
  const [matchingSlotsCount, setMatchingSlotsCount] = useState<number>(0);
  const [showLowCompatibilityModal, setShowLowCompatibilityModal] = useState(false);
  const [showInlinePicker, setShowInlinePicker] = useState(false);
  const [pendingBusySessions, setPendingBusySessions] = useState<TrainerPublicSchedule["busySessions"]>([]);
  const [pendingContestedSlots, setPendingContestedSlots] = useState<ContestedSlotItem[]>([]);
  const [scheduleNotice, setScheduleNotice] = useState<{
    highCount: number;
    moderateCount: number;
    slots: ContestedMatchItem[];
  } | null>(null);
  const [showCheckoutModal, setShowCheckoutModal] = useState(false);
  const [isSubmittingCheckout, setIsSubmittingCheckout] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [reviewToEdit, setReviewToEdit] = useState<Review | null>(null);
  const [reviewModalMode, setReviewModalMode] = useState<"create" | "edit">("create");
  const [reviewEligibilityLoading, setReviewEligibilityLoading] = useState(false);
  const [reviewToast, setReviewToast] = useState<{ message: string; type: "error" | "success" } | null>(null);

  const handleOpenEditReviewModal = (review: Review) => {
    setReviewToEdit(review);
    setReviewModalMode("edit");
    setShowReviewModal(true);
  };

  const handleOpenReviewModal = async () => {
    if (!isSignedIn) {
      router.push(`/login?redirect=/trainers/${trainerId}`);
      return;
    }
    if (user?.role !== "CUSTOMER") {
      setReviewToast({
        message: "Only customer accounts can submit reviews for personal trainers.",
        type: "error",
      });
      return;
    }

    const ownReview = trainer?.reviews?.find(
      (rev) =>
        (rev.customerId && (
          rev.customerId === user.id ||
          String(rev.customerId).toLowerCase() === String(user.id).toLowerCase()
        )) ||
        (user.fullName && rev.customerName === user.fullName) ||
        (user.customerCode && (rev as any).customerCode === user.customerCode)
    );

    try {
      setReviewEligibilityLoading(true);
      const res = await api.get<any>(`/api/trainers/${trainerId}/review-eligibility`);
      const data = res && "data" in res && res.data ? res.data : res;

      if (!data.isEligible) {
        setReviewToast({
          message: "You must complete at least 1 workout session with this trainer before submitting a review.",
          type: "error",
        });
        return;
      }

      if (data.hasReviewed || ownReview) {
        const targetReview = ownReview || {
          id: data.existingReview?.id,
          rating: data.existingReview?.rating || 5,
          comment: data.existingReview?.comment || "",
          customerName: user.fullName || "Member",
          createdAt: data.existingReview?.createdAt || new Date().toISOString(),
        };
        handleOpenEditReviewModal(targetReview as Review);
        return;
      }

      setReviewToEdit(null);
      setReviewModalMode("create");
      setShowReviewModal(true);
    } catch (err: any) {
      setReviewToast({
        message: err?.message || "Unable to check review eligibility. Please try again later.",
        type: "error",
      });
    } finally {
      setReviewEligibilityLoading(false);
    }
  };

  const handleReviewSuccess = (savedReview: any) => {
    const isEdit = reviewModalMode === "edit";
    setReviewToast({
      message: isEdit
        ? "Trainer review updated successfully!"
        : "Thank you for reviewing this trainer!",
      type: "success",
    });

    if (trainer) {
      if (isEdit) {
        setTrainer({
          ...trainer,
          ratingAvg: savedReview.newTrainerRatingAvg ?? trainer.ratingAvg,
          reviews: (trainer.reviews || []).map((r) =>
            r.id === savedReview.reviewId
              ? {
                  ...r,
                  rating: savedReview.rating,
                  comment: savedReview.comment,
                  isEdited: true,
                  editCount: savedReview.editCount,
                  updatedAt: savedReview.updatedAt,
                }
              : r
          ),
        });
      } else {
        const addedReview: Review = {
          id: savedReview.reviewId || Date.now().toString(),
          customerId: user?.id ? String(user.id) : undefined,
          rating: savedReview.rating,
          comment: savedReview.comment || "",
          packageName: savedReview.packageName || undefined,
          packageId: savedReview.packageId || undefined,
          customerName: user?.fullName || "Member",
          createdAt: savedReview.createdAt || new Date().toISOString(),
        };
        setTrainer({
          ...trainer,
          ratingAvg: savedReview.newTrainerRatingAvg ?? trainer.ratingAvg,
          reviewCount: (trainer.reviewCount || 0) + 1,
          reviews: [addedReview, ...(trainer.reviews || [])],
        });
      }
    }
  };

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
          throw new Error(`Server responded with status ${res.status}`);
        }
        const data: TrainerDetail = await res.json();
        if (isMounted) {
          setTrainer(data);
        }
      })
      .catch((err: unknown) => {
        if (!isMounted) return;
        const msg = err instanceof Error ? err.message : String(err);
        console.error("Error loading trainer profile:", msg);
        setError("Unable to load trainer profile from the server.");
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

  const handleSelectPackage = async (pkg: PackageItem) => {
    if (!isSignedIn) {
      router.push(`/login?redirect=${encodeURIComponent(`/trainers/${trainerId}#pt-packages`)}`);
      return;
    }

    const maxLimit =
      trainer?.maxClients ||
      (trainer?.trainerTier === "MASTER" ? 18 : trainer?.trainerTier === "SENIOR" ? 14 : 10);
    const isCoachFullyBooked =
      trainer?.isFullyBooked || (trainer?.activeClients ?? 0) >= maxLimit;

    const isSameActivePt = Boolean(
      activePtPackage?.trainerId && trainerId === activePtPackage.trainerId
    );
    if (activePtPackage?.trainerId && !isSameActivePt) {
      return;
    }

    if (isCoachFullyBooked && !isSameActivePt) {
      alert("This trainer has reached maximum client capacity. Please select another trainer.");
      return;
    }

    setSelectedPackage(pkg);
    setIsCheckingSchedule(true);
    setShowInlinePicker(false);
    setCheckoutError(null);

    try {
      let customerSlots: AvailabilitySlot[] = [];
      try {
        const availRes = await api.get<{ data: AvailabilitySlot[] }>(
          "/api/customer-availabilities/my-availability"
        );
        customerSlots = Array.isArray(availRes?.data) ? availRes.data : [];
      } catch (err) {
        console.warn("Unable to load member availability:", err);
      }
      setMemberSlots(customerSlots);

      let trainerSchedule: TrainerPublicSchedule | null = null;
      try {
        const schedRes = await fetch(`/api/trainers/${trainerId}/schedule`, {
          cache: "no-store",
        });
        if (schedRes.ok) {
          trainerSchedule = await schedRes.json();
        }
      } catch (err) {
        console.warn("Unable to load trainer schedule:", err);
      }

      const busySessions = trainerSchedule?.busySessions || [];
      const contestedSlots = trainerSchedule?.contestedSlots || [];
      setPendingBusySessions(busySessions);
      setPendingContestedSlots(contestedSlots);

      if (customerSlots.length === 0) {
        setMatchingSlotsCount(0);
        setScheduleNotice(null);
        setShowLowCompatibilityModal(true);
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
          setShowLowCompatibilityModal(true);
        } else {
          setShowCheckoutModal(true);
        }
      }
    } catch (err) {
      console.error("Error checking schedule compatibility:", err);
      setShowCheckoutModal(true);
    } finally {
      setIsCheckingSchedule(false);
    }
  };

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
        throw new Error(res?.message || "Failed to receive checkout link from PayOS");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : String(err);
      console.error("Error initiating payment:", msg);
      setCheckoutError(msg || "An error occurred while creating the checkout order.");
      setIsSubmittingCheckout(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-6xl mx-auto pb-16 animate-pulse">
        <div className="h-4 bg-white/[0.05] rounded w-1/4" />
        <div className="h-56 bg-[#111622] rounded-2xl border border-white/[0.08]" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <div className="h-44 bg-[#111622] rounded-xl border border-white/[0.08]" />
            <div className="h-44 bg-[#111622] rounded-xl border border-white/[0.08]" />
          </div>
          <div className="h-80 bg-[#111622] rounded-xl border border-white/[0.08]" />
        </div>
      </div>
    );
  }

  if (isNotFound) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-5">
        <div className="w-12 h-12 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto">
          <AlertCircle className="w-6 h-6" />
        </div>
        <div className="space-y-1.5">
          <h2 className="text-xl font-bold text-white">
            Trainer Not Found or Inactive
          </h2>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            The trainer profile you are looking for may have been removed or the URL is incorrect.
          </p>
        </div>
        <div className="pt-1">
          <Link
            href="/trainers"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View Trainer Directory</span>
          </Link>
        </div>
      </div>
    );
  }

  if (error || !trainer) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto shadow-lg shadow-red-500/5">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white">An Error Occurred While Loading Data</h2>
          <p className="text-sm text-zinc-400">{error || "Unable to retrieve trainer profile information."}</p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setReloadKey((prev) => prev + 1)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-sm hover:bg-emerald-600 transition-all cursor-pointer"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
          <Link
            href="/trainers"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl border border-white/[0.08] bg-[#090d14] text-zinc-300 font-medium text-sm hover:text-white transition-all"
          >
            <span>Back to Trainer List</span>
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
      {/* 1. Breadcrumbs */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
          <Link href="/" className="hover:text-emerald-400 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <Link href="/trainers" className="hover:text-emerald-400 transition-colors">
            Trainers
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-200 truncate max-w-xs">{trainer.fullName}</span>
        </div>

        <Link
          href="/trainers"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to Trainer List</span>
        </Link>
      </div>

      {/* 2. Hero Profile Header Card */}
      <div className="relative rounded-2xl border border-white/[0.08] bg-[#111622] p-5 sm:p-6 md:p-8 space-y-6 shadow-xs overflow-hidden">
        <div className="relative flex flex-col md:flex-row items-center md:items-start gap-6 md:gap-8">
          {/* Avatar */}
          <div className="relative w-32 h-32 md:w-40 md:h-40 rounded-xl overflow-hidden border border-white/10 bg-[#090d14] shrink-0">
            {trainer.avatarUrl ? (
              <img
                src={trainer.avatarUrl}
                alt={trainer.fullName}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-white/[0.04] text-white text-3xl font-semibold">
                {getInitials(trainer.fullName)}
              </div>
            )}
            <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-zinc-950/80 backdrop-blur-md text-[10px] font-medium text-emerald-400 border border-emerald-500/20">
              Active Trainer
            </div>
          </div>

          {/* Core Info */}
          <div className="flex-1 text-center md:text-left space-y-3">
            <div className="flex flex-wrap items-center justify-center md:justify-start gap-2">
              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> Verified Credentials
              </span>

              <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/30 flex items-center gap-1.5">
                <Award className="w-3.5 h-3.5" /> {tierLabel}
              </span>

              {isFullyBooked ? (
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/30 flex items-center gap-1.5">
                  <AlertCircle className="w-3.5 h-3.5" /> Fully Booked ({trainer.activeClients}/{maxClientsLimit} clients)
                </span>
              ) : (
                <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 flex items-center gap-1.5">
                  <Users className="w-3.5 h-3.5" /> Accepting Clients ({trainer.activeClients}/{maxClientsLimit} clients)
                </span>
              )}
            </div>

            <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-tight">
              {trainer.fullName}
            </h1>

            <p className="text-xs font-semibold text-emerald-400">
              {trainer.specialization}
            </p>

            {/* 4 Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="p-3 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-0.5">
                <div className="flex items-center justify-center md:justify-start gap-1 text-[11px] text-zinc-400">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  <span>Rating</span>
                </div>
                <div className="text-base font-bold text-white tabular-nums">
                  {trainer.ratingAvg.toFixed(1)} <span className="text-xs text-zinc-500 font-normal">/ 5.0</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-0.5">
                <div className="flex items-center justify-center md:justify-start gap-1 text-[11px] text-zinc-400">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Reviews</span>
                </div>
                <div className="text-base font-bold text-white tabular-nums">
                  {trainer.reviewCount} <span className="text-xs text-zinc-500 font-normal">reviews</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-0.5">
                <div className="flex items-center justify-center md:justify-start gap-1 text-[11px] text-zinc-400">
                  <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Completed</span>
                </div>
                <div className="text-base font-bold text-white tabular-nums">
                  {trainer.completedSessions} <span className="text-xs text-zinc-500 font-normal">sessions</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-0.5">
                <div className="flex items-center justify-center md:justify-start gap-1 text-[11px] text-zinc-400">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Tier</span>
                </div>
                <div className="text-base font-bold text-white">
                  {tierLabel.replace(" Coach", "")}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* 3. Main 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 sm:gap-8 items-start">
        {/* LEFT COLUMN: BIO, CERTIFICATES, PT PACKAGES, REVIEWS */}
        <div className="lg:col-span-2 space-y-6">
          {/* Biography & Coaching Philosophy */}
          <div className="rounded-xl border border-white/[0.08] bg-[#111622] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">Biography & Coaching Philosophy</h2>
                <p className="text-xs text-zinc-400">Professional background and science-based fitness coaching philosophy</p>
              </div>
            </div>

            <p className="text-xs md:text-sm text-zinc-300 leading-relaxed pt-1">
              {trainer.bio ||
                "Dedicated personal trainer crafting customized fitness journeys tailored to each member's goals."}
            </p>
          </div>

          {/* Verified Certificates */}
          <div className="rounded-xl border border-white/[0.08] bg-[#111622] p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Award className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-base font-semibold text-white">
                  International Certifications ({trainer.certificates.length})
                </h2>
                <p className="text-xs text-zinc-400">
                  Verified and approved by OmniGym Management
                </p>
              </div>
            </div>

            <div className="space-y-2.5 pt-1">
              {trainer.certificates.map((cert) => (
                <div
                  key={cert.id}
                  className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 text-xs font-semibold text-white">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{cert.name}</span>
                    </div>
                    <div className="text-[11px] text-zinc-400 pl-6">
                      Issued by: <strong className="text-zinc-300 font-medium">{cert.issuer}</strong>
                    </div>
                  </div>

                  <span className="self-start sm:self-center px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-medium">
                    {cert.status}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* Coaching Packages */}
          <div
            id="pt-packages"
            className="rounded-xl border border-white/[0.08] bg-[#111622] p-5 sm:p-6 space-y-5 scroll-mt-24"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Dumbbell className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {tierLabel} Coaching Packages (1:1)
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Standardized programs optimized for your goals by certified specialists
                  </p>
                </div>
              </div>

              {isFullyBooked && (
                <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                  Trainer Fully Booked
                </span>
              )}
            </div>

            {/* Privileges & Carry-over Banner */}
            <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 space-y-1 text-xs">
              <div className="flex items-center gap-2 font-medium text-emerald-400">
                <Check className="w-4 h-4" />
                <span>Exclusive Privileges with Personal Training Packages</span>
              </div>
              <p className="text-zinc-300 leading-relaxed text-[11px]">
                • <strong className="font-semibold text-white">Full Gym Access:</strong> Complimentary access to all gym equipment and facilities for the duration of the PT package.
              </p>
              <p className="text-zinc-300 leading-relaxed text-[11px]">
                • <strong className="font-semibold text-white">Seamless Membership Extension:</strong> If you have an active membership, your gym access will automatically extend after your current package expires.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              {trainer.packages.length === 0 ? (
                <div className="col-span-full p-6 text-center text-xs text-zinc-500 bg-[#090d14] rounded-xl border border-white/[0.07]">
                  This trainer does not currently have active coaching packages available. Please check back later.
                </div>
              ) : (
                trainer.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className={`p-4 sm:p-5 rounded-xl border space-y-4 flex flex-col justify-between transition-all ${
                      isFullyBooked
                        ? "bg-[#090d14]/60 border-white/[0.05] opacity-60"
                        : "bg-[#090d14] border-white/[0.07] hover:border-white/20"
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex items-center justify-between text-[11px] font-medium text-emerald-400">
                        <span className="tabular-nums">{pkg.totalSessions} sessions • {pkg.durationDays} days</span>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-[10px]">
                          {tierLabel}
                        </span>
                      </div>
                      <h3 className="text-sm font-semibold text-white leading-tight min-h-10 line-clamp-2">
                        {pkg.name}
                      </h3>
                      <p className="text-[11px] text-zinc-400">
                        Includes full gym access and 1-on-1 private coaching tailored to your routine.
                      </p>
                    </div>

                    <div className="pt-3 border-t border-white/[0.07] space-y-3">
                      <div className="flex items-baseline justify-between">
                        <span className="text-xs text-zinc-400">Package Price:</span>
                        <span className="text-base font-bold text-white font-mono tabular-nums">
                          {formatVND(pkg.price)}
                        </span>
                      </div>

                      <div className="space-y-2">
                        {activePtPackage?.trainerId && trainerId !== activePtPackage.trainerId ? (
                          <p className="text-[11px] text-amber-300 bg-amber-500/10 border border-amber-500/25 rounded-lg px-2.5 py-2 leading-relaxed">
                            You currently have an active 1:1 PT package with <strong>{activePtPackage.trainerName || "another trainer"}</strong> ({activePtPackage.remainingSessions} sessions left). You can only renew with that trainer until it ends.
                          </p>
                        ) : activePtPackage?.trainerId === trainerId ? (
                          <p className="text-[11px] text-emerald-300 bg-emerald-500/10 border border-emerald-500/25 rounded-lg px-2.5 py-2 leading-relaxed">
                            Renewing with your current PT — your new package will start after your active one ({activePtPackage.remainingSessions} sessions left).
                          </p>
                        ) : null}
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={
                              (isFullyBooked && activePtPackage?.trainerId !== trainerId) ||
                              isCheckingSchedule ||
                              Boolean(activePtPackage?.trainerId && trainerId !== activePtPackage.trainerId)
                            }
                            onClick={() => handleSelectPackage(pkg)}
                            className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 ${
                              (isFullyBooked && activePtPackage?.trainerId !== trainerId) || (activePtPackage?.trainerId && trainerId !== activePtPackage.trainerId)
                                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/[0.05]"
                                : "bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
                            }`}
                          >
                            {isCheckingSchedule && selectedPackage?.id === pkg.id ? (
                              <>
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                                <span>Checking schedule...</span>
                              </>
                            ) : isFullyBooked && activePtPackage?.trainerId !== trainerId ? (
                              <span>Trainer Fully Booked</span>
                            ) : activePtPackage?.trainerId && trainerId !== activePtPackage.trainerId ? (
                              <span>Active w/ Other PT</span>
                            ) : (
                              <>
                                <span>
                                  {activePtPackage?.trainerId === trainerId
                                    ? "Renew With This PT"
                                    : "Select This Package"}
                                </span>
                                <ChevronRight className="w-3.5 h-3.5" />
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Member Reviews */}
          <div className="rounded-xl border border-white/[0.08] bg-[#111622] p-5 sm:p-6 space-y-5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                  <Star className="w-4 h-4 fill-emerald-400" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Member Reviews</h2>
                  <p className="text-xs text-zinc-400">
                    Genuine feedback from members who trained with this coach
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-3 text-right">
                {(() => {
                  const userOwnReview = trainer?.reviews?.find(
                    (rev) =>
                      Boolean(user) &&
                      ((rev.customerId && (
                        rev.customerId === user?.id ||
                        String(rev.customerId).toLowerCase() === String(user?.id).toLowerCase()
                      )) ||
                      (user?.fullName && rev.customerName === user?.fullName) ||
                      (user?.customerCode && (rev as any).customerCode === user?.customerCode))
                  );
                  return (
                    <button
                      type="button"
                      disabled={reviewEligibilityLoading}
                      onClick={handleOpenReviewModal}
                      className="px-3.5 py-1.5 rounded-xl text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                      title={userOwnReview ? "Edit your review for this trainer" : "Review trainer performance and service quality"}
                    >
                      {reviewEligibilityLoading ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : userOwnReview ? (
                        <Edit3 className="w-3.5 h-3.5 text-emerald-400" />
                      ) : (
                        <Star className="w-3.5 h-3.5 fill-emerald-400" />
                      )}
                      <span>{userOwnReview ? "Edit Your Review" : "Write a Review"}</span>
                    </button>
                  );
                })()}
                <div>
                  <div className="text-base font-bold text-amber-400 flex items-center gap-1 tabular-nums">
                    <Star className="w-4 h-4 fill-amber-400" />
                    <span>{trainer.ratingAvg.toFixed(1)}</span>
                  </div>
                  <div className="text-[10px] text-zinc-500 tabular-nums">{trainer.reviewCount} reviews</div>
                </div>
              </div>
            </div>

            {reviewToast && (
              <div className={cn(
                "p-3 rounded-xl border text-xs flex items-center gap-2 animate-in fade-in duration-200",
                reviewToast.type === "success"
                  ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-300"
                  : "bg-rose-500/10 border-rose-500/20 text-rose-300"
              )}>
                {reviewToast.type === "success" ? (
                  <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
                ) : (
                  <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
                )}
                <span>{reviewToast.message}</span>
              </div>
            )}

            <div className="space-y-3 pt-1">
              {trainer.reviews.length === 0 ? (
                <div className="text-xs text-zinc-500 p-4 text-center">
                  No reviews yet for this trainer.
                </div>
              ) : (
                trainer.reviews.map((rev) => {
                  const isOwnReview = Boolean(
                    user &&
                    ((rev.customerId && (
                      rev.customerId === user.id ||
                      String(rev.customerId).toLowerCase() === String(user.id).toLowerCase()
                    )) ||
                    (user.fullName && rev.customerName === user.fullName) ||
                    (user.customerCode && (rev as any).customerCode === user.customerCode))
                  );
                  const isEdited = rev.isEdited || (rev.editCount && rev.editCount > 0);

                  return (
                    <div
                      key={rev.id}
                      className={cn(
                        "p-3.5 rounded-xl bg-[#090d14] border space-y-2.5",
                        isOwnReview
                          ? "border-emerald-500/30 ring-1 ring-emerald-500/20"
                          : "border-white/[0.07]"
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2.5">
                          <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-semibold text-white border border-white/10">
                            {rev.customerName.slice(0, 1)}
                          </div>
                          <div>
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className="text-xs font-semibold text-white">{rev.customerName}</span>
                              {isOwnReview && (
                                <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                                  You
                                </span>
                              )}
                              {isEdited && (
                                <span className="text-[10px] text-zinc-500">(Edited)</span>
                              )}
                              {rev.packageName && (
                                <span className="px-2 py-0.5 rounded text-[10px] bg-white/[0.04] text-zinc-400 border border-white/[0.06]">
                                  {rev.packageName}
                                </span>
                              )}
                            </div>
                            <div className="text-[10px] text-zinc-500 tabular-nums">
                              {new Date(rev.createdAt).toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-0.5 text-amber-400">
                          {Array.from({ length: rev.rating }).map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                          ))}
                        </div>
                      </div>

                      <div className="pl-9">
                        <ExpandableText
                          text={rev.comment}
                          maxLength={180}
                          maxLines={3}
                          className="text-xs text-zinc-300 leading-relaxed"
                          buttonClassName="text-emerald-400 hover:text-emerald-300"
                        />
                      </div>

                      {rev.replyComment && (
                        <div className="ml-9 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-xs text-emerald-300/90 space-y-1">
                          <div className="font-semibold text-[10px] uppercase text-emerald-400">
                            Trainer Reply:
                          </div>
                          <ExpandableText
                            text={rev.replyComment}
                            maxLength={160}
                            maxLines={3}
                            className="text-xs text-emerald-300/90 leading-relaxed"
                            buttonClassName="text-emerald-400 hover:text-emerald-300"
                          />
                        </div>
                      )}

                      {isOwnReview && (
                        <div className="pl-9 pt-1 flex items-center justify-between text-[11px]">
                          {(rev.editCount || 0) >= 2 ? (
                            <span className="text-zinc-500 italic">Edit limit reached</span>
                          ) : (
                            <button
                              type="button"
                              onClick={() => handleOpenEditReviewModal(rev)}
                              className="flex items-center gap-1 text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer font-medium"
                            >
                              <Edit3 className="w-3 h-3" />
                              <span>Edit</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: STICKY ACTION PANEL */}
        <div className="lg:col-span-1 lg:sticky lg:top-24 space-y-5">
          <div className="rounded-xl border border-white/[0.08] bg-[#111622] p-5 sm:p-6 space-y-5 shadow-xs">
            <div className="space-y-1 pb-4 border-b border-white/[0.07]">
              <div className="text-[11px] font-medium text-emerald-400">
                Train with Coach
              </div>
              <h3 className="text-base font-semibold text-white leading-tight">
                {trainer.fullName}
              </h3>
            </div>

            {/* Capacity status */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-2">
              <div className="flex items-center justify-between text-xs">
                <span className="text-zinc-400">Client Capacity:</span>
                <span className="font-semibold text-white tabular-nums">
                  {trainer.activeClients} / {maxClientsLimit} clients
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
              <p className="text-[11px] text-zinc-500 pt-0.5">
                {isFullyBooked
                  ? "Trainer has reached maximum capacity and paused new enrollments to maintain coaching quality."
                  : "Trainer is currently accepting new clients for personalized 1-on-1 coaching."}
              </p>
            </div>

            {/* Actions */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={scrollToPackages}
                className="w-full py-3 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-all flex items-center justify-center gap-2 text-center cursor-pointer active:scale-[0.99]"
              >
                <Calendar className="w-4 h-4" />
                <span>View Packages & Enroll</span>
              </button>

              <Link
                href={`/messages?coach=${trainer.id}`}
                className="w-full py-2.5 px-4 rounded-lg bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.04] text-zinc-200 hover:text-white font-medium text-xs transition-all flex items-center justify-center gap-2 text-center"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>Message Coach Directly</span>
              </Link>
            </div>

            {/* Guarantee points */}
            <div className="pt-4 border-t border-white/[0.07] space-y-2 text-[11px] text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>100% 1-on-1 coaching for optimal technique</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Full gym access included during package validity</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Personalized nutrition plan & dietary guidance</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>Automatic extension after current membership expires</span>
              </div>
            </div>

            {/* Fast support */}
            <div className="p-3 rounded-xl bg-[#090d14] border border-white/[0.07] flex items-center gap-3">
              <div className="w-7 h-7 rounded-lg bg-white/[0.05] text-emerald-400 flex items-center justify-center shrink-0">
                <Phone className="w-3.5 h-3.5" />
              </div>
              <div className="text-[11px] space-y-0.5">
                <div className="font-medium text-zinc-200">Need Consultation?</div>
                <div className="text-zinc-400">
                  Front desk hotline: <strong className="text-white font-medium">1900 8888</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* SCHEDULE COMPATIBILITY MODAL */}
      {showLowCompatibilityModal &&
        selectedPackage &&
        typeof document !== "undefined" &&
        createPortal(
          <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
            <div className="max-w-md w-full max-h-[90vh] overflow-y-auto bg-[#111622] border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-5 relative">
            <button
              onClick={() => setShowLowCompatibilityModal(false)}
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
                      <strong className="text-zinc-200">{trainer.fullName}</strong>.
                    </>
                  ) : (
                    <>
                      Your schedule only matches{" "}
                      <span className="text-amber-400 font-semibold font-mono tabular-nums">
                        {matchingSlotsCount} sessions/week
                      </span>{" "}
                      with <strong className="text-zinc-200">{trainer.fullName}</strong> (recommended &ge; 2).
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
                  setShowLowCompatibilityModal(false);
                  setShowCheckoutModal(true);
                }}
              />
            ) : (
              <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-2 text-xs">
                <div className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">
                  Your Saved Available Hours:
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
                  setShowLowCompatibilityModal(false);
                  setShowCheckoutModal(true);
                }}
                className="w-full min-h-[44px] sm:min-h-0 py-2.5 px-4 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.04] text-zinc-400 hover:text-zinc-200 font-medium text-xs text-center transition-all cursor-pointer"
              >
                Skip for now & Proceed Anyway
              </button>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => setShowInlinePicker(true)}
                  className="min-h-[44px] sm:min-h-0 py-2.5 px-4 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.04] text-zinc-200 hover:text-white font-medium text-xs text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>Update Availability</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => {
                    setShowLowCompatibilityModal(false);
                    setShowCheckoutModal(true);
                  }}
                  className="min-h-[44px] sm:min-h-0 py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs text-center transition-all cursor-pointer"
                >
                  <span>Proceed Anyway</span>
                </button>
              </div>
            )}
          </div>
        </div>,
        document.body
      )}

      {/* CHECKOUT MODAL */}
      <ConfirmPTPackageModal
        isOpen={showCheckoutModal && !!selectedPackage}
        onClose={() => setShowCheckoutModal(false)}
        packageItem={selectedPackage}
        trainer={trainer}
        formatVND={formatVND}
        onConfirmCheckout={handleProceedPayment}
        isCheckingOut={isSubmittingCheckout}
        checkoutError={checkoutError}
        onEditAvailability={() => {
          setShowCheckoutModal(false);
          setShowInlinePicker(true);
          setShowLowCompatibilityModal(true);
        }}
        scheduleNotice={scheduleNotice}
      />

      {/* TRAINER REVIEW MODAL (UC-63, UC-65) */}
      <TrainerReviewModal
        isOpen={showReviewModal}
        onClose={() => {
          setShowReviewModal(false);
          setReviewToEdit(null);
          setReviewModalMode("create");
        }}
        trainerId={trainer.id}
        trainerName={trainer.fullName}
        mode={reviewModalMode}
        reviewId={reviewToEdit?.id}
        initialData={reviewToEdit}
        onSuccess={handleReviewSuccess}
      />
    </div>
  );
}