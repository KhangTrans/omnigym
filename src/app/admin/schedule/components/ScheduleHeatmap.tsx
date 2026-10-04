"use client";

import React, { useMemo, useState } from "react";
import { HeatmapSlot } from "../types";
import { Activity, ChevronDown, ChevronUp, Info, Users } from "lucide-react";

interface ScheduleHeatmapProps {
  heatmap: HeatmapSlot[];
  onSelectSlot?: (date: string, timeSlot: string) => void;
  selectedDate?: string | null;
  selectedTimeSlot?: string | null;
}

const DOW_LABELS = [
  "Chủ Nhật",
  "Thứ Hai",
  "Thứ Ba",
  "Thứ Tư",
  "Thứ Năm",
  "Thứ Sáu",
  "Thứ Bảy",
];

const TIME_SLOTS = [
  "06:00 - 08:00",
  "08:00 - 10:00",
  "10:00 - 12:00",
  "12:00 - 14:00",
  "14:00 - 16:00",
  "16:00 - 18:00",
  "18:00 - 20:00",
  "20:00 - 22:00",
];

export default function ScheduleHeatmap({
  heatmap,
  onSelectSlot,
  selectedDate,
  selectedTimeSlot,
}: ScheduleHeatmapProps) {
  const [isExpanded, setIsExpanded] = useState(true);

  // Nhóm heatmap theo Ngày (date)
  const groupedData = useMemo(() => {
    const datesMap: Record<
      string,
      {
        date: string;
        dayOfWeek: number;
        slots: Record<string, HeatmapSlot>;
        totalDaySessions: number;
      }
    > = {};

    heatmap.forEach((slot) => {
      if (!datesMap[slot.date]) {
        datesMap[slot.date] = {
          date: slot.date,
          dayOfWeek: slot.dayOfWeek,
          slots: {},
          totalDaySessions: 0,
        };
      }
      datesMap[slot.date].slots[slot.timeSlot] = slot;
      datesMap[slot.date].totalDaySessions += slot.sessionCount;
    });

    return Object.values(datesMap).sort((a, b) => a.date.localeCompare(b.date));
  }, [heatmap]);

  const getDensityColor = (count: number, level: string) => {
    if (count === 0) {
      return "bg-zinc-900/60 border-zinc-800/60 text-zinc-600 hover:border-zinc-700";
    }
    switch (level) {
      case "PEAK":
        return "bg-rose-500/25 border-rose-500/50 text-rose-300 hover:bg-rose-500/35 font-black";
      case "HIGH":
        return "bg-amber-500/20 border-amber-500/40 text-amber-300 hover:bg-amber-500/30 font-bold";
      case "MEDIUM":
        return "bg-blue-500/15 border-blue-500/30 text-blue-300 hover:bg-blue-500/25 font-bold";
      case "LOW":
      default:
        return "bg-emerald-500/10 border-emerald-500/25 text-emerald-400 hover:bg-emerald-500/20";
    }
  };

  const formatDateDisplay = (dateStr: string) => {
    try {
      const [year, month, day] = dateStr.split("-");
      return `${day}/${month}`;
    } catch {
      return dateStr;
    }
  };

  if (!heatmap || heatmap.length === 0) {
    return null;
  }

  return (
    <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm text-left">
      {/* Header Bar */}
      <div className="p-4 border-b border-zinc-800/80 bg-zinc-950/20 flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              Bản Đồ Nhiệt Mật Độ Ca Dạy (Hourly Heatmap)
            </h3>
            <p className="text-[11px] text-zinc-400">
              Trực quan hóa tần suất ca tập theo khung giờ 2 tiếng để theo dõi giờ cao điểm và tải trọng phòng tập
            </p>
          </div>
        </div>

        {/* Legend & Toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2 text-[10px] font-semibold text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-zinc-800 border border-zinc-700 inline-block" /> 0 ca
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500/40 inline-block" /> 1-2 ca (Thấp)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-blue-500/20 border border-blue-500/40 inline-block" /> 3-5 ca (Vừa)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-amber-500/30 border border-amber-500/50 inline-block" /> 6-8 ca (Cao)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-rose-500/40 border border-rose-500/60 inline-block" /> ≥9 ca (Đỉnh điểm)
            </span>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors"
            title={isExpanded ? "Thu gọn bản đồ nhiệt" : "Mở rộng bản đồ nhiệt"}
          >
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {/* Heatmap Grid Content */}
      {isExpanded && (
        <div className="p-4 overflow-x-auto">
          <div className="min-w-[680px]">
            {/* Table layout for columns = Days, rows = Time slots */}
            <table className="w-full text-center border-collapse">
              <thead>
                <tr>
                  <th className="p-2 text-[11px] font-bold text-zinc-400 text-left w-32 border-b border-zinc-800/80">
                    Khung Giờ
                  </th>
                  {groupedData.map((d) => (
                    <th
                      key={d.date}
                      className="p-2 border-b border-zinc-800/80"
                    >
                      <div className="flex flex-col items-center">
                        <span className="text-[10px] font-bold text-zinc-400 uppercase">
                          {DOW_LABELS[d.dayOfWeek]}
                        </span>
                        <span className="text-xs font-black text-white">
                          {formatDateDisplay(d.date)}
                        </span>
                        <span className="text-[9px] text-emerald-400 font-semibold mt-0.5">
                          {d.totalDaySessions} ca
                        </span>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {TIME_SLOTS.map((timeSlot) => (
                  <tr key={timeSlot} className="hover:bg-zinc-900/30 transition-colors">
                    <td className="p-2 text-[11px] font-bold text-zinc-300 text-left bg-zinc-950/20">
                      {timeSlot}
                    </td>
                    {groupedData.map((d) => {
                      const slot = d.slots[timeSlot];
                      const count = slot?.sessionCount || 0;
                      const trainerCount = slot?.trainerCount || 0;
                      const level = slot?.densityLevel || "LOW";
                      const isSelected =
                        selectedDate === d.date && selectedTimeSlot === timeSlot;

                      return (
                        <td key={`${d.date}-${timeSlot}`} className="p-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectSlot && onSelectSlot(d.date, timeSlot)}
                            className={`w-full py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer relative group flex flex-col items-center justify-center gap-0.5 ${getDensityColor(
                              count,
                              level
                            )} ${isSelected ? "ring-2 ring-emerald-400 scale-[1.03]" : ""}`}
                          >
                            <span className="text-xs font-black">
                              {count > 0 ? `${count} ca` : "—"}
                            </span>
                            {count > 0 && (
                              <span className="text-[9px] opacity-80 flex items-center gap-0.5">
                                <Users className="w-2.5 h-2.5" /> {trainerCount} HLV
                              </span>
                            )}

                            {/* Tooltip on hover */}
                            <div className="absolute bottom-full mb-1.5 hidden group-hover:flex flex-col items-center z-30 pointer-events-none">
                              <div className="bg-zinc-900 text-white border border-zinc-700 px-2.5 py-1.5 rounded-lg shadow-xl text-[10px] whitespace-nowrap text-left">
                                <div className="font-bold text-emerald-400">
                                  {DOW_LABELS[d.dayOfWeek]}, {d.date}
                                </div>
                                <div className="text-zinc-300">Khung giờ: {timeSlot}</div>
                                <div className="text-zinc-200 font-semibold mt-0.5">
                                  {count} ca tập ({trainerCount} HLV dạy)
                                </div>
                                <div className="text-[9px] text-zinc-400 italic">
                                  Nhấp để xem các ca tập này
                                </div>
                              </div>
                            </div>
                          </button>
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
