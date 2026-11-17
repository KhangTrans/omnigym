"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import {
  Calendar,
  Clock,
  CheckCircle2,
  XCircle,
  Eye,
  AlertCircle,
  Dumbbell,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { DataTable, Column } from "@/components/shared/DataTable";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDateTime } from "@/lib/format";
import { RefundListItem, RefundStats, RefundFilters, RefundStatus } from "./types";
import { RefundSummaryCards } from "./RefundSummaryCards";
import { RefundFilterBar } from "./RefundFilterBar";
import { RefundDetailModal } from "./RefundDetailModal";
import { useAuth } from "@/app/AuthProvider";

interface PaginationState {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface RefundsTabProps {
  onSelectRefund?: (refundId: string) => void;
}

export function RefundsTab({ onSelectRefund }: RefundsTabProps) {
  const { user, loading: authLoading } = useAuth();
  const roles = [user?.role, ...(user?.roles ?? [])].map((role) => role?.toUpperCase());
  const isAdmin = roles.includes("ADMIN") || roles.includes("SYSTEM_ADMIN");
  const [selectedStatus, setSelectedStatus] = useState<RefundStatus | "ALL" | null>(null);
  const [items, setItems] = useState<RefundListItem[]>([]);
  const [stats, setStats] = useState<RefundStats | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [activeDetailRefundId, setActiveDetailRefundId] = useState<string | null>(null);

  const [pagination, setPagination] = useState<PaginationState>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [search, setSearch] = useState("");
  const filters = useMemo<RefundFilters>(() => ({
    search,
    status: selectedStatus ?? (isAdmin ? "APPROVED" : "PENDING"),
  }), [search, selectedStatus, isAdmin]);

  const fetchRefundRequests = useCallback(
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
        if (currentFilters.status && currentFilters.status !== "ALL") {
          queryParams.status = currentFilters.status;
        }

        const queryString = new URLSearchParams(
          queryParams as Record<string, string>,
        ).toString();

        interface RefundApiResponse {
          items: RefundListItem[];
          total: number;
          page: number;
          limit: number;
          totalPages: number;
          stats: RefundStats;
        }

        const res = await api.get<RefundApiResponse | { data: RefundApiResponse }>(
          `/api/payments/refund-requests?${queryString}`,
        );

        const result: RefundApiResponse =
          res && "data" in res && res.data
            ? (res.data as RefundApiResponse)
            : (res as RefundApiResponse);

        setItems(result?.items || []);
        setStats(result?.stats || null);
        setPagination({
          page: result?.page || 1,
          limit: result?.limit || 10,
          total: result?.total || 0,
          totalPages: result?.totalPages || 1,
        });
      } catch (err) {
        const message =
          err instanceof ApiError
            ? err.message
            : "Failed to load refund requests. Please try again.";
        setError(message);
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit, pagination.page, filters],
  );

  useEffect(() => {
    if (!authLoading && user) fetchRefundRequests(1, filters);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [filters.status, search, authLoading, user?.id]);

  const handleFilterChange = (updated: Partial<RefundFilters>) => {
    if (updated.search !== undefined) setSearch(updated.search);
    if (updated.status !== undefined) setSelectedStatus(updated.status);
  };

  const handleResetFilters = () => {
    setSearch("");
    setSelectedStatus("ALL");
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > pagination.totalPages) return;
    setPagination((prev) => ({ ...prev, page: newPage }));
    fetchRefundRequests(newPage, filters);
  };

