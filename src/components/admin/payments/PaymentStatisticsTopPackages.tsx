"use client";

import React from "react";
import { Award, Trophy, Dumbbell, CreditCard, ChevronRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export interface TopPackageItem {
  packageId: string;
  packageName: string;
  packageType: string;
  price: number;
  subscriptionsCount: number;
  totalRevenue: number;
  percentage: number;
}

interface PaymentStatisticsTopPackagesProps {
  topPackages: TopPackageItem[];
  loading: boolean;
}

export function PaymentStatisticsTopPackages({
  topPackages,
  loading,
}: PaymentStatisticsTopPackagesProps) {
  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val);
  };

  if (loading) {
    return (
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl">
        <Skeleton className="h-6 w-56 bg-white/[0.05] mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full bg-white/[0.05] rounded-lg" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white">
              Top Gói Dịch Vụ Đóng Góp Doanh Thu Cao Nhất
            </h3>
            <p className="text-xs text-zinc-400">
              Xếp hạng các gói tập hội viên và gói PT tạo ra dòng tiền lớn nhất cho trung tâm
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-zinc-300 bg-white/[0.05] px-2.5 py-1 rounded-md border border-white/[0.08] shrink-0 tabular-nums">
          Top {topPackages.length} Gói
        </span>
      </div>

      {topPackages.length === 0 ? (
        <div className="py-12 text-center text-zinc-500 text-sm">
          Chưa có gói tập nào phát sinh doanh thu trong khoảng thời gian được chọn
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3">
          {topPackages.map((pkg, index) => {
            const isTop1 = index === 0;
            const isTop2 = index === 1;
            const isTop3 = index === 2;

            return (
              <div
                key={pkg.packageId}
                className="p-3.5 bg-[#090d14] border border-white/[0.08] hover:border-white/20 rounded-lg transition-colors group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {/* Rank Badge */}
                    <div
                      className={`size-7 rounded-md flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 tabular-nums ${
                        isTop1
                          ? "bg-amber-500/15 text-amber-400 border border-amber-500/30"
                          : isTop2
                          ? "bg-zinc-400/15 text-zinc-200 border border-zinc-400/30"
                          : isTop3
                          ? "bg-amber-700/15 text-amber-500 border border-amber-700/30"
                          : "bg-white/[0.05] text-zinc-400 border border-white/[0.08]"
                      }`}
                    >
                      {index + 1}
                    </div>

                    {/* Package Info */}
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-semibold text-white group-hover:text-emerald-300 transition-colors leading-snug">
                          {pkg.packageName}
                        </span>
                        <span
                          className={`inline-flex items-center whitespace-nowrap shrink-0 text-[10px] font-medium px-2 py-0.5 rounded-full border ${
                            pkg.packageType === "PT"
                              ? "bg-indigo-500/10 text-indigo-300 border-indigo-500/20"
                              : "bg-emerald-500/10 text-emerald-300 border-emerald-500/20"
                          }`}
                        >
                          {pkg.packageType === "PT" ? "Gói PT" : "Hội viên"}
                        </span>
                      </div>
                      <div className="text-xs text-zinc-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span className="tabular-nums">Giá niêm yết: {formatCurrency(pkg.price)}</span>
                        <span>•</span>
                        <span className="tabular-nums">{pkg.subscriptionsCount} lượt đăng ký</span>
                      </div>
                    </div>
                  </div>

                  {/* Revenue & Share */}
                  <div className="text-right shrink-0 self-start pl-2">
                    <div className="text-sm font-semibold text-emerald-400 tabular-nums">
                      {formatCurrency(pkg.totalRevenue)}
                    </div>
                    <div className="text-[11px] text-zinc-400 font-medium whitespace-nowrap tabular-nums">
                      {pkg.percentage}% doanh thu
                    </div>
                  </div>
                </div>

                {/* Progress bar visual */}
                <div className="mt-3 w-full bg-white/[0.06] rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      isTop1
                        ? "bg-amber-400"
                        : "bg-emerald-500"
                    }`}
                    style={{ width: `${Math.min(pkg.percentage, 100)}%` }}
                  />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
