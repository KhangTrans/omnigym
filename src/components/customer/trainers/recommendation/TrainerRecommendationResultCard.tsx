"use client";

import React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Star, Calendar, CheckCircle2, ArrowRight, Clock } from "lucide-react";
import { formatCurrency, formatNumber } from "@/lib/format";
import { formatSpecialization } from "@/lib/trainer-specializations";
import { cn } from "@/lib/utils";
import { RecommendedTrainerItem } from "./types";
import { getTierBadgeClass } from "./recommendation-utils";

interface TrainerRecommendationResultCardProps {
  candidate: RecommendedTrainerItem;
  rank: number;
  onCloseModal?: () => void;
}

export function TrainerRecommendationResultCard({
  candidate,
  rank,
  onCloseModal,
}: TrainerRecommendationResultCardProps) {
  const router = useRouter();
  const { recommendedPackage, scheduleMatchDetails, scores } = candidate;

  const handleSelectTrainer = () => {
    if (onCloseModal) onCloseModal();
    // Điều hướng trực tiếp sang trang chi tiết HLV để xác nhận và thanh toán gói tập
    router.push(
      `/trainers/${candidate.trainerId}?pkgId=${recommendedPackage.packageId}`
    );
  };

  return (
    <div className="relative rounded-2xl border border-zinc-800 bg-zinc-900/80 p-4 sm:p-5 transition-all hover:border-emerald-500/40 hover:bg-zinc-900/90 overflow-hidden w-full flex flex-col justify-between shadow-lg">
      <div className="flex-1 flex flex-col">
        {/* Huy hiệu xếp hạng Top */}
        <div className="flex items-center justify-between mb-4 pb-3 border-b border-zinc-800/80">
          <div className="flex items-center gap-2">
            <span
              className={cn(
                "flex h-6 w-6 items-center justify-center rounded-full text-xs font-bold",
                rank === 1
                  ? "bg-amber-400 text-zinc-950 shadow-md shadow-amber-400/20"
                  : rank === 2
                  ? "bg-zinc-300 text-zinc-950"
                  : "bg-amber-700/80 text-white"
              )}
            >
              #{rank}
            </span>
            <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
              {rank === 1 ? "Đề xuất tối ưu nhất" : `Lựa chọn #${rank}`}
            </span>
          </div>

          {/* Điểm tương thích */}
          <div className="flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-bold text-emerald-400">
            <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
            <span>{scores.finalScore}% Phù hợp</span>
          </div>
        </div>

        {/* Thông tin HLV */}
        <div className="flex items-start gap-3.5 mb-4">
          <div className="relative h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-xl border border-zinc-700 bg-zinc-800">
            {candidate.avatarUrl ? (
              <Image
                src={candidate.avatarUrl}
                alt={candidate.fullName}
                fill
                className="object-cover"
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-lg font-bold text-zinc-400">
                {candidate.fullName.charAt(0)}
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-1.5 mb-1">
              <h4
                className="text-base font-bold text-white truncate max-w-[160px] sm:max-w-[200px]"
                title={candidate.fullName}
              >
                {candidate.fullName}
              </h4>
              <span
                className={cn(
                  "rounded-md border px-1.5 py-0.5 text-[10px] font-bold uppercase",
                  getTierBadgeClass(candidate.trainerTier)
                )}
              >
                {candidate.trainerTier}
              </span>
            </div>

            <div className="flex items-center gap-2.5 text-xs text-zinc-400 mb-1.5">
              <div className="flex items-center gap-1 text-amber-400 font-semibold">
                <Star className="h-3.5 w-3.5 fill-amber-400 shrink-0" />
                <span>{candidate.rating.toFixed(1)}</span>
                <span className="text-zinc-500 font-normal">
                  ({formatNumber(candidate.reviewCount)})
                </span>
              </div>
              <span className="text-zinc-600">•</span>
              <div className="text-zinc-400 text-[11px] truncate">
                Kèm: {candidate.activeClients}/{candidate.maxClients} HV
              </div>
            </div>

            {formatSpecialization(candidate.specialization) && (
              <p className="text-[11px] text-zinc-300 line-clamp-2 italic leading-relaxed min-h-[32px]">
                &quot;{candidate.specialization}&quot;
              </p>
            )}
          </div>
        </div>

        {/* Gói PT được đề xuất */}
        <div className="rounded-xl border border-zinc-800/90 bg-zinc-950/60 p-3 mb-3.5">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span
              className="font-semibold text-emerald-400 truncate max-w-[170px]"
              title={recommendedPackage.packageName}
            >
              {recommendedPackage.packageName}
            </span>
            <span className="text-zinc-400 text-[11px] shrink-0">
              {recommendedPackage.totalSessions} buổi ({recommendedPackage.durationDays} ngày)
            </span>
          </div>
          <div className="flex items-baseline justify-between">
            <div className="text-sm font-bold text-white">
              {formatCurrency(recommendedPackage.pricePerSession)}
              <span className="text-[11px] font-normal text-zinc-400"> /buổi</span>
            </div>
            <div className="text-xs text-zinc-400">
              Tổng: <span className="font-semibold text-zinc-200">{formatCurrency(recommendedPackage.totalPrice)}</span>
            </div>
          </div>
        </div>

        {/* Khung giờ rảnh trùng khớp tiêu biểu */}
        <div className="mb-4 flex-1">
          <div className="flex items-center gap-1.5 text-xs font-semibold text-zinc-300 mb-2">
            <Clock className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            <span>Khung giờ khả thi ({scheduleMatchDetails.compatibleSlotsCount} slot trùng):</span>
          </div>
          <div className="flex flex-wrap gap-1.5 min-h-[56px] content-start">
            {scheduleMatchDetails.suggestedSlots.map((slot, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-800 bg-zinc-900/90 px-2 py-1 text-[11px] font-medium text-zinc-300"
              >
                <Calendar className="h-3 w-3 text-emerald-500 shrink-0" />
                <span>
                  {slot.dayLabel}: {slot.startTime} - {slot.endTime}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Nút hành động */}
      <button
        type="button"
        onClick={handleSelectTrainer}
        className="w-full mt-2 flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-2.5 px-4 text-xs sm:text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 cursor-pointer shadow-lg shadow-emerald-500/10 active:scale-[0.99]"
      >
        <span>Chọn HLV & Xem Chi Tiết Gói</span>
        <ArrowRight className="h-4 w-4" />
      </button>
    </div>
  );
}
