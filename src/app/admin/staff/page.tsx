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
import { api } from "@/lib/api-client";
import { Staff, AccountStatus, ACCOUNT_STATUS_CONFIG } from "./types";
import StaffFormModal from "./components/StaffFormModal";
import StaffStatusModal from "./components/StaffStatusModal";
import StaffDetailModal from "./components/StaffDetailModal";

export default function AdminStaffPage() {
  const { toast } = useToast();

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

        const result = await api.get("/api/staff", {
          params: {
            search: debouncedSearch.trim() || undefined,
            status: statusFilter !== "ALL" ? statusFilter : undefined,
            page: currentPage,
            limit,
          },
        });

        if (result?.data && Array.isArray(result.data)) {
          setStaffList(result.data);
          if (result.meta) {
            setTotalPages(result.meta.totalPages || 1);
            setTotalCount(result.meta.total || 0);
          }
          return;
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
    [debouncedSearch, statusFilter, currentPage, limit]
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
      await api.put(`/api/staff/${targetStaff.staff_id}`, { status: newStatus });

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

      {/* Toolbar Filter & Search Bar */}
      <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/70 backdrop-blur-md flex flex-wrap items-center justify-between gap-3">
        {/* Ô Tìm kiếm */}
        <div className="relative w-full sm:w-80">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo tên, email, số điện thoại..."
            className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl pl-10 pr-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
        </div>

        {/* Lọc Trạng thái */}
        <div className="w-full sm:w-48">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors cursor-pointer"
          >
            <option value="ALL" className="bg-[#121c32]">Trạng thái: Tất cả</option>
            <option value="ACTIVE" className="bg-[#121c32]">Đang làm việc</option>
            <option value="LOCKED" className="bg-[#121c32]">Đã nghỉ</option>
          </select>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 overflow-hidden shadow-xl">
        {/* Bảng Dữ Liệu (DataTable) */}
        {isInitialLoading ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-semibold">
              Đang tải danh sách nhân viên...
            </p>
          </div>
        ) : staffList.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-14 h-14 rounded-2xl bg-[#121c32] border border-[#1a2b4b] flex items-center justify-center text-zinc-500">
              <Users className="w-7 h-7" />
            </div>
            <h3 className="text-base font-bold text-white mt-1">Không tìm thấy nhân viên nào</h3>
            <p className="text-xs text-zinc-400 max-w-sm">
              Không có dữ liệu phù hợp với bộ lọc hoặc từ khoá tìm kiếm của bạn.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="mt-2 px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-xs font-bold text-white rounded-xl transition-all"
            >
              Đặt lại bộ lọc
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-[#1a2438] bg-[#121c32]/80 text-zinc-400 text-[11px] uppercase tracking-wider font-bold">
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[240px]">Nhân viên</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">Điện thoại</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">Ngày tạo</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[160px]">Trạng thái</th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-right min-w-[130px]">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2438]">
                {staffList.map((staff) => {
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
                      className="hover:bg-[#121c32]/40 transition-colors group"
                    >
                      {/* Cột Nhân viên: Avatar + Tên + Email */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-bold text-xs text-emerald-400 shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p
                              onClick={() => handleOpenDetail(staff)}
                              className="font-bold text-white hover:text-emerald-400 cursor-pointer transition-colors truncate max-w-xs"
                              title={staff.fullName}
                            >
                              {staff.fullName}
                            </p>
                            <span className="text-[10px] text-zinc-500 font-mono block">
                              {staff.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Cột Điện thoại */}
                      <td className="py-3.5 px-4 text-zinc-300 font-mono text-xs whitespace-nowrap">
                        {staff.phone || "—"}
                      </td>

                      {/* Cột Ngày tạo */}
                      <td className="py-3.5 px-4 text-zinc-300 text-xs whitespace-nowrap">
                        {formatDate(staff.createdAt)}
                      </td>

                      {/* Cột Trạng thái */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shadow-sm ${
                            staff.status === "ACTIVE"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : "bg-zinc-800 text-zinc-400 border-zinc-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              staff.status === "ACTIVE" ? "bg-emerald-400" : "bg-zinc-400"
                            }`}
                          />
                          <span>{staff.status === "ACTIVE" ? "Đang làm việc" : "Đã nghỉ"}</span>
                        </span>
                      </td>

                      {/* Cột Thao tác */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Nút Xem chi tiết */}
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(staff)}
                            title="Xem chi tiết nhân viên"
                            className="p-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Nút Sửa */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(staff)}
                            title="Chỉnh sửa thông tin"
                            className="p-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          {/* Nút Vô hiệu hoá / Kích hoạt */}
                          <button
                            type="button"
                            onClick={() => handleOpenToggleStatus(staff)}
                            title={staff.status === "ACTIVE" ? "Vô hiệu hóa tài khoản" : "Kích hoạt tài khoản"}
                            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                              staff.status === "ACTIVE"
                                ? "border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                                : "border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                            }`}
                          >
                            {staff.status === "ACTIVE" ? (
                              <Lock className="w-3.5 h-3.5" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5" />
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

        {/* Footer Phân Trang */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#1a2438] p-4 text-xs text-zinc-400 bg-[#0c1424]/80">
          <p>
            Hiển thị {staffList.length} / {totalCount} bản ghi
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
