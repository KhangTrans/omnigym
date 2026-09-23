"use client";

import React from "react";
import { Clock } from "lucide-react";

interface GymHoursTabProps {
  hours: {
    weekdayOpen: string;
    weekdayClose: string;
    weekendOpen: string;
    weekendClose: string;
    peakHoursMorning: string;
    peakHoursEvening: string;
    holidayNote: string;
  };
  setHours: React.Dispatch<React.SetStateAction<any>>;
}

export default function GymHoursTab({ hours, setHours }: GymHoursTabProps) {
  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-6">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" />
          Lịch Hoạt Động Cố Định
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-[#0f172a] border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-white">Thứ 2 - Thứ 6 (Ngày thường)</h4>
              <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">Chuẩn</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400">Giờ mở cửa</label>
                <input
                  type="time"
                  value={hours.weekdayOpen}
                  onChange={e => setHours({ ...hours, weekdayOpen: e.target.value })}
                  className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400">Giờ đóng cửa</label>
                <input
                  type="time"
                  value={hours.weekdayClose}
                  onChange={e => setHours({ ...hours, weekdayClose: e.target.value })}
                  className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#0f172a] border border-zinc-800 rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-white">Thứ 7 & Chủ Nhật (Cuối tuần)</h4>
              <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold">Cuối tuần</span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400">Giờ mở cửa</label>
                <input
                  type="time"
                  value={hours.weekendOpen}
                  onChange={e => setHours({ ...hours, weekendOpen: e.target.value })}
                  className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-bold text-zinc-400">Giờ đóng cửa</label>
                <input
                  type="time"
                  value={hours.weekendClose}
                  onChange={e => setHours({ ...hours, weekendClose: e.target.value })}
                  className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white font-mono"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#0f172a] border border-zinc-800 rounded-xl p-4 space-y-3">
          <h4 className="font-bold text-xs text-white">Khung Giờ Cao Điểm (Peak Hours)</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400">Cao điểm buổi sáng</label>
              <input
                type="text"
                value={hours.peakHoursMorning}
                onChange={e => setHours({ ...hours, peakHoursMorning: e.target.value })}
                className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-bold text-zinc-400">Cao điểm buổi chiều</label>
              <input
                type="text"
                value={hours.peakHoursEvening}
                onChange={e => setHours({ ...hours, peakHoursEvening: e.target.value })}
                className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-zinc-400">Ghi chú hoạt động ngày Lễ / Tết</label>
          <textarea
            rows={2}
            value={hours.holidayNote}
            onChange={e => setHours({ ...hours, holidayNote: e.target.value })}
            className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300"
          />
        </div>
      </div>
    </div>
  );
}
