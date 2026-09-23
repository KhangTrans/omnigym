"use client";

import React from "react";
import { Bot } from "lucide-react";

interface AiNotificationsTabProps {
  aiSettings: {
    enableAiCoach: boolean;
    enablePlateauAlert: boolean;
    plateauWeeksThreshold: number;
    notifyZaloBeforeHours: number;
    notifyExpiryDays: number;
    autoCongratulateGoal: boolean;
  };
  setAiSettings: React.Dispatch<React.SetStateAction<any>>;
}

export default function AiNotificationsTab({ aiSettings, setAiSettings }: AiNotificationsTabProps) {
  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Bot className="w-4 h-4 text-emerald-400" />
          Trợ Lý AI & Thông Báo Tự Động
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
            <div>
              <h4 className="text-xs font-bold text-white">Omni AI Coach (Gợi ý giáo án thông minh)</h4>
              <p className="text-[10px] text-zinc-400 mt-0.5">Tự động đề xuất lịch tập và mức tạ dựa trên thể trạng và lịch sử tập</p>
            </div>
            <input
              type="checkbox"
              checked={aiSettings.enableAiCoach}
              onChange={e => setAiSettings({ ...aiSettings, enableAiCoach: e.target.checked })}
              className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
            <div>
              <h4 className="text-xs font-bold text-white">Cảnh báo chững cân / Plateau Alert</h4>
              <p className="text-[10px] text-zinc-400 mt-0.5">
                Nhắc nhở HLV và học viên đổi giáo án khi không tiến triển sau {aiSettings.plateauWeeksThreshold} tuần
              </p>
            </div>
            <input
              type="checkbox"
              checked={aiSettings.enablePlateauAlert}
              onChange={e => setAiSettings({ ...aiSettings, enablePlateauAlert: e.target.checked })}
              className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5 p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
              <label className="text-xs font-bold text-zinc-300">Nhắc lịch tập trước giờ G</label>
              <select
                value={aiSettings.notifyZaloBeforeHours}
                onChange={e => setAiSettings({ ...aiSettings, notifyZaloBeforeHours: Number(e.target.value) })}
                className="w-full bg-[#1e293b] border border-zinc-700 rounded-lg p-2 text-xs text-white"
              >
                <option value={1}>Trước 1 tiếng</option>
                <option value={2}>Trước 2 tiếng (Khuyên dùng)</option>
                <option value={4}>Trước 4 tiếng</option>
              </select>
            </div>

            <div className="space-y-1.5 p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
              <label className="text-xs font-bold text-zinc-300">Báo gia hạn thẻ trước khi hết hạn</label>
              <select
                value={aiSettings.notifyExpiryDays}
                onChange={e => setAiSettings({ ...aiSettings, notifyExpiryDays: Number(e.target.value) })}
                className="w-full bg-[#1e293b] border border-zinc-700 rounded-lg p-2 text-xs text-white"
              >
                <option value={3}>Trước 3 ngày</option>
                <option value={7}>Trước 7 ngày (Khuyên dùng)</option>
                <option value={14}>Trước 14 ngày</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
