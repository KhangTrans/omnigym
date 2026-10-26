"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";
import { Calendar, TrendingUp, ShieldCheck, ShieldX } from "lucide-react";
import { CheckInDailyTrendItem } from "./types";

interface CheckInDailyTrendChartProps {
  data: CheckInDailyTrendItem[];
  loading?: boolean;
}

export function CheckInDailyTrendChart({
  data,
  loading,
}: CheckInDailyTrendChartProps) {
  const [showExpired, setShowExpired] = useState(true);

  if (loading) {
    return (
      <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl animate-pulse">
        <div className="h-6 w-56 bg-white/[0.05] rounded mb-4" />
        <div className="h-64 sm:h-72 w-full bg-white/[0.05] rounded-lg" />
      </div>
    );
  }

  const totalInPeriod = data.reduce((acc, cur) => acc + cur.checkIns, 0);
  const highestDay = data.reduce(
    (max, cur) => (cur.checkIns > max.checkIns ? cur : max),
    data[0] || { date: "", label: "", dayOfWeek: "", checkIns: 0 }
  );

  // Dynamic interval so that on 30-day views the date labels do not collide on mobile/tablet
  const tickInterval =
    data.length > 20 ? 3 : data.length > 10 ? 1 : 0;

  return (
    <div className="p-4 sm:p-5 bg-[#111622] border border-white/[0.07] rounded-xl space-y-4">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <TrendingUp className="w-4 h-4" />
            </span>
            <h3 className="text-sm sm:text-base font-semibold text-white tracking-normal">
              Xu Hướng Lưu Lượng Theo Ngày
            </h3>
          </div>
          <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
            Biến động số lượng khách hàng điểm danh theo từng ngày trong chu kỳ.
          </p>
        </div>

        {/* Quick action: toggle show expired */}
        <div className="flex items-center gap-3 text-xs self-end sm:self-auto">
          <button
            type="button"
            onClick={() => setShowExpired((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg font-medium border transition-colors flex items-center gap-1.5 cursor-pointer text-xs ${
              showExpired
                ? "bg-rose-500/10 border-rose-500/20 text-rose-300"
                : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <ShieldX className="w-3.5 h-3.5" />
            <span>{showExpired ? "Hiện từ chối/hết hạn" : "Ẩn từ chối"}</span>
          </button>
        </div>
      </div>

      {/* Main Area Chart */}
      <div className="h-64 sm:h-72 w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -25, bottom: 0 }}
          >
            <defs>
              <linearGradient id="successGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="expiredGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
              </linearGradient>
            </defs>

            <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" vertical={false} />
            <XAxis
              dataKey="label"
              stroke="#71717a"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              interval={tickInterval}
            />
            <YAxis
              stroke="#71717a"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "rgba(255,255,255,0.08)" }}
              allowDecimals={false}
            />
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length > 0) {
                  const item = payload[0].payload as CheckInDailyTrendItem;
                  return (
                    <div className="p-3 bg-[#111622] border border-white/[0.08] rounded-lg shadow-xl text-xs space-y-1.5 min-w-[200px]">
                      <div className="flex items-center justify-between border-b border-white/[0.08] pb-1.5 font-semibold text-white">
                        <span>
                          {item.dayOfWeek}, {item.label}
                        </span>
                        <span className="text-zinc-400 font-normal text-[11px] tabular-nums">
                          {item.date}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-zinc-300">
                        <span className="flex items-center gap-1 text-emerald-400 font-medium">
                          <ShieldCheck className="w-3.5 h-3.5" />
                          Hợp lệ:
                        </span>
                        <span className="font-semibold text-white tabular-nums">
                          {item.successCount} lượt
                        </span>
                      </div>
                      {showExpired && item.expiredCount > 0 && (
                        <div className="flex justify-between items-center text-rose-300">
                          <span className="flex items-center gap-1 font-medium">
                            <ShieldX className="w-3.5 h-3.5" />
                            Hết hạn/Từ chối:
                          </span>
                          <span className="font-semibold tabular-nums">{item.expiredCount} lượt</span>
                        </div>
                      )}
                      <div className="flex justify-between items-center text-zinc-400 pt-1 border-t border-white/[0.08]">
                        <span>Hội viên độc lập:</span>
                        <span className="font-semibold text-white tabular-nums">
                          {item.uniqueMembers} người
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-amber-400 text-[11px]">
                        <span>Giờ đỉnh trong ngày:</span>
                        <span className="font-semibold tabular-nums">{item.peakHour}</span>
                      </div>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Area
              type="monotone"
              dataKey="successCount"
              name="Lượt vào hợp lệ"
              stroke="#10b981"
              strokeWidth={2}
              fill="url(#successGrad)"
            />
            {showExpired && (
              <Area
                type="monotone"
                dataKey="expiredCount"
                name="Thẻ hết hạn / Từ chối"
                stroke="#f43f5e"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                fill="url(#expiredGrad)"
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Footer Info Pill */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-white/[0.08] text-xs text-zinc-400">
        <div className="flex items-center gap-2">
          <Calendar className="w-3.5 h-3.5 text-blue-400 shrink-0" />
          <span>
            Ngày cao điểm nhất:{" "}
            <strong className="text-white">
              {highestDay.dayOfWeek} ({highestDay.label})
            </strong>{" "}
            với <strong className="text-emerald-400 tabular-nums">{highestDay.checkIns} lượt</strong>
          </span>
        </div>
        <div className="tabular-nums">
          Tổng tích lũy: <strong className="text-white">{totalInPeriod} lượt</strong>
        </div>
      </div>
    </div>
  );
}
