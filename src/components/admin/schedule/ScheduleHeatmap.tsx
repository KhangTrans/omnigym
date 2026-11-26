"use client";

import React, { useMemo, useState } from "react";
import { HeatmapSlot } from "./types";
import { Activity, ChevronDown, ChevronUp, Info, Users } from "lucide-react";

interface ScheduleHeatmapProps {
  heatmap: HeatmapSlot[];
  onSelectSlot?: (date: string, timeSlot: string) => void;
  selectedDate?: string | null;
  selectedTimeSlot?: string | null;
}

const DOW_LABELS = [
  "Sunday",
  "Monday",
  "Tuesday",
  "Wednesday",
  "Thursday",
  "Friday",
  "Saturday",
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

  const isSlotInPast = (dateStr: string, timeSlot: string) => {
    try {
      const [startH, endH] = timeSlot
        .split(" - ")
        .map((s) => parseInt(s.split(":")[0], 10));
      const [year, month, day] = dateStr.split("-").map(Number);
      const slotEndTime = new Date(year, month - 1, day, endH, 0, 0, 0);
      return slotEndTime.getTime() < Date.now();
    } catch {
      return false;
    }
  };

  const isTodayDate = (dateStr: string) => {
    const now = new Date();
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;
    return dateStr === today;
  };

  const getDensityColor = (count: number, level: string, isPast: boolean) => {
    if (count === 0) {
      return isPast
        ? "bg-zinc-950/40 border-zinc-900/60 text-zinc-700 hover:border-zinc-800"
        : "bg-zinc-900/60 border-zinc-800/60 text-zinc-600 hover:border-zinc-700";
    }

    if (isPast) {
      // Đã qua: Màu xám/slate trầm hơn rõ rệt để nhận biết ca đã hoàn thành / kết thúc
      return "bg-slate-800/40 border-slate-700/70 text-slate-300 opacity-80 hover:opacity-100 hover:border-slate-500 hover:bg-slate-800/60 shadow-inner";
    }

    // Sắp tới: Màu sáng tươi rực rỡ
    switch (level) {
      case "PEAK":
        return "bg-rose-500/25 border-rose-500/60 text-rose-300 hover:bg-rose-500/40 font-black ring-1 ring-rose-500/30";
      case "HIGH":
        return "bg-amber-500/20 border-amber-500/50 text-amber-300 hover:bg-amber-500/35 font-bold ring-1 ring-amber-500/30";
      case "MEDIUM":
        return "bg-blue-500/20 border-blue-500/50 text-blue-300 hover:bg-blue-500/30 font-bold ring-1 ring-blue-500/30";
      case "LOW":
      default:
        return "bg-emerald-500/15 border-emerald-500/40 text-emerald-300 hover:bg-emerald-500/25 ring-1 ring-emerald-500/30";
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
              Hourly Session Density Heatmap
            </h3>
            <p className="text-[11px] text-zinc-400">
              Click on any cell to view session details • Past time slots are distinctly dimmed
            </p>
          </div>
        </div>

        {/* Legend & Toggle */}
        <div className="flex items-center gap-3">
          <div className="hidden lg:flex items-center gap-2.5 text-[10px] font-semibold text-zinc-400">
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-slate-800 border border-slate-600 inline-block" /> Past sessions
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-emerald-500/25 border border-emerald-500/50 inline-block" /> 1-2 sessions (Upcoming)
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-blue-500/25 border border-blue-500/50 inline-block" /> 3-5 sessions
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-amber-500/30 border border-amber-500/60 inline-block" /> 6-8 sessions
            </span>
            <span className="flex items-center gap-1">
              <span className="w-2.5 h-2.5 rounded bg-rose-500/40 border border-rose-500/70 inline-block" /> ≥9 sessions (Peak)
            </span>
          </div>

          <button
            onClick={() => setIsExpanded(!isExpanded)}
            className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white transition-colors cursor-pointer"
            title={isExpanded ? "Collapse heatmap" : "Expand heatmap"}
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
                    Time Slot
                  </th>
                  {groupedData.map((d) => {
                    const isToday = isTodayDate(d.date);
                    return (
                      <th
                        key={d.date}
                        className={`p-2 border-b transition-colors ${
                          isToday
                            ? "border-emerald-500/50 bg-emerald-500/10 rounded-t-xl"
                            : "border-zinc-800/80"
                        }`}
                      >
                        <div className="flex flex-col items-center gap-0.5">
                          {isToday && (
                            <span className="px-1.5 py-0.5 rounded-full bg-emerald-500 text-zinc-950 text-[8px] font-black uppercase tracking-wider mb-0.5">
                              Today
                            </span>
                          )}
                          <span
                            className={`text-[10px] font-bold uppercase ${
                              isToday ? "text-emerald-400 font-black" : "text-zinc-400"
                            }`}
                          >
                            {DOW_LABELS[d.dayOfWeek]}
                          </span>
                          <span
                            className={`text-xs font-black ${
                              isToday ? "text-white" : "text-zinc-200"
                            }`}
                          >
                            {formatDateDisplay(d.date)}
                          </span>
                          <span
                            className={`text-[9px] font-semibold ${
                              isToday ? "text-emerald-300 font-bold" : "text-emerald-400/80"
                            }`}
                          >
                            {d.totalDaySessions} ca
                          </span>
                        </div>
                      </th>
                    );
                  })}
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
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
                      const isPast = isSlotInPast(d.date, timeSlot);
                      const isSelected =
                        selectedDate === d.date && selectedTimeSlot === timeSlot;

                      return (
                        <td key={`${d.date}-${timeSlot}`} className="p-1.5">
                          <button
                            type="button"
                            onClick={() => onSelectSlot && onSelectSlot(d.date, timeSlot)}
                            className={`w-full py-2 px-1.5 rounded-xl border text-center transition-all cursor-pointer relative group flex flex-col items-center justify-center gap-0.5 ${getDensityColor(
                              count,
                              level,
                              isPast
                            )} ${isSelected ? "ring-2 ring-emerald-400 scale-[1.03]" : ""}`}
                          >
                            <span className="text-xs font-black flex items-center gap-1">
                              {count > 0 ? `${count} ca` : "—"}
                            </span>
                            {count > 0 && (
                              <div className="flex items-center gap-1 flex-wrap justify-center">
                                <span className="text-[9px] opacity-80 flex items-center gap-0.5">
                                  <Users className="w-2.5 h-2.5" /> {trainerCount} HLV
                                </span>
                                {isPast ? (
                                  <span className="text-[8px] font-bold px-1 py-0.2 rounded bg-zinc-800 text-zinc-400 border border-zinc-700">
                                    Đã qua
                                  </span>
                                ) : (
                                  <span className="text-[8px] font-black px-1 py-0.2 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                                    Sắp tới
                                  </span>
                                )}
                              </div>
                            )}

                            {/* Tooltip on hover */}
                            <div className="absolute bottom-full mb-1.5 hidden group-hover:flex flex-col items-center z-30 pointer-events-none">
                              <div className="bg-zinc-900 text-white border border-zinc-700 px-2.5 py-1.5 rounded-lg shadow-xl text-[10px] whitespace-nowrap text-left space-y-0.5">
                                <div className="font-bold text-emerald-400 flex items-center justify-between gap-2">
                                  <span>{DOW_LABELS[d.dayOfWeek]}, {d.date}</span>
                                  <span
                                    className={`text-[8px] px-1 py-0.5 rounded font-black ${
                                      isPast
                                        ? "bg-zinc-800 text-zinc-400"
                                        : "bg-emerald-500/20 text-emerald-300"
                                    }`}
                                  >
                                    {isPast ? "Past Session" : "Upcoming Session"}
                                  </span>
                                </div>
                                <div className="text-zinc-300">Time slot: {timeSlot}</div>
                                <div className="text-zinc-200 font-semibold">
                                  {count} sessions ({trainerCount} PTs assigned)
                                </div>
                                <div className="text-[9px] text-emerald-400 font-bold underline pt-0.5">
                                  👉 Click to view session details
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
