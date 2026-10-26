"use client";

import React, { useState } from "react";
import {
  History,
  Search,
  RefreshCw,
  Clock,
  Phone,
  CheckCircle,
  ShieldCheck,
  User,
  QrCode,
} from "lucide-react";
import { TodayLogItem } from "../types";

interface TodayCheckInTableProps {
  logs: TodayLogItem[];
  isLoading: boolean;
  onRefresh: () => void;
}

export default function TodayCheckInTable({
  logs,
  isLoading,
  onRefresh,
}: TodayCheckInTableProps) {
  const [searchTerm, setSearchTerm] = useState("");

  const filteredLogs = logs.filter((log) => {
    if (!searchTerm.trim()) return true;
    const term = searchTerm.toLowerCase();
    const nameMatch = log.customer?.fullName?.toLowerCase().includes(term);
    const codeMatch = log.customer?.customerCode?.toLowerCase().includes(term);
    const phoneMatch = log.customer?.phone?.toLowerCase().includes(term);
    const pkgMatch = log.customer?.packageName?.toLowerCase().includes(term);
    return nameMatch || codeMatch || phoneMatch || pkgMatch;
  });

  return (
    <div className="bg-[#111622] border border-white/[0.07] rounded-xl overflow-hidden shadow-xs">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-white/[0.08] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-lg">
            <History className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-xs sm:text-sm font-semibold text-white">
                Nhật ký check-in hôm nay
              </h3>
              <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-800 text-zinc-300 tabular-nums">
                {logs.length} lượt
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 mt-0.5">
              Danh sách đối soát lượt ra vào phòng gym theo thời gian thực
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          {/* Search box */}
          <div className="relative flex-1 sm:w-60">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Tìm theo tên, mã CUS, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#090d14] border border-zinc-800 text-xs text-white pl-8 pr-3 py-1.5 rounded-lg focus:outline-none focus:border-emerald-500/50 placeholder:text-zinc-500"
            />
          </div>

          {/* Refresh button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 bg-[#090d14] hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer disabled:opacity-50"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-zinc-300">
          <thead className="bg-[#0c1017] text-[11px] font-semibold text-zinc-400 border-b border-white/[0.06]">
            <tr>
              <th className="py-2.5 px-4">Thời gian</th>
              <th className="py-2.5 px-4">Hội viên</th>
              <th className="py-2.5 px-4">Số điện thoại</th>
              <th className="py-2.5 px-4">Gói tập</th>
              <th className="py-2.5 px-4">Phương thức</th>
              <th className="py-2.5 px-4">Nhân viên soát vé</th>
              <th className="py-2.5 px-4 text-center">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-zinc-500">
                  <div className="flex flex-col items-center justify-center gap-1.5">
                    <History className="w-6 h-6 opacity-30" />
                    <p className="text-xs">
                      {searchTerm
                        ? "Không tìm thấy lượt check-in nào phù hợp."
                        : "Chưa có lượt check-in nào được ghi nhận hôm nay."}
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => {
                const dateObj = new Date(log.checkInTime);
                const timeStr = dateObj.toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                });
                const dateStr = dateObj.toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                });

                const initials = (log.customer?.fullName || "TV")
                  .split(" ")
                  .filter(Boolean)
                  .slice(-2)
                  .map((w) => w[0])
                  .join("")
                  .toUpperCase();

                return (
                  <tr
                    key={log.chkId}
                    className="hover:bg-white/[0.02] transition-colors"
                  >
                    {/* Time */}
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        <div>
                          <span className="font-mono font-medium text-white tabular-nums">
                            {timeStr}
                          </span>
                          <span className="text-[10px] text-zinc-500 block">
                            {dateStr}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-2.5 px-4">
                      <div className="flex items-center gap-2.5">
                        {log.customer?.avatarUrl ? (
                          <img
                            src={log.customer.avatarUrl}
                            alt=""
                            className="w-7 h-7 rounded-md object-cover border border-white/10"
                          />
                        ) : (
                          <div className="w-7 h-7 rounded-md bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-[11px] flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-medium text-white truncate max-w-[140px]">
                            {log.customer?.fullName || "Khách vãng lai"}
                          </p>
                          <span className="text-[10px] font-mono text-zinc-400">
                            {log.customer?.customerCode}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      {log.customer?.phone ? (
                        <span className="text-zinc-300 font-mono text-xs tabular-nums flex items-center gap-1">
                          <Phone className="w-3 h-3 text-zinc-500" />
                          {log.customer.phone}
                        </span>
                      ) : (
                        <span className="text-zinc-500 text-xs">—</span>
                      )}
                    </td>

                    {/* Package */}
                    <td className="py-2.5 px-4">
                      <span className="px-2 py-0.5 rounded text-[11px] font-medium bg-zinc-900 text-zinc-300 border border-white/[0.06] inline-block max-w-[180px] truncate">
                        {log.customer?.packageName || "Gói Hội Viên"}
                      </span>
                    </td>

                    {/* Method */}
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className="text-xs font-medium text-zinc-400 flex items-center gap-1.5">
                        {log.method === "QR" ? (
                          <>
                            <QrCode className="w-3.5 h-3.5 text-zinc-500" />
                            <span>Mã QR điện tử</span>
                          </>
                        ) : (
                          log.method
                        )}
                      </span>
                    </td>

                    {/* Staff */}
                    <td className="py-2.5 px-4 whitespace-nowrap">
                      <span className="text-xs text-zinc-400">
                        {log.staffName || "Cổng Turnstile tự động"}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-2.5 px-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        <CheckCircle className="w-3 h-3" />
                        Hợp lệ
                      </span>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
