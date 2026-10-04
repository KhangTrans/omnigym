"use client";

import React, { Suspense } from "react";
import { CalendarDays, Loader2 } from "lucide-react";
import TrainerScheduleView from "./components/TrainerScheduleView";

export default function AdminSchedulePage() {
  return (
    <div className="space-y-6 animate-fade-in text-zinc-100">
      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/80 pb-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-emerald-400" />
            Thời Khóa Biểu & Mật Độ Ca Dạy Huấn Luyện Viên
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            UC-55.5: Theo dõi thời khóa biểu dạy học, bản đồ nhiệt ca cao điểm và giám sát khối lượng công việc của đội ngũ PT
          </p>
        </div>
      </div>

      {/* TRAINER SCHEDULE MASTER VIEW (UC-55.5) */}
      <Suspense
        fallback={
          <div className="p-16 text-center text-zinc-400 bg-[#131b2e] rounded-2xl border border-zinc-800/80 flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
            <p className="text-xs font-bold">Đang tải dữ liệu thời khóa biểu Huấn luyện viên...</p>
          </div>
        }
      >
        <TrainerScheduleView />
      </Suspense>
    </div>
  );
}
