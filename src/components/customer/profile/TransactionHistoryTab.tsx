"use client";

import React, { useCallback, useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Search,
  RefreshCw,
  ArrowRight,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import {
  PurchasedPackageItem,
  PurchasedPackageSummary,
} from "@/components/customer/transactions/types";
import PurchasedPackagesTab from "@/components/customer/transactions/PurchasedPackagesTab";

interface TransactionHistoryTabProps {
  onToast?: (msg: string) => void;
}

export default function TransactionHistoryTab({
  onToast,
}: TransactionHistoryTabProps) {
  // Filters & Search
  const [searchKeyword, setSearchKeyword] = useState("");
  const [packageTypeFilter, setPackageTypeFilter] = useState<
    "ALL" | "MEMBERSHIP" | "PT"
  >("ALL");
  const [statusFilter, setStatusFilter] = useState<
    "ALL" | "ACTIVE" | "EXPIRED" | "PENDING" | "CANCELLED"
  >("ALL");

  // Data states
  const [packages, setPackages] = useState<PurchasedPackageItem[]>([]);
  const [, setPackagesSummary] = useState<PurchasedPackageSummary | null>(null);
  const [isLoadingPackages, setIsLoadingPackages] = useState(true);
  const isInitialMount = useRef(true);

  // Fetch purchased packages and transactions
  const fetchPurchasedPackages = useCallback(async () => {
    setIsLoadingPackages(true);
    try {
      const queryParams: Record<string, string> = {};
      if (packageTypeFilter !== "ALL") queryParams.type = packageTypeFilter;
      if (statusFilter !== "ALL") queryParams.status = statusFilter;
      if (searchKeyword.trim()) queryParams.search = searchKeyword.trim();

      const res = await api.get<{
        statusCode: number;
        data: {
          packages: PurchasedPackageItem[];
          summary: PurchasedPackageSummary;
        };
      }>("/api/payments/my-purchased-packages", { params: queryParams });

      if (res?.data) {
        setPackages(res.data.packages || []);
        setPackagesSummary(res.data.summary || null);
      }
    } catch (err: unknown) {
      console.error("Failed to load purchased packages:", err);
      if (onToast) onToast("Unable to load purchased service packages.");
      else toast.error("Unable to load purchased service packages.");
    } finally {
      setIsLoadingPackages(false);
    }
  }, [onToast, packageTypeFilter, searchKeyword, statusFilter]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      fetchPurchasedPackages();
      return;
    }

    const timer = setTimeout(() => {
      fetchPurchasedPackages();
    }, 350);

    return () => clearTimeout(timer);
  }, [fetchPurchasedPackages]);

  // Dual filtering
  const filteredPackages = useMemo(() => {
    let result = packages;

    if (packageTypeFilter !== "ALL") {
      result = result.filter((pkg) => pkg.packageType === packageTypeFilter);
    }

    if (statusFilter !== "ALL") {
      result = result.filter((pkg) => {
        if (statusFilter === "ACTIVE")
          return pkg.status === "ACTIVE" && !pkg.isExpired;
        if (statusFilter === "EXPIRED")
          return pkg.status === "EXPIRED" || pkg.isExpired;
        if (statusFilter === "PENDING")
          return (
            pkg.status === "PENDING" ||
            pkg.latestInvoice?.paymentStatus === "PENDING"
          );
        if (statusFilter === "CANCELLED") return pkg.status === "CANCELLED";
        return true;
      });
    }

    if (searchKeyword.trim()) {
      const q = searchKeyword.trim().toLowerCase();
      result = result.filter((pkg) => {
        const invoiceCodeMatch = pkg.latestInvoice?.invoiceCode
          ?.toLowerCase()
          .includes(q);
        const packageNameMatch = pkg.packageName?.toLowerCase().includes(q);
        const trainerNameMatch = pkg.trainer?.fullName
          ?.toLowerCase()
          .includes(q);
        const statusMatch = pkg.status?.toLowerCase().includes(q);
        return Boolean(
          invoiceCodeMatch || packageNameMatch || trainerNameMatch || statusMatch
        );
      });
    }

    return result;
  }, [packages, packageTypeFilter, statusFilter, searchKeyword]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPurchasedPackages();
  };

  return (
    <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-6 space-y-6">
      {/* 1. Clean Header matching Profile standard */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800/80 pb-4">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight">
            Transaction & Purchase History
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Detailed record of your purchased membership passes, 1:1 PT coaching packages, and invoices
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto sm:self-auto">
          <button
            type="button"
            onClick={() => {
              fetchPurchasedPackages();
              if (onToast) onToast("Data refreshed");
            }}
            disabled={isLoadingPackages}
            className="refresh-data-button !min-h-9 !flex-1 !px-3 !py-1.5 !text-xs items-center justify-center gap-1.5 whitespace-nowrap rounded-lg border border-white/[0.08] bg-[#090d14] font-medium text-zinc-300 transition hover:bg-white/[0.06] hover:text-white disabled:cursor-not-allowed disabled:opacity-50 sm:!flex-none"
            title="Refresh data"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${
                isLoadingPackages ? "animate-spin" : ""
              }`}
            />
            <span>Refresh</span>
          </button>

          <Link
            href="/packages"
            className="inline-flex min-h-9 flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 shadow-xs transition hover:bg-emerald-400 cursor-pointer sm:flex-none"
          >
            <span>Browse Packages</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </div>

      {/* 2. Responsive Search & Filter Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
        {/* Search Input */}
        <form
          onSubmit={handleSearchSubmit}
          className="flex-1 relative flex items-center"
        >
          <Search className="w-4 h-4 absolute left-3 text-zinc-500 pointer-events-none" />
          <input
            type="text"
            value={searchKeyword}
            onChange={(e) => setSearchKeyword(e.target.value)}
            placeholder="Search invoice code, package name, trainer..."
            className="w-full pl-9 pr-16 py-2 rounded-xl bg-[#090d14] border border-white/[0.08] text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold transition-colors cursor-pointer"
          >
            Search
          </button>
        </form>

        {/* Type & Status Filters */}
        <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
          <select
            value={packageTypeFilter}
            onChange={(e) =>
              setPackageTypeFilter(
                e.target.value as "ALL" | "MEMBERSHIP" | "PT"
              )
            }
            className="w-full sm:w-auto px-2.5 py-2 rounded-xl bg-[#090d14] border border-white/[0.08] text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 cursor-pointer truncate"
          >
            <option value="ALL">All Packages</option>
            <option value="MEMBERSHIP">Membership Passes</option>
            <option value="PT">1:1 PT Packages</option>
          </select>

          <select
            value={statusFilter}
            onChange={(e) =>
              setStatusFilter(
                e.target.value as
                  | "ALL"
                  | "ACTIVE"
                  | "EXPIRED"
                  | "PENDING"
                  | "CANCELLED"
              )
            }
            className="w-full sm:w-auto px-2.5 py-2 rounded-xl bg-[#090d14] border border-white/[0.08] text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 cursor-pointer truncate"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">Active</option>
            <option value="PENDING">Pending Payment</option>
            <option value="EXPIRED">Expired</option>
            <option value="CANCELLED">Cancelled / Refunded</option>
          </select>
        </div>
      </div>

      {/* 3. Packages Table / Responsive Cards */}
      <div className="pt-1">
        <PurchasedPackagesTab
          packages={filteredPackages}
          isLoading={isLoadingPackages}
          onRefresh={fetchPurchasedPackages}
        />
      </div>
    </div>
  );
}
