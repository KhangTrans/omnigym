"use client";

import React from "react";
import Link from "next/link";
import { Dumbbell, ClipboardCheck, MessageSquare, ArrowRight } from "lucide-react";

export function RoadmapEmptyState() {
  return (
    <div className="w-full overflow-hidden rounded-2xl bg-zinc-900/80 border border-zinc-800/80 p-8 sm:p-12 text-center shadow-xl">
      <div className="max-w-lg mx-auto space-y-6">
        {/* Glow Icon Container */}
        <div className="relative mx-auto w-20 h-20 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shadow-lg shadow-emerald-950/30">
          <Dumbbell className="w-10 h-10 text-emerald-400" />
        </div>

        {/* Title & Message */}
        <div className="space-y-3">
          <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
            Chưa có lộ trình rèn luyện cá nhân
          </h2>
          <p className="text-sm sm:text-base text-zinc-400 leading-relaxed">
            Bạn chưa có lộ trình rèn luyện cá nhân nào được kích hoạt. Vui lòng liên hệ
            Huấn luyện viên phụ trách hoặc hoàn thành bài khảo sát thể trạng ban đầu.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 pt-2">
          <Link
            href="/health-assessment"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
          >
            <ClipboardCheck className="w-4 h-4" />
            <span>Khảo sát thể trạng ban đầu</span>
            <ArrowRight className="w-4 h-4 ml-0.5" />
          </Link>

          <Link
            href="/messages"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl font-semibold text-sm bg-zinc-800 hover:bg-zinc-700 text-zinc-200 border border-zinc-700/60 transition-all cursor-pointer"
          >
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>Nhắn tin với Huấn luyện viên</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
