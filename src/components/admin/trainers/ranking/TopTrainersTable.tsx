"use client";

import React, { useState } from "react";
import {
  Trophy,
  Star,
  ChevronRight,
  Eye,
  ChevronLeft,
} from "lucide-react";
import { TopTrainerItem } from "./types";

interface TopTrainersTableProps {
  rankings: TopTrainerItem[];
  onSelectTrainer?: (id: string) => void;
  loading?: boolean;
}

export function TopTrainersTable({
  rankings,
  onSelectTrainer,
  loading,
}: TopTrainersTableProps) {
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const totalPages = Math.ceil(rankings.length / pageSize) || 1;
  const pagedItems = rankings.slice(
    (currentPage - 1) * pageSize,
    currentPage * pageSize
  );

  const getTierBadge = (tier: string) => {
    switch (tier) {
      case "MASTER":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            Master PT
          </span>
        );
      case "SENIOR":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-500/15 text-blue-300 border border-blue-500/30">
            Senior PT
          </span>
        );
      case "JUNIOR":
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-300 border border-zinc-700">
            Junior PT
          </span>
        );
    }
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-500 text-zinc-950 font-black text-xs shadow-md shadow-amber-500/30">
          1
        </span>
      );
    }
    if (rank === 2) {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-slate-300 text-zinc-950 font-black text-xs shadow-md shadow-slate-300/30">
          2
        </span>
      );
    }
    if (rank === 3) {
      return (
        <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-amber-700 text-white font-black text-xs shadow-md shadow-amber-700/30">
          3
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center w-6 h-6 rounded-full bg-zinc-800 text-zinc-400 font-bold text-xs">
        {rank}
      </span>
    );
  };

  return (
    <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-5 shadow-xl space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider flex items-center gap-2">
            <Trophy className="w-4 h-4 text-emerald-400" />
            Bảng Xếp Hạng Chi Tiết Toàn Đội Ngũ PT
          </h3>
          <p className="text-xs text-zinc-400">
            Thứ tự sắp xếp được tính toán tự động dựa trên Điểm hiệu suất OPS hoặc tiêu chí lựa chọn
          </p>
        </div>
        <span className="text-xs text-zinc-400 self-end sm:self-auto tabular-nums">
          Tổng cộng <strong className="text-white">{rankings.length}</strong> Huấn luyện viên
        </span>
      </div>

      {/* Table Container */}
      <div className="overflow-x-auto no-scrollbar rounded-lg border border-white/[0.08]">
        <table className="w-full text-left text-xs">
          <thead className="bg-[#090d14] text-zinc-400 font-medium uppercase tracking-wider border-b border-white/[0.08]">
            <tr>
              <th className="py-3 px-3 sm:px-4 text-center w-12">Thứ hạng</th>
              <th className="py-3 px-3 sm:px-4">Huấn Luyện Viên</th>
              <th className="py-3 px-3 sm:px-4 text-center">Cấp bậc</th>
              <th className="py-3 px-3 sm:px-4 text-center">Điểm OPS</th>
              <th className="py-3 px-3 sm:px-4 text-right">Giờ dạy</th>
              <th className="py-3 px-3 sm:px-4 text-right">Doanh thu PT</th>
              <th className="py-3 px-3 sm:px-4 text-center">Đánh giá</th>
              <th className="py-3 px-3 sm:px-4 text-center w-24">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05] text-zinc-200">
            {loading ? (
              <tr>
                <td colSpan={8} className="py-12 text-center text-zinc-500">
                  Đang tải bảng xếp hạng...
                </td>
              </tr>
            ) : pagedItems.length > 0 ? (
              pagedItems.map((item) => (
                <tr
                  key={item.id}
                  className="hover:bg-white/[0.03] transition-colors"
                >
                  {/* Rank */}
                  <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                    {getRankBadge(item.rank)}
                  </td>

                  {/* Trainer Profile */}
                  <td className="py-3 px-3 sm:px-4">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-full bg-white/[0.05] overflow-hidden border border-white/[0.08] shrink-0">
                        {item.avatarUrl ? (
                          <img
                            src={item.avatarUrl}
                            alt={item.fullName}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center font-semibold text-xs text-white">
                            {item.fullName.charAt(0)}
                          </div>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-semibold text-white truncate hover:text-emerald-400 transition-colors cursor-pointer"
                           onClick={() => onSelectTrainer && onSelectTrainer(item.id)}>
                          {item.fullName}
                        </p>
                        <p className="text-[11px] text-zinc-400 truncate">
                          {item.specialization}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* Tier */}
                  <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                    {getTierBadge(item.trainerTier)}
                  </td>

                  {/* OPS Score */}
                  <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                    <div className="flex flex-col items-center gap-1">
                      <span className="font-semibold text-xs text-emerald-400 tabular-nums">
                        {item.performanceScore}
                      </span>
                      <div className="w-16 h-1.5 bg-white/[0.06] rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 rounded-full"
                          style={{
                            width: `${Math.min(100, Math.max(5, item.performanceScore))}%`,
                          }}
                        />
                      </div>
                    </div>
                  </td>

                  {/* Teaching Hours */}
                  <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                    <p className="font-semibold text-white tabular-nums">
                      {item.completedTeachingHours} giờ
                    </p>
                    <p className="text-[11px] text-zinc-400 tabular-nums">
                      {item.completedSessionsCount} ca hoàn thành
                    </p>
                  </td>

                  {/* PT Revenue */}
                  <td className="py-3 px-3 sm:px-4 text-right whitespace-nowrap">
                    <p className="font-semibold text-emerald-400 tabular-nums">
                      {formatCurrency(item.ptRevenue)}
                    </p>
                    <p className="text-[11px] text-zinc-400 tabular-nums">
                      {item.ptPackagesSold} gói đã bán
                    </p>
                  </td>

                  {/* Rating */}
                  <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                    <div className="inline-flex items-center gap-1 font-semibold text-amber-300 tabular-nums">
                      <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
                      <span>{item.ratingAvg}</span>
                    </div>
                    <p className="text-[11px] text-zinc-500 tabular-nums">
                      {item.reviewCount} đánh giá
                    </p>
                  </td>

                  {/* Action */}
                  <td className="py-3 px-3 sm:px-4 text-center whitespace-nowrap">
                    {onSelectTrainer && (
                      <button
                        type="button"
                        onClick={() => onSelectTrainer(item.id)}
                        className="p-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                        title="Xem chi tiết hồ sơ thành tích"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="py-12 text-center text-zinc-500 italic">
                  Không tìm thấy Huấn luyện viên nào phù hợp với bộ lọc hiện tại.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-zinc-400 pt-2">
          <span className="tabular-nums">
            Trang {currentPage} / {totalPages} (Tổng cộng {rankings.length} HLV)
          </span>
          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
