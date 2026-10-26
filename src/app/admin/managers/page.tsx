"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
import {
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  Pencil,
  Eye,
  Loader2,
  Shield,
  ArrowUpDown,
  Users,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import { Manager, MANAGER_STATUS_CONFIG } from "./types";
import CreateManagerModal from "./components/CreateManagerModal";
import UpdateManagerModal from "./components/UpdateManagerModal";
import ManagerDetailModal from "./components/ManagerDetailModal";

export default function AdminManagersPage() {
  const { toast } = useToast();

  // Modal Create, Update & Detail Manager
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [isUpdateOpen, setIsUpdateOpen] = useState(false);
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedManagerToEdit, setSelectedManagerToEdit] = useState<Manager | null>(null);
  const [selectedManagerDetail, setSelectedManagerDetail] = useState<Manager | null>(null);

  // Filters & Search & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 8;

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // SWR Cache cho danh sách quản lý
  const swrKey = [
    "/api/managers",
    {
      search: debouncedSearch.trim() || undefined,
      page: currentPage,
      limit,
    },
  ];

  const { data: result, isLoading: isInitialLoading, isValidating: isFetching, mutate } = useSWR(swrKey);

  const managerList: Manager[] = result?.data && Array.isArray(result.data) ? result.data : [];
  const totalPages: number = result?.meta?.totalPages || 1;
  const totalCount: number = result?.meta?.total || 0;

  const fetchManagerList = () => {
    mutate();
  };

  // Format date helper
  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("vi-VN");
    } catch {
      return String(dateStr);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-zinc-100">
      {/* Page Header (Breadcrumbs + Title + Action) */}
      <div className="flex flex-col gap-3">
        {/* Breadcrumbs */}
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-sm text-zinc-400">
          <span className="hover:text-zinc-200 transition-colors">Quản trị hệ thống</span>
          <ChevronRight size={14} className="text-zinc-600" />
          <span className="text-white font-medium">Danh sách quản lý</span>
        </nav>

        {/* Title & Actions */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Danh sách quản lý
            </h1>
          </div>

          <button
            onClick={() => setIsCreateOpen(true)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition shadow-xs cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Thêm quản lý</span>
          </button>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="p-4 rounded-2xl border border-white/[0.07] bg-[#111622] flex flex-wrap items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, email, phạm vi..."
            className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl pl-10 pr-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
          />
        </div>
      </div>

      {/* Main Table Container */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] overflow-hidden">
        {/* DataTable */}
        {isInitialLoading ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-semibold">
              Đang tải danh sách quản lý...
            </p>
          </div>
        ) : managerList.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white mt-1">Không tìm thấy quản lý nào</h3>
            <p className="text-xs text-zinc-400 max-w-sm">
              Không có dữ liệu phù hợp với từ khoá tìm kiếm của bạn.
            </p>
            <button
              onClick={() => setSearch("")}
              className="mt-2 px-4 py-2 bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white rounded-xl border border-white/[0.1] transition-all cursor-pointer"
            >
              Đặt lại tìm kiếm
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#0c1017] text-zinc-400 text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4 whitespace-nowrap min-w-[240px]">
                    <span className="inline-flex items-center gap-1">
                      Quản lý <ArrowUpDown size={12} className="text-zinc-500" />
                    </span>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[180px]">Phạm vi phụ trách</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[140px]">
                    <span className="inline-flex items-center gap-1">
                      Ngày tạo <ArrowUpDown size={12} className="text-zinc-500" />
                    </span>
                  </th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[160px]">Trạng thái</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right min-w-[100px]">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {managerList.map((mgr) => {
                  const initials =
                    mgr.fullName
                      .split(" ")
                      .filter(Boolean)
                      .slice(-2)
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase() || "QL";

                  const statusConfig =
                    MANAGER_STATUS_CONFIG[mgr.status] || {
                      label: mgr.status,
                      tone: "neutral",
                    };

                  return (
                    <tr
                      key={mgr.mgr_id}
                      className="hover:bg-white/[0.02] transition-colors group"
                    >
                      {/* Cột Quản lý: Avatar + Tên + Email */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center font-semibold text-xs text-zinc-200 shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p
                              onClick={() => {
                                setSelectedManagerDetail(mgr);
                                setIsDetailOpen(true);
                              }}
                              className="font-semibold text-white hover:text-emerald-400 cursor-pointer transition-colors truncate max-w-xs"
                            >
                              {mgr.fullName}
                            </p>
                            <span className="text-[10px] text-zinc-500 font-mono block">
                              {mgr.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Cột Phạm vi phụ trách */}
                      <td className="py-3 px-4 text-zinc-300 text-xs whitespace-nowrap">
                        {mgr.scope || "Vận hành chung, tài chính"}
                      </td>

                      {/* Cột Ngày tạo */}
                      <td className="py-3.5 px-4 text-zinc-300 text-xs whitespace-nowrap">
                        {formatDate(mgr.createdAt)}
                      </td>

                      {/* Cột Trạng thái */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shadow-sm ${
                            statusConfig.tone === "success"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : statusConfig.tone === "warning"
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                              : "bg-zinc-800 text-zinc-400 border-zinc-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              statusConfig.tone === "success"
                                ? "bg-emerald-400"
                                : statusConfig.tone === "warning"
                                ? "bg-amber-400"
                                : "bg-zinc-400"
                            }`}
                          />
                          <span>{statusConfig.label}</span>
                        </span>
                      </td>

                      {/* Cột Hành động */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedManagerDetail(mgr);
                              setIsDetailOpen(true);
                            }}
                            className="p-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                            title="Xem chi tiết quản lý"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedManagerToEdit(mgr);
                              setIsUpdateOpen(true);
                            }}
                            className="p-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                            title="Chỉnh sửa quản lý"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Phân trang */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] p-4 text-xs text-zinc-400 bg-[#111622]">
          <p className="tabular-nums">
            Hiển thị {managerList.length} / {totalCount} bản ghi
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Trước
            </button>
            <span className="px-1 text-zinc-300 tabular-nums">
              Trang {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Sau
            </button>
          </div>
        </div>
      </div>

      {/* Modal Tạo tài khoản Quản lý */}
      <CreateManagerModal
        isOpen={isCreateOpen}
        onClose={() => setIsCreateOpen(false)}
        onSuccess={() => {
          mutate();
        }}
        showToast={toast}
      />

      {/* Modal Cập nhật tài khoản Quản lý */}
      <UpdateManagerModal
        isOpen={isUpdateOpen}
        onClose={() => {
          setIsUpdateOpen(false);
          setSelectedManagerToEdit(null);
        }}
        managerToEdit={selectedManagerToEdit}
        onSuccess={() => {
          mutate();
        }}
        showToast={toast}
      />

      {/* Modal Chi tiết tài khoản Quản lý */}
      <ManagerDetailModal
        isOpen={isDetailOpen}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedManagerDetail(null);
        }}
        manager={selectedManagerDetail}
        onEdit={(mgr) => {
          setSelectedManagerToEdit(mgr);
          setIsUpdateOpen(true);
        }}
      />
    </div>
  );
}
