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
      <div className="p-4 sm:p-6 bg-[#0c1424]/90 border border-[#1a2438] rounded-2xl">
        <Skeleton className="h-6 w-56 bg-zinc-800 mb-4" />
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-1 gap-3">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-14 w-full bg-zinc-800 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 bg-gradient-to-b from-[#0c1424]/90 to-[#0a101d] border border-[#1a2438] rounded-2xl shadow-xl">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Trophy className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-semibold text-white">
              Top Gói Dịch Vụ Đóng Góp Doanh Thu Cao Nhất
            </h3>
            <p className="text-xs text-slate-400">
              Xếp hạng các gói tập hội viên và gói PT tạo ra dòng tiền lớn nhất cho trung tâm
            </p>
          </div>
        </div>
        <span className="text-xs font-medium text-slate-400 bg-slate-800/60 px-2.5 py-1 rounded-lg border border-slate-700/50 shrink-0">
          Top {topPackages.length} Gói
        </span>
      </div>

      {topPackages.length === 0 ? (
        <div className="py-12 text-center text-slate-500 text-sm">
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
                className="p-4 bg-[#070e1b] border border-[#182338] hover:border-slate-700 rounded-xl transition-all duration-200 group"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3 min-w-0 flex-1">
                    {/* Rank Badge */}
                    <div
                      className={`size-8 rounded-lg flex items-center justify-center font-bold text-xs shrink-0 mt-0.5 ${
                        isTop1
                          ? "bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm shadow-amber-500/20"
                          : isTop2
                          ? "bg-slate-400/20 text-slate-200 border border-slate-400/40"
                          : isTop3
                          ? "bg-amber-700/20 text-amber-600 border border-amber-700/40"
                          : "bg-slate-800 text-slate-400 border border-slate-700"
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
                          className={`inline-flex items-center whitespace-nowrap shrink-0 text-[10px] font-semibold px-2 py-0.5 rounded-full border ${
                            pkg.packageType === "PT"
                              ? "bg-indigo-500/15 text-indigo-300 border-indigo-500/30"
                              : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
                          }`}
                        >
                          {pkg.packageType === "PT" ? "Gói PT" : "Hội viên"}
                        </span>
                      </div>
                      <div className="text-xs text-slate-400 mt-1 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <span>Giá niêm yết: {formatCurrency(pkg.price)}</span>
                        <span>•</span>
                        <span>{pkg.subscriptionsCount} lượt đăng ký</span>
                      </div>
                    </div>
                  </div>

                  {/* Revenue & Share */}
                  <div className="text-right shrink-0 self-start pl-2">
                    <div className="text-sm font-bold text-emerald-400">
                      {formatCurrency(pkg.totalRevenue)}
                    </div>
                    <div className="text-[11px] text-slate-400 font-medium whitespace-nowrap">
                      {pkg.percentage}% doanh thu
                    </div>
                  </div>
                </div>

                {/* Progress bar visual */}
                <div className="mt-3 w-full bg-slate-900 rounded-full h-1.5 overflow-hidden">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-500 ${
                      isTop1
                        ? "bg-gradient-to-r from-amber-500 to-emerald-400"
                        : "bg-gradient-to-r from-emerald-500 to-cyan-400"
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
