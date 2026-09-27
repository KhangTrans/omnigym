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
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/app/AuthProvider";
import { Manager, MANAGER_STATUS_CONFIG } from "./types";
import CreateManagerModal from "./components/CreateManagerModal";
import UpdateManagerModal from "./components/UpdateManagerModal";
import ManagerDetailModal from "./components/ManagerDetailModal";

export default function AdminManagersPage() {
  const { toast } = useToast();
  const { getAccessToken } = useAuth();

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
        const token = getAccessToken();

        const params = new URLSearchParams();
        if (debouncedSearch.trim()) params.append("search", debouncedSearch.trim());
        params.append("page", currentPage.toString());
        params.append("limit", limit.toString());

        const res = await fetch(`/api/managers?${params.toString()}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        const result = await res.json().catch(() => ({}));

        if (res.ok) {
          if (result.data && Array.isArray(result.data)) {
            setManagerList(result.data);
            if (result.meta) {
              setTotalPages(result.meta.totalPages || 1);
              setTotalCount(result.meta.total || 0);
            }
            return;
          }
        } else {
          console.error("Lỗi lấy danh sách quản lý:", res.status, result);
          if (res.status === 403) {
            toast.error("Không có quyền truy cập", "Tài khoản hiện tại không có quyền truy cập danh sách quản lý.");
          } else if (res.status === 401) {
            toast.error("Hết phiên đăng nhập", "Vui lòng đăng nhập lại.");
          } else {
            toast.error("Lỗi tải dữ liệu", result.message || `Lỗi máy chủ (${res.status})`);
          }
        }

        setManagerList([]);
        setTotalCount(0);
        setTotalPages(1);
      } catch (err: any) {
        console.error("Lỗi kết nối API quản lý:", err);
        setManagerList([]);
        setTotalCount(0);
        setTotalPages(1);
      } finally {
        setIsInitialLoading(false);
        if (!silent) setIsFetching(false);
      }
    },
    [debouncedSearch, currentPage, limit, getAccessToken]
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
            <span>Tạo tài khoản quản lý</span>
          </button>
        </div>
      </div>

      {/* Main Card Surface */}
      <div className="rounded-xl border border-[#1e293b] bg-[#0c1424] overflow-hidden shadow-sm">
        {/* Toolbar Header (Ô Tìm kiếm dạng thanh dài theo ảnh mẫu) */}
        <div className="p-4 border-b border-[#1e293b] bg-[#0c1424]">
          <div className="relative w-full">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm quản lý..."
              className="w-full pl-9 pr-3 py-2 bg-[#121c32]/80 border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>
        </div>

        {/* DataTable */}
        {isInitialLoading ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-semibold">
              Đang tải danh sách quản lý...
            </p>
          </div>
        ) : managerList.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-zinc-800/80 mx-auto flex items-center justify-center text-zinc-500 mb-3">
              <Shield className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white">Không tìm thấy quản lý nào</h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Không có dữ liệu phù hợp với từ khoá tìm kiếm của bạn.
            </p>
            <button
              onClick={() => setSearch("")}
              className="mt-4 px-4 py-1.5 bg-[#121c32] hover:bg-[#1a2b4b] text-xs font-semibold text-emerald-400 rounded-lg border border-emerald-500/20 transition-colors cursor-pointer"
            >
              Đặt lại tìm kiếm
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#1e293b] text-zinc-400 text-xs">
                  <th className="px-4 py-3.5 font-medium">
                    <span className="inline-flex items-center gap-1">
                      Quản lý <ArrowUpDown size={12} className="text-zinc-500" />
                    </span>
                  </th>
                  <th className="px-4 py-3.5 font-medium">Email</th>
                  <th className="px-4 py-3.5 font-medium">Phạm vi phụ trách</th>
                  <th className="px-4 py-3.5 font-medium">
                    <span className="inline-flex items-center gap-1">
                      Ngày tạo <ArrowUpDown size={12} className="text-zinc-500" />
                    </span>
                  </th>
                  <th className="px-4 py-3.5 font-medium">Trạng thái</th>
                  <th className="px-4 py-3.5 text-right font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]">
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
                      className="hover:bg-[#121c32]/50 transition-colors"
                    >
                      {/* Cột Quản lý: Avatar + Tên màu xanh ngọc (bấm vào xem chi tiết) */}
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center font-bold text-[10px] text-emerald-400 shrink-0">
                            {initials}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedManagerDetail(mgr);
                              setIsDetailOpen(true);
                            }}
                            className="font-semibold text-emerald-400 hover:underline block text-left truncate cursor-pointer"
                          >
                            {mgr.fullName}
                          </button>
                        </div>
                      </td>

                      {/* Cột Email */}
                      <td className="px-4 py-3.5 text-zinc-300 font-mono text-xs">
                        {mgr.email}
                      </td>

                      {/* Cột Phạm vi phụ trách */}
                      <td className="px-4 py-3.5 text-zinc-300 text-xs">
                        {mgr.scope || "Vận hành chung, tài chính"}
                      </td>

                      {/* Cột Ngày tạo */}
                      <td className="px-4 py-3.5 text-zinc-300 text-xs">
                        {formatDate(mgr.createdAt)}
                      </td>

                      {/* Cột Trạng thái */}
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center justify-center gap-1.5 w-32 py-1 rounded-full text-xs font-medium border ${
                            statusConfig.tone === "success"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : statusConfig.tone === "warning"
                              ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                              : "bg-zinc-800 text-zinc-400 border-zinc-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              statusConfig.tone === "success"
                                ? "bg-emerald-400"
                                : statusConfig.tone === "warning"
                                ? "bg-amber-400"
                                : "bg-zinc-400"
                            }`}
                          />
                          {statusConfig.label}
                        </span>
                      </td>

                      {/* Cột Hành động: Nút Chi tiết & Nút Sửa */}
                      <td className="px-4 py-3.5 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedManagerDetail(mgr);
                              setIsDetailOpen(true);
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#1e293b] bg-transparent hover:bg-[#121c32] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                            title="Xem chi tiết quản lý"
                          >
                            <Eye className="size-3.5 text-zinc-400" />
                            <span>Chi tiết</span>
                          </button>

                          <button
                            type="button"
                            onClick={() => {
                              setSelectedManagerToEdit(mgr);
                              setIsUpdateOpen(true);
                            }}
                            className="inline-flex items-center justify-center gap-1.5 px-3 py-1 text-xs font-medium rounded-md border border-[#1e293b] bg-transparent hover:bg-[#121c32] text-zinc-300 hover:text-white transition-colors cursor-pointer"
                          >
                            <Pencil className="size-3.5 text-zinc-400" />
                            <span>Sửa</span>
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
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1e293b] p-4 text-xs text-zinc-400 bg-[#0c1424]">
          <p>
            Hiển thị {managerList.length} / {totalCount} bản ghi
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage <= 1}
              className="px-3 py-1 rounded-md border border-[#1e293b] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              Trước
            </button>
            <span className="px-1 text-zinc-300">
              Trang {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-3 py-1 rounded-md border border-[#1e293b] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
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
        getAccessToken={getAccessToken}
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
        getAccessToken={getAccessToken}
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
