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
    <div className="max-w-3xl space-y-6">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs space-y-5">
        <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
          <Clock className="w-4 h-4 text-emerald-400" />
          Standard Operating Schedule
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-[#090d14] border border-white/[0.07] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-xs text-white">Monday - Friday (Weekdays)</h4>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 font-medium border border-emerald-500/20">
                Regular
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-zinc-400">Opening Time</label>
                <input
                  type="time"
                  value={hours.weekdayOpen}
                  onChange={e => setHours({ ...hours, weekdayOpen: e.target.value })}
                  className="w-full bg-[#111622] border border-white/[0.08] rounded-lg p-2 text-xs text-white font-mono tabular-nums focus:outline-none focus:border-white/30"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-zinc-400">Closing Time</label>
                <input
                  type="time"
                  value={hours.weekdayClose}
                  onChange={e => setHours({ ...hours, weekdayClose: e.target.value })}
                  className="w-full bg-[#111622] border border-white/[0.08] rounded-lg p-2 text-xs text-white font-mono tabular-nums focus:outline-none focus:border-white/30"
                />
              </div>
            </div>
          </div>

          <div className="bg-[#090d14] border border-white/[0.07] rounded-xl p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-xs text-white">Saturday & Sunday (Weekends)</h4>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 font-medium border border-amber-500/20">
                Weekend
              </span>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-zinc-400">Opening Time</label>
                <input
                  type="time"
                  value={hours.weekendOpen}
                  onChange={e => setHours({ ...hours, weekendOpen: e.target.value })}
                  className="w-full bg-[#111622] border border-white/[0.08] rounded-lg p-2 text-xs text-white font-mono tabular-nums focus:outline-none focus:border-white/30"
                />
              </div>
              <div className="space-y-1">
                <label className="text-[10px] font-medium text-zinc-400">Closing Time</label>
                <input
                  type="time"
                  value={hours.weekendClose}
                  onChange={e => setHours({ ...hours, weekendClose: e.target.value })}
                  className="w-full bg-[#111622] border border-white/[0.08] rounded-lg p-2 text-xs text-white font-mono tabular-nums focus:outline-none focus:border-white/30"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-[#090d14] border border-white/[0.07] rounded-xl p-4 space-y-3">
          <h4 className="font-semibold text-xs text-white">Peak Hours</h4>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-zinc-400">Morning Peak</label>
              <input
                type="text"
                value={hours.peakHoursMorning}
                onChange={e => setHours({ ...hours, peakHoursMorning: e.target.value })}
                className="w-full bg-[#111622] border border-white/[0.08] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-medium text-zinc-400">Evening Peak</label>
              <input
                type="text"
                value={hours.peakHoursEvening}
                onChange={e => setHours({ ...hours, peakHoursEvening: e.target.value })}
                className="w-full bg-[#111622] border border-white/[0.08] rounded-lg p-2 text-xs text-white focus:outline-none focus:border-white/30"
              />
            </div>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-400">Holiday & Special Schedule Notice</label>
          <textarea
            rows={2}
            value={hours.holidayNote}
            onChange={e => setHours({ ...hours, holidayNote: e.target.value })}
            className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-zinc-300 focus:outline-none focus:border-white/30"
          />
        </div>
      </div>
    </div>
  );
}