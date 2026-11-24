"use client";

import React, { Suspense } from "react";
import { CalendarDays, Loader2 } from "lucide-react";
import TrainerScheduleView from "@/components/admin/schedule/TrainerScheduleView";

export default function AdminSchedulePage() {
  return (
    <div className="space-y-6 animate-fade-in text-zinc-100">
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-emerald-400" />
            Personal Trainer Schedule & Shifts
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Monitor weekly schedules and coaching shifts for Personal Trainers (PT)
          </p>
        </div>
        <div id="trainer-schedule-refresh-action" className="flex justify-end" />
      </div>

      {/* TRAINER SCHEDULE MASTER VIEW  */}
      <Suspense
        fallback={
          <div className="p-16 text-center text-zinc-400 bg-[#131b2e] rounded-2xl border border-zinc-800/80 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
            <p className="text-xs font-bold">Loading trainer schedule data...</p>
          </div>
        }
      >
        <TrainerScheduleView />
      </Suspense>
    </div>
  );
}
