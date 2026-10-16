"use client";

import React, { useState } from "react";
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  CartesianGrid,
} from "recharts";
import { Clock, Flame, Zap } from "lucide-react";
import { CheckInHourlyDensityItem } from "./types";

interface CheckInHourlyDensityChartProps {
  data: CheckInHourlyDensityItem[];
  loading?: boolean;
}

const INTENSITY_COLORS = {
  PEAK: "#f43f5e", // Rose 500
  HIGH: "#f59e0b", // Amber 500
  NORMAL: "#10b981", // Emerald 500
  LOW: "#475569", // Slate 600
};

export function CheckInHourlyDensityChart({
  data,
  loading,
}: CheckInHourlyDensityChartProps) {
  const [hoveredHour, setHoveredHour] = useState<number | null>(null);

  if (loading) {
    return (
      <div className="p-4 sm:p-6 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl animate-pulse">
        <div className="h-6 w-56 bg-zinc-800 rounded mb-4" />
        <div className="h-64 sm:h-72 w-full bg-zinc-800/40 rounded-xl" />
      </div>
    );
  }

  const busiestHour = data.reduce(
    (max, cur) => (cur.checkIns > max.checkIns ? cur : max),
    data[0] || { hour: 18, checkIns: 0, displayRange: "18:00 - 19:00" }
  );

  return (
    <div className="p-4 sm:p-5 lg:p-6 bg-[#0c1424]/80 border border-[#1a2438] rounded-2xl backdrop-blur-sm shadow-xl space-y-4 sm:space-y-5">
      {/* Header & Legend */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-[#1a2438]">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-1.5 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
              <Clock className="w-4 h-4" />
            </span>
            <h3 className="text-sm sm:text-base font-bold text-white tracking-wide">
              Mật Độ Check-in Theo 24 Khung Giờ
            </h3>
          </div>
          <p className="text-[11px] sm:text-xs text-zinc-400 mt-0.5">
            Nhận diện các khung giờ cao điểm để điều phối nhân sự lễ tân và máy móc tối ưu.
          </p>
        </div>

        {/* Legend */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-[10px] sm:text-[11px] font-medium text-zinc-300">
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-500/10 border border-rose-500/20">
            <span className="w-2 h-2 rounded-full bg-[#f43f5e]" />
            <span className="text-rose-300 font-semibold">Cao điểm</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-500/10 border border-amber-500/20">
            <span className="w-2 h-2 rounded-full bg-[#f59e0b]" />
            <span className="text-amber-300 font-semibold">Đông</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-500/10 border border-emerald-500/20">
            <span className="w-2 h-2 rounded-full bg-[#10b981]" />
            <span className="text-emerald-300 font-semibold">Bình thường</span>
          </div>
          <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 border border-slate-700">
            <span className="w-2 h-2 rounded-full bg-[#475569]" />
            <span className="text-slate-400 font-semibold">Thấp</span>
          </div>
        </div>
      </div>

      {/* Main Bar Chart */}
      <div className="h-64 sm:h-72 w-full pt-1">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 5, left: -25, bottom: 0 }}
            onMouseMove={(state: any) => {
              if (state?.activePayload && state.activePayload.length > 0) {
                setHoveredHour(state.activePayload[0].payload.hour);
              }
            }}
            onMouseLeave={() => setHoveredHour(null)}
          >
            <CartesianGrid strokeDasharray="3 3" stroke="#1f293d" vertical={false} />
            <XAxis
              dataKey="hour"
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#1e293b" }}
              tickFormatter={(val) => `${val}h`}
            />
            <YAxis
              stroke="#64748b"
              fontSize={10}
              tickLine={false}
              axisLine={{ stroke: "#1e293b" }}
              allowDecimals={false}
            />
            <Tooltip
              cursor={{ fill: "rgba(255, 255, 255, 0.04)" }}
              content={({ active, payload }) => {
                if (active && payload && payload.length > 0) {
                  const item = payload[0].payload as CheckInHourlyDensityItem;
                  const intensityLabel =
                    item.intensity === "PEAK"
                      ? "Khung Giờ Cao Điểm (Peak Hour)"
                      : item.intensity === "HIGH"
                      ? "Lưu Lượng Cao"
                      : item.intensity === "NORMAL"
                      ? "Lưu Lượng Tiêu Chuẩn"
                      : "Thấp Điểm";

                  return (
                    <div className="p-3 bg-[#0f172a] border border-zinc-700/80 rounded-xl shadow-2xl text-xs space-y-1.5 min-w-[190px]">
                      <div className="flex items-center justify-between border-b border-zinc-800 pb-1.5">
                        <span className="font-bold text-white flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-blue-400" />
                          {item.displayRange}
                        </span>
                        <span
                          className="px-2 py-0.5 rounded text-[10px] font-bold"
                          style={{
                            backgroundColor: `${INTENSITY_COLORS[item.intensity]}20`,
                            color: INTENSITY_COLORS[item.intensity],
                            border: `1px solid ${INTENSITY_COLORS[item.intensity]}40`,
                          }}
                        >
                          {item.intensity}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-zinc-300">
                        <span>Số lượt check-in:</span>
                        <span className="font-black text-white text-sm">
                          {item.checkIns} lượt
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-zinc-400">
                        <span>Tỷ trọng toàn chu kỳ:</span>
                        <span className="font-semibold text-emerald-400">
                          {item.percentage}%
                        </span>
                      </div>
                      <p className="text-[10px] text-zinc-500 pt-0.5 italic">
                        {intensityLabel}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />
            <Bar dataKey="checkIns" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => {
                const color = INTENSITY_COLORS[entry.intensity] || "#475569";
                return (
                  <Cell
                    key={`cell-${index}`}
                    fill={color}
                    opacity={hoveredHour === null || hoveredHour === entry.hour ? 1 : 0.4}
                  />
                );
              })}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Operational Dispatch Insights Box */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-2">
        <div className="p-3 sm:p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-2.5 sm:gap-3">
          <div className="p-2 rounded-lg bg-rose-500/20 text-rose-300 shrink-0">
            <Flame className="w-4 h-4" />
          </div>
          <div className="text-xs space-y-1">
            <p className="font-bold text-rose-200">
              Khung giờ đông nhất: {busiestHour.displayRange} ({busiestHour.checkIns} lượt)
            </p>
            <p className="text-rose-300/80 leading-relaxed text-[11px] sm:text-xs">
              Khuyến nghị tăng cường ít nhất 2 nhân viên quầy tiếp tân và hỗ trợ viên phòng tập trong khung giờ này để tránh tắc nghẽn turnstile.
            </p>
          </div>
        </div>

        <div className="p-3 sm:p-3.5 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-start gap-2.5 sm:gap-3">
          <div className="p-2 rounded-lg bg-blue-500/20 text-blue-300 shrink-0">
            <Zap className="w-4 h-4" />
          </div>
          <div className="text-xs space-y-1">
            <p className="font-bold text-blue-200">Điều phối máy móc & lớp học (PT)</p>
            <p className="text-blue-300/80 leading-relaxed text-[11px] sm:text-xs">
              Các khung giờ 08:00 - 11:00 và 13:00 - 16:00 có mật độ tập thoáng đãng, thích hợp để xếp lịch huấn luyện 1:1 hoặc bảo trì máy móc.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
