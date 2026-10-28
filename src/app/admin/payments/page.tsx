"use client";

import { useState, useEffect, useCallback, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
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
  Eye,
  TrendingUp,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { useAuth } from "@/app/AuthProvider";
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
import { PaymentDetailModal } from "@/components/admin/payments/PaymentDetailModal";
import PaymentStatisticsTab from "./components/PaymentStatisticsTab";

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

function AdminPaymentContent() {
  const { user } = useAuth();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  const role = (user?.role || "").toUpperCase();
  const roles = (user?.roles || []).map((r) => r.toUpperCase());
  const allRoles = Array.from(new Set([role, ...roles]));
  const canViewStatistics =
    allRoles.includes("ADMIN") ||
    allRoles.includes("SYSTEM_ADMIN") ||
    allRoles.includes("MANAGER");

  // Tab State: "statistics" (Báo cáo doanh thu & dòng tiền) | "transactions" (Danh sách giao dịch)
  // Với Manager/Admin, mặc định vào tab Báo cáo doanh thu ("statistics")
  // Với Staff (hoặc khi có query param ?tab=transactions), vào tab Danh sách giao dịch ("transactions")
  const defaultTab = canViewStatistics
    ? tabParam === "transactions"
      ? "transactions"
      : "statistics"
    : "transactions";

  const [activeTab, setActiveTab] = useState<"transactions" | "statistics">(defaultTab);

  // Đồng bộ tab từ URL query param nếu có
  useEffect(() => {
    if (tabParam === "transactions") {
      setActiveTab("transactions");
    } else if (tabParam === "statistics" && canViewStatistics) {
      setActiveTab("statistics");
    } else if (!tabParam) {
      setActiveTab(canViewStatistics ? "statistics" : "transactions");
    }
  }, [tabParam, canViewStatistics]);

  const handleTabChange = (tab: "transactions" | "statistics") => {
    if (tab === "statistics" && !canViewStatistics) return;
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const url =
        tab === "statistics"
          ? "/admin/payments"
          : "/admin/payments?tab=transactions";
      window.history.replaceState(null, "", url);
    }
  };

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
    status: "ALL",
    startDate: "",
    endDate: "",
  });

  // State quản lý Modal xem chi tiết hóa đơn (UC-50.2)
  const [selectedTransactionId, setSelectedTransactionId] = useState<string | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState<boolean>(false);

  const handleOpenDetail = (id: string) => {
    setSelectedTransactionId(id);
    setIsDetailModalOpen(true);
  };

  const handleCloseDetail = () => {
    setIsDetailModalOpen(false);
    setSelectedTransactionId(null);
  };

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
          data: PaymentTransactionItem[];
          pagination: { total: number; page: number; limit: number; totalPages: number };
          summary: PaymentSummaryData;
        }>("/api/payments/transactions", {
          params: queryParams,
        });

        const mappedData = (res.data || []).map((item) => ({
          ...item,
          id: item.pay_id,
        }));

        setData(mappedData);
        setPagination({
          page: res.pagination?.page || 1,
          limit: res.pagination?.limit || 10,
          total: res.pagination?.total || 0,
          totalPages: res.pagination?.totalPages || 1,
        });
        setSummary(res.summary || null);
      } catch (err: unknown) {
        console.error("Lỗi khi tải danh sách thanh toán:", err);
        if (err instanceof ApiError) {
          setError(err.message || "Không thể tải danh sách giao dịch.");
        } else if (err instanceof Error) {
          setError(err.message || "Lỗi kết nối máy chủ.");
        } else {
          setError("Đã xảy ra lỗi không xác định.");
        }
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, pagination.page, filters]
  );

  useEffect(() => {
    fetchTransactions(1, filters);
  }, []); // Run on mount

  const handleFilterChange = (newFilters: PaymentFilters) => {
    setFilters(newFilters);
    fetchTransactions(1, newFilters);
  };

  const handleResetFilters = () => {
    const resetValues: PaymentFilters = {
      search: "",
      status: "ALL",
      paymentMethod: "ALL",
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

  // Cấu hình các cột hiển thị trong DataTable
  const columns: Column<PaymentTransactionItem>[] = [
    {
      key: "invoice_code",
      header: "Mã hóa đơn",
      className: "whitespace-nowrap font-mono font-medium text-white min-w-[130px]",
      value: (row) => row.invoice_code,
      cell: (row) => (
        <span className="px-2 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-emerald-300 font-mono text-xs">
          {row.invoice_code}
        </span>
      ),
    },
    {
      key: "customerName",
      header: "Khách hàng",
      className: "min-w-[160px]",
      value: (row) => row.customerName,
      cell: (row) => (
        <div className="flex flex-col">
          <span className="font-medium text-white">{row.customerName}</span>
          <span className="text-[11px] text-zinc-400">
            {row.customerPhone ? row.customerPhone : row.customerCode}
          </span>
        </div>
      ),
    },
    {
      key: "packageName",
      header: "Gói dịch vụ",
      className: "min-w-[160px]",
      value: (row) => row.packageName,
      cell: (row) => (
        <div className="flex flex-col">
          <span className="text-zinc-200 line-clamp-1">{row.packageName}</span>
          <span className="text-[10px] uppercase font-semibold tracking-wider text-zinc-500">
            {row.packageType === "MEMBERSHIP"
              ? "Gói Hội Viên"
              : row.packageType === "TRAINER"
              ? "Gói Huấn Luyện Viên PT"
              : row.packageType}
          </span>
        </div>
      ),
    },
    {
      key: "amount",
      header: "Số tiền thu",
      className: "whitespace-nowrap text-right min-w-[120px]",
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
      className: "whitespace-nowrap text-center min-w-[110px]",
      value: (row) => row.payment_method,
      cell: (row) => renderPaymentMethodBadge(row.payment_method),
    },
    {
      key: "payment_time",
      header: "Thời gian thu",
      className: "whitespace-nowrap min-w-[140px]",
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
      className: "whitespace-nowrap text-center min-w-[130px]",
      value: (row) => row.status,
      cell: (row) => renderStatusBadge(row.status),
    },
    {
      key: "actions",
      header: "Thao tác",
      className: "text-right whitespace-nowrap min-w-[90px]",
      cell: (row) => (
        <div className="flex items-center justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => handleOpenDetail(row.pay_id)}
            className="h-7 px-2.5 text-xs gap-1.5 bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white border border-white/[0.08] rounded-lg transition-colors cursor-pointer"
            title="Xem chi tiết hóa đơn"
          >
            <Eye size={13} />
            <span>Chi tiết</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-6 text-zinc-100">
      {/* Header & Breadcrumb */}
      <div className="flex flex-col gap-3">
        <nav aria-label="Đường dẫn" className="flex items-center gap-1.5 text-xs text-zinc-400">
          <span className="hover:text-zinc-200 transition-colors">Tài chính & vận hành</span>
          <ChevronRight size={13} className="text-zinc-600" />
          <span className="text-white font-medium">
            {activeTab === "statistics"
              ? "Báo cáo doanh thu & dòng tiền"
              : "Danh sách thanh toán"}
          </span>
        </nav>

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="w-9 h-9 rounded-lg bg-white/[0.04] border border-white/[0.08] text-zinc-300 flex items-center justify-center">
                {activeTab === "statistics" ? (
                  <TrendingUp className="w-4.5 h-4.5 text-emerald-400" />
                ) : (
                  <Receipt className="w-4.5 h-4.5" />
                )}
              </span>
              <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
                {activeTab === "statistics"
                  ? "Báo cáo tổng doanh thu & dòng tiền phòng tập"
                  : "Danh sách giao dịch thanh toán"}
              </h1>
            </div>
            <p className="max-w-3xl text-xs text-zinc-400 pl-0 sm:pl-11">
              {activeTab === "statistics"
                ? "Giám sát tổng doanh thu theo kỳ báo cáo, cơ cấu nguồn thu Thẻ hội viên & Huấn luyện viên PT, luân chuyển dòng tiền và xuất dữ liệu tài chính."
                : "Theo dõi và đối soát toàn bộ các khoản thu tiền mua gói thẻ hội viên và gói PT của phòng gym theo ca trực và ngày giao dịch."}
            </p>
          </div>

          {activeTab === "transactions" && (
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => fetchTransactions(pagination.page, filters)}
              disabled={loading}
              className="h-9 px-3 gap-1.5 bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.08] rounded-xl self-start sm:self-auto shrink-0 cursor-pointer"
            >
              <RefreshCw size={14} className={loading ? "animate-spin" : ""} />
              Làm mới danh sách
            </Button>
          )}
        </div>
      </div>

      {/* Tab Navigation Switcher between Statistics and Payment List */}
      {canViewStatistics && (
        <div className="flex items-center gap-2 border-b border-white/[0.07] overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => handleTabChange("statistics")}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === "statistics"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
            Báo cáo doanh thu & dòng tiền
          </button>
          <button
            type="button"
            onClick={() => handleTabChange("transactions")}
            className={`pb-2.5 px-3 text-xs font-semibold border-b-2 flex items-center gap-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              activeTab === "transactions"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Receipt className="w-4 h-4" />
            Danh sách giao dịch
          </button>
        </div>
      )}

      {/* Tab Content */}
      {activeTab === "transactions" ? (
        <>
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
              <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-[#111622] border border-white/[0.07] rounded-xl text-xs text-zinc-400">
                <div>
                  Hiển thị{" "}
                  <span className="font-semibold text-zinc-200 tabular-nums">
                    {(pagination.page - 1) * pagination.limit + 1}
                  </span>{" "}
                  -{" "}
                  <span className="font-semibold text-zinc-200 tabular-nums">
                    {Math.min(pagination.page * pagination.limit, pagination.total)}
                  </span>{" "}
                  trên tổng số{" "}
                  <span className="font-semibold text-zinc-200 tabular-nums">
                    {pagination.total}
                  </span>{" "}
                  giao dịch
                </div>

                <div className="flex items-center gap-2">
                  <span className="text-zinc-500 tabular-nums">
                    Trang {pagination.page} / {pagination.totalPages}
                  </span>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => handlePageChange(pagination.page - 1)}
                      disabled={pagination.page <= 1}
                      className="h-8 px-2.5 bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer rounded-lg"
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
                      className="h-8 px-2.5 bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer rounded-lg"
                    >
                      Sau
                      <ChevronRight size={14} />
                    </Button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Modal xem chi tiết hóa đơn giao dịch thanh toán (UC-50.2) */}
          <PaymentDetailModal
            isOpen={isDetailModalOpen}
            transactionId={selectedTransactionId}
            onClose={handleCloseDetail}
          />
        </>
      ) : (
        <PaymentStatisticsTab />
      )}
    </div>
  );
}

export default function AdminPaymentListPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex items-center justify-center text-zinc-400">
          <div className="w-8 h-8 border-2 border-emerald-500/40 border-t-emerald-500 rounded-full animate-spin" />
        </div>
      }
    >
      <AdminPaymentContent />
    </Suspense>
  );
}
