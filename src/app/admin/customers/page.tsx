"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  Search,
  ChevronRight,
  ChevronLeft,
  Loader2,
  Users,
  UserCheck,
  UserX,
  Lock,
  Unlock,
  AlertCircle,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import {
  Customer,
  AccountStatus,
  CustomerStats,
  ACCOUNT_STATUS_CONFIG,
  GENDER_CONFIG,
} from "./types";
import CustomerStatusModal from "./components/CustomerStatusModal";
import ViewLockReasonModal from "./components/ViewLockReasonModal";

export default function AdminCustomersPage() {
  const { toast } = useToast();
  const { getAccessToken } = useAuth();

  // State danh sách khách hàng & loading
  const [customerList, setCustomerList] = useState<Customer[]>([]);
  const [isInitialLoading, setIsInitialLoading] = useState(true);
  const [isFetching, setIsFetching] = useState(false);

  // Filters & Search & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [summaryStats, setSummaryStats] = useState<CustomerStats>({
    total: 0,
    active: 0,
    locked: 0,
  });
  const limit = 8;

  // Modal Khóa / Mở khóa tài khoản (UC-60.2)
  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [customerToToggle, setCustomerToToggle] = useState<Customer | null>(null);

  // Modal Xem lý do khóa
  const [isReasonModalOpen, setIsReasonModalOpen] = useState(false);
  const [customerToViewReason, setCustomerToViewReason] = useState<Customer | null>(null);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // Fetch danh sách khách hàng từ Backend
  const fetchCustomerList = useCallback(
    async (silent = false) => {
      try {
        if (!silent) setIsFetching(true);
        const token = getAccessToken();

        const params = new URLSearchParams();
        if (debouncedSearch.trim()) params.append("search", debouncedSearch.trim());
        if (statusFilter !== "ALL") params.append("status", statusFilter);
        params.append("page", currentPage.toString());
        params.append("limit", limit.toString());

        const res = await fetch(`/api/customers?${params.toString()}`, {
          method: "GET",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (res.ok) {
          const result = await res.json();
          if (result.data && Array.isArray(result.data)) {
            setCustomerList(result.data);
            if (result.meta) {
              setTotalPages(result.meta.totalPages || 1);
              setTotalCount(result.meta.total || 0);
            }
            if (result.summaryStats) {
              setSummaryStats(result.summaryStats);
            }
            return;
          }
        }

        setCustomerList([]);
        setTotalCount(0);
        setTotalPages(1);
      } catch (err) {
        setCustomerList([]);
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
    fetchCustomerList();
  }, [fetchCustomerList]);

  // Helpers
  const formatDate = (dateStr?: string | Date | null) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("vi-VN");
    } catch {
      return String(dateStr);
    }
  };

  // Handlers mở modal khóa/mở khóa (UC-60.2)
  const handleOpenToggleStatus = (customer: Customer) => {
    setCustomerToToggle(customer);
    setIsStatusModalOpen(true);
  };

  const handleConfirmToggleStatus = async (reason?: string) => {
    if (!customerToToggle) return;
    const targetCustomer = customerToToggle;
    const newStatus: AccountStatus =
      targetCustomer.status === "LOCKED" ? "ACTIVE" : "LOCKED";
    const prevStatus = targetCustomer.status;
    const prevLockReason = targetCustomer.lockReason;

    // 1. Đóng modal ngay lập tức
    setIsStatusModalOpen(false);
    setCustomerToToggle(null);

    // 2. Cập nhật lạc quan (Optimistic Update) giao diện tức thì
    setCustomerList((prev) =>
      prev.map((item) =>
        item.cus_id === targetCustomer.cus_id
          ? {
              ...item,
              status: newStatus,
              lockReason: newStatus === "LOCKED" ? reason || "Vi phạm điều khoản / chính sách hệ thống" : null,
            }
          : item
      )
    );
    setSummaryStats((prev) => ({
      ...prev,
      active: newStatus === "ACTIVE" ? prev.active + 1 : Math.max(0, prev.active - 1),
      locked: newStatus === "LOCKED" ? prev.locked + 1 : Math.max(0, prev.locked - 1),
    }));

    try {
      const token = getAccessToken();
      const res = await fetch(`/api/customers/${targetCustomer.cus_id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          status: newStatus,
          reason: reason || undefined,
        }),
      });

      if (!res.ok) {
        throw new Error("Không thể cập nhật trạng thái tài khoản");
      }

      toast.success(
        newStatus === "LOCKED"
          ? `Đã khóa tài khoản khách hàng ${targetCustomer.fullName}.`
          : `Đã mở khóa tài khoản khách hàng ${targetCustomer.fullName}.`
      );

      // Đồng bộ lại chỉ số từ máy chủ
      fetchCustomerList(true);
    } catch (err: any) {
      // Hoàn tác lại nếu có lỗi
      setCustomerList((prev) =>
        prev.map((item) =>
          item.cus_id === targetCustomer.cus_id
            ? { ...item, status: prevStatus, lockReason: prevLockReason }
            : item
        )
      );
      setSummaryStats((prev) => ({
        ...prev,
        active: prevStatus === "ACTIVE" ? prev.active + 1 : Math.max(0, prev.active - 1),
        locked: prevStatus === "LOCKED" ? prev.locked + 1 : Math.max(0, prev.locked - 1),
      }));
      toast.error("Thao tác thất bại", err.message);
    }
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-zinc-100">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col gap-3">
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-sm text-zinc-400">
          <span className="hover:text-zinc-200 transition-colors">Quản trị hệ thống</span>
          <ChevronRight size={14} className="text-zinc-600" />
          <span className="text-white font-medium">Danh sách khách hàng</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Danh sách khách hàng
            </h1>
            <p className="max-w-2xl text-sm text-zinc-400">
              Tra cứu hồ sơ khách hàng trên hệ thống, quản lý và kiểm soát trạng thái hoạt động tài khoản.
            </p>
          </div>
        </div>
      </div>

      {/* KPI Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-xl border border-[#1e293b] bg-[#0c1424] p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-zinc-400">Tổng số khách hàng</p>
            <h3 className="text-2xl font-bold text-white mt-1">{summaryStats.total}</h3>
          </div>
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl border border-blue-500/20">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-xl border border-[#1e293b] bg-[#0c1424] p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-zinc-400">Đang hoạt động</p>
            <h3 className="text-2xl font-bold text-emerald-400 mt-1">{summaryStats.active}</h3>
          </div>
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl border border-emerald-500/20">
            <UserCheck className="w-5 h-5" />
          </div>
        </div>

        <div className="rounded-xl border border-[#1e293b] bg-[#0c1424] p-4 flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-medium text-zinc-400">Đã bị khóa</p>
            <h3 className="text-2xl font-bold text-rose-400 mt-1">{summaryStats.locked}</h3>
          </div>
          <div className="p-3 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <UserX className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Main DataTable Card */}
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
              placeholder="Tìm theo mã khách hàng, họ tên, email, số điện thoại..."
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
              <option value="ACTIVE" className="bg-[#121c32]">Đang hoạt động</option>
              <option value="LOCKED" className="bg-[#121c32]">Đã khóa</option>
            </select>
          </div>
        </div>

        {/* Bảng Dữ Liệu */}
        {isInitialLoading ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-semibold">
              Đang tải danh sách khách hàng...
            </p>
          </div>
        ) : customerList.length === 0 ? (
          <div className="p-12 text-center">
            <div className="w-12 h-12 rounded-xl bg-zinc-800/80 mx-auto flex items-center justify-center text-zinc-500 mb-3">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-sm font-bold text-white">Không tìm thấy khách hàng nào</h3>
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
                  <th className="px-4 py-3.5 font-medium">Khách hàng</th>
                  <th className="px-4 py-3.5 font-medium">Giới tính & Ngày sinh</th>
                  <th className="px-4 py-3.5 font-medium">Địa chỉ</th>
                  <th className="px-4 py-3.5 font-medium">Ngày tham gia</th>
                  <th className="px-4 py-3.5 font-medium">Trạng thái</th>
                  <th className="px-4 py-3.5 text-right font-medium">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1e293b]">
                {customerList.map((customer) => {
                  const statusMeta = ACCOUNT_STATUS_CONFIG[customer.status];
                  const initials = customer.fullName
                    .split(" ")
                    .map((n) => n[0])
                    .slice(-2)
                    .join("")
                    .toUpperCase();

                  return (
                    <tr
                      key={customer.cus_id}
                      className="hover:bg-[#121c32]/50 transition-colors text-zinc-200 group"
                    >
                      {/* Cột 1: Thông tin khách hàng */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-3">
                          {customer.avatarUrl ? (
                            <img
                              src={customer.avatarUrl}
                              alt={customer.fullName}
                              className="w-10 h-10 rounded-full object-cover border border-[#1e293b]"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                              {initials}
                            </div>
                          )}
                          <div>
                            <div className="font-semibold text-white flex items-center gap-2">
                              <span>{customer.fullName}</span>
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#1e293b] text-zinc-400">
                                {customer.customerCode}
                              </span>
                            </div>
                            <div className="text-xs text-zinc-400 flex items-center gap-2 mt-0.5">
                              <span>{customer.email}</span>
                              {customer.phone && (
                                <>
                                  <span>•</span>
                                  <span className="font-mono">{customer.phone}</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Cột 2: Giới tính & Ngày sinh */}
                      <td className="px-4 py-3 text-xs text-zinc-300">
                        <div className="space-y-1">
                          <span
                            className={`inline-block font-medium ${
                              GENDER_CONFIG[customer.gender]?.color || "text-zinc-400"
                            }`}
                          >
                            {GENDER_CONFIG[customer.gender]?.label || customer.gender}
                          </span>
                          <div className="text-zinc-500">
                            {customer.dob ? formatDate(customer.dob) : "Chưa cập nhật"}
                          </div>
                        </div>
                      </td>

                      {/* Cột 3: Địa chỉ */}
                      <td className="px-4 py-3 text-xs text-zinc-300">
                        <span className="truncate max-w-xs block">
                          {customer.address || "—"}
                        </span>
                      </td>

                      {/* Cột 4: Ngày tham gia */}
                      <td className="px-4 py-3 text-xs text-zinc-400">
                        {formatDate(customer.createdAt)}
                      </td>

                      {/* Cột 5: Trạng thái & Nút xem lý do nếu bị khóa */}
                      <td className="px-4 py-3">
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusMeta?.badge}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${statusMeta?.dot}`} />
                            {statusMeta?.label}
                          </span>
                          {customer.status === "LOCKED" && customer.lockReason && (
                            <button
                              onClick={() => {
                                setCustomerToViewReason(customer);
                                setIsReasonModalOpen(true);
                              }}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-rose-500/10 hover:bg-rose-500/20 text-[11px] font-semibold text-rose-400 border border-rose-500/30 transition-colors"
                              title="Bấm để xem lý do chi tiết"
                            >
                              <AlertCircle className="w-3 h-3 text-rose-400" />
                              <span>Xem lý do</span>
                            </button>
                          )}
                        </div>
                      </td>

                      {/* Cột 6: Thao tác (Khóa / Mở khóa tài khoản UC-60.2) */}
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => handleOpenToggleStatus(customer)}
                          className={`p-1.5 rounded-lg transition-colors ${
                            customer.status === "ACTIVE"
                              ? "text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10"
                              : "text-emerald-400 hover:bg-emerald-500/10"
                          }`}
                          title={
                            customer.status === "ACTIVE"
                              ? "Khóa tài khoản"
                              : "Mở khóa tài khoản"
                          }
                        >
                          {customer.status === "ACTIVE" ? (
                            <Lock className="w-4 h-4" />
                          ) : (
                            <Unlock className="w-4 h-4" />
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Phân trang (Pagination) */}
        {!isInitialLoading && totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-[#1e293b] bg-[#0c1424] text-xs text-zinc-400">
            <div>
              Hiển thị <span className="text-white font-medium">{(currentPage - 1) * limit + 1}</span> -{" "}
              <span className="text-white font-medium">
                {Math.min(currentPage * limit, totalCount)}
              </span>{" "}
              trên tổng số <span className="text-white font-medium">{totalCount}</span> khách hàng
            </div>
            <div className="flex items-center gap-1">
              <button
                disabled={currentPage <= 1 || isFetching}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                className="p-1.5 rounded-lg border border-[#1e293b] hover:bg-[#121c32] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-2.5 py-1 text-white font-medium">
                {currentPage} / {totalPages}
              </span>
              <button
                disabled={currentPage >= totalPages || isFetching}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                className="p-1.5 rounded-lg border border-[#1e293b] hover:bg-[#121c32] disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Modal xác nhận Khóa / Mở khóa tài khoản (UC-60.2) */}
      <CustomerStatusModal
        customer={customerToToggle}
        isOpen={isStatusModalOpen}
        onClose={() => {
          setIsStatusModalOpen(false);
          setCustomerToToggle(null);
        }}
        onConfirm={handleConfirmToggleStatus}
      />

      {/* Modal xem lý do khóa chi tiết */}
      <ViewLockReasonModal
        customer={customerToViewReason}
        isOpen={isReasonModalOpen}
        onClose={() => {
          setIsReasonModalOpen(false);
          setCustomerToViewReason(null);
        }}
      />
    </div>
  );
}
