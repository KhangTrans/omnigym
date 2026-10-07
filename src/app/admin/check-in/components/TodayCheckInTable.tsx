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
    <div className="bg-[#111827] border border-zinc-800 rounded-2xl overflow-hidden shadow-xl">
      {/* Header */}
      <div className="p-5 border-b border-zinc-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="p-2 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <History className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
              Nhật Ký Check-in Hôm Nay
              <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-zinc-800 text-zinc-300">
                {logs.length} lượt
              </span>
            </h3>
            <p className="text-[11px] text-zinc-400">
              Danh sách đối soát lượt ra vào phòng gym tự động theo thời gian thực
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3">
          {/* Search box */}
          <div className="relative flex-1 sm:w-64">
            <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              placeholder="Tìm theo tên, mã CUS, SĐT..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#0c101d] border border-zinc-800 text-xs text-white pl-8 pr-3 py-1.5 rounded-xl focus:outline-none focus:border-emerald-500/50 placeholder:text-zinc-500"
            />
          </div>

          {/* Refresh button */}
          <button
            type="button"
            onClick={onRefresh}
            disabled={isLoading}
            className="p-2 bg-[#0c101d] hover:bg-zinc-800 border border-zinc-800 text-zinc-400 hover:text-emerald-400 rounded-xl transition-colors cursor-pointer disabled:opacity-50"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs text-zinc-300">
          <thead className="bg-[#0b1120] text-[10.5px] uppercase font-black tracking-wider text-zinc-400 border-b border-zinc-800">
            <tr>
              <th className="py-3 px-4">Thời gian</th>
              <th className="py-3 px-4">Hội viên</th>
              <th className="py-3 px-4">Số điện thoại</th>
              <th className="py-3 px-4">Gói tập</th>
              <th className="py-3 px-4">Phương thức</th>
              <th className="py-3 px-4">Nhân viên soát vé</th>
              <th className="py-3 px-4 text-center">Trạng thái</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-12 text-center text-zinc-500">
                  <div className="flex flex-col items-center justify-center gap-2">
                    <History className="w-8 h-8 opacity-40" />
                    <p className="text-xs">
                      {searchTerm
                        ? "Không tìm thấy lượt check-in nào phù hợp với bộ lọc."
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
                    className="hover:bg-zinc-800/30 transition-colors"
                  >
                    {/* Time */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5 text-zinc-500" />
                        <div>
                          <span className="font-mono font-bold text-white">
                            {timeStr}
                          </span>
                          <span className="text-[10px] text-zinc-500 block">
                            {dateStr}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Customer */}
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2.5">
                        {log.customer?.avatarUrl ? (
                          <img
                            src={log.customer.avatarUrl}
                            alt=""
                            className="w-8 h-8 rounded-lg object-cover border border-zinc-700"
                          />
                        ) : (
                          <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center shrink-0">
                            {initials}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="font-bold text-white truncate max-w-[140px]">
                            {log.customer?.fullName || "Khách vãng lai"}
                          </p>
                          <span className="text-[10px] font-mono text-emerald-400">
                            {log.customer?.customerCode}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Phone */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      {log.customer?.phone ? (
                        <span className="text-zinc-300 font-mono text-[11px] flex items-center gap-1">
                          <Phone className="w-3 h-3 text-zinc-500" />
                          {log.customer.phone}
                        </span>
                      ) : (
                        <span className="text-zinc-500 text-[11px]">—</span>
                      )}
                    </td>

                    {/* Package */}
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-800/80 text-zinc-200 border border-zinc-700/60 inline-block max-w-[180px] truncate">
                        {log.customer?.packageName || "Gói Hội Viên"}
                      </span>
                    </td>

                    {/* Method */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[10.5px] font-bold text-zinc-400 uppercase tracking-wider">
                        {log.method === "QR" ? "📱 Mã QR Điện Tử" : log.method}
                      </span>
                    </td>

                    {/* Staff */}
                    <td className="py-3 px-4 whitespace-nowrap">
                      <span className="text-[11px] text-zinc-300 font-medium">
                        {log.staffName || "Cổng Turnstile tự động"}
                      </span>
                    </td>

                    {/* Status */}
                    <td className="py-3 px-4 text-center whitespace-nowrap">
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                        <CheckCircle className="w-3 h-3" />
                        HỢP LỆ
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
