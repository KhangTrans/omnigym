"use client";

import React, { useState, useMemo, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  Eye,
  Pencil,
  Lock,
  Unlock,
  Loader2,
  Users,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/app/AuthProvider";
import { Staff, AccountStatus, ACCOUNT_STATUS_CONFIG } from "./types";
import StaffFormModal from "./components/StaffFormModal";
import StaffStatusModal from "./components/StaffStatusModal";
import StaffDetailModal from "./components/StaffDetailModal";

export default function AdminStaffPage() {
  const { toast } = useToast();
  const { getAccessToken } = useAuth();

  // State danh sách nhân viên & loading
  const [staffList, setStaffList] = useState<Staff[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  // Filters & Search & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const limit = 8;

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [staffToEdit, setStaffToEdit] = useState<Staff | null>(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedStaffForDetail, setSelectedStaffForDetail] = useState<Staff | null>(null);

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [staffToToggle, setStaffToToggle] = useState<Staff | null>(null);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch staff list from Backend API
  const fetchStaffList = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setIsFetching(true);
        const token = getAccessToken();

        const params = new URLSearchParams();
        if (debouncedSearch.trim()) params.append("search", debouncedSearch.trim());
        if (statusFilter !== "ALL") params.append("status", statusFilter);
        params.append("page", currentPage.toString());
        params.append("limit", limit.toString());

        const res = await fetch(`/api/staff?${params.toString()}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (res.ok) {
          const result = await res.json();
          if (result.data && Array.isArray(result.data)) {
            setStaffList(result.data);
            if (result.meta) {
              setTotalPages(result.meta.totalPages || 1);
              setTotalCount(result.meta.total || 0);
            }
            return;
          }
        }

        // Nếu API trả về lỗi hoặc không có dữ liệu
        setStaffList([]);
        setTotalCount(0);
        setTotalPages(1);
      } catch (err) {
        setStaffList([]);
        setTotalCount(0);
        setTotalPages(1);
      } finally {
        setIsInitialLoading(false);
        if (!silent) setIsFetching(false);
      }
    },
    [debouncedSearch, statusFilter, currentPage, limit, getAccessToken]
  );

  useEffect(() => {
    fetchStaffList();
  }, [fetchStaffList]);

  // Helpers
  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("vi-VN");
    } catch {
      return String(dateStr);
    }
  };

  // Handlers
  const handleOpenDetail = (staff: Staff) => {
    setSelectedStaffForDetail(staff);
    setIsDetailOpen(true);
  };

  const handleOpenEdit = (staff: Staff) => {
    setStaffToEdit(staff);
    setIsFormOpen(true);
  };

  const handleOpenCreate = () => {
    setStaffToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenToggleStatus = (staff: Staff) => {
    setStaffToToggle(staff);
    setIsStatusModalOpen(true);
  };

  const handleConfirmToggleStatus = async () => {
    if (!staffToToggle) return;
    const targetStaff = staffToToggle;
    const newStatus: AccountStatus = targetStaff.status === "LOCKED" ? "ACTIVE" : "LOCKED";
    const prevStatus = targetStaff.status;

    // 1. Đóng modal ngay lập tức để người dùng không phải đợi màn hình mờ
    setIsStatusModalOpen(false);
    setStaffToToggle(null);

    // 2. Cập nhật lạc quan (Optimistic Update) trên giao diện tức thì
    setStaffList((prev) =>
      prev.map((item) =>
        item.staff_id === targetStaff.staff_id ? { ...item, status: newStatus } : item
      )
    );

    try {
      const token = getAccessToken();
      const res = await fetch(`/api/staff/${targetStaff.staff_id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ status: newStatus }),
      });

      if (!res.ok) {
        throw new Error("Không thể cập nhật trạng thái");
      }

      toast.success(
        newStatus === "LOCKED"
          ? `Đã vô hiệu hoá tài khoản ${targetStaff.fullName}.`
          : `Đã kích hoạt lại tài khoản ${targetStaff.fullName}.`
      );
    } catch (err: any) {
      // Hoàn tác về trạng thái cũ nếu server báo lỗi
      setStaffList((prev) =>
        prev.map((item) =>
          item.staff_id === targetStaff.staff_id ? { ...item, status: prevStatus } : item
        )
      );
      toast.error("Thao tác thất bại", err.message);
    }
  };

  const handleSaveStaff = (staffData: Staff, isEdit: boolean) => {
    if (isEdit) {
      setStaffList((prev) =>
        prev.map((item) => (item.staff_id === staffData.staff_id ? staffData : item))
      );
    } else {
      setStaffList((prev) => [staffData, ...prev]);
      setTotalCount((c) => c + 1);
      fetchStaffList(true);
    }
    setIsFormOpen(false);
    setStaffToEdit(null);
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-zinc-100">
      {/* Page Header (Breadcrumbs + Title + Action) theo pixel-perfect-replica */}
      <div className="flex flex-col gap-3">
        {/* Breadcrumbs */}
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-sm text-zinc-400">
          <span className="hover:text-zinc-200 transition-colors">Quản trị hệ thống</span>
          <ChevronRight size={14} className="text-zinc-600" />
          <span className="text-white font-medium">Danh sách nhân viên</span>
        </nav>

        {/* Title & Actions */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Danh sách nhân viên
            </h1>
            <p className="max-w-2xl text-sm text-zinc-400">
              Tài khoản làm việc tại quầy, kỹ thuật, tạp vụ và kinh doanh của GymCore.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-semibold text-sm transition-colors shadow-sm"
          >
            <Plus className="size-4" />
            <span>Tạo nhân viên</span>
          </button>
        </div>
      </div>

      {/* Main Card Surface (Khối card khép kín chuẩn DataTable) */}
      <div className="rounded-xl border border-[#1e293b] bg-[#0c1424] overflow-hidden shadow-sm">
        {/* Toolbar Header (Tìm kiếm + Dropdown lọc Trạng thái) */}
        <div className="flex flex-wrap items-center gap-3 border-b border-[#1e293b] p-4 bg-[#0c1424]">
          {/* Ô Tìm kiếm */}
          <div className="relative min-w-56 flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Tìm theo tên, email, số điện thoại..."
              className="w-full pl-9 pr-3 py-2 bg-[#121c32]/80 border border-[#1e293b] rounded-lg text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
            />
          </div>

          {/* Lọc Trạng thái */}
          <div className="w-48">
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full px-3 py-2 bg-[#121c32]/80 border border-[#1e293b] rounded-lg text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/50 cursor-pointer"
            >
              <option value="ALL" className="bg-[#121c32]">Trạng thái: Tất cả</option>
              <option value="ACTIVE" className="bg-[#121c32]">Đang làm việc</option>
              <option value="LOCKED" className="bg-[#121c32]">Đã nghỉ</option>
            </select>
          </div>
        </div>

        {/* Bảng Dữ Liệu (DataTable) */}
        {isInitialLoading ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-semibold">
              Đang tải danh sách nhân viên...
            </p>
          </div>
        ) : staffList.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-zinc-800/80 mx-auto flex items-center justify-center text-zinc-500 mb-3">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white">Không tìm thấy nhân viên nào</h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Không có dữ liệu phù hợp với bộ lọc hoặc từ khoá tìm kiếm của bạn.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="mt-4 px-4 py-1.5 bg-[#121c32] hover:bg-[#1a2b4b] text-xs font-semibold text-emerald-400 rounded-lg border border-emerald-500/20 transition-colors"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead>
                <tr className="border-b border-[#1e293b] text-zinc-400 text-xs">
                  <th className="px-4 py-3.5 font-medium">Nhân viên</th>
                  <th className="px-4 py-3.5 font-medium">Điện thoại</th>
                  <th className="px-4 py-3.5 font-medium">Ngày tạo</th>
                  <th className="px-4 py-3.5 font-medium">Trạng thái</th>
                  <th className="px-4 py-3.5 text-right font-medium"></th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]">
                {staffList.map((staff) => {
                  const statusMeta = ACCOUNT_STATUS_CONFIG[staff.status];
                  const initials =
                    staff.fullName
                      .split(" ")
                      .filter(Boolean)
                      .slice(-2)
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase() || "NV";

                  return (
                    <tr
                      key={staff.staff_id}
                      className="hover:bg-[#121c32]/50 transition-colors"
                    >
                      {/* Cột Nhân viên: Avatar + Tên (bấm vào xem chi tiết) + Email xám nhỏ bên dưới */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center font-bold text-[10px] text-emerald-400 shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <button
                              type="button"
                              onClick={() => handleOpenDetail(staff)}
                              className="font-semibold text-emerald-400 hover:underline block text-left truncate"
                            >
                              {staff.fullName}
                            </button>
                            <span className="block truncate text-xs text-zinc-400">
                              {staff.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Cột Điện thoại */}
                      <td className="px-4 py-3 text-zinc-300 font-mono text-xs">
                        {staff.phone || "—"}
                      </td>

                      {/* Cột Ngày tạo (đổi từ Ngày vào làm) */}
                      <td className="px-4 py-3 text-zinc-300 text-xs">
                        {formatDate(staff.createdAt)}
                      </td>

                      {/* Cột Trạng thái */}
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex items-center justify-center gap-1.5 w-28 py-0.5 rounded-full text-xs font-medium border ${
                            staff.status === "ACTIVE"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : "bg-zinc-800 text-zinc-400 border-zinc-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              staff.status === "ACTIVE" ? "bg-emerald-400" : "bg-zinc-400"
                            }`}
                          />
                          {staff.status === "ACTIVE" ? "Đang làm việc" : "Đã nghỉ"}
                        </span>
                      </td>

                      {/* Cột Thao tác: Nút Xem chi tiết, Nút Sửa & Nút Vô hiệu hoá / Kích hoạt */}
                      <td className="px-4 py-3 text-right">
                        <div className="flex items-center justify-end gap-2">
                          {/* Nút Xem chi tiết */}
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(staff)}
                            title="Xem chi tiết nhân viên"
                            className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 text-xs font-medium rounded-md border border-[#1e293b] bg-transparent hover:bg-[#121c32] text-zinc-300 hover:text-white transition-colors"
                          >
                            <Eye className="size-3.5 text-zinc-400" />
                            <span>Chi tiết</span>
                          </button>

                          {/* Nút Sửa */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(staff)}
                            className="inline-flex items-center justify-center gap-1.5 w-16 py-1 text-xs font-medium rounded-md border border-[#1e293b] bg-transparent hover:bg-[#121c32] text-zinc-300 hover:text-white transition-colors"
                          >
                            <Pencil className="size-3.5 text-zinc-400" />
                            <span>Sửa</span>
                          </button>

                          {/* Nút Vô hiệu hoá / Kích hoạt */}
                          <button
                            type="button"
                            onClick={() => handleOpenToggleStatus(staff)}
                            className="inline-flex items-center justify-center gap-1.5 w-28 py-1 text-xs font-medium rounded-md border border-[#1e293b] bg-transparent hover:bg-[#121c32] text-zinc-300 hover:text-white transition-colors"
                          >
                            {staff.status === "ACTIVE" ? (
                              <>
                                <Lock className="size-3.5 text-zinc-400" />
                                <span>Vô hiệu hoá</span>
                              </>
                            ) : (
                              <>
                                <Unlock className="size-3.5 text-zinc-400" />
                                <span>Kích hoạt</span>
                              </>
                            )}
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

        {/* Footer Phân Trang nằm bên trong chân Card */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1e293b] p-4 text-xs text-zinc-400 bg-[#0c1424]">
          <p>
            Hiển thị {staffList.length} / {totalCount} bản ghi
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

      {/* Modals */}
      <StaffDetailModal
        isOpen={isDetailOpen}
        staff={selectedStaffForDetail}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedStaffForDetail(null);
        }}
        onEdit={(staff) => {
          setIsDetailOpen(false);
          handleOpenEdit(staff);
        }}
      />

      <StaffFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setStaffToEdit(null);
        }}
        onSuccess={handleSaveStaff}
        staffToEdit={staffToEdit}
        getAccessToken={getAccessToken}
        showToast={{
          success: (title, desc) => toast.success(title, desc),
          error: (title, desc) => toast.error(title, desc),
        }}
      />

      <StaffStatusModal
        staff={staffToToggle}
        isOpen={isStatusModalOpen}
        onClose={() => {
          setIsStatusModalOpen(false);
          setStaffToToggle(null);
        }}
        onConfirm={handleConfirmToggleStatus}
      />
    </div>
  );
}
