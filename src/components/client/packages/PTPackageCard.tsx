"use client";

import Link from "next/link";
import { Check, ChevronRight, ArrowRight, UserCheck, Sparkles } from "lucide-react";
import { PackageItem } from "@/app/(client)/goi-tap/page";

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
      className={`relative rounded-3xl border p-6 md:p-7 flex flex-col justify-between space-y-6 transition-all duration-300 shadow-xl ${
        isVip
          ? "bg-linear-to-b from-[#101c30] via-[#090f1d] to-[#070b13] border-emerald-500/40 ring-1 ring-emerald-500/20 shadow-emerald-950/20"
          : "bg-[#0d1527] border-[#1a2438] hover:border-emerald-500/30"
      }`}
    >
      {/* Popular / VIP badge */}
      {isVip && (
        <span className="absolute -top-3 right-6 px-3 py-1 bg-emerald-500 text-zinc-950 text-[10px] font-black uppercase tracking-wider rounded-full shadow-lg flex items-center gap-1">
          <Sparkles className="w-3 h-3 fill-zinc-950" />
          {pkg.totalSessions >= 36 ? "Toàn diện VIP" : "Lộ trình phổ biến"}
        </span>
      )}

      <div className="space-y-5 flex-1">
        {/* Header card */}
        <div>
          <div className="flex items-center justify-between text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-2">
            <span className="flex items-center gap-1.5">
              <UserCheck className="w-3.5 h-3.5" />
              Kèm riêng 1-1
            </span>
            <div className="flex items-center gap-1.5">
              {pkg.trainerTier && pkg.trainerTier !== "ALL" && (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/25 text-amber-400 font-extrabold text-[10px]">
                  {pkg.trainerTier === "MASTER" ? "Master Coach" : pkg.trainerTier === "SENIOR" ? "Senior Coach" : "Junior Coach"}
                </span>
              )}
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 font-extrabold text-[10px]">
                {pkg.totalSessions} buổi ({pkg.durationDisplay || `${pkg.durationDays} ngày`})
              </span>
            </div>
          </div>

          <Link href={`/goi-tap/${pkg.id}`} className="group block">
            <h3 className="text-lg font-black text-white leading-tight min-h-12 line-clamp-2 group-hover:text-emerald-300 transition-colors">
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
            Giáo án kèm cặp chuyên biệt giúp tối ưu hóa kết quả tập luyện
          </div>
        )}

        {/* Price block */}
        <div className="space-y-1 pt-1">
          <div className="flex items-baseline gap-1.5 font-mono">
            <span className="text-2xl md:text-3xl font-black text-white">
              {formatVND(pkg.price)}
            </span>
          </div>
          <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <span>Đơn giá tương đương:</span>
            <span className="font-mono font-bold text-emerald-400">
              {pkg.totalSessions > 0
                ? `${formatVND(Math.round(pkg.price / pkg.totalSessions))}/buổi`
                : "Trọn gói"}
            </span>
          </div>
        </div>

        {/* Benefits list (100% from DB) */}
        <div className="space-y-2.5 pt-3 border-t border-zinc-800/60 min-h-28">
          {displayedBenefits.length > 0 ? (
            displayedBenefits.map((benefit, idx) => (
              <div key={idx} className="flex items-start gap-2.5 text-xs text-zinc-300">
                <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                <span className="line-clamp-1 leading-snug">{benefit}</span>
              </div>
            ))
          ) : (
            <div className="text-xs text-zinc-500 italic pt-1">
              Gói tập huấn luyện viên 1-1 chuyên nghiệp
            </div>
          )}
        </div>
      </div>

        {/* Card Footer: View more link & Action buttons */}
        <div className="space-y-3 pt-2">
          <div className="h-4 flex items-center justify-center">
            {remainingCount > 0 ? (
              <Link
                href={`/goi-tap/${pkg.id}`}
                className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
              >
                <span>+ xem thêm {remainingCount} quyền lợi khác</span>
                <ChevronRight className="w-3 h-3" />
              </Link>
            ) : (
              <span className="text-[11px] text-zinc-600"></span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Link
              href={`/goi-tap/${pkg.id}`}
              className="flex-1 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 text-center bg-[#070b13] border border-[#1a2438] hover:border-emerald-500/50 text-zinc-300 hover:text-white"
            >
              <span>Xem chi tiết</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>

            {onSelect ? (
              <button
                type="button"
                onClick={() => onSelect(pkg)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 text-center cursor-pointer ${
                  isVip
                    ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-extrabold shadow-lg shadow-emerald-500/20"
                    : "bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/10"
                }`}
              >
                <span>Đăng ký ngay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <Link
                href={`/goi-tap/${pkg.id}`}
                className={`flex-1 py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1 text-center ${
                  isVip
                    ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-extrabold shadow-lg shadow-emerald-500/20"
                    : "bg-emerald-600 hover:bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/10"
                }`}
              >
                <span>Đăng ký ngay</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
    </div>
  );
}
