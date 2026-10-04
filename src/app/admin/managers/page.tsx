"use client";

import React, { useState, useEffect, useCallback } from "react";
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

  // State danh sách quản lý & loading
  const [managerList, setManagerList] = useState<Manager[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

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
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 8;

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch managers from Backend API
  const fetchManagerList = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setIsFetching(true);

        const result = await api.get("/api/managers", {
          params: {
            search: debouncedSearch.trim() || undefined,
            page: currentPage,
            limit,
          },
        });

        if (result?.data && Array.isArray(result.data)) {
          setManagerList(result.data);
          if (result.meta) {
            setTotalPages(result.meta.totalPages || 1);
            setTotalCount(result.meta.total || 0);
          }
          return;
        }

        setManagerList([]);
        setTotalCount(0);
        setTotalPages(1);
      } catch (err: any) {
        console.error("Lỗi kết nối API quản lý:", err);
        if (err.status === 403) {
          toast.error("Không có quyền truy cập", "Tài khoản hiện tại không có quyền truy cập danh sách quản lý.");
        } else if (err.status === 401) {
          toast.error("Hết phiên đăng nhập", "Vui lòng đăng nhập lại.");
        } else {
          toast.error("Lỗi tải dữ liệu", err.message || "Không thể tải danh sách quản lý.");
        }
        setManagerList([]);
        setTotalCount(0);
        setTotalPages(1);
      } finally {
        setIsInitialLoading(false);
        if (!silent) setIsFetching(false);
      }
    },
    [debouncedSearch, currentPage, limit, toast]
  );

  useEffect(() => {
    fetchManagerList();
  }, [fetchManagerList]);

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
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm transition-colors shadow-sm cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Thêm quản lý</span>
          </button>
        </div>
      </div>

      {/* Search Toolbar */}
      <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/70 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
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
            className="w-full bg-[#121c32]/60 border border-[#1a2438] rounded-lg pl-10 pr-3.5 py-2 text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>
      </div>

      {/* Main Table Container */}
      <div className="rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 overflow-hidden shadow-xl">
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
            <div className="w-14 h-14 rounded-2xl bg-[#121c32] border border-[#1a2b4b] flex items-center justify-center text-zinc-500">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-white mt-1">Không tìm thấy quản lý nào</h3>
            <p className="text-xs text-zinc-400 max-w-sm">
              Không có dữ liệu phù hợp với từ khoá tìm kiếm của bạn.
            </p>
            <button
              onClick={() => setSearch("")}
              className="mt-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white rounded-xl transition-all cursor-pointer"
            >
              Đặt lại tìm kiếm
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1a2438] bg-[#121c32]/80 text-zinc-400 text-[11px] uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[240px]">
                    <span className="inline-flex items-center gap-1">
                      Quản lý <ArrowUpDown size={12} className="text-zinc-500" />
                    </span>
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[180px]">Phạm vi phụ trách</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">
                    <span className="inline-flex items-center gap-1">
                      Ngày tạo <ArrowUpDown size={12} className="text-zinc-500" />
                    </span>
                  </th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[160px]">Trạng thái</th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-right min-w-[100px]">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2438]">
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
                      className="hover:bg-[#121c32]/40 transition-colors group"
                    >
                      {/* Cột Quản lý: Avatar + Tên + Email */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-bold text-xs text-emerald-400 shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p
                              onClick={() => {
                                setSelectedManagerDetail(mgr);
                                setIsDetailOpen(true);
                              }}
                              className="font-bold text-white hover:text-emerald-400 cursor-pointer transition-colors truncate max-w-xs"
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
                      <td className="py-3.5 px-4 text-zinc-300 text-xs whitespace-nowrap">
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1a2438] p-4 text-xs text-zinc-400 bg-[#0c1424]/80">
          <p>
            Hiển thị {managerList.length} / {totalCount} bản ghi
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage <= 1}
              className="px-3 py-1 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Trước
            </button>
            <span className="px-1 text-zinc-300">
              Trang {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-3 py-1 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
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
          fetchManagerList(true);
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
        onSuccess={(updatedMgr) => {
          setManagerList((prev) =>
            prev.map((m) => (m.mgr_id === updatedMgr.mgr_id ? updatedMgr : m))
          );
          fetchManagerList(true);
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
