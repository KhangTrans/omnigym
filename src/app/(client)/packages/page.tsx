"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  Check,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  Star,
  TrendingUp,
  UserCheck,
  RefreshCw,
  AlertCircle,
  AlertTriangle,
  Inbox,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useActivePtPackage } from "@/hooks/useActivePtPackage";
import PTPackageCard from "@/components/customer/packages/PTPackageCard";
import SelectTrainerModal from "@/components/customer/packages/SelectTrainerModal";
import PackageFilterTabs, {
  PackageTabType,
} from "@/components/customer/packages/PackageFilterTabs";
import { formatCurrency, formatVND } from "@/lib/format";

export interface PackageItem {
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
  trainerTier?: string;
}

export default function PackageListPage() {
  const { isSignedIn } = useAuth();
  const { activePtPackage, refetch: refetchActivePtPackage } = useActivePtPackage(isSignedIn);
  const [activeTab, setActiveTab] = useState<PackageTabType>("all");
  const [membershipPackages, setMembershipPackages] = useState<PackageItem[]>([]);
  const [ptPackages, setPtPackages] = useState<PackageItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedPTPackage, setSelectedPTPackage] = useState<PackageItem | null>(null);
  const membershipCarouselRef = useRef<HTMLDivElement>(null);
  const ptCarouselRef = useRef<HTMLDivElement>(null);

  const scrollMembershipPackages = (direction: "left" | "right") => {
    membershipCarouselRef.current?.scrollBy({
      left: direction === "right" ? membershipCarouselRef.current.clientWidth : -membershipCarouselRef.current.clientWidth,
      behavior: "smooth",
    });
  };

  const scrollPTPackages = (direction: "left" | "right") => {
    ptCarouselRef.current?.scrollBy({
      left: direction === "right" ? ptCarouselRef.current.clientWidth : -ptCarouselRef.current.clientWidth,
      behavior: "smooth",
    });
  };

  const handleRefresh = async () => {
    refetchActivePtPackage();
    setLoading(true);
    setError(null);
    try {
      const [resMembership, resPT] = await Promise.all([
        fetch("/api/packages?type=MEMBERSHIP", { cache: "no-store" }),
        fetch("/api/packages?type=PT", { cache: "no-store" }),
      ]);

      if (!resMembership.ok || !resPT.ok) {
        throw new Error(
          `Server responded with status ${!resMembership.ok ? resMembership.status : resPT.status}`
        );
      }

      const [membershipData, ptData]: [PackageItem[], PackageItem[]] = await Promise.all([
        resMembership.json(),
        resPT.json(),
      ]);

      setMembershipPackages(membershipData);
      setPtPackages(ptData);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "An error occurred";
      console.error("Error loading packages from API:", message);
      setError("Unable to load package list from server. Please try again later.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let ignore = false;

    async function loadInitialPackages() {
      try {
        const [resMembership, resPT] = await Promise.all([
          fetch("/api/packages?type=MEMBERSHIP", { cache: "no-store" }),
          fetch("/api/packages?type=PT", { cache: "no-store" }),
        ]);

        if (!resMembership.ok || !resPT.ok) {
          throw new Error("Unable to connect to the server.");
        }

        const [membershipData, ptData]: [PackageItem[], PackageItem[]] = await Promise.all([
          resMembership.json(),
          resPT.json(),
        ]);

        if (!ignore) {
          setMembershipPackages(membershipData);
          setPtPackages(ptData);
          setLoading(false);
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message = err instanceof Error ? err.message : "An error occurred";
          console.error("Error loading packages:", message);
          setError("Unable to load package list from server. Please try again later.");
          setLoading(false);
        }
      }
    }

    loadInitialPackages();

    return () => {
      ignore = true;
    };
  }, []);

  const experts = [
    {
      name: "Alex Nguyen",
      role: "MASTER TRAINER",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
      verified: true,
    },
    {
      name: "Tran Dat",
      role: "SENIOR COACH",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
      verified: true,
    },
    {
      name: "Thanh Hang",
      role: "ACE SPECIALIST",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=150&auto=format&fit=crop&q=80",
      verified: true,
    },
    {
      name: "Minh Tu",
      role: "IFBB MASTER PT",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
      verified: true,
    },
    {
      name: "Lan Anh",
      role: "WELLNESS YOGA PT",
      rating: 5,
      avatar:
        "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      verified: false,
    },
  ];

  return (
    <div className="space-y-10 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-16">
      {/* Banner */}
      <div className="relative rounded-xl overflow-hidden bg-[#12151b] border border-[#1f232b] p-6 md:p-8 flex flex-col md:flex-row justify-between items-center gap-6">
        <div className="space-y-3 max-w-lg text-center md:text-left">
          <h1 className="text-2xl md:text-3xl font-bold text-white tracking-tight leading-tight">
            Membership Packages & Privileges
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Choose flexible monthly or annual gym memberships paired with intensive 1-on-1 personal training options.
          </p>
        </div>
        <div className="w-14 h-14 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
          <ShoppingBag className="w-7 h-7 text-emerald-400" />
        </div>
      </div>

      {/* HORIZONTAL CAROUSEL OF TRAINING EXPERTS (HLV) */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              Personal Trainers & Coaches
            </h2>
            <p className="text-[11px] text-zinc-500">
              Guiding members toward their optimal physique and fitness goals
            </p>
          </div>
          <Link
            href="/trainers"
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-0.5"
          >
            <span>View all</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Scroll View Carousel */}
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-zinc-800">
          {experts.map((exp, idx) => (
            <div
              key={idx}
              className="w-48 bg-[#111622] border border-white/[0.07] hover:border-white/20 rounded-xl p-4 flex flex-col items-center justify-between space-y-4 snap-start shrink-0 transition-all duration-300 group"
            >
              <div className="relative">
                <img
                  src={exp.avatar}
                  alt={exp.name}
                  className="w-20 h-20 rounded-xl object-cover ring-2 ring-emerald-500/20 group-hover:ring-emerald-500/40 transition-all duration-300"
                />
                {exp.verified && (
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#111622] flex items-center justify-center shadow-xs">
                    <Check className="w-3 h-3 text-zinc-950 stroke-[3px]" />
                  </span>
                )}
              </div>

              <div className="text-center space-y-1">
                <h4 className="font-semibold text-xs text-white truncate max-w-35">
                  {exp.name}
                </h4>
                <p className="text-[10px] text-emerald-400 font-medium tracking-wider uppercase truncate max-w-35">
                  {exp.role}
                </p>
                <div className="flex justify-center text-amber-400 pt-0.5">
                  {[...Array(exp.rating)].map((_, i) => (
                    <Star key={i} className="w-2.5 h-2.5 fill-amber-400 stroke-none" />
                  ))}
                </div>
              </div>

              <Link
                href="/trainers"
                className="w-full py-1.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-[11px] font-medium text-zinc-300 hover:text-white rounded-lg text-center transition-all"
              >
                View Profile
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* FILTER BUTTONS / TABS */}
      <PackageFilterTabs
        activeTab={activeTab}
        onTabChange={setActiveTab}
        membershipCount={membershipPackages.length}
        ptCount={ptPackages.length}
      />

      {/* ERROR ALERT */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={handleRefresh}
            className="px-3 py-1.5 rounded-xl bg-red-500/20 hover:bg-red-500/30 text-red-200 font-bold transition-colors cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* 1. MEMBERSHIP PACKAGES SECTION */}
      {(activeTab === "all" || activeTab === "gym") && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-black text-white flex items-center gap-2">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                OmniGym Membership Plans
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Flexible gym access tailored to your schedule and fitness journey
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollMembershipPackages("left")}
                title="Previous membership packages"
                aria-label="Previous membership packages"
                className="p-2 rounded-lg border border-white/[0.08] bg-[#111622] hover:bg-emerald-500/10 hover:border-emerald-500/30 text-zinc-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollMembershipPackages("right")}
                title="Next membership packages"
                aria-label="Next membership packages"
                className="p-2 rounded-lg border border-white/[0.08] bg-[#111622] hover:bg-emerald-500/10 hover:border-emerald-500/30 text-zinc-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleRefresh}
                title="Refresh package list"
                className="refresh-data-button p-2 rounded-lg border border-white/[0.08] bg-[#111622] hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
              </button>
            </div>
          </div>

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[1, 2, 3, 4].map((i) => (
                <div
                  key={i}
                  className="h-96 bg-[#111622] rounded-xl border border-white/[0.07] animate-pulse"
                />
              ))}
            </div>
          ) : membershipPackages.length === 0 ? (
            <div className="p-12 rounded-xl bg-[#111622] border border-white/[0.07] text-center space-y-3">
              <Inbox className="w-10 h-10 text-zinc-600 mx-auto" />
              <h3 className="text-sm font-semibold text-zinc-300">
                No membership plans currently available
              </h3>
              <p className="text-xs text-zinc-500">
                Please check back later or contact the front desk for personalized assistance.
              </p>
            </div>
          ) : (
            <div
              ref={membershipCarouselRef}
              className="flex gap-6 overflow-hidden scroll-smooth pb-1"
            >
              {membershipPackages.map((pkg) => {
                const isGold = pkg.durationDays >= 365;
                const rawBenefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
                const displayedBenefits = rawBenefits.slice(0, 4);
                const remainingCount = Math.max(0, rawBenefits.length - 4);

                return (
                  <div
                    key={pkg.id}
                    className={`relative rounded-xl border p-5 min-h-[320px] flex flex-col justify-between space-y-3.5 transition-colors shrink-0 w-[calc(100%-1.5rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)] ${
                      isGold
                        ? "bg-[#111622] border-emerald-500/30"
                        : "bg-[#111622] border-white/[0.07] hover:border-white/20"
                    }`}
                  >
                    <div className="space-y-2.5">
                      <div>
                        <div className="flex items-center justify-between text-[11px] font-medium text-emerald-400 mb-1">
                          <span>Membership</span>
                          <span className="text-zinc-500 lowercase">
                            {pkg.durationDisplay || `${pkg.durationDays} days`}
                          </span>
                        </div>
                        <Link
                          href={`/packages/${pkg.id}`}
                          className="hover:text-emerald-400 transition-colors"
                        >
                          <h3 className="text-sm sm:text-base font-semibold text-white leading-snug line-clamp-2">
                            {pkg.name}
                          </h3>
                        </Link>
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-baseline gap-1.5 tabular-nums">
                          <span className="text-xl sm:text-2xl font-semibold text-white">
                            {formatVND(pkg.price)}
                          </span>
                        </div>
                      </div>

                      {/* Display privileges from Database */}
                      <div className="space-y-1.5 pt-2 border-t border-white/[0.06]">
                        {displayedBenefits.length > 0 ? (
                          displayedBenefits.map((benefit, idx) => (
                            <div key={idx} className="flex items-start gap-2 text-xs text-zinc-400">
                              <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                              <span className="line-clamp-1">{benefit}</span>
                            </div>
                          ))
                        ) : (
                          <div className="text-xs text-zinc-500 italic pt-1">
                            No privileges currently listed for this package
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Card Footer */}
                    <div className="space-y-2 pt-1.5">
                      <div className="h-4 flex items-center justify-center">
                        {remainingCount > 0 ? (
                          <Link
                            href={`/packages/${pkg.id}`}
                            className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
                          >
                            <span>+ {remainingCount} more benefits</span>
                            <ChevronRight className="w-3 h-3" />
                          </Link>
                        ) : (
                          <span className="text-[11px] text-zinc-600"></span>
                        )}
                      </div>

                      <div className="flex items-center gap-2">
                        <Link
                          href={`/packages/${pkg.id}`}
                          className="flex-1 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 text-center bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white"
                        >
                          <span>Details</span>
                        </Link>

                        <Link
                          href={`/packages/${pkg.id}`}
                          className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1 text-center bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-xs"
                        >
                          <span>Enroll</span>
                        </Link>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* 2. PT PACKAGES SECTION */}
      {(activeTab === "all" || activeTab === "pt") && (
        <div className="space-y-6 pt-4">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-xl font-semibold text-white flex items-center gap-2">
                <UserCheck className="w-5 h-5 text-emerald-400" />
                1:1 Personal Training Packages
              </h2>
              <p className="text-xs text-zinc-500 mt-1">
                Dedicated one-on-one coaching programs designed to maximize your workout results
              </p>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => scrollPTPackages("left")}
                title="Previous personal training packages"
                aria-label="Previous personal training packages"
                className="p-2 rounded-lg border border-white/[0.08] bg-[#111622] hover:bg-emerald-500/10 hover:border-emerald-500/30 text-zinc-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <button
                onClick={() => scrollPTPackages("right")}
                title="Next personal training packages"
                aria-label="Next personal training packages"
                className="p-2 rounded-lg border border-white/[0.08] bg-[#111622] hover:bg-emerald-500/10 hover:border-emerald-500/30 text-zinc-400 hover:text-emerald-300 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
              <button
                onClick={handleRefresh}
                title="Refresh PT packages"
                className="refresh-data-button p-2 rounded-lg border border-white/[0.08] bg-[#111622] hover:bg-white/[0.06] text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>Refresh</span>
              </button>
            </div>
          </div>

          {activePtPackage && (
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 rounded-xl border border-amber-500/30 bg-amber-500/10 text-xs text-amber-200">
              <div className="flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <div className="space-y-0.5">
                  <p className="font-semibold text-amber-300">
                    You currently have an active 1:1 PT package
                    {activePtPackage.trainerName ? ` with ${activePtPackage.trainerName}` : ""}
                  </p>
                  <p className="text-zinc-300 leading-relaxed">
                    Current package: <strong>{activePtPackage.packageName}</strong> (
                    <span className="font-mono">{activePtPackage.remainingSessions}</span> sessions remaining). You can still renew or book another package with{" "}
                    <strong>{activePtPackage.trainerName || "your current trainer"}</strong>, or wait until it finishes before booking a different trainer.
                  </p>
                </div>
              </div>
              <Link
                href="/profile?tab=membership"
                className="shrink-0 px-3.5 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 font-semibold text-xs transition text-center"
              >
                View My Package
              </Link>
            </div>
          )}

          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-96 bg-[#111622] rounded-xl border border-white/[0.07] animate-pulse"
                />
              ))}
            </div>
          ) : ptPackages.length === 0 ? (
            <div className="p-12 rounded-xl bg-[#111622] border border-white/[0.07] text-center space-y-3">
              <Inbox className="w-10 h-10 text-zinc-600 mx-auto" />
              <h3 className="text-sm font-semibold text-zinc-300">
                No personal training packages currently available
              </h3>
              <p className="text-xs text-zinc-500">
                We are updating our personal training offerings. Please check back soon.
              </p>
            </div>
          ) : (
            <div ref={ptCarouselRef} className="flex gap-6 overflow-hidden scroll-smooth pb-1">
              {ptPackages.map((pkg) => (
                <div key={pkg.id} className="shrink-0 w-[calc(100%-1.5rem)] sm:w-[calc(50%-0.75rem)] lg:w-[calc(25%-1.125rem)]">
                  <PTPackageCard
                    pkg={pkg}
                    formatVND={formatVND}
                    onSelect={(p) => setSelectedPTPackage(p)}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Select Trainer Modal */}
      <SelectTrainerModal
        isOpen={!!selectedPTPackage}
        onClose={() => setSelectedPTPackage(null)}
        packageItem={selectedPTPackage}
        formatVND={formatVND}
      />
    </div>
  );
}