"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  ChevronRight,
  Receipt,
  CreditCard,
  Banknote,
  QrCode,
  Calendar,
  AlertCircle,
  RefreshCw,
  ChevronLeft,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { DataTable, Column } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import {
  PaymentSummaryCards,
  PaymentSummaryData,
} from "@/components/admin/payments/PaymentSummaryCards";
import {
  PaymentFilterBar,
  PaymentFilters,
} from "@/components/admin/payments/PaymentFilterBar";

export interface PaymentTransactionItem {
  id: string; // Map từ pay_id để tương thích DataTable
  pay_id: string;
  invoice_code: string;
  amount: number;
  payment_method: string;
  status: string;
  transaction_ref: string | null;
  payment_time: string;
  customerName: string;
  customerCode: string;
  customerPhone?: string | null;
  packageName: string;
  packageType: string;
  refund_reason?: string | null;
}

interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export default function AdminPaymentListPage() {
  const [data, setData] = useState<PaymentTransactionItem[]>([]);
  const [summary, setSummary] = useState<PaymentSummaryData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [filters, setFilters] = useState<PaymentFilters>({
    search: "",
    paymentMethod: "ALL",
    status: "ALL",
    startDate: "",
    endDate: "",
  });

  // Gọi API lấy danh sách giao dịch
  const fetchTransactions = useCallback(
    async (currentPage = pagination.page, currentFilters = filters) => {
      setLoading(true);
      setError(null);

      try {
        const queryParams: Record<string, string | number> = {
          page: currentPage,
          limit: pagination.limit,
        };

        if (currentFilters.search.trim()) {
          queryParams.search = currentFilters.search.trim();
        }
        if (currentFilters.paymentMethod && currentFilters.paymentMethod !== "ALL") {
          queryParams.paymentMethod = currentFilters.paymentMethod;
        }
        if (currentFilters.status && currentFilters.status !== "ALL") {
          queryParams.status = currentFilters.status;
        }
        if (currentFilters.startDate) {
          queryParams.startDate = currentFilters.startDate;
        }
        if (currentFilters.endDate) {
          queryParams.endDate = currentFilters.endDate;
        }

        const res = await api.get<{
          data: any[];
          pagination: { total: number; page: number; limit: number; totalPages: number };
          summary: PaymentSummaryData;
        }>("/api/payments/transactions", { params: queryParams });

        if (res) {
          const formatted = (res.data || []).map((item) => ({
            ...item,
            id: item.pay_id,
          }));

          setData(formatted);
          if (res.pagination) {
            setPagination({
              page: res.pagination.page,
              limit: res.pagination.limit,
              total: res.pagination.total,
              totalPages: res.pagination.totalPages,
            });
          }
          if (res.summary) {
            setSummary(res.summary);
          }
        }
      } catch (err: any) {
        console.error("Lỗi khi tải danh sách giao dịch thanh toán:", err);
        setError(
          err instanceof ApiError
            ? err.message
            : "Không thể kết nối đến máy chủ. Vui lòng thử lại sau."
        );
      } finally {
        setLoading(false);
      }
    },
    [filters, pagination.limit, pagination.page]
  );

  // Tải dữ liệu ban đầu
  useEffect(() => {
    fetchTransactions(1, filters);
  }, []);

  const handleFilterChange = (updated: Partial<PaymentFilters>) => {
    const nextFilters = { ...filters, ...updated };
    setFilters(nextFilters);
    fetchTransactions(1, nextFilters);
  };

  const handleResetFilters = () => {
    const resetValues: PaymentFilters = {
      search: "",
      paymentMethod: "ALL",
      status: "ALL",
      startDate: "",
      endDate: "",
    };
    setFilters(resetValues);
    fetchTransactions(1, resetValues);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages || newPage === pagination.page) return;
    setPagination((prev) => ({ ...prev, page: newPage }));
    fetchTransactions(newPage, filters);
  };

  // Định dạng số tiền VNĐ
  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  // Định dạng ngày giờ
  const formatDateTime = (dateStr: string) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    } catch {
      return dateStr;
    }
  };

  // Badge phương thức thanh toán
  const renderPaymentMethodBadge = (method: string) => {
    switch (method?.toUpperCase()) {
      case "CASH":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Banknote size={13} />
            Tiền mặt
          </span>
        );
      case "PAYOS":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
            <CreditCard size={13} />
            PayOS
          </span>
        );
      case "VNPAY":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
            <QrCode size={13} />
            VNPay
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-xs font-medium bg-zinc-800 text-zinc-400 border border-zinc-700">
            {method || "Khác"}
          </span>
        );
    }
  };

  // Badge trạng thái giao dịch
  const renderStatusBadge = (status: string) => {
    switch (status?.toUpperCase()) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <span className="size-1.5 rounded-full bg-emerald-400" />
            Đã thanh toán
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <span className="size-1.5 rounded-full bg-amber-400 animate-pulse" />
            Chờ thanh toán
          </span>
        );
      case "REFUNDED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <span className="size-1.5 rounded-full bg-rose-400" />
            Đã hoàn tiền
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
            <span className="size-1.5 rounded-full bg-zinc-400" />
            {status || "Không xác định"}
          </span>
        );
    }
  };

  // Cấu hình các cột hiển thị trong bảng
  const columns: Column<PaymentTransactionItem>[] = [
    {
      key: "invoice_code",
      header: "Mã hóa đơn",
      value: (row) => row.invoice_code,
      cell: (row) => (
        <div className="space-y-1">
          <span className="inline-block font-mono text-xs font-semibold text-emerald-400 bg-emerald-950/40 border border-emerald-800/40 px-2 py-0.5 rounded">
            {row.invoice_code}
          </span>
          {row.transaction_ref && (
            <p className="text-[11px] text-zinc-500 truncate max-w-[140px]" title={row.transaction_ref}>
              Ref: {row.transaction_ref}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "customerName",
      header: "Khách hàng",
      value: (row) => row.customerName,
      cell: (row) => (
        <div className="space-y-0.5">
          <p className="font-medium text-white">{row.customerName}</p>
          <div className="flex items-center gap-2 text-[11px] text-zinc-400">
            <span className="font-mono text-zinc-400">{row.customerCode}</span>
            {row.customerPhone && (
              <>
                <span className="text-zinc-600">•</span>
                <span>{row.customerPhone}</span>
              </>
            )}
          </div>
        </div>
      ),
    },
    {
      key: "packageName",
      header: "Gói dịch vụ",
      value: (row) => row.packageName,
      cell: (row) => (
        <div className="space-y-1">
          <p className="text-zinc-200 font-medium">{row.packageName}</p>
          <span
            className={`inline-block px-1.5 py-0.5 text-[10px] rounded font-medium ${
              row.packageType === "PT"
                ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
            }`}
          >
            {row.packageType === "PT" ? "Huấn luyện viên (PT)" : "Thẻ hội viên"}
          </span>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Số tiền thu",
      value: (row) => row.amount,
      cell: (row) => (
        <span className="font-semibold text-emerald-400">
          {formatCurrency(row.amount)}
        </span>
      ),
    },
    {
      key: "payment_method",
      header: "Phương thức",
      value: (row) => row.payment_method,
      cell: (row) => renderPaymentMethodBadge(row.payment_method),
    },
    {
      key: "payment_time",
      header: "Thời gian thu",
      value: (row) => row.payment_time,
      cell: (row) => (
        <div className="flex items-center gap-1.5 text-zinc-300">
          <Calendar size={13} className="text-zinc-500 shrink-0" />
          <span>{formatDateTime(row.payment_time)}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Trạng thái",
      value: (row) => row.status,
      cell: (row) => renderStatusBadge(row.status),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-zinc-100">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col gap-3">
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-sm text-zinc-400">
          <span className="hover:text-zinc-200 transition-colors">Tài chính & Vận hành</span>
          <ChevronRight size={14} className="text-zinc-600" />
          <span className="text-white font-medium">Danh sách thanh toán</span>
        </nav>

        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Receipt className="w-5 h-5" />
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
                Danh sách giao dịch thanh toán
              </h1>
            </div>
            <p className="max-w-3xl text-sm text-zinc-400 pl-11">
              Theo dõi và đối soát toàn bộ các khoản thu tiền mua gói thẻ hội viên và gói PT của phòng gym theo ca trực và ngày giao dịch.
            </p>
          </div>

          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fetchTransactions(pagination.page, filters)}
            disabled={loading}
            className="h-9 px-3 gap-1.5 bg-[#0c1424] border-[#1a2438] text-zinc-300 hover:text-white hover:bg-zinc-800"
          >
            <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
            Làm mới danh sách
          </Button>
        </div>
      </div>

      {/* Thẻ thống kê tóm tắt nhanh */}
      <PaymentSummaryCards summary={summary} loading={loading} />

      {/* Bộ lọc thanh toán */}
      <PaymentFilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
      />

      {/* Báo lỗi kết nối nếu có */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertCircle size={18} className="shrink-0 text-rose-400" />
            <span className="text-sm">{error}</span>
          </div>
          <Button
            type="button"
            size="sm"
            variant="outline"
            onClick={() => fetchTransactions(pagination.page, filters)}
            className="h-8 text-xs bg-rose-950/40 border-rose-800/50 text-rose-200 hover:bg-rose-900/50"
          >
            Thử lại
          </Button>
        </div>
      )}

      {/* Bảng dữ liệu giao dịch */}
      <div className="relative z-10 space-y-3">
        <DataTable
          data={data}
          columns={columns}
          hideToolbar={true} // Đã dùng PaymentFilterBar tùy chỉnh ở trên
          hidePagination={true} // Dùng thanh phân trang Server-side chính xác bên dưới
          loading={loading}
          emptyTitle="Không có giao dịch thanh toán nào phù hợp với bộ lọc"
          emptyDescription="Hãy thử điều chỉnh từ khóa tìm kiếm, phương thức thanh toán hoặc khoảng ngày đối soát ca trực."
        />

        {/* Thanh điều hướng phân trang Server-side */}
        {!loading && pagination.total > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 bg-[#0c1424]/70 border border-[#1a2438] rounded-xl text-xs text-zinc-400">
            <div>
              Hiển thị{" "}
              <span className="font-semibold text-zinc-200">
                {(pagination.page - 1) * pagination.limit + 1}
              </span>{" "}
              -{" "}
              <span className="font-semibold text-zinc-200">
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>{" "}
              trên tổng số{" "}
              <span className="font-semibold text-zinc-200">
                {pagination.total}
              </span>{" "}
              giao dịch
            </div>

            <div className="flex items-center gap-2">
              <span className="text-zinc-500">
                Trang {pagination.page} / {pagination.totalPages}
              </span>
              <div className="flex items-center gap-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page - 1)}
                  disabled={pagination.page <= 1}
                  className="h-8 px-2.5 bg-[#070b13] border-[#1a2438] text-zinc-300 hover:text-white disabled:opacity-40"
                >
                  <ChevronLeft size={14} />
                  Trước
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="h-8 px-2.5 bg-[#070b13] border-[#1a2438] text-zinc-300 hover:text-white disabled:opacity-40"
                >
                  Sau
                  <ChevronRight size={14} />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
