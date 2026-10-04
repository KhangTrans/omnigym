"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Search,
  ChevronDown,
  ArrowUpDown,
  Loader2,
  Inbox,
  Eye,
  Edit,
  Award,
} from "lucide-react";
import { TrainerPackage, TrainerTier } from "../types";
import { api } from "@/lib/api-client";

interface TrainerPackageListTabProps {
  onViewDetail?: (packageId: string) => void;
  onOpenCreate?: () => void;
  onOpenEdit?: (packageId: string) => void;
  refreshTrigger?: number;
}

export default function TrainerPackageListTab({
  onViewDetail,
  onOpenCreate,
  onOpenEdit,
  refreshTrigger,
}: TrainerPackageListTabProps) {
  const [packages, setPackages] = useState<TrainerPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<TrainerTier | "ALL_TIERS">("ALL_TIERS");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "true" | "false">("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const abortControllerRef = useRef<AbortController | null>(null);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch((prev) => {
        if (prev !== search) {
          setCurrentPage(1);
          return search;
        }
        return prev;
      });
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch trainer packages (UC-49.1)
  const fetchTrainerPackages = useCallback(async () => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setIsLoading(true);

      const result = await api.get("/api/packages/trainer", {
        signal: controller.signal,
        params: {
          search: debouncedSearch.trim() || undefined,
          trainerTier: tierFilter !== "ALL_TIERS" ? tierFilter : undefined,
          isActive: statusFilter !== "ALL" ? statusFilter : undefined,
          page: currentPage,
          limit,
        },
      });

      setPackages(result.data || []);
      if (result.pagination) {
        setTotalPages(result.pagination.totalPages || 1);
        setTotalCount(result.pagination.totalItems || 0);
      } else {
        setTotalCount(result.data?.length || 0);
      }
    } catch (err: any) {
      if (err.name === "AbortError") return;
      console.error("Lỗi tải danh sách gói PT:", err);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [debouncedSearch, tierFilter, statusFilter, currentPage, limit]);

  useEffect(() => {
    fetchTrainerPackages();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchTrainerPackages, refreshTrigger]);

  // Format price formatted with dots: 600.000
  const formatPrice = (price: string | number) => {
    const num = Number(price);
    if (isNaN(num)) return "0";
    return num.toLocaleString("vi-VN");
  };

  // Convert durationDays to clean month / day display
  const formatDuration = (days: number) => {
    if (!days) return "—";
    if (days === 365) return "12 tháng";
    if (days % 30 === 0) return `${days / 30} tháng`;
    return `${days} ngày`;
  };

  // Render badge cấp bậc Huấn luyện viên
  const renderTrainerTierBadge = (tier?: TrainerTier | null) => {
    switch (tier) {
      case "MASTER":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30 whitespace-nowrap">
            <Award className="w-3 h-3 text-amber-400" />
            Master
          </span>
        );
      case "SENIOR":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30 whitespace-nowrap">
            <Award className="w-3 h-3 text-indigo-400" />
            Senior
          </span>
        );
      case "JUNIOR":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30 whitespace-nowrap">
            Junior
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-semibold bg-zinc-700/40 text-zinc-300 border border-zinc-600/40 whitespace-nowrap">
            Tất cả
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Search & Filter Bar */}
      <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/70 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm tên gói tập PT (VD: Giảm Mỡ, Tăng Cơ, 24 Buổi...)"
            className="w-full bg-[#121c32]/60 border border-[#1a2438] rounded-lg pl-10 pr-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        {/* Filter Group: Cấp bậc HLV & Trạng thái */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Filter Cấp bậc HLV */}
          <div className="relative min-w-[150px]">
            <select
              value={tierFilter}
              onChange={(e) => {
                setTierFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="appearance-none w-full bg-[#121c32]/60 border border-[#1a2438] rounded-lg pl-3.5 pr-8 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="ALL_TIERS">Cấp bậc: Tất cả</option>
              <option value="ALL">Tất cả cấp bậc</option>
              <option value="JUNIOR">Junior</option>
              <option value="SENIOR">Senior</option>
              <option value="MASTER">Master</option>
            </select>
            <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Filter Trạng thái */}
          <div className="relative min-w-[150px]">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="appearance-none w-full bg-[#121c32]/60 border border-[#1a2438] rounded-lg pl-3.5 pr-8 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
            >
              <option value="ALL">Trạng thái: Tất cả</option>
              <option value="true">Đang bán</option>
              <option value="false">Ngừng bán</option>
            </select>
            <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 2. Table Gói PT */}
      <div className="rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead className="border-b border-[#1a2438] bg-[#121c32]/80 text-zinc-400 text-[11px] uppercase tracking-wider font-bold">
              <tr>
                <th className="py-3.5 px-4 min-w-[200px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Tên gói tập PT</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3.5 px-4 min-w-[120px] whitespace-nowrap">Cấp bậc HLV</th>
                <th className="py-3.5 px-4 min-w-[140px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Giá trọn gói</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3.5 px-4 min-w-[110px] whitespace-nowrap">Số buổi tập</th>
                <th className="py-3.5 px-4 min-w-[130px] whitespace-nowrap">Đơn giá / Buổi</th>
                <th className="py-3.5 px-4 min-w-[120px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Thời hạn</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3.5 px-4 min-w-[100px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Đã bán</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3.5 px-4 min-w-[110px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Đang tập</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3.5 px-4 min-w-[130px] whitespace-nowrap text-center">Trạng thái</th>
                <th className="py-3.5 px-4 min-w-[100px] whitespace-nowrap text-center">Thao tác</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#1a2438]">
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-zinc-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                      <span className="text-xs">Đang tải danh sách gói tập huấn luyện viên...</span>
                    </div>
                  </td>
                </tr>
              ) : packages.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-zinc-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Inbox className="w-8 h-8 text-zinc-500" />
                      <span className="text-xs font-medium">Không tìm thấy gói huấn luyện viên nào phù hợp</span>
                    </div>
                  </td>
                </tr>
              ) : (
                packages.map((pkg) => {
                  const priceNum = Number(pkg.price);
                  const pricePerSession =
                    pkg.totalSessions > 0 ? Math.round(priceNum / pkg.totalSessions) : 0;

                  return (
                    <tr
                      key={pkg.id}
                      className="hover:bg-[#121c32]/40 transition-colors group"
                    >
                      {/* Tên gói PT */}
                      <td
                        onClick={() => onViewDetail && onViewDetail(pkg.id)}
                        className="py-3.5 px-4 font-bold text-white group-hover:text-emerald-400 cursor-pointer transition-colors whitespace-nowrap"
                        title="Bấm để xem chi tiết gói"
                      >
                        {pkg.name}
                      </td>

                      {/* Cấp bậc HLV */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {renderTrainerTierBadge(pkg.trainerTier)}
                      </td>

                      {/* Giá trọn gói */}
                      <td className="py-3.5 px-4 font-bold text-white leading-tight whitespace-nowrap">
                        <div>{formatPrice(pkg.price)} <span className="text-[11px] font-normal text-zinc-400">VNĐ</span></div>
                      </td>

                      {/* Số buổi tập */}
                      <td className="py-3.5 px-4 font-semibold text-white whitespace-nowrap">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-zinc-800 text-zinc-200 border border-zinc-700/60">
                          {pkg.totalSessions} buổi
                        </span>
                      </td>

                      {/* Đơn giá / buổi */}
                      <td className="py-3.5 px-4 font-medium text-zinc-300 whitespace-nowrap">
                        {pricePerSession > 0 ? `${formatPrice(pricePerSession)} đ` : "—"}
                      </td>

                      {/* Thời hạn */}
                      <td className="py-3.5 px-4 font-medium text-zinc-200 whitespace-nowrap">
                        {formatDuration(pkg.durationDays)}
                      </td>

                      {/* Đã bán */}
                      <td className="py-3.5 px-4 font-medium text-white whitespace-nowrap">
                        {pkg.soldCount ?? 0}
                      </td>

                      {/* Đang tập */}
                      <td className="py-3.5 px-4 font-medium text-white whitespace-nowrap">
                        {pkg.activeCount ?? 0}
                      </td>

                      {/* Trạng thái */}
                      <td className="py-3.5 px-4 text-center whitespace-nowrap">
                        {pkg.isActive ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                            <span>Đang bán</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700 whitespace-nowrap shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 shrink-0" />
                            <span>Ngừng bán</span>
                          </span>
                        )}
                      </td>

                      {/* Thao tác */}
                      <td className="py-3.5 px-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewDetail && onViewDetail(pkg.id)}
                            className="p-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                            title="Xem chi tiết gói PT"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenEdit && onOpenEdit(pkg.id)}
                            className="p-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                            title="Chỉnh sửa gói PT"
                          >
                            <Edit className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* 3. Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1a2438] p-4 text-xs text-zinc-400 bg-[#0c1424]/80">
          <div>
            Hiển thị {packages.length} / {totalCount} bản ghi
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1 || isLoading}
              className="px-3 py-1 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              Trước
            </button>
            <span className="text-zinc-300 font-medium">
              Trang {currentPage} / {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages || isLoading}
              className="px-3 py-1 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              Sau
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
