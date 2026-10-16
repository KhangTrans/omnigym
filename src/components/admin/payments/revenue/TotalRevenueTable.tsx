"use client";

import React, { useState, useMemo } from "react";
import {
  Search,
  ArrowUpDown,
  Download,
  Calendar,
  ChevronLeft,
  ChevronRight,
  DollarSign,
  CreditCard,
  Award,
} from "lucide-react";
import { TotalRevenueTrendPoint } from "./types";

interface TotalRevenueTableProps {
  trend: TotalRevenueTrendPoint[];
  onExportCSV: () => void;
  loading?: boolean;
}

export function TotalRevenueTable({
  trend,
  onExportCSV,
  loading,
}: TotalRevenueTableProps) {
  const [search, setSearch] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortField, setSortField] = useState<keyof TotalRevenueTrendPoint>("period");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const handleSort = (field: keyof TotalRevenueTrendPoint) => {
    if (sortField === field) {
      setSortOrder((prev) => (prev === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortOrder("desc");
    }
  };

  const filteredAndSortedList = useMemo(() => {
    let list = [...trend];

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (item) =>
          item.label.toLowerCase().includes(q) ||
          item.period.toLowerCase().includes(q)
      );
    }

    list.sort((a, b) => {
      const valA = a[sortField];
      const valB = b[sortField];

      if (typeof valA === "number" && typeof valB === "number") {
        return sortOrder === "asc" ? valA - valB : valB - valA;
      }
      return sortOrder === "asc"
        ? String(valA).localeCompare(String(valB))
        : String(valB).localeCompare(String(valA));
    });

    return list;
  }, [trend, search, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredAndSortedList.length / pageSize) || 1;
  const paginatedList = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredAndSortedList.slice(start, start + pageSize);
  }, [filteredAndSortedList, currentPage, pageSize]);

  return (
    <div className="rounded-3xl border border-[#1a2438] bg-[#0c1424]/90 shadow-2xl overflow-hidden space-y-4 p-5 sm:p-6">
      {/* Table Header Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="font-extrabold text-white text-base sm:text-lg">
            Bảng Kê Chi Tiết Doanh Thu Theo Chu Kỳ
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Dữ liệu dòng tiền từng mốc thời gian đã tách bạch giữa Thẻ Hội Viên và Gói PT
          </p>
        </div>

        <div className="flex items-center gap-3">
          {/* Search bar */}
          <div className="relative w-full sm:w-60">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Tìm theo ngày/kỳ..."
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full bg-[#080d19] border border-zinc-800 rounded-xl py-1.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
            />
          </div>

          {/* Export CSV button */}
          <button
            type="button"
            onClick={onExportCSV}
            className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-200 transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
            title="Xuất file CSV báo cáo tài chính"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Xuất CSV</span>
          </button>
        </div>
      </div>

      {/* Table Content */}
      <div className="overflow-x-auto w-full rounded-2xl border border-zinc-800/80">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="border-b border-[#1a2438] bg-[#121c32]/80 text-zinc-400 text-[11px] uppercase tracking-wider font-bold">
              <th
                onClick={() => handleSort("period")}
                className="py-3 px-4 cursor-pointer hover:text-white transition-colors"
              >
                <div className="flex items-center gap-1.5">
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Kỳ Báo Cáo</span>
                  <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort("membershipRevenue")}
                className="py-3 px-4 text-right cursor-pointer hover:text-white transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5 text-blue-400">
                  <CreditCard className="w-3.5 h-3.5" />
                  <span>Doanh Thu Thẻ</span>
                  <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort("ptRevenue")}
                className="py-3 px-4 text-right cursor-pointer hover:text-white transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5 text-amber-400">
                  <Award className="w-3.5 h-3.5" />
                  <span>Doanh Thu PT</span>
                  <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort("refunded")}
                className="py-3 px-4 text-right cursor-pointer hover:text-white transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5 text-rose-400">
                  <span>Hoàn Tiền</span>
                  <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort("netRevenue")}
                className="py-3 px-4 text-right cursor-pointer hover:text-white transition-colors"
              >
                <div className="flex items-center justify-end gap-1.5 text-emerald-400">
                  <DollarSign className="w-3.5 h-3.5" />
                  <span>Doanh Thu Thuần</span>
                  <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                </div>
              </th>
              <th
                onClick={() => handleSort("transactionCount")}
                className="py-3 px-4 text-center cursor-pointer hover:text-white transition-colors"
              >
                <div className="flex items-center justify-center gap-1">
                  <span>Số Giao Dịch</span>
                  <ArrowUpDown className="w-3 h-3 text-zinc-500" />
                </div>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#1a2438]">
            {paginatedList.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="py-12 text-center text-zinc-500 text-xs italic"
                >
                  Không có số liệu giao dịch trong khoảng thời gian này.
                </td>
              </tr>
            ) : (
              paginatedList.map((row) => (
                <tr
                  key={row.period}
                  className="hover:bg-[#121c32]/40 transition-colors"
                >
                  <td className="py-3 px-4 font-bold text-white whitespace-nowrap">
                    <span>{row.label}</span>
                    <span className="text-[10px] text-zinc-500 block font-normal">
                      {row.period}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-blue-400 whitespace-nowrap">
                    {formatCurrency(row.membershipRevenue)}
                  </td>
                  <td className="py-3 px-4 text-right font-semibold text-amber-400 whitespace-nowrap">
                    {formatCurrency(row.ptRevenue)}
                  </td>
                  <td className="py-3 px-4 text-right font-medium text-rose-400 whitespace-nowrap">
                    {row.refunded > 0 ? `-${formatCurrency(row.refunded)}` : "0 ₫"}
                  </td>
                  <td className="py-3 px-4 text-right font-bold text-emerald-400 whitespace-nowrap">
                    {formatCurrency(row.netRevenue)}
                  </td>
                  <td className="py-3 px-4 text-center whitespace-nowrap">
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-800 text-zinc-300">
                      {row.transactionCount} đơn
                    </span>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Footer */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-zinc-400 pt-2">
        <div>
          Hiển thị{" "}
          <strong className="text-zinc-200">
            {filteredAndSortedList.length > 0
              ? (currentPage - 1) * pageSize + 1
              : 0}
          </strong>{" "}
          -{" "}
          <strong className="text-zinc-200">
            {Math.min(currentPage * pageSize, filteredAndSortedList.length)}
          </strong>{" "}
          trên tổng số{" "}
          <strong className="text-zinc-200">
            {filteredAndSortedList.length}
          </strong>{" "}
          mốc chu kỳ
        </div>

        <div className="flex items-center gap-2 self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
            disabled={currentPage <= 1}
            className="p-1.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="px-2 font-bold text-white">
            {currentPage} / {totalPages}
          </span>
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))}
            disabled={currentPage >= totalPages}
            className="p-1.5 rounded-xl border border-zinc-800 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
