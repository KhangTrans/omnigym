"use client";

import Link from "next/link";
import { Check, ChevronRight, UserCheck } from "lucide-react";
import { PackageItem } from "@/app/(client)/packages/page";

interface PTPackageCardProps {
  pkg: PackageItem;
  formatVND: (amount: number) => string;
  onSelect?: (pkg: PackageItem) => void;
  disabled?: boolean;
  disabledLabel?: string;
}

export default function PTPackageCard({
  pkg,
  formatVND,
  onSelect,
  disabled = false,
  disabledLabel = "Unavailable",
}: PTPackageCardProps) {
  const rawBenefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
  const displayedBenefits = rawBenefits.slice(0, 4);
  const remainingCount = Math.max(0, rawBenefits.length - 4);

  return (
    <div
      className="relative h-full rounded-xl border p-4 sm:p-5 flex flex-col justify-between space-y-3.5 transition-colors bg-[#12151b] border-[#1f232b] hover:border-[#2e3440]"
    >

      <div className="space-y-3 flex-1">
        {/* Header card */}
        <div>
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 text-[11px] font-medium text-emerald-400 mb-1.5">
            <span className="flex items-center gap-1.5 shrink-0">
              <UserCheck className="w-3.5 h-3.5" />
              1-on-1 Coaching
            </span>
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="px-2 py-0.5 rounded bg-[#171b22] border border-[#232833] text-zinc-300 font-medium text-[10px]">
                {pkg.totalSessions} sessions
              </span>
            </div>
          </div>

          <Link href={`/packages/${pkg.id}`} className="group block">
            <h3
              title={pkg.name}
              className="text-base font-semibold text-white leading-snug truncate group-hover:text-emerald-400 transition-colors"
            >
              {pkg.name}
            </h3>
          </Link>
        </div>

        {/* Price block */}
        <div className="space-y-0.5 pt-0.5">
          <div className="flex items-baseline gap-1.5 tabular-nums">
            <span className="text-xl md:text-2xl font-bold text-white">
              {formatVND(pkg.price)}
            </span>
          </div>
          <div className="text-[11px] text-zinc-400 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
            <span>Unit price equivalent:</span>
            <span className="tabular-nums font-medium text-emerald-400 whitespace-nowrap">
              {pkg.totalSessions > 0
                ? `${formatVND(Math.round(pkg.price / pkg.totalSessions))}/session`
                : "Fixed package"}
            </span>
          </div>
        </div>

        {/* Benefits list (100% from DB) */}
        <div className="space-y-1.5 pt-2 border-t border-[#232833]">
          {displayedBenefits.length > 0 ? (
            displayedBenefits.map((benefit, idx) => (
              <div key={idx} className="flex items-start gap-2 text-xs text-zinc-300">
                <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                <span className="line-clamp-1 leading-snug">{benefit}</span>
              </div>
            ))
          ) : (
            <div className="text-xs text-zinc-500 italic pt-0.5">
              Professional 1-on-1 personal training package
            </div>
          )}
        </div>
      </div>

      {/* Card Footer: View more link & Action buttons */}
      <div className="space-y-2 pt-1">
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
            className="flex-1 py-2 rounded-lg text-xs font-medium transition-colors flex items-center justify-center gap-1 text-center bg-[#171b22] border border-[#232833] hover:border-[#2e3440] text-zinc-300 hover:text-white"
          >
            <span>Details</span>
          </Link>

          {onSelect ? (
            <button
              type="button"
              disabled={disabled}
              onClick={() => onSelect(pkg)}
              className={`flex-1 py-2 rounded-lg text-xs font-semibold transition-colors flex items-center justify-center gap-1 text-center ${
                disabled
                  ? "bg-zinc-800 text-zinc-500 border border-[#232833] cursor-not-allowed"
                  : "cursor-pointer bg-emerald-500 hover:bg-emerald-400 text-zinc-950"
              }`}
            >
              <span>{disabled ? disabledLabel : "Enroll"}</span>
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
