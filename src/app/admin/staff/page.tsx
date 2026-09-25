"use client";

import React, { useState, useMemo, useEffect, useCallback, useRef } from "react";
import {
  Users,
  Plus,
  Search,
  Filter,
  RefreshCw,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  UserCheck,
  UserX,
  Eye,
  Edit,
  Lock,
  Unlock,
  Calendar,
  Phone,
  Mail,
  ChevronLeft,
  ChevronRight,
  ShieldAlert,
  Loader2,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/app/AuthProvider";
import { Staff, AccountStatus, ACCOUNT_STATUS_CONFIG, StaffStats } from "./types";
import { INITIAL_STAFF_LIST } from "./mockData";
import StaffFormModal from "./components/StaffFormModal";
import StaffStatusModal from "./components/StaffStatusModal";

export default function AdminStaffPage() {
  const { toast } = useToast();
  const { getAccessToken } = useAuth();

  // State danh sách nhân viên & loading
  const [staffList, setStaffList] = useState<Staff[]>(INITIAL_STAFF_LIST);
  const [isLoading, setIsLoading] = useState(false);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Filters & Search & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(INITIAL_STAFF_LIST.length);
  const limit = 8;

  // Server stats state
  const [serverStats, setServerStats] = useState<StaffStats | null>(null);

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [staffToEdit, setStaffToEdit] = useState<Staff | null>(null);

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
        if (!silent) setIsLoading(true);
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
            if (result.summaryStats) {
              setServerStats(result.summaryStats);
            }
            return;
          }
        }

        // Fallback sang local filtering nếu backend chưa phản hồi hoặc chưa chạy
        filterLocalData();
      } catch (err) {
        // Fallback local
        filterLocalData();
      } finally {
        if (!silent) setIsLoading(false);
      }
    },
    [debouncedSearch, statusFilter, currentPage, limit, getAccessToken]
  );

  // Local filter fallback
  const filterLocalData = () => {
    let filtered = INITIAL_STAFF_LIST.filter((s) => {
      const q = debouncedSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        s.fullName.toLowerCase().includes(q) ||
        s.staffCode.toLowerCase().includes(q) ||
        s.email.toLowerCase().includes(q) ||
        s.phone.toLowerCase().includes(q);

      const matchStatus = statusFilter === "ALL" || s.status === statusFilter;
      return matchSearch && matchStatus;
    });

    setTotalCount(filtered.length);
    setTotalPages(Math.ceil(filtered.length / limit) || 1);
    const start = (currentPage - 1) * limit;
    setStaffList(filtered.slice(start, start + limit));
  };

  useEffect(() => {
    fetchStaffList();
  }, [fetchStaffList]);

  // Statistics calculation (Ưu tiên serverStats nếu có, hoặc tính trên local)
  const stats = useMemo(() => {
    if (serverStats) return serverStats;
    const total = INITIAL_STAFF_LIST.length;
    const active = INITIAL_STAFF_LIST.filter((s) => s.status === "ACTIVE").length;
    const locked = INITIAL_STAFF_LIST.filter((s) => s.status === "LOCKED").length;

    return { total, active, locked };
  }, [serverStats]);

  // Helpers
  const formatDate = (dateStr: string) => {
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? dateStr : d.toLocaleDateString("vi-VN");
    } catch {
      return dateStr;
    }
  };

  // Handlers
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

  const handleConfirmToggleStatus = () => {
    if (!staffToToggle) return;
    const newStatus: AccountStatus = staffToToggle.status === "LOCKED" ? "ACTIVE" : "LOCKED";
    setStaffList((prev) =>
      prev.map((item) => (item.staff_id === staffToToggle.staff_id ? { ...item, status: newStatus } : item))
    );

    toast.success(
      newStatus === "LOCKED"
        ? `Đã khoá tài khoản của ${staffToToggle.fullName}`
        : `Đã mở khoá tài khoản của ${staffToToggle.fullName}`
    );
    setIsStatusModalOpen(false);
    setStaffToToggle(null);
  };

  const handleSaveStaff = (staffData: Staff, isEdit: boolean) => {
    if (isEdit) {
      setStaffList((prev) =>
        prev.map((item) => (item.staff_id === staffData.staff_id ? staffData : item))
      );
    } else {
      setStaffList((prev) => [staffData, ...prev]);
      setTotalCount((c) => c + 1);
      // Tải lại ngầm để đồng bộ thống kê KPI và phân trang từ database
      fetchStaffList(true);
    }
    setIsFormOpen(false);
    setStaffToEdit(null);
  };

  return (
    <div className="space-y-6 animate-fade-in text-zinc-100">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-xl md:text-2xl font-black text-white tracking-tight">
              Quản Lý Nhân Viên Vận Hành
            </h1>
            <span className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Staff & Account
            </span>
          </div>
          <p className="text-zinc-400 text-xs md:text-sm mt-1">
            Quản lý tài khoản nhân viên lễ tân, thông tin ca trực hiện tại, thông tin liên lạc và tình trạng công việc.
          </p>
        </div>

        {/* Action Button: Create Staff */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
              setCurrentPage(1);
              fetchStaffList();
              toast.info("Đã làm mới", "Dữ liệu danh sách nhân viên đã được cập nhật.");
            }}
            className="p-2.5 rounded-xl border border-[#1a2b4b] bg-[#121c32] hover:bg-[#1a2b4b] text-zinc-300 hover:text-white transition-colors"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          <button
            onClick={handleOpenCreate}
            className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg shadow-emerald-600/25 flex items-center justify-center gap-2 transition-all hover:scale-[1.02]"
          >
            <Plus className="w-4 h-4" />
            <span>Thêm Nhân Viên Mới</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Overview Cards (Chuẩn theo Account.status: ACTIVE & LOCKED) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Staff */}
        <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 backdrop-blur-md flex flex-col justify-between hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Tổng Nhân Viên
            </span>
            <div className="w-7 h-7 rounded-lg bg-sky-500/10 flex items-center justify-center text-sky-400">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-white">{stats.total}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Tài khoản Staff trong hệ thống</p>
          </div>
        </div>

        {/* Active Staff */}
        <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 backdrop-blur-md flex flex-col justify-between hover:border-emerald-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Đang Hoạt Động (ACTIVE)
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <UserCheck className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-emerald-400">{stats.active}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Quyền truy cập bình thường</p>
          </div>
        </div>

        {/* Locked Staff */}
        <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 backdrop-blur-md flex flex-col justify-between hover:border-rose-500/30 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider">
              Đã Khoá (LOCKED)
            </span>
            <div className="w-7 h-7 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400">
              <ShieldAlert className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-black text-rose-400">{stats.locked}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Tài khoản bị tạm khoá</p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/70 backdrop-blur-md flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Tìm theo mã NV, tên, email, SĐT..."
            className="w-full pl-9 pr-4 py-2 bg-[#121c32] border border-[#1a2b4b] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/50"
          />
        </div>

        {/* Dropdowns & View toggles */}
        <div className="flex items-center gap-2.5 w-full md:w-auto flex-wrap">
          {/* Status Filter */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#121c32] border border-[#1a2b4b] rounded-xl text-xs text-zinc-300">
            <Filter className="w-3.5 h-3.5 text-zinc-400" />
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-transparent text-xs text-zinc-200 focus:outline-none cursor-pointer"
            >
              <option value="ALL" className="bg-[#121c32]">Tất cả trạng thái</option>
              <option value="ACTIVE" className="bg-[#121c32]">ACTIVE - Đang hoạt động</option>
              <option value="LOCKED" className="bg-[#121c32]">LOCKED - Đã khoá</option>
            </select>
          </div>

          {/* Table / Grid view toggles */}
          <div className="flex items-center bg-[#121c32] border border-[#1a2b4b] rounded-xl p-0.5 ml-auto md:ml-0">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === "table"
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "text-zinc-400 hover:text-white"
              }`}
              title="Xem dạng bảng"
            >
              <TableIcon className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg text-xs transition-colors ${
                viewMode === "grid"
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "text-zinc-400 hover:text-white"
              }`}
              title="Xem dạng thẻ"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Staff Content View */}
      {isLoading ? (
        <div className="p-16 text-center rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-xs text-zinc-400 uppercase tracking-widest font-bold">
            Đang tải danh sách nhân viên...
          </p>
        </div>
      ) : staffList.length === 0 ? (
        <div className="p-12 text-center rounded-2xl border border-[#1a2438] bg-[#0c1424]/60">
          <div className="w-12 h-12 rounded-2xl bg-zinc-800/80 mx-auto flex items-center justify-center text-zinc-500 mb-3">
            <Users className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-white">Không tìm thấy nhân viên nào</h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
            Không có dữ liệu phù hợp với bộ lọc hoặc từ khoá tìm kiếm của bạn. Hãy thử đổi từ khoá hoặc điều kiện lọc.
          </p>
          <button
            onClick={() => {
              setSearch("");
              setStatusFilter("ALL");
            }}
            className="mt-4 px-4 py-2 bg-[#121c32] hover:bg-[#1a2b4b] text-xs font-bold text-emerald-400 rounded-xl border border-emerald-500/20 transition-colors"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : viewMode === "table" ? (
        /* TABLE VIEW */
        <div className="rounded-2xl border border-[#1a2438] bg-[#0c1424]/70 backdrop-blur-md overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-[#121c32]/80 border-b border-[#1a2438] text-[10px] uppercase font-bold text-zinc-400 tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Mã NV</th>
                  <th className="py-3.5 px-4">Nhân viên</th>
                  <th className="py-3.5 px-4">Liên hệ (Account)</th>
                  <th className="py-3.5 px-4">Ngày tạo</th>
                  <th className="py-3.5 px-4 text-center">Trạng thái</th>
                  <th className="py-3.5 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2438]">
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
                      className="hover:bg-[#121c32]/50 transition-colors group"
                    >
                      {/* Staff Code */}
                      <td className="py-3.5 px-4">
                        <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          {staff.staffCode}
                        </span>
                      </td>

                      {/* Name & Avatar */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center font-extrabold text-[10px] text-emerald-400 shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-white block">
                              {staff.fullName}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Contact Info (Account) */}
                      <td className="py-3.5 px-4">
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-1.5 text-zinc-300">
                            <Mail className="w-3 h-3 text-zinc-500 shrink-0" />
                            <span className="truncate">{staff.email}</span>
                          </div>
                          <div className="flex items-center gap-1.5 text-zinc-400 font-mono text-[11px]">
                            <Phone className="w-3 h-3 text-zinc-500 shrink-0" />
                            <span>{staff.phone}</span>
                          </div>
                        </div>
                      </td>

                      {/* Created Date */}
                      <td className="py-3.5 px-4 text-zinc-400">{formatDate(staff.createdAt)}</td>

                      {/* Status */}
                      <td className="py-3.5 px-4 text-center">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold border ${statusMeta.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                          {statusMeta.label}
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Xem chi tiết (Chỉ xem giao diện, không bấm được) */}
                          <button
                            type="button"
                            disabled
                            className="p-1.5 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-400 cursor-not-allowed opacity-80"
                            title="Xem chi tiết"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Chỉnh sửa (Chỉ xem giao diện, không bấm được) */}
                          <button
                            type="button"
                            disabled
                            className="p-1.5 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-400 cursor-not-allowed opacity-80"
                            title="Chỉnh sửa thông tin"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>

                          {/* Khóa / Mở khóa (Chỉ xem giao diện, không bấm được) */}
                          <button
                            type="button"
                            disabled
                            className={`p-1.5 rounded-lg border cursor-not-allowed opacity-80 ${
                              staff.status === "LOCKED"
                                ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                                : "border-red-500/20 bg-red-500/10 text-red-400"
                            }`}
                            title={
                              staff.status === "LOCKED"
                                ? "Mở khoá tài khoản (ACTIVE)"
                                : "Khoá tài khoản (LOCKED)"
                            }
                          >
                            {staff.status === "LOCKED" ? (
                              <Unlock className="w-3.5 h-3.5" />
                            ) : (
                              <Lock className="w-3.5 h-3.5" />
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
        </div>
      ) : (
        /* GRID CARDS VIEW */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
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
              <div
                key={staff.staff_id}
                className="p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/70 backdrop-blur-md hover:border-emerald-500/30 transition-all flex flex-col justify-between group"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center font-black text-xs text-emerald-400">
                      {initials}
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${statusMeta.badge}`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                      {statusMeta.label}
                    </span>
                  </div>

                  <div className="mt-3">
                    <h3 className="font-extrabold text-white text-sm">
                      {staff.fullName}
                    </h3>
                    <div className="mt-1">
                      <span className="font-mono text-[11px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        {staff.staffCode}
                      </span>
                    </div>
                  </div>

                  <div className="mt-4 space-y-2 text-[11px] text-zinc-400 border-t border-[#1a2438] pt-3">
                    <div className="flex items-center gap-2">
                      <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="truncate">{staff.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="font-mono">{staff.phone}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#1a2438] flex items-center justify-between">
                  <div className="text-[10px] text-zinc-500">
                    Tạo: {formatDate(staff.createdAt)}
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      disabled
                      className="p-1.5 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-400 cursor-not-allowed opacity-80"
                      title="Xem chi tiết"
                    >
                      <Eye className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled
                      className="p-1.5 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-400 cursor-not-allowed opacity-80"
                      title="Chỉnh sửa"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      disabled
                      className={`p-1.5 rounded-lg border cursor-not-allowed opacity-80 ${
                        staff.status === "LOCKED"
                          ? "border-emerald-500/20 bg-emerald-500/10 text-emerald-400"
                          : "border-red-500/20 bg-red-500/10 text-red-400"
                      }`}
                      title={staff.status === "LOCKED" ? "Mở khoá" : "Khoá tài khoản"}
                    >
                      {staff.status === "LOCKED" ? (
                        <Unlock className="w-3.5 h-3.5" />
                      ) : (
                        <Lock className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Controls */}
      {totalCount > 0 && (
        <div className="p-4 rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
          <div>
            Hiển thị{" "}
            <span className="font-bold text-white">
              {(currentPage - 1) * limit + 1} -{" "}
              {Math.min(currentPage * limit, totalCount)}
            </span>{" "}
            trong số <span className="font-bold text-white">{totalCount}</span> nhân viên
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage === 1}
              className="p-2 rounded-xl border border-[#1a2b4b] bg-[#121c32] hover:bg-[#1a2b4b] disabled:opacity-40 disabled:cursor-not-allowed text-zinc-300 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="px-3 py-1 font-bold text-white bg-[#121c32] border border-[#1a2b4b] rounded-xl">
              {currentPage} / {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="p-2 rounded-xl border border-[#1a2b4b] bg-[#121c32] hover:bg-[#1a2b4b] disabled:opacity-40 disabled:cursor-not-allowed text-zinc-300 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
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
