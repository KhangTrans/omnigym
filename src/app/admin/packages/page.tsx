"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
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
import { MembershipPackage } from "./types";
import CreateMembershipPackageModal from "./components/CreateMembershipPackageModal";
import MembershipPackageDetailModal from "./components/MembershipPackageDetailModal";
import EditMembershipPackageModal from "./components/EditMembershipPackageModal";
import CreateTrainerPackageModal from "./components/CreateTrainerPackageModal";
import TrainerPackageDetailModal from "./components/TrainerPackageDetailModal";
import EditTrainerPackageModal from "./components/EditTrainerPackageModal";
import TrainerPackageListTab from "./components/TrainerPackageListTab";

export default function AdminPackagesPage() {
  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  // Active Tab: "membership" (UC-53) vs "trainer" (UC-49)
  const [activeTab, setActiveTab] = useState<"membership" | "trainer">("membership");

  // State cho Tab Membership
  const [packages, setPackages] = useState<MembershipPackage[]>([]);
  const [isLoading, setIsLoading] = useState(true);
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
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  const abortControllerRef = useRef<AbortController | null>(null);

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

  // Fetch membership package list (UC-53.1)
  const fetchPackages = useCallback(async () => {
    if (activeTab !== "membership") return;

    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }
    const controller = new AbortController();
    abortControllerRef.current = controller;

    try {
      setIsLoading(true);

      const result = await api.get("/api/packages/membership", {
        signal: controller.signal,
        params: {
          search: debouncedSearch.trim() || undefined,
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
      console.error("Lỗi tải danh sách gói:", err);
    } finally {
      if (!controller.signal.aborted) {
        setIsLoading(false);
      }
    }
  }, [activeTab, debouncedSearch, statusFilter, currentPage, limit]);

  useEffect(() => {
    fetchPackages();
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, [fetchPackages]);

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

  return (
    <div className="space-y-5 text-zinc-100 font-sans max-w-[1400px] mx-auto pb-12">
      {/* 1. Breadcrumbs */}
      <div className="flex items-center gap-1.5 text-xs text-zinc-400">
        <span className="hover:text-zinc-300 transition-colors">Quản trị hệ thống</span>
        <span className="text-zinc-600 font-bold">›</span>
        <span className="text-white font-medium">Gói tập & Dịch vụ</span>
      </div>

      {/* 2. Top Header Title & Action Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl md:text-3xl font-extrabold text-white tracking-tight">
            Quản Lý Gói Tập & Dịch Vụ
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Quản lý bảng giá niêm yết, thời hạn và phân loại gói thẻ hội viên & gói tập huấn luyện viên cá nhân (PT).
          </p>
        </div>

        {activeTab === "membership" ? (
          <button
            type="button"
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-zinc-950 font-bold text-sm rounded-lg transition-colors shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Tạo gói hội viên</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => setIsCreateTrainerModalOpen(true)}
            className="flex items-center gap-1.5 px-4 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-zinc-950 font-bold text-sm rounded-lg transition-colors shadow-sm cursor-pointer self-start sm:self-auto"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>Tạo gói huấn luyện viên</span>
          </button>
        )}
      </div>

      {/* 3. Navigation Tabs (Gói Hội Viên vs Gói HLV PT) */}
      <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-2">
        <button
          type="button"
          onClick={() => setActiveTab("membership")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "membership"
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
          }`}
        >
          <CreditCard className="w-4 h-4" />
          <span>Gói Thẻ Hội Viên</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab("trainer")}
          className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs md:text-sm font-semibold transition-all cursor-pointer ${
            activeTab === "trainer"
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
              : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/40 border border-transparent"
          }`}
        >
          <UserCheck className="w-4 h-4" />
          <span>Gói Huấn Luyện Viên</span>
        </button>
      </div>

      {/* 4. Tab Contents */}
      {activeTab === "membership" ? (
        <div className="space-y-4">
          {/* Search & Filter Bar Container */}
          <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/70 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
            {/* Search Input */}
            <div className="relative flex-1 min-w-[240px]">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm kiếm gói hội viên..."
                className="w-full bg-[#121c32]/60 border border-[#1a2438] rounded-lg pl-10 pr-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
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
                className="appearance-none w-full bg-[#121c32]/60 border border-[#1a2438] rounded-lg pl-3.5 pr-8 py-2 text-xs text-zinc-200 focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="ALL">Trạng thái: Tất cả</option>
                <option value="true">Đang bán</option>
                <option value="false">Ngừng bán</option>
              </select>
              <ChevronDown className="w-4 h-4 text-zinc-400 absolute right-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            </div>
          </div>

          {/* Table Membership Content Container */}
          <div className="rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 overflow-hidden shadow-xl">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-zinc-300 border-collapse">
                <thead className="border-b border-[#1a2438] bg-[#121c32]/80 text-zinc-400 text-[11px] uppercase tracking-wider font-bold">
                  <tr>
                    <th className="py-3.5 px-4 min-w-[200px] whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                        <span>Tên gói</span>
                        <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 min-w-[120px] whitespace-nowrap">Loại</th>
                    <th className="py-3.5 px-4 min-w-[140px] whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                        <span>Giá</span>
                        <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 min-w-[120px] whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                        <span>Thời hạn</span>
                        <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 min-w-[120px] whitespace-nowrap">Số buổi</th>
                    <th className="py-3.5 px-4 min-w-[100px] whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                        <span>Đã bán</span>
                        <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                      </div>
                    </th>
                    <th className="py-3.5 px-4 min-w-[120px] whitespace-nowrap">
                      <div className="flex items-center gap-1 cursor-pointer select-none hover:text-white">
                        <span>Đang hiệu lực</span>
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
                      <td colSpan={9} className="py-12 text-center text-zinc-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                          <span className="text-xs">Đang tải danh sách gói hội viên...</span>
                        </div>
                      </td>
                    </tr>
                  ) : packages.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-12 text-center text-zinc-400">
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Inbox className="w-8 h-8 text-zinc-500" />
                          <span className="text-xs font-medium">Không tìm thấy gói hội viên nào phù hợp</span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    packages.map((pkg) => (
                      <tr
                        key={pkg.id}
                        className="hover:bg-[#121c32]/40 transition-colors group"
                      >
                        {/* Tên gói */}
                        <td
                          onClick={() => {
                            setSelectedPackageId(pkg.id);
                            setIsDetailModalOpen(true);
                          }}
                          className="py-3.5 px-4 font-bold text-white group-hover:text-emerald-400 cursor-pointer transition-colors whitespace-nowrap"
                          title="Bấm để xem chi tiết gói"
                        >
                          {pkg.name}
                        </td>

                        {/* Loại */}
                        <td className="py-3.5 px-4 whitespace-nowrap">
                          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#121c32] border border-[#1a2438] text-zinc-300 text-xs">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            <span>Gói hội viên</span>
                          </div>
                        </td>

                        {/* Giá */}
                        <td className="py-3.5 px-4 font-bold text-white leading-tight whitespace-nowrap">
                          <div>{formatPrice(pkg.price)} <span className="text-[11px] font-normal text-zinc-400">VNĐ</span></div>
                        </td>

                        {/* Thời hạn */}
                        <td className="py-3.5 px-4 font-medium text-zinc-200 whitespace-nowrap">
                          {formatDuration(pkg.durationDays)}
                        </td>

                        {/* Số buổi */}
                        <td className="py-3.5 px-4 font-medium text-zinc-300 whitespace-nowrap">
                          {pkg.totalSessions && pkg.totalSessions > 0
                            ? `${pkg.totalSessions} buổi`
                            : "Không giới hạn"}
                        </td>

                        {/* Đã bán */}
                        <td className="py-3.5 px-4 font-medium text-white whitespace-nowrap">
                          {pkg.soldCount ?? 0}
                        </td>

                        {/* Đang hiệu lực */}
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
                              onClick={() => {
                                setSelectedPackageId(pkg.id);
                                setIsDetailModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                              title="Xem chi tiết gói"
                            >
                              <Eye className="w-4 h-4" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setEditPackageId(pkg.id);
                                setIsEditModalOpen(true);
                              }}
                              className="p-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                              title="Chỉnh sửa gói"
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

      {/* Modal Xem Chi Tiết Gói Huấn Luyện Viên (UC-49.2) */}
      <TrainerPackageDetailModal
        packageId={selectedTrainerPackageId}
        isOpen={isTrainerDetailModalOpen}
        onClose={() => {
          setIsTrainerDetailModalOpen(false);
          setSelectedTrainerPackageId(null);
        }}
        getAccessToken={getAccessToken}
      />

      {/* Modal Tạo Gói Huấn Luyện Viên Mới (UC-49.3) */}
      <CreateTrainerPackageModal
        isOpen={isCreateTrainerModalOpen}
        onClose={() => setIsCreateTrainerModalOpen(false)}
        onSuccess={() => {
          setTrainerRefreshTrigger((prev) => prev + 1);
        }}
        getAccessToken={getAccessToken}
        showToast={toast}
      />

      {/* Modal Chỉnh Sửa Gói Huấn Luyện Viên (UC-49.4) */}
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

      {/* Modal Tạo Gói Hội Viên Mới (UC-53.3) */}
      <CreateMembershipPackageModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onSuccess={() => {
          fetchPackages();
        }}
        getAccessToken={getAccessToken}
        showToast={toast}
      />

      {/* Modal Xem Chi Tiết Gói Hội Viên (UC-53.2) */}
      <MembershipPackageDetailModal
        packageId={selectedPackageId}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedPackageId(null);
        }}
        getAccessToken={getAccessToken}
      />

      {/* Modal Chỉnh Sửa Gói Hội Viên (UC-53.4) */}
      <EditMembershipPackageModal
        packageId={editPackageId}
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditPackageId(null);
        }}
        onSuccess={() => {
          fetchPackages();
        }}
        getAccessToken={getAccessToken}
        showToast={toast}
      />
    </div>
  );
}
