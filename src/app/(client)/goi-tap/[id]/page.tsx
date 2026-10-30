"use client";

import { useEffect, useState, use, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import SelectTrainerModal from "@/components/client/packages/SelectTrainerModal";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import { formatCurrency } from "@/lib/format";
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
        throw new Error(`Server responded with error ${res.status}`);
      }

      const data: PackageDetail = await res.json();
      setPkg(data);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An error occurred";
      console.error("Error loading package details:", message);
      setError("Unable to load package details from the server.");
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
    return formatCurrency(amount);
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
        throw new Error(res?.message || "Failed to generate checkout link");
      }
    } catch (err: unknown) {
      console.error("Error creating checkout:", err);
      const message = err instanceof Error ? err.message : "An error occurred";
      setCheckoutError(
        message ||
          "An error occurred while creating PayOS payment link. Please try again later."
      );
      setIsCheckingOut(false);
    }
  };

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

  if (isNotFound) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center mx-auto shadow-sm">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white">Package Not Found or Discontinued</h2>
          <p className="text-xs text-zinc-400 max-w-md mx-auto">
            The service package you are looking for may have been discontinued or the link is incorrect.
          </p>
        </div>
        <div className="pt-2">
          <Link
            href="/goi-tap"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-all shadow-xs"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>View Available Packages</span>
          </Link>
        </div>
      </div>
    );
  }

  if (error || !pkg) {
    return (
      <div className="max-w-2xl mx-auto py-16 px-4 text-center space-y-6">
        <div className="w-16 h-16 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-center justify-center mx-auto shadow-sm">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 className="text-xl font-bold text-white">An Error Occurred While Loading Data</h2>
          <p className="text-xs text-zinc-400">{error || "Unable to retrieve package information."}</p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={fetchPackageDetail}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-xs hover:bg-emerald-400 transition-all cursor-pointer shadow-xs"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Retry</span>
          </button>
          <Link
            href="/goi-tap"
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 font-medium text-xs hover:text-white transition-all"
          >
            <span>Back to Packages</span>
          </Link>
        </div>
      </div>
    );
  }

  const isPT = pkg.type === "PT";
  const rawBenefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
  const rawPrivileges = Array.isArray(pkg.facilityPrivileges) ? pkg.facilityPrivileges : [];

  return (
    <div className="space-y-8 max-w-6xl mx-auto pb-20 text-zinc-300">
      {/* 1. BREADCRUMB */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-1">
        <div className="flex items-center gap-2 text-xs font-semibold text-zinc-400">
          <Link href="/" className="hover:text-emerald-400 transition-colors">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <Link href="/goi-tap" className="hover:text-emerald-400 transition-colors">
            Packages
          </Link>
          <ChevronRight className="w-3.5 h-3.5 text-zinc-600" />
          <span className="text-zinc-200 truncate max-w-xs">{pkg.name}</span>
        </div>

        <Link
          href="/goi-tap"
          className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Back to packages</span>
        </Link>
      </div>

      {/* 2. MAIN DETAIL GRID */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        {/* LEFT COLUMN: DETAILS, BENEFITS & POLICIES */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Card */}
          <div className="relative rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-5 overflow-hidden">
            <div className="relative space-y-3.5">
              <div className="flex flex-wrap items-center gap-2">
                {isPT ? (
                  <>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                      1-on-1 PT Coaching
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 tabular-nums">
                      {pkg.totalSessions} sessions
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide uppercase bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
                      {pkg.durationDisplay || `${pkg.durationDays} days`}
                    </span>
                  </>
                ) : (
                  <>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                      <BadgeCheck className="w-3.5 h-3.5" /> Official Membership
                    </span>
                    <span className="px-2.5 py-0.5 rounded-full text-[10px] font-medium tracking-wide uppercase bg-white/[0.04] text-zinc-300 border border-white/[0.08]">
                      {pkg.durationDisplay || `${pkg.durationDays} days`}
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

              {/* 4 Stats Cards */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-white/[0.06]">
                <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Duration</span>
                  </div>
                  <div className="text-xs font-semibold text-white tabular-nums">
                    {pkg.durationDisplay || `${pkg.durationDays} days`}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <UserCheck className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Training Sessions" : "Sessions"}</span>
                  </div>
                  <div className="text-xs font-semibold text-white tabular-nums">
                    {isPT ? `${pkg.totalSessions} 1:1 sessions` : "Unlimited"}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Format" : "Opening Hours"}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">
                    {isPT ? "1:1 Private" : "05:30 AM - 10:00 PM"}
                  </div>
                </div>

                <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                  <div className="flex items-center gap-1.5 text-zinc-400 text-[11px]">
                    {isPT ? (
                      <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                    ) : (
                      <BadgeCheck className="w-3.5 h-3.5 text-emerald-400" />
                    )}
                    <span>{isPT ? "Booking" : "Check-in"}</span>
                  </div>
                  <div className="text-xs font-semibold text-white">
                    {isPT ? "Flexible with Coach" : "FaceID & QR Code"}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Benefits Block */}
          {rawBenefits.length > 0 && (
            <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {isPT
                      ? "Personal Training Privileges"
                      : "Membership Privileges"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    {isPT
                      ? "Personalized workout plans and dedicated guidance throughout your fitness journey"
                      : "Access facilities and amenities included in your package"}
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

          {/* Facility Privileges */}
          {rawPrivileges.length > 0 && (
            <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <Dumbbell className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">Eligible Training Areas & Facilities</h2>
                  <p className="text-xs text-zinc-400">Training equipment and specialized gym areas included in this package</p>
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

          {/* Terms & Policies */}
          {pkg.termsAndPolicies && pkg.termsAndPolicies.length > 0 && (
            <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                  <HelpCircle className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-base font-semibold text-white">
                    {isPT ? "PT Policies & Guidelines" : "Usage Terms & Policies"}
                  </h2>
                  <p className="text-xs text-zinc-400">
                    Transparent terms designed to ensure the best experience and rights for members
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

        {/* RIGHT COLUMN: PURCHASE & CHECKOUT PANEL */}
        <div className="lg:col-span-1 lg:sticky lg:top-24 space-y-4">
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-5">
            <div className="space-y-1 pb-3 border-b border-white/[0.06]">
              <div className="text-[10px] font-medium uppercase tracking-wider text-emerald-400">
                {isPT ? "1:1 PT Service Pricing" : "Package Pricing"}
              </div>
              <div className="text-base font-semibold text-white leading-snug">{pkg.name}</div>
            </div>

            <div className="space-y-3">
              <div className="flex items-baseline justify-between pt-1">
                <span className="text-xs font-medium text-zinc-300">Total Payment:</span>
                <div className="text-right">
                  <div className="text-2xl font-semibold text-white tabular-nums">{formatVND(pkg.price)}</div>
                  <div className="text-[10px] text-zinc-500">Includes all listed services and amenities</div>
                </div>
              </div>

              {isPT && pkg.totalSessions > 0 && (
                <div className="flex items-center justify-between p-2.5 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-xs">
                  <span className="text-zinc-400">Equivalent rate:</span>
                  <span className="font-medium text-emerald-400 tabular-nums">
                    {formatVND(Math.round(pkg.price / pkg.totalSessions))}/session
                  </span>
                </div>
              )}
            </div>

            {isPT && designatedTrainer && (
              <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08] space-y-1">
                <div className="flex items-center justify-between text-[10px] font-medium uppercase tracking-wider text-emerald-400">
                  <span className="flex items-center gap-1">
                    <UserCheck className="w-3.5 h-3.5" /> Assigned Trainer
                  </span>
                  <button
                    type="button"
                    onClick={() => setShowSelectTrainerModal(true)}
                    className="text-zinc-400 hover:text-white underline cursor-pointer"
                  >
                    Change
                  </button>
                </div>
                <div className="text-sm font-semibold text-white">{designatedTrainer.fullName}</div>
              </div>
            )}

            {activePackageLimitReached && (
              <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20 text-xs text-amber-300 flex items-start gap-2 leading-relaxed">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
                <span>
                  You currently have 2 active {isPT ? "PT" : "membership"} packages (including 1 in-use package and 1 continuous renewal under policy BR-025). Please complete your current packages before purchasing additional ones.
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
                  ? "Maximum 2 Packages Limit Reached"
                  : isPT && !trainerId
                    ? "Select Trainer & Enroll"
                    : isPT
                      ? "Enroll in PT Package"
                      : "Enroll in Package Now"}
              </span>
              {!activePackageLimitReached && <ArrowRight className="w-4 h-4" />}
            </button>

            <div className="space-y-2 pt-2 border-t border-white/[0.06] text-xs text-zinc-400">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span>
                  {isPT
                    ? "Contract activates on your first training session"
                    : "Activates automatically upon first check-in"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span>
                  {isPT
                    ? "Flexible session freeze support up to 30 days"
                    : "Flexible membership freeze support based on term"}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0 text-emerald-400" />
                <span>Secure online payments via PayOS & VNPay</span>
              </div>
            </div>

            <div className="p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08] flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center shrink-0">
                <Phone className="w-4 h-4" />
              </div>
              <div>
                <div className="text-xs font-semibold text-white">Need Direct Consultation?</div>
                <div className="text-[11px] text-zinc-400">
                  Front desk hotline: <strong className="text-emerald-400 tabular-nums">1900 8888</strong>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* CHECKOUT MODAL */}
      {showCheckoutModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl max-w-md w-full p-5 sm:p-6 space-y-5 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.08]">
              <h3 className="text-base font-semibold text-white">
                {isPT ? "Confirm 1:1 PT Package Enrollment" : "Confirm Package Enrollment"}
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
                <span className="text-zinc-400">Package:</span>
                <span className="font-semibold text-white text-right">{pkg.name}</span>
              </div>
              {isPT && (
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Training sessions:</span>
                  <span className="font-medium text-emerald-400 tabular-nums">{pkg.totalSessions} 1:1 sessions</span>
                </div>
              )}
              {trainerId && (
                <div className="flex justify-between text-xs">
                  <span className="text-zinc-400">Trainer:</span>
                  <span className="font-medium text-emerald-400">Assigned private coach</span>
                </div>
              )}
              <div className="flex justify-between text-xs">
                <span className="text-zinc-400">Validity period:</span>
                <span className="font-medium text-emerald-400">
                  {pkg.durationDisplay || `${pkg.durationDays} days`}
                </span>
              </div>
              <div className="flex justify-between text-xs pt-2 border-t border-white/[0.06]">
                <span className="text-zinc-300 font-medium">Total amount:</span>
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
                Online payment via VietQR code powered by <strong>PayOS</strong>. Your package will be activated immediately upon payment completion.
              </div>

              {isPT && (
                <div className="p-3 rounded-lg border border-amber-500/25 bg-amber-500/5 text-[11px] text-amber-300/90 leading-relaxed flex items-start gap-2">
                  <ShieldCheck className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <span>
                    <strong>Physical Safety Notice:</strong> After payment, please complete your health assessment (approx. 2 minutes) so your coach can review injury history and unlock session scheduling.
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
                Close
              </button>
              <button
                onClick={handleProceedToPayment}
                disabled={isCheckingOut}
                className="flex-1 py-2.5 rounded-lg text-xs font-semibold transition-all shadow-xs flex items-center justify-center gap-2 bg-zinc-100 hover:bg-white text-zinc-950 disabled:opacity-70 disabled:cursor-not-allowed cursor-pointer"
              >
                {isCheckingOut ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Connecting...</span>
                  </>
                ) : (
                  <span>Proceed to Payment</span>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Select Trainer Modal */}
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