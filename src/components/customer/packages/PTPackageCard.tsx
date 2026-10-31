"use client";

import Link from "next/link";
import { Check, ChevronRight, ArrowRight, UserCheck, Sparkles } from "lucide-react";
import { PackageItem } from "@/app/(client)/packages/page";

interface PTPackageCardProps {
  pkg: PackageItem;
  formatVND: (amount: number) => string;
  onSelect?: (pkg: PackageItem) => void;
}

export default function PTPackageCard({ pkg, formatVND, onSelect }: PTPackageCardProps) {
  const isVip = pkg.totalSessions >= 24;
  const rawBenefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
  const displayedBenefits = rawBenefits.slice(0, 4);
  const remainingCount = Math.max(0, rawBenefits.length - 4);

  return (
    <div
      className={`relative rounded-xl border p-5 md:p-6 flex flex-col justify-between space-y-5 transition-colors ${
        isVip
          ? "bg-[#171b22] border-emerald-500/40 ring-1 ring-emerald-500/20"
          : "bg-[#12151b] border-[#1f232b] hover:border-[#2e3440]"
      }`}
    >
      {/* Popular / VIP badge */}
      {isVip && (
        <span className="absolute -top-2.5 right-5 px-2.5 py-0.5 bg-emerald-500 text-zinc-950 text-[10px] font-semibold uppercase tracking-wider rounded-md">
          {pkg.totalSessions >= 36 ? "VIP Comprehensive" : "Most Popular"}
        </span>
      )}

      <div className="space-y-4 flex-1">
        {/* Header card */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-medium text-emerald-400 mb-2">
            <span className="flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" />
              1-on-1 Coaching
            </span>
            <div className="flex items-center gap-1.5">
              {pkg.trainerTier && pkg.trainerTier !== "ALL" && (
                <span className="px-2 py-0.5 rounded bg-amber-500/10 border border-amber-500/20 text-amber-400 font-medium text-[10px]">
                  {pkg.trainerTier === "MASTER" ? "Master Coach" : pkg.trainerTier === "SENIOR" ? "Senior Coach" : "Junior Coach"}
                </span>
              )}
              <span className="px-2 py-0.5 rounded bg-[#171b22] border border-[#232833] text-zinc-300 font-medium text-[10px]">
                {pkg.totalSessions} sessions ({pkg.durationDisplay || `${pkg.durationDays} days`})
              </span>
            </div>
          </div>

          <Link href={`/packages/${pkg.id}`} className="group block">
            <h3 className="text-base font-semibold text-white leading-snug min-h-11 line-clamp-2 group-hover:text-emerald-400 transition-colors">
              {pkg.name}
            </h3>
          </Link>
        </div>

        {/* Description */}
        {pkg.description ? (
          <p className="text-xs text-zinc-400 leading-relaxed min-h-10 line-clamp-2">
            {pkg.description}
          </p>
        ) : (
          <div className="min-h-10 text-xs text-zinc-500 italic">
            Personalized coaching curriculum to maximize training results
          </div>
        )}

        {/* Price block */}
        <div className="space-y-1 pt-1">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-xl md:text-2xl font-bold text-white">
              {formatVND(pkg.price)}
            </span>
          </div>
          <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <span>Unit price equivalent:</span>
            <span className="tabular-nums font-medium text-emerald-400">
              {pkg.totalSessions > 0
                ? `${formatVND(Math.round(pkg.price / pkg.totalSessions))}/session`
                : "Fixed package"}
            </span>
          </div>
        </div>

        {/* Benefits list (100% from DB) */}
        <div className="space-y-2 pt-2.5 border-t border-[#232833] min-h-28">
          {displayedBenefits.length > 0 ? (
            displayedBenefits.map((benefit, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="line-clamp-1 leading-snug">{benefit}</span>
              </div>
            ))
          ) : (
            <div className="text-xs text-zinc-500 italic pt-1">
              Professional 1-on-1 personal training package
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: View more link & Action buttons */}
      <div className="space-y-3 pt-2">
        <div className="h-4 flex items-center justify-center">
          {remainingCount > 0 ? (
            <Link
              href={`/packages/${pkg.id}`}
              className="text-[11px] font-medium text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
            >
              <span>+ view {remainingCount} more perks</span>
              <ChevronRight className="w-3 h-3" />
            </Link>
          ) : (
            <span className="text-[11px] text-zinc-600"></span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            href={`/packages/${pkg.id}`}
            className="flex-1 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 text-center bg-[#171b22] border border-[#232833] hover:border-[#2e3440] text-zinc-300 hover:text-white"
          >
            <span>Details</span>
          </Link>

          {onSelect ? (
            <button
              type="button"
              onClick={() => onSelect(pkg)}
              className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1 text-center cursor-pointer bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
            >
              <span>Enroll</span>
            </button>
          ) : (
            <Link
              href={`/packages/${pkg.id}`}
              className="flex-1 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1 text-center bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
            >
              <span>Enroll</span>
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