  const renderStatusBadge = (status: RefundStatus) => {
    switch (status) {
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
            <Clock size={12} className="animate-pulse" />
            <span>Pending</span>
          </span>
        );
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 size={12} />
            <span>Approved</span>
          </span>
        );
      case "PROCESSED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            <CheckCircle2 size={12} />
            <span>Disbursed</span>
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30">
            <XCircle size={12} />
            <span>Rejected</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
            {status}
          </span>
        );
    }
  };

  const columns: Column<RefundListItem>[] = [
    {
      key: "refundCode",
      header: "Refund Code",
      className: "whitespace-nowrap min-w-[140px]",
      value: (row) => row.refundCode,
      cell: (row) => (
        <div className="space-y-0.5">
          <span className="font-mono font-bold text-xs text-white">
            {row.refundCode}
          </span>
          <p className="text-[10px] text-zinc-500">
            Bank: <strong className="text-zinc-300 font-normal">{row.bankName}</strong>
          </p>
        </div>
      ),
    },
    {
      key: "customer",
      header: "Customer",
      className: "whitespace-nowrap min-w-[160px]",
      value: (row) => row.customerName,
      cell: (row) => (
        <div className="space-y-0.5 text-xs">
          <p className="font-medium text-zinc-200">{row.customerName}</p>
          <p className="text-[11px] text-zinc-400 font-mono">
            {row.customerPhone || row.customerEmail || "—"}
          </p>
        </div>
      ),
    },
    {
      key: "package",
      header: "Package",
      className: "whitespace-nowrap min-w-[170px]",
      value: (row) => row.packageName,
      cell: (row) => (
        <div className="space-y-1">
          <span
            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider border ${
              row.packageType === "PT"
                ? "bg-purple-500/15 text-purple-300 border-purple-500/30"
                : "bg-emerald-500/15 text-emerald-300 border-emerald-500/30"
            }`}
          >
            <Dumbbell className="w-2.5 h-2.5 shrink-0" />
            <span>{row.packageType === "PT" ? "1:1 PT" : "Membership"}</span>
          </span>
          <p className="font-medium text-xs text-white leading-tight">
            {row.packageName}
          </p>
        </div>
      ),
    },
    {
      key: "originalAmount",
      header: "Original Price",
      className: "whitespace-nowrap text-right min-w-[110px]",
      value: (row) => row.originalAmount,
      cell: (row) => (
        <span className="text-zinc-300 text-xs font-medium">
          {formatCurrency(row.originalAmount)}
        </span>
      ),
    },
    {
      key: "adminFee",
      header: "Fee (15%)",
      className: "whitespace-nowrap text-right min-w-[100px]",
      value: (row) => row.adminFeeAmount,
      cell: (row) => (
        <span className="text-rose-400/90 text-xs">
          - {formatCurrency(row.adminFeeAmount)}
        </span>
      ),
    },
    {
      key: "refundAmount",
      header: "Net Refund",
      className: "whitespace-nowrap text-right min-w-[120px]",
      value: (row) => row.refundAmount,
      cell: (row) => (
        <span className="font-bold text-emerald-400 text-xs sm:text-sm tabular-nums">
          {formatCurrency(row.refundAmount)}
        </span>
      ),
    },
    {
      key: "createdAt",
      header: "Submitted Time",
      className: "whitespace-nowrap min-w-[130px]",
      value: (row) => row.createdAt,
      cell: (row) => (
        <div className="flex items-center gap-1.5 text-zinc-400 text-xs">
          <Calendar size={13} className="text-zinc-500 shrink-0" />
          <span>{formatDateTime(row.createdAt)}</span>
        </div>
      ),
    },
    {
      key: "status",
      header: "Status",
      className: "whitespace-nowrap text-center min-w-[130px]",
      value: (row) => row.status,
      cell: (row) => renderStatusBadge(row.status),
    },
    {
      key: "actions",
      header: "Actions",
      className: "text-right whitespace-nowrap min-w-[100px]",
      cell: (row) => (
        <div className="flex items-center justify-end">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              setActiveDetailRefundId(row.id);
              onSelectRefund?.(row.id);
            }}
            className={`h-7 px-2.5 text-xs gap-1.5 border rounded-lg transition-colors cursor-pointer ${
              row.status === "PENDING"
                ? "bg-amber-500/10 hover:bg-amber-500/20 text-amber-300 border-amber-500/30"
                : "bg-white/[0.04] hover:bg-white/[0.08] text-zinc-300 hover:text-white border-white/[0.08]"
            }`}
            title={row.status === "PENDING" && !isAdmin ? "Audit and review refund" : "View refund record"}
          >
            <Eye size={13} />
            <span>{row.status === "PENDING" && !isAdmin ? "Review" : "Details"}</span>
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-4">
      {/* 1. Summary Metric Cards */}
      <RefundSummaryCards
        stats={stats}
        loading={loading}
        activeStatus={filters.status}
        onSelectStatus={(status) => handleFilterChange({ status })}
      />

      {/* 2. Filter & Search Bar */}
      <RefundFilterBar
        filters={filters}
        onChange={handleFilterChange}
        onReset={handleResetFilters}
        loading={loading}
      />

      {/* Error notice */}
      {error && (
        <div className="p-3.5 bg-rose-500/10 border border-rose-500/30 rounded-xl flex items-center justify-between text-xs text-rose-300">
          <div className="flex items-center gap-2">
            <AlertCircle size={15} className="text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => fetchRefundRequests(pagination.page, filters)}
            className="h-7 text-xs bg-rose-950/40 border-rose-800/50 text-rose-200 hover:bg-rose-900/50"
          >
            Retry
          </Button>
        </div>
      )}

      {/* 3. Refund Requests Table */}
      <div className="relative z-10 space-y-3">
        <DataTable
          data={items}
          columns={columns}
          hideToolbar={true}
          hidePagination={true}
          loading={loading}
          emptyTitle="No refund requests found"
          emptyDescription="No customer refund tickets match your current search or filter criteria."
        />

        {/* 4. Server-side Pagination Footer */}
        {!loading && pagination.total > 0 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 bg-[#111622] border border-white/[0.07] rounded-xl text-xs text-zinc-400">
            <div>
              Showing{" "}
              <span className="font-semibold text-zinc-200 tabular-nums">
                {(pagination.page - 1) * pagination.limit + 1}
              </span>{" "}
              -{" "}
              <span className="font-semibold text-zinc-200 tabular-nums">
                {Math.min(pagination.page * pagination.limit, pagination.total)}
              </span>{" "}
              of{" "}
              <span className="font-semibold text-zinc-200 tabular-nums">
                {pagination.total}
              </span>{" "}
              refund requests
            </div>

            <div className="flex items-center gap-2">
              <span className="text-zinc-500 tabular-nums">
                Page {pagination.page} of {pagination.totalPages}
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
                  Previous
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handlePageChange(pagination.page + 1)}
                  disabled={pagination.page >= pagination.totalPages}
                  className="h-8 px-2.5 bg-white/[0.04] border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-40 cursor-pointer rounded-lg"
                >
                  Next
                  <ChevronRight size={14} />
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Audit & Detail Modal (UC-58.2 & UC-58.3) */}
      <RefundDetailModal
        isOpen={Boolean(activeDetailRefundId)}
        refundId={activeDetailRefundId}
        onClose={() => setActiveDetailRefundId(null)}
        onReviewed={() => {
          fetchRefundRequests(pagination.page, filters);
        }}
      />
    </div>
  );
}
