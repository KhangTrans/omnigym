"use client";

import React from "react";
import { Clock, Flame, CheckCircle2, Info } from "lucide-react";

interface GymScheduleTabProps {
  operatingHours?: {
    weekdayOpen?: string;
    weekdayClose?: string;
    weekendOpen?: string;
    weekendClose?: string;
    holidayNote?: string;
  };
}

export default function GymScheduleTab({ operatingHours }: GymScheduleTabProps) {
  const weekdayOpen = operatingHours?.weekdayOpen || "05:30";
  const weekdayClose = operatingHours?.weekdayClose || "22:00";
  const weekendOpen = operatingHours?.weekendOpen || "06:00";
  const weekendClose = operatingHours?.weekendClose || "21:30";
  const holidayNote =
    operatingHours?.holidayNote ||
    "OmniGym is open to members on all national holidays throughout the year (New Year, Independence Day, etc.). During Lunar New Year, the center closes for 3 days from New Year's Eve through the 2nd day of Tet.";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Schedule Table & Traffic */}
        <div className="lg:col-span-2 bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-400" /> Opening Hours & Workout Timetable
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              OmniGym is open 7 days a week, including holidays, ensuring uninterrupted workout routines for all members.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 sm:p-5 bg-[#090d14] border border-white/[0.07] rounded-xl space-y-2.5">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-sm text-white">Monday - Friday</h3>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-medium border border-emerald-500/20">
                  Weekdays
                </span>
              </div>
              <div className="space-y-0.5">
                <p className="text-2xl font-bold text-emerald-400 font-mono tabular-nums">
                  {weekdayOpen} - {weekdayClose}
                </p>
                <p className="text-xs text-zinc-400">Continuous gym floor access for members</p>
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-[#090d14] border border-white/[0.07] rounded-xl space-y-2.5">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-sm text-white">Saturday & Sunday</h3>
                <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-medium border border-amber-500/20">
                  Weekends
                </span>
              </div>
              <div className="space-y-0.5">
                <p className="text-2xl font-bold text-amber-400 font-mono tabular-nums">
                  {weekendOpen} - {weekendClose}
                </p>
                <p className="text-xs text-zinc-400">Hosting specialized Yoga & GroupX sessions</p>
              </div>
            </div>
          </div>

          {/* Traffic Density Chart */}
          <div className="space-y-3.5 pt-4 border-t border-white/[0.07]">
            <h3 className="font-semibold text-sm text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" /> Daily Floor Traffic & Peak Hours
            </h3>

            <div className="space-y-2">
              {[
                { time: "05:30 - 07:00", label: "Early Morning (Fresh Start)", density: 25, status: "Light", color: "bg-emerald-500" },
                { time: "07:00 - 08:30", label: "Morning Peak", density: 55, status: "Moderate", color: "bg-teal-500" },
                { time: "08:30 - 11:30", label: "Mid-Morning Golden Hours", density: 20, status: "Very Quiet", color: "bg-emerald-400" },
                { time: "11:30 - 14:00", label: "Noon (Lunchtime Workout)", density: 35, status: "Light", color: "bg-emerald-500" },
                { time: "14:00 - 16:30", label: "Afternoon Golden Hours", density: 30, status: "Light", color: "bg-emerald-400" },
                { time: "17:00 - 19:30", label: "Evening Peak (After Work)", density: 85, status: "Busy", color: "bg-orange-500" },
                { time: "19:30 - 22:00", label: "Late Evening (Relaxed Flow)", density: 40, status: "Pleasant", color: "bg-teal-400" },
              ].map((row, i) => (
                <div
                  key={i}
                  className="p-3 bg-[#090d14] rounded-lg border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="w-44 shrink-0">
                    <p className="font-mono font-medium text-white tabular-nums">{row.time}</p>
                    <p className="text-[10px] text-zinc-500 truncate">{row.label}</p>
                  </div>
                  <div className="flex-1 flex items-center gap-3">
                    <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div className={`h-full ${row.color}`} style={{ width: `${row.density}%` }} />
                    </div>
                    <span className="w-16 text-right font-mono font-medium text-zinc-400 text-[11px] tabular-nums">
                      {row.density}%
                    </span>
                  </div>
                  <span className="w-24 text-right text-[10px] font-medium text-zinc-400 shrink-0">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Holiday Notes & Amenities */}
        <div className="space-y-6">
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 space-y-3.5">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Complimentary Member Services
            </h3>
            <div className="space-y-2 text-xs text-zinc-300">
              {[
                "Sterilized soft towels provided at reception",
                "Complimentary alkaline water & herbal tea",
                "Himalayan salt sauna & steam room access",
                "Individual FaceID smart digital lockers",
                "24/7 guarded car and motorbike parking",
                "High-speed 500Mbps floor-wide Wi-Fi",
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 p-2 rounded-lg bg-[#090d14] border border-white/[0.05]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 space-y-2.5">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-400" /> Holiday Schedule Notice
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">{holidayNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}