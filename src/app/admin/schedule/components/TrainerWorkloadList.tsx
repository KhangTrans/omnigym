"use client";

import React from "react";
import { TrainerWorkloadSummary } from "../types";
import { Award, Clock, Dumbbell, UserCheck, Users, ChevronRight, Filter } from "lucide-react";

interface TrainerWorkloadListProps {
  workloads: TrainerWorkloadSummary[];
  selectedTrainerId?: string | null;
  onSelectTrainer: (trainerId: string | null) => void;
}

const cleanTrainerName = (fullName: string) => {
  if (!fullName) return "";
  return fullName.replace(/^HLV\s+/i, "").trim();
};

export default function TrainerWorkloadList({
  workloads,
  selectedTrainerId,
  onSelectTrainer,
}: TrainerWorkloadListProps) {
  if (!workloads || workloads.length === 0) {
    return (
      <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl p-6 text-center text-zinc-400">
        <p className="text-xs">Không có dữ liệu ca dạy của Huấn luyện viên trong kỳ này.</p>
      </div>
    );
  }

  return (
    <div className="bg-[#131b2e] border border-zinc-800/80 rounded-2xl overflow-hidden shadow-sm text-left">
      <div className="p-4 border-b border-zinc-800/80 bg-zinc-950/20 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider">
              Khối Lượng Huấn Luyện Từng HLV (Trainer Workload)
            </h3>
            <p className="text-[11px] text-zinc-400">
              Thống kê số ca, tổng giờ dạy và số lượng học viên đang kèm trong kỳ
            </p>
          </div>
        </div>

        {selectedTrainerId && (
          <button
            onClick={() => onSelectTrainer(null)}
            className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 underline cursor-pointer"
          >
            Hiển thị tất cả HLV
          </button>
        )}
      </div>

      <div className="p-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {workloads.map((w, index) => {
          const isSelected = selectedTrainerId === w.trainerId;

          return (
            <div
              key={w.trainerId}
              onClick={() => onSelectTrainer(isSelected ? null : w.trainerId)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer relative ${
                isSelected
                  ? "bg-purple-950/30 border-purple-500/60 ring-2 ring-purple-500/40"
                  : "bg-zinc-900/50 border-zinc-800/80 hover:border-zinc-700 hover:bg-zinc-900/80"
              }`}
            >
              {/* Rank Badge */}
              <div className="flex items-center justify-between mb-2.5">
                <div className="flex items-center gap-2.5">
                  <div className="w-10 h-10 rounded-full bg-zinc-800 overflow-hidden shrink-0 border border-zinc-700">
                    {w.avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={w.avatarUrl}
                        alt={w.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-zinc-400 text-xs font-bold">
                        {w.fullName.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <h4 className="text-xs font-black text-white hover:text-purple-300 transition-colors">
                      HLV {cleanTrainerName(w.fullName)}
                    </h4>
                    <p className="text-[10px] text-zinc-400 line-clamp-1">
                      {w.specialization || "HLV Thể hình cá nhân"}
                    </p>
                  </div>
                </div>

                <span
                  className={`text-[9px] font-black px-2 py-0.5 rounded-lg border ${
                    index === 0
                      ? "bg-amber-500/20 text-amber-300 border-amber-500/30"
                      : index === 1
                      ? "bg-zinc-400/20 text-zinc-200 border-zinc-400/30"
                      : index === 2
                      ? "bg-amber-700/20 text-amber-400 border-amber-700/30"
                      : "bg-zinc-800 text-zinc-400 border-zinc-700"
                  }`}
                >
                  #{index + 1}
                </span>
              </div>

              {/* Workload Stats Grid */}
              <div className="grid grid-cols-3 gap-2 py-2 border-y border-zinc-800/60 text-center">
                <div>
                  <div className="text-[9px] text-zinc-400 font-medium">Số ca</div>
                  <div className="text-xs font-black text-white">{w.sessionCount}</div>
                </div>
                <div>
                  <div className="text-[9px] text-zinc-400 font-medium">Giờ dạy</div>
                  <div className="text-xs font-black text-blue-400">{w.totalHours}h</div>
                </div>
                <div>
                  <div className="text-[9px] text-zinc-400 font-medium">Học viên</div>
                  <div className="text-xs font-black text-emerald-400">{w.activeClientsCount}</div>
                </div>
              </div>

              {/* Breakdown & Action */}
              <div className="mt-2.5 flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-1.5 text-zinc-400">
                  <span className="text-emerald-400 font-semibold">{w.completedCount} đã xong</span>
                  <span>•</span>
                  <span className="text-zinc-300 font-semibold">{w.scheduledCount} sắp tới</span>
                </div>

                <span
                  className={`flex items-center gap-0.5 font-bold ${
                    isSelected ? "text-purple-400" : "text-zinc-500 group-hover:text-zinc-300"
                  }`}
                >
                  <Filter className="w-3 h-3" />
                  {isSelected ? "Đang lọc" : "Lọc lịch"}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
