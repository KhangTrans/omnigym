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
import { formatCurrency } from "@/lib/format";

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
  2: "Monday",
  3: "Tuesday",
  4: "Wednesday",
  5: "Thursday",
  6: "Friday",
  7: "Saturday",
  8: "Sunday",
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

  const formatVND = (amount: number) => {
    return formatCurrency(amount);
  };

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
      router.push(`/login?redirect=${encodeURIComponent(`/huan-luyen-vien/${trainerId}#pt-packages`)}`);
      return;
    }

    const maxLimit =
      trainer?.maxClients ||
      (trainer?.trainerTier === "MASTER" ? 18 : trainer?.trainerTier === "SENIOR" ? 14 : 10);
    const isCoachFullyBooked =
      trainer?.isFullyBooked || (trainer?.activeClients ?? 0) >= maxLimit;

    if (isCoachFullyBooked) {
      alert("This trainer has reached maximum client capacity. Please select another trainer.");
      return;
    }

    setSelectedPackage(pkg);
    setIsCheckingSchedule(true);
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

      if (customerSlots.length === 0) {
        setMatchingSlotsCount(0);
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

        if (matchCount < 2) {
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
            href="/huan-luyen-vien"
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
            href="/huan-luyen-vien"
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
          <Link href="/huan-luyen-vien" className="hover:text-emerald-400 transition-colors">
            Trainers
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-200 truncate max-w-xs">{trainer.fullName}</span>
        </div>

        <Link
          href="/huan-luyen-vien"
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

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={isFullyBooked || isCheckingSchedule}
                          onClick={() => handleSelectPackage(pkg)}
                          className={`w-full py-2.5 rounded-lg text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-1.5 ${
                            isFullyBooked
                              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/[0.05]"
                              : "bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
                          }`}
                        >
                          {isCheckingSchedule && selectedPackage?.id === pkg.id ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              <span>Checking schedule...</span>
                            </>
                          ) : isFullyBooked ? (
                            <span>Trainer Fully Booked</span>
                          ) : (
                            <>
                              <span>Select This Package</span>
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

              <div className="text-right">
                <div className="text-base font-bold text-amber-400 flex items-center gap-1 tabular-nums">
                  <Star className="w-4 h-4 fill-amber-400" />
                  <span>{trainer.ratingAvg.toFixed(1)}</span>
                </div>
                <div className="text-[10px] text-zinc-500 tabular-nums">{trainer.reviewCount} reviews</div>
              </div>
            </div>

            <div className="space-y-3 pt-1">
              {trainer.reviews.length === 0 ? (
                <div className="text-xs text-zinc-500 p-4 text-center">
                  No reviews yet for this trainer.
                </div>
              ) : (
                trainer.reviews.map((rev) => (
                  <div
                    key={rev.id}
                    className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div className="w-7 h-7 rounded-full bg-zinc-800 flex items-center justify-center text-xs font-semibold text-white border border-white/10">
                          {rev.customerName.slice(0, 1)}
                        </div>
                        <div>
                          <div className="text-xs font-semibold text-white">{rev.customerName}</div>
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

                    <p className="text-xs text-zinc-300 leading-relaxed pl-9">
                      {rev.comment}
                    </p>

                    {rev.replyComment && (
                      <div className="ml-9 p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/10 text-xs text-emerald-300/90 space-y-1">
                        <div className="font-semibold text-[10px] uppercase text-emerald-400">
                          Trainer Reply:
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
                href={`/tin-nhan?coach=${trainer.id}`}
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
      {showLowCompatibilityModal && selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="max-w-md w-full bg-[#111622] border border-amber-500/30 rounded-2xl p-6 shadow-xl space-y-5 relative">
            <button
              onClick={() => setShowLowCompatibilityModal(false)}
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
                  ? "Weekly Availability Not Set"
                  : "Low Schedule Compatibility"}
              </h3>
              <p className="text-xs text-zinc-300 leading-relaxed">
                {memberSlots.length === 0 ? (
                  <>
                    You haven&apos;t saved your recurring weekly availability in the system. To avoid scheduling conflicts with Coach <strong>{trainer.fullName}</strong>, we recommend setting up your availability first.
                  </>
                ) : (
                  <>
                    Your available hours and Coach <strong>{trainer.fullName}</strong>&apos;s working schedule only overlap{" "}
                    <span className="text-amber-400 font-semibold font-mono tabular-nums">
                      {matchingSlotsCount} sessions/week
                    </span>{" "}
                    (fewer than 2 recommended sessions/week).
                  </>
                )}
              </p>
              <p className="text-[11px] text-zinc-400">
                {memberSlots.length === 0
                  ? "You can still proceed with payment and configure your availability later in your Profile."
                  : "You may experience scheduling constraints when booking recurring weekly sessions."}
              </p>
            </div>

            {/* Saved availability list */}
            {memberSlots.length > 0 && (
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

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
              <button
                type="button"
                onClick={() => {
                  setShowLowCompatibilityModal(false);
                  router.push("/profile?tab=availability");
                }}
                className="py-2.5 px-4 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.04] text-zinc-200 hover:text-white font-medium text-xs text-center transition-all flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Update Availability</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
              <button
                onClick={() => {
                  setShowLowCompatibilityModal(false);
                  setShowCheckoutModal(true);
                }}
                className="py-2.5 px-4 rounded-lg bg-amber-500 hover:bg-amber-400 text-zinc-950 font-semibold text-xs text-center transition-all cursor-pointer"
              >
                <span>Proceed Anyway</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CHECKOUT MODAL */}
      {showCheckoutModal && selectedPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="max-w-lg w-full bg-[#111622] border border-white/[0.08] rounded-2xl p-5 sm:p-6 shadow-xl space-y-5 relative max-h-[90vh] overflow-y-auto">
            <button
              disabled={isSubmittingCheckout}
              onClick={() => setShowCheckoutModal(false)}
              className="absolute top-5 right-5 text-zinc-400 hover:text-white cursor-pointer disabled:opacity-50"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Header */}
            <div className="space-y-1 text-center sm:text-left">
              <div className="text-[10px] font-semibold uppercase tracking-wider text-emerald-400">
                Confirm Service Registration
              </div>
              <h2 className="text-lg font-bold text-white">
                Personal Training Package Order
              </h2>
            </div>

            {/* Order summary */}
            <div className="p-4 rounded-xl bg-[#090d14] border border-white/[0.07] space-y-3.5 text-xs">
              {/* Trainer info */}
              <div className="flex items-center gap-3 pb-3 border-b border-white/[0.07]">
                <div className="w-10 h-10 rounded-lg overflow-hidden bg-zinc-800 border border-white/10 shrink-0">
                  {trainer.avatarUrl ? (
                    <img
                      src={trainer.avatarUrl}
                      alt={trainer.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-emerald-400 font-semibold">
                      {getInitials(trainer.fullName)}
                    </div>
                  )}
                </div>
                <div className="space-y-0.5">
                  <div className="text-[10px] text-zinc-400 uppercase tracking-wider">
                    Assigned Coach
                  </div>
                  <div className="text-sm font-semibold text-white">{trainer.fullName}</div>
                  <div className="text-[11px] text-emerald-400 font-medium">
                    {tierLabel} • {trainer.specialization}
                  </div>
                </div>
              </div>

              {/* Package info */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Selected Package:</span>
                  <span className="font-semibold text-white text-right">{selectedPackage.name}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">1:1 Coaching Sessions:</span>
                  <span className="font-semibold text-emerald-400 font-mono tabular-nums">
                    {selectedPackage.totalSessions} sessions
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Validity Period:</span>
                  <span className="font-medium text-zinc-200 tabular-nums">
                    {selectedPackage.durationDays} days
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-zinc-400">Gym Privileges:</span>
                  <span className="font-medium text-emerald-400 flex items-center gap-1">
                    <Check className="w-3.5 h-3.5" /> Full Access Included
                  </span>
                </div>
              </div>

              {/* Carry-over policy */}
              <div className="p-3 rounded-lg bg-emerald-500/5 border border-emerald-500/15 space-y-1 text-[11px] text-zinc-300">
                <div className="font-semibold text-emerald-400 flex items-center gap-1">
                  <Info className="w-3.5 h-3.5" />
                  <span>Membership Extension Policy</span>
                </div>
                <p className="leading-relaxed">
                  If you currently have an active membership, your gym access from this PT package will automatically extend seamlessly after your existing membership expires.
                </p>
              </div>

              {/* Total amount */}
              <div className="pt-2 border-t border-white/[0.07] flex items-baseline justify-between">
                <span className="text-sm font-semibold text-white">Total Payment:</span>
                <span className="text-xl font-bold text-emerald-400 font-mono tabular-nums">
                  {formatVND(selectedPackage.price)}
                </span>
              </div>
            </div>

            {/* Error banner */}
            {checkoutError && (
              <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-xs text-red-400 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{checkoutError}</span>
              </div>
            )}

            <div className="space-y-2">
              <div className="p-3 rounded-lg border border-emerald-500/20 bg-emerald-500/10 text-xs text-emerald-300 leading-relaxed">
                Online payment via VietQR powered by <strong>PayOS</strong>. Package activates immediately upon completion.
              </div>

              <div className="p-3 rounded-lg border border-amber-500/20 bg-amber-500/5 text-[11px] text-amber-300/90 leading-relaxed flex items-start gap-2">
                <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  <strong className="font-semibold text-white">Physical Safety Notice:</strong> After payment, please complete the quick health assessment (approx. 2 minutes) so your coach can review injury history and unlock session bookings.
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="space-y-2 pt-1">
              <button
                disabled={isSubmittingCheckout}
                onClick={handleProceedPayment}
                className="w-full py-3 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 text-zinc-950 font-semibold text-xs transition-all flex items-center justify-center gap-2 cursor-pointer disabled:cursor-not-allowed"
              >
                {isSubmittingCheckout ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Connecting to PayOS...</span>
                  </>
                ) : (
                  <>
                    <CreditCard className="w-4 h-4" />
                    <span>Pay via PayOS QR Code</span>
                  </>
                )}
              </button>

              <button
                disabled={isSubmittingCheckout}
                onClick={() => setShowCheckoutModal(false)}
                className="w-full py-2 px-4 text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                Choose Another / Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}