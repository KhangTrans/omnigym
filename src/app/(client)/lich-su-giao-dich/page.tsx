"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  Receipt,
  Dumbbell,
  CheckCircle2,
  DollarSign,
  Search,
  RefreshCw,
  ChevronRight,
  ArrowRight,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";
import { useAuth } from "@/app/AuthProvider";
import {
  PurchasedPackageItem,
  PurchasedPackageSummary,
} from "./types";
import PurchasedPackagesTab from "./components/PurchasedPackagesTab";

export default function PurchaseHistoryPage() {
  useAuth();

  // Filters & Search
  const [searchKeyword, setSearchKeyword] = useState("");
  const [packageTypeFilter, setPackageTypeFilter] = useState<"ALL" | "MEMBERSHIP" | "PT">("ALL");
  const [statusFilter, setStatusFilter] = useState<"ALL" | "ACTIVE" | "EXPIRED" | "PENDING" | "CANCELLED">("ALL");

  // Data states
  const [packages, setPackages] = useState<PurchasedPackageItem[]>([]);
  const [packagesSummary, setPackagesSummary] = useState<PurchasedPackageSummary | null>(null);
  const [isLoadingPackages, setIsLoadingPackages] = useState(true);
  const isInitialMount = useRef(true);

  // Tải danh sách gói tập & giao dịch đã mua từ Backend
  const fetchPurchasedPackages = async () => {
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
      console.error("Lỗi khi tải danh sách gói tập đã mua:", err);
      toast.error("Không thể tải danh sách gói dịch vụ đã mua.");
    } finally {
      setIsLoadingPackages(false);
    }
  };

  // Đồng bộ nạp dữ liệu từ Backend (Ngay khi mount, và debounce 350ms khi thay đổi bộ lọc/tìm kiếm)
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
  }, [packageTypeFilter, statusFilter, searchKeyword]);

  // Lọc tức thì tại Frontend (Client-side Dual Filtering) kết hợp đồng bộ Backend
  const filteredPackages = useMemo(() => {
    let result = packages;

    if (packageTypeFilter !== "ALL") {
      result = result.filter((pkg) => pkg.packageType === packageTypeFilter);
    }

    if (statusFilter !== "ALL") {
      result = result.filter((pkg) => {
        if (statusFilter === "ACTIVE") return pkg.status === "ACTIVE" && !pkg.isExpired;
        if (statusFilter === "EXPIRED") return pkg.status === "EXPIRED" || pkg.isExpired;
        if (statusFilter === "PENDING") return pkg.status === "PENDING" || pkg.latestInvoice?.paymentStatus === "PENDING";
        if (statusFilter === "CANCELLED") return pkg.status === "CANCELLED";
        return true;
      });
    }

    if (searchKeyword.trim()) {
      const q = searchKeyword.trim().toLowerCase();
      result = result.filter((pkg) => {
        const invoiceCodeMatch = pkg.latestInvoice?.invoiceCode?.toLowerCase().includes(q);
        const packageNameMatch = pkg.packageName?.toLowerCase().includes(q);
        const trainerNameMatch = pkg.trainer?.fullName?.toLowerCase().includes(q);
        const statusMatch = pkg.status?.toLowerCase().includes(q);
        return Boolean(invoiceCodeMatch || packageNameMatch || trainerNameMatch || statusMatch);
      });
    }

    return result;
  }, [packages, packageTypeFilter, statusFilter, searchKeyword]);

  // Tìm kiếm thủ công qua Enter / Submit
  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    fetchPurchasedPackages();
  };


  const formatVND = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val);
  };

  return (
    <div className="w-full text-zinc-100 space-y-4 sm:space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs text-zinc-400">
        <Link href="/" className="hover:text-emerald-400 transition-colors">
          Trang chủ
        </Link>
        <ChevronRight className="w-3 h-3 text-zinc-600" />
        <Link href="/profile" className="hover:text-emerald-400 transition-colors">
          Hồ sơ hội viên
        </Link>
        <ChevronRight className="w-3 h-3 text-zinc-600" />
        <span className="text-zinc-200 font-semibold">Lịch sử giao dịch & Gói đã mua</span>
      </div>

      {/* Main Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 border-b border-zinc-800/80 pb-4 sm:pb-6">
        <div className="space-y-1">
          <div className="flex items-center gap-2 sm:gap-2.5">
            <div className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
              <Receipt className="w-4 h-4 sm:w-5 sm:h-5" />
            </div>
            <h1 className="text-lg sm:text-2xl font-black text-white tracking-tight leading-tight">
              Lịch Sử Giao Dịch & Gói Dịch Vụ
            </h1>
          </div>
          <p className="text-[11px] sm:text-xs text-zinc-400 max-w-2xl leading-relaxed">
            Tra cứu toàn diện các gói thẻ, gói PT 1:1 đã mua kèm số buổi còn lại, hạn sử dụng, mã hóa đơn điện tử và trạng thái thanh toán.
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link
            href="/goi-tap"
            className="w-full sm:w-auto flex items-center justify-center gap-2 px-3.5 sm:px-4 py-2 sm:py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black transition-colors shadow-lg shadow-emerald-500/20"
          >
            <span>Mua thêm gói tập</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* Card 1: Active Packages */}
        <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 relative overflow-hidden shadow-md">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-zinc-400 truncate">
              Gói đang kích hoạt
            </span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
              <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-white">
            {packagesSummary?.activeCount ?? 0}
          </p>
          <p className="text-[10px] text-zinc-400 truncate">
            {packagesSummary?.hasActiveMembership ? "Đã có thẻ hội viên" : "Chưa có thẻ hội viên"}
          </p>
        </div>

        {/* Card 2: Remaining PT Sessions */}
        <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 relative overflow-hidden shadow-md">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-zinc-400 truncate">
              Buổi PT còn lại
            </span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-purple-500/10 border border-purple-500/25 flex items-center justify-center text-purple-400 shrink-0">
              <Dumbbell className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-purple-300">
            {packagesSummary?.totalRemainingPtSessions ?? 0}{" "}
            <span className="text-xs font-bold text-zinc-500">buổi</span>
          </p>
          <p className="text-[10px] text-zinc-400 truncate">
            Kèm giáo án huấn luyện 1:1
          </p>
        </div>

        {/* Card 3: Total Spent */}
        <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 relative overflow-hidden shadow-md">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-zinc-400 truncate">
              Tổng chi tiêu
            </span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
              <DollarSign className="w-3.5 h-3.5" />
            </div>
          </div>
          <p className="text-base sm:text-xl lg:text-2xl font-black text-emerald-400 truncate">
            {formatVND(packagesSummary?.totalSpent ?? 0)}
          </p>
          <p className="text-[10px] text-zinc-400 truncate">
            Thẻ gym và gói HLV
          </p>
        </div>

        {/* Card 4: Total Orders */}
        <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-3 sm:p-4 space-y-1.5 sm:space-y-2 relative overflow-hidden shadow-md">
          <div className="flex items-center justify-between gap-1">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-zinc-400 truncate">
              Tổng giao dịch
            </span>
            <div className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-zinc-800 border border-zinc-700 flex items-center justify-center text-zinc-300 shrink-0">
              <Receipt className="w-3.5 h-3.5 sm:w-3.5 sm:h-3.5" />
            </div>
          </div>
          <p className="text-xl sm:text-2xl font-black text-white">
            {packagesSummary?.totalPurchased ?? 0}{" "}
            <span className="text-xs font-bold text-zinc-500">giao dịch</span>
          </p>
          <p className="text-[10px] text-zinc-400 truncate">
            Lịch sử toàn thời gian
          </p>
        </div>
      </div>

      {/* Toolbar & Filter Bar */}
      <div className="space-y-3 sm:space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 border-b border-zinc-800 pb-3">
          <div className="flex items-center gap-2">
            <h2 className="text-xs sm:text-sm font-extrabold text-white flex items-center gap-2">
              <span>Danh Sách Giao Dịch & Gói Đã Mua</span>
              <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {filteredPackages.length}
              </span>
            </h2>
          </div>

          {/* Quick Refresh */}
          <button
            type="button"
            onClick={() => {
              fetchPurchasedPackages();
              toast.info("Đã làm mới dữ liệu");
            }}
            className="w-full sm:w-auto flex items-center justify-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-850 hover:bg-zinc-800 text-zinc-300 text-xs font-semibold transition-colors cursor-pointer border border-zinc-750"
          >
            <RefreshCw className="w-3.5 h-3.5 shrink-0" />
            <span>Làm mới dữ liệu</span>
          </button>
        </div>

        {/* Search & Filter Bar */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 bg-[#111827] p-2.5 sm:p-3.5 rounded-2xl border border-zinc-800">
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
              placeholder="Tìm mã hóa đơn, tên gói, HLV..."
              className="w-full pl-9 pr-16 py-2 rounded-xl bg-zinc-900 border border-zinc-750 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
            />
            <button
              type="submit"
              className="absolute right-1.5 px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 text-[11px] font-bold transition-colors cursor-pointer"
            >
              Tìm
            </button>
          </form>

          {/* Type & Status Filters */}
          <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
            <select
              value={packageTypeFilter}
              onChange={(e) =>
                setPackageTypeFilter(e.target.value as "ALL" | "MEMBERSHIP" | "PT")
              }
              className="w-full sm:w-auto px-2.5 py-2 rounded-xl bg-zinc-900 border border-zinc-750 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 cursor-pointer truncate"
            >
              <option value="ALL">Tất cả loại gói</option>
              <option value="MEMBERSHIP">Thẻ Hội Viên</option>
              <option value="PT">Gói PT 1:1</option>
            </select>

            <select
              value={statusFilter}
              onChange={(e) =>
                setStatusFilter(
                  e.target.value as "ALL" | "ACTIVE" | "EXPIRED" | "PENDING" | "CANCELLED"
                )
              }
              className="w-full sm:w-auto px-2.5 py-2 rounded-xl bg-zinc-900 border border-zinc-750 text-xs text-zinc-300 focus:outline-none focus:border-emerald-500 cursor-pointer truncate"
            >
              <option value="ALL">Tất cả trạng thái</option>
              <option value="ACTIVE">Đang hoạt động</option>
              <option value="PENDING">Chờ thanh toán</option>
              <option value="EXPIRED">Đã hết hạn</option>
              <option value="CANCELLED">Đã hủy</option>
            </select>
          </div>
        </div>
      </div>

      {/* Main Unified List */}
      <div>
        <PurchasedPackagesTab
          packages={filteredPackages}
          isLoading={isLoadingPackages}
          onRefresh={fetchPurchasedPackages}
        />
      </div>
    </div>
  );
}
