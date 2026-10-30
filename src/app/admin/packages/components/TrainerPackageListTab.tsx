"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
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


  // Filters & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [tierFilter, setTierFilter] = useState<TrainerTier | "ALL_TIERS">("ALL_TIERS");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "true" | "false">("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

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

  // SWR Cache cho danh sách gói PT
  const swrKey = [
    "/api/packages/trainer",
    {
      search: debouncedSearch.trim() || undefined,
      trainerTier: tierFilter !== "ALL_TIERS" ? tierFilter : undefined,
      isActive: statusFilter !== "ALL" ? statusFilter : undefined,
      page: currentPage,
      limit,
    },
  ];

  const { data: result, isLoading, mutate } = useSWR(swrKey);

  // Tự động làm mới khi component cha có trigger
  useEffect(() => {
    if (refreshTrigger && refreshTrigger > 0) {
      mutate();
    }
  }, [refreshTrigger, mutate]);

  const packages: TrainerPackage[] = result?.data || [];
  const totalPages: number = result?.pagination?.totalPages || 1;
  const totalCount: number = result?.pagination?.totalItems ?? (result?.data?.length || 0);

  // Format price formatted with dots: 600.000
  const formatPrice = (price: string | number) => {
    const num = Number(price);
    if (isNaN(num)) return "0";
    return num.toLocaleString("vi-VN");
  };

  // Convert durationDays to clean month / day display
  const formatDuration = (days: number) => {
    if (!days) return "—";
    if (days === 365) return "12 months";
    if (days % 30 === 0) return `${days / 30} months`;
    return `${days} days`;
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
            All
          </span>
        );
    }
  };

  return (
    <div className="space-y-4">
      {/* 1. Search & Filter Bar */}
      <div className="p-3.5 rounded-xl border border-white/[0.07] bg-[#111622] flex flex-wrap items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search trainer packages (e.g., Fat Loss, Hypertrophy, 24 Sessions...)"
            className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg pl-9 pr-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
          />
        </div>

        {/* Filter Group: Cấp bậc HLV & Trạng thái */}
        <div className="flex flex-wrap items-center gap-2.5">
          {/* Filter Cấp bậc HLV */}
          <div className="relative min-w-[150px]">
            <select
              value={tierFilter}
              onChange={(e) => {
                setTierFilter(e.target.value as any);
                setCurrentPage(1);
              }}
              className="appearance-none w-full bg-[#090d14] border border-white/[0.08] rounded-lg pl-3 pr-8 py-2 text-xs text-zinc-200 focus:outline-none focus:border-white/25 cursor-pointer"
            >
              <option value="ALL_TIERS">Tier: All</option>
              <option value="ALL">All Tiers</option>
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
              className="appearance-none w-full bg-[#090d14] border border-white/[0.08] rounded-lg pl-3 pr-8 py-2 text-xs text-zinc-200 focus:outline-none focus:border-white/25 cursor-pointer"
            >
              <option value="ALL">Status: All</option>
              <option value="true">Active</option>
              <option value="false">Inactive</option>
            </select>
            <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>
        </div>
      </div>

      {/* 2. Table Gói PT */}
      <div className="rounded-xl border border-white/[0.07] bg-[#111622] overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-zinc-300 border-collapse">
            <thead className="border-b border-white/[0.07] bg-white/[0.02] text-zinc-400 text-[11px] font-semibold">
              <tr>
                <th className="py-3 px-4 min-w-[200px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Package Name</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3 px-4 min-w-[120px] whitespace-nowrap">Trainer Tier</th>
                <th className="py-3 px-4 min-w-[140px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Package Price</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3 px-4 min-w-[110px] whitespace-nowrap">Sessions</th>
                <th className="py-3 px-4 min-w-[130px] whitespace-nowrap">Unit Price / Session</th>
                <th className="py-3 px-4 min-w-[120px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Duration</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3 px-4 min-w-[100px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Sold</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3 px-4 min-w-[110px] whitespace-nowrap">
                  <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                    <span>Active</span>
                    <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                  </div>
                </th>
                <th className="py-3 px-4 min-w-[130px] whitespace-nowrap text-center">Status</th>
                <th className="py-3 px-4 min-w-[100px] whitespace-nowrap text-center">Actions</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-white/[0.04]">
              {isLoading ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-zinc-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                      <span className="text-xs">Loading trainer packages...</span>
                    </div>
                  </td>
                </tr>
              ) : packages.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-zinc-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Inbox className="w-8 h-8 text-zinc-500" />
                      <span className="text-xs font-medium">No matching trainer packages found</span>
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
                      className="hover:bg-white/[0.03] transition-colors group"
                    >
                      {/* Tên gói PT */}
                      <td
                        onClick={() => onViewDetail && onViewDetail(pkg.id)}
                        className="py-3.5 px-4 font-bold text-white group-hover:text-emerald-400 cursor-pointer transition-colors whitespace-nowrap"
                        title="Click to view package details"
                      >
                        {pkg.name}
                      </td>

                      {/* Cấp bậc HLV */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        {renderTrainerTierBadge(pkg.trainerTier)}
                      </td>

                      {/* Giá trọn gói */}
                      <td className="py-3 px-4 font-semibold text-white leading-tight whitespace-nowrap tabular-nums">
                        <div>{formatPrice(pkg.price)} <span className="text-[11px] font-normal text-zinc-400">VND</span></div>
                      </td>

                      {/* Số buổi tập */}
                      <td className="py-3 px-4 font-medium text-white whitespace-nowrap tabular-nums">
                        <span className="inline-flex items-center px-2 py-0.5 rounded bg-white/[0.04] text-zinc-200 border border-white/[0.08]">
                          {pkg.totalSessions} sessions
                        </span>
                      </td>

                      {/* Đơn giá / buổi */}
                      <td className="py-3 px-4 font-medium text-zinc-300 whitespace-nowrap tabular-nums">
                        {pricePerSession > 0 ? `${formatPrice(pricePerSession)} VND` : "—"}
                      </td>

                      {/* Thời hạn */}
                      <td className="py-3 px-4 font-medium text-zinc-300 whitespace-nowrap tabular-nums">
                        {formatDuration(pkg.durationDays)}
                      </td>

                      {/* Đã bán */}
                      <td className="py-3 px-4 font-medium text-zinc-200 whitespace-nowrap tabular-nums">
                        {pkg.soldCount ?? 0}
                      </td>

                      {/* Đang tập */}
                      <td className="py-3 px-4 font-medium text-zinc-200 whitespace-nowrap tabular-nums">
                        {pkg.activeCount ?? 0}
                      </td>

                      {/* Trạng thái */}
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        {pkg.isActive ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                            <span>Active</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md text-[11px] font-medium bg-white/[0.05] text-zinc-400 border border-white/[0.08] whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-zinc-500 shrink-0" />
                            <span>Inactive</span>
                          </span>
                        )}
                      </td>

                      {/* Thao tác */}
                      <td className="py-3 px-4 whitespace-nowrap text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onViewDetail && onViewDetail(pkg.id)}
                            className="p-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                            title="View trainer package details"
                          >
                            <Eye className="w-4 h-4" />
                          </button>

                          <button
                            type="button"
                            onClick={() => onOpenEdit && onOpenEdit(pkg.id)}
                            className="p-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                            title="Edit trainer package"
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.07] p-3.5 text-xs text-zinc-400 bg-white/[0.01]">
          <div>
            Showing <span className="tabular-nums font-medium text-white">{packages.length}</span> of <span className="tabular-nums font-medium text-white">{totalCount}</span> records
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1 || isLoading}
              className="px-3 py-1 rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              Previous
            </button>
            <span className="text-zinc-400 font-medium tabular-nums">
              Page {currentPage} of {totalPages || 1}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages || isLoading}
              className="px-3 py-1 rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              Next
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
