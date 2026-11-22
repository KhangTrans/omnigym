"use client";

import React, { useState, useEffect, useMemo } from "react";
import useSWR from "swr";
import {
  Search,
  ChevronDown,
  ArrowUpDown,
  Plus,
  Loader2,
  Inbox,
  Eye,
  Edit,
  CreditCard,
  UserCheck,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import { MembershipPackage } from "@/components/admin/packages/types";
import CreateMembershipPackageModal from "@/components/admin/packages/CreateMembershipPackageModal";
import MembershipPackageDetailModal from "@/components/admin/packages/MembershipPackageDetailModal";
import EditMembershipPackageModal from "@/components/admin/packages/EditMembershipPackageModal";
import CreateTrainerPackageModal from "@/components/admin/packages/CreateTrainerPackageModal";
import TrainerPackageDetailModal from "@/components/admin/packages/TrainerPackageDetailModal";
import EditTrainerPackageModal from "@/components/admin/packages/EditTrainerPackageModal";
import TrainerPackageListTab from "@/components/admin/packages/TrainerPackageListTab";

export default function AdminPackagesPage() {
  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  // Active Tab: "membership" (UC-53) vs "trainer" (UC-49)
  const [activeTab, setActiveTab] = useState<"membership" | "trainer">("membership");

  // State cho Tab Membership
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [selectedPackageId, setSelectedPackageId] = useState<string | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [editPackageId, setEditPackageId] = useState<string | null>(null);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);

  // State cho Tab Trainer Package (UC-49)
  const [isCreateTrainerModalOpen, setIsCreateTrainerModalOpen] = useState(false);
  const [selectedTrainerPackageId, setSelectedTrainerPackageId] = useState<string | null>(null);
  const [isTrainerDetailModalOpen, setIsTrainerDetailModalOpen] = useState(false);
  const [editTrainerPackageId, setEditTrainerPackageId] = useState<string | null>(null);
  const [isEditTrainerModalOpen, setIsEditTrainerModalOpen] = useState(false);
  const [trainerRefreshTrigger, setTrainerRefreshTrigger] = useState(0);

  // Filters & Pagination cho Membership
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "true" | "false">("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 10;

  // Debounce search input cho membership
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

  // SWR Cache cho danh sách gói tập hội viên
  const swrKey = useMemo(() => {
    if (activeTab !== "membership") return null;
    const params = new URLSearchParams();
    if (debouncedSearch.trim()) params.set("search", debouncedSearch.trim());
    if (statusFilter !== "ALL") params.set("isActive", statusFilter);
    params.set("page", String(currentPage));
    params.set("limit", String(limit));
    return `/api/packages/membership?${params.toString()}`;
  }, [activeTab, debouncedSearch, statusFilter, currentPage, limit]);

  const { data: result, isLoading, mutate: mutateMembership } = useSWR(swrKey);

  const packages: MembershipPackage[] = result?.data || [];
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

  return (
    <div className="space-y-5 text-zinc-100 font-sans w-full pb-12">
      {/* 1. Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
        <span className="hover:text-zinc-300 transition-colors">Administration</span>
        <span className="text-zinc-600 font-bold">›</span>
        <span className="text-white font-medium">Packages & Services</span>
      </div>

      {/* 2. Top Header Title & Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Packages & Services Management
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Manage standard pricing, duration, and classification for membership packages & personal trainer (PT) packages.
          </p>
        </div>

        {activeTab === "membership" ? (
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-xl transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Membership Package</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsCreateTrainerModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-xl transition-colors shadow-xs cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" />
            <span>Create Trainer Package</span>
          </button>
        )}
      </div>

      {/* 3. Navigation Tabs (Gói Hội Viên vs Gói HLV PT) */}
      <div className="flex items-center gap-2 border-b border-white/[0.07] pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("membership")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            activeTab === "membership"
              ? "bg-white/[0.08] text-white"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03]"
          }`}
        >
          <CreditCard className="w-4 h-4 text-zinc-400" />
          <span>Membership Packages</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("trainer")}
          className={`flex items-center gap-2 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
            activeTab === "trainer"
              ? "bg-white/[0.08] text-white"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.03]"
          }`}
        >
          <UserCheck className="w-4 h-4 text-zinc-400" />
          <span>Trainer Packages</span>
        </button>
      </div>

      {/* 4. Tab Contents */}
      {activeTab === "membership" ? (
        <div className="space-y-4">
          {/* Search & Filter Bar Container */}
          <div className="p-3.5 rounded-xl border border-white/[0.07] bg-[#111622] flex flex-wrap items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search membership packages..."
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg pl-9 pr-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
              />
            </div>

            {/* Filter Dropdown Status */}
            <div className="relative min-w-[160px]">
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

          {/* Table Membership Content Container */}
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
                    <th className="py-3 px-4 min-w-[120px] whitespace-nowrap">Type</th>
                    <th className="py-3 px-4 min-w-[140px] whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                        <span>Price</span>
                        <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                      </div>
                    </th>
                    <th className="py-3 px-4 min-w-[120px] whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                        <span>Duration</span>
                        <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                      </div>
                    </th>
                    <th className="py-3 px-4 min-w-[120px] whitespace-nowrap">Sessions</th>
                    <th className="py-3 px-4 min-w-[100px] whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                        <span>Sold</span>
                        <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                      </div>
                    </th>
                    <th className="py-3 px-4 min-w-[120px] whitespace-nowrap">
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
                      <td colSpan={9} className="py-12 text-center text-zinc-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                          <span className="text-xs">Loading membership packages...</span>
                        </div>
                      </td>
                    </tr>
                  ) : packages.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-zinc-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Inbox className="w-8 h-8 text-zinc-500" />
                          <span className="text-xs font-medium">No matching membership packages found</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    packages.map((pkg) => (
                      <tr
                        key={pkg.id}
                        className="hover:bg-white/[0.02] transition-colors group"
                      >
                        {/* Tên gói */}
                        <td
                          onClick={() => {
                            setSelectedPackageId(pkg.id);
                            setIsDetailModalOpen(true);
                          }}
                          className="py-3 px-4 font-semibold text-white hover:text-emerald-400 cursor-pointer transition-colors whitespace-nowrap"
                          title="Click to view package details"
                        >
                          {pkg.name}
                        </td>

                        {/* Loại */}
                        <td className="py-3 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-white/[0.04] border border-white/[0.08] text-zinc-300 text-xs font-medium">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>Membership</span>
                          </div>
                        </td>

                        {/* Giá */}
                        <td className="py-3 px-4 font-semibold text-white leading-tight whitespace-nowrap tabular-nums">
                          <div>{formatPrice(pkg.price)} <span className="text-[11px] font-normal text-zinc-400">VND</span></div>
                        </td>

                        {/* Thời hạn */}
                        <td className="py-3 px-4 font-medium text-zinc-300 whitespace-nowrap tabular-nums">
                          {formatDuration(pkg.durationDays)}
                        </td>

                        {/* Số buổi */}
                        <td className="py-3 px-4 font-medium text-zinc-300 whitespace-nowrap tabular-nums">
                          {pkg.totalSessions && pkg.totalSessions > 0
                            ? `${pkg.totalSessions} sessions`
                            : "Unlimited"}
                        </td>

                        {/* Đã bán */}
                        <td className="py-3 px-4 font-medium text-zinc-200 whitespace-nowrap tabular-nums">
                          {pkg.soldCount ?? 0}
                        </td>

                        {/* Đang hiệu lực */}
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
                              onClick={() => {
                                setSelectedPackageId(pkg.id);
                                setIsDetailModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                              title="View package details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditPackageId(pkg.id);
                                setIsEditModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg border border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer"
                              title="Edit package"
                            >
                              <Edit className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* Pagination Footer */}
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
      ) : (
        /* Tab Gói Huấn Luyện Viên PT (UC-49.1) */
        <TrainerPackageListTab
          onViewDetail={(id) => {
            setSelectedTrainerPackageId(id);
            setIsTrainerDetailModalOpen(true);
          }}
          onOpenCreate={() => setIsCreateTrainerModalOpen(true)}
          onOpenEdit={(id) => {
            setEditTrainerPackageId(id);
            setIsEditTrainerModalOpen(true);
          }}
          refreshTrigger={trainerRefreshTrigger}
        />
      )}

      {/* Modal Xem Chi Tiết Gói Huấn Luyện Viên  */}
      <TrainerPackageDetailModal
        packageId={selectedTrainerPackageId}
        isOpen={isTrainerDetailModalOpen}
        onClose={() => {
          setIsTrainerDetailModalOpen(false);
          setSelectedTrainerPackageId(null);
        }}
        getAccessToken={getAccessToken}
      />

      {/* Modal Tạo Gói Huấn Luyện Viên Mới  */}
      <CreateTrainerPackageModal
        isOpen={isCreateTrainerModalOpen}
        onClose={() => setIsCreateTrainerModalOpen(false)}
        onSuccess={() => {
          setTrainerRefreshTrigger((prev) => prev + 1);
        }}
        getAccessToken={getAccessToken}
        showToast={toast}
      />

      {/* Modal Chỉnh Sửa Gói Huấn Luyện Viên  */}
      <EditTrainerPackageModal
        packageId={editTrainerPackageId}
        isOpen={isEditTrainerModalOpen}
        onClose={() => {
          setIsEditTrainerModalOpen(false);
          setEditTrainerPackageId(null);
        }}
        onSuccess={() => {
          setTrainerRefreshTrigger((prev) => prev + 1);
        }}
        getAccessToken={getAccessToken}
        showToast={toast}
      />

      {/* Modal Tạo Gói Hội Viên Mới  */}
      <CreateMembershipPackageModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          mutateMembership();
        }}
        getAccessToken={getAccessToken}
        showToast={toast}
      />

      {/* Modal Xem Chi Tiết Gói Hội Viên  */}
      <MembershipPackageDetailModal
        packageId={selectedPackageId}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedPackageId(null);
        }}
        getAccessToken={getAccessToken}
      />

      {/* Modal Chỉnh Sửa Gói Hội Viên  */}
      <EditMembershipPackageModal
        packageId={editPackageId}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditPackageId(null);
        }}
        onSuccess={() => {
          mutateMembership();
        }}
        getAccessToken={getAccessToken}
        showToast={toast}
      />
    </div>
  );
}
