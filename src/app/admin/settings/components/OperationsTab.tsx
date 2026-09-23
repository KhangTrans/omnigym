"use client";

import React from "react";
import { Sliders } from "lucide-react";

interface OperationsTabProps {
  opsSettings: {
    autoCancelMinutes: number;
    maxReschedulesPerMonth: number;
    checkinEarlyMinutes: number;
    allowFaceCheckin: boolean;
    allowQrCheckin: boolean;
    allowManualPhoneCheckin: boolean;
  };
  setOpsSettings: React.Dispatch<React.SetStateAction<any>>;
}

export default function OperationsTab({ opsSettings, setOpsSettings }: OperationsTabProps) {
  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <Sliders className="w-4 h-4 text-emerald-400" />
          Chính Sách Điểm Danh & Đặt Lịch
        </h3>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
            <div>
              <h4 className="text-xs font-bold text-white">Điểm danh bằng Nhận diện khuôn mặt (FaceID AI)</h4>
              <p className="text-[10px] text-zinc-400 mt-0.5">Tự động nhận diện khuôn mặt hội viên tại cửa xoay turnstile</p>
            </div>
            <input
              type="checkbox"
              checked={opsSettings.allowFaceCheckin}
              onChange={e => setOpsSettings({ ...opsSettings, allowFaceCheckin: e.target.checked })}
              className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
            />
          </div>

          <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
            <div>
              <h4 className="text-xs font-bold text-white">Điểm danh bằng Mã QR động trên App</h4>
              <p className="text-[10px] text-zinc-400 mt-0.5">Mã QR cập nhật liên tục 30 giây một lần để chống gian lận</p>
            </div>
            <input
              type="checkbox"
              checked={opsSettings.allowQrCheckin}
              onChange={e => setOpsSettings({ ...opsSettings, allowQrCheckin: e.target.checked })}
              className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
            <div className="space-y-1.5 p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
              <label className="text-xs font-bold text-zinc-300">Tự hủy buổi tập PT nếu trễ quá</label>
              <select
                value={opsSettings.autoCancelMinutes}
                onChange={e => setOpsSettings({ ...opsSettings, autoCancelMinutes: Number(e.target.value) })}
                className="w-full bg-[#1e293b] border border-zinc-700 rounded-lg p-2 text-xs text-white"
              >
                <option value={10}>10 phút</option>
                <option value={15}>15 phút (Khuyên dùng)</option>
                <option value={20}>20 phút</option>
                <option value={30}>30 phút</option>
              </select>
            </div>

            <div className="space-y-1.5 p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
              <label className="text-xs font-bold text-zinc-300">Số lần dời/hủy lịch tối đa/tháng</label>
              <select
                value={opsSettings.maxReschedulesPerMonth}
                onChange={e => setOpsSettings({ ...opsSettings, maxReschedulesPerMonth: Number(e.target.value) })}
                className="w-full bg-[#1e293b] border border-zinc-700 rounded-lg p-2 text-xs text-white"
              >
                <option value={1}>1 lần/tháng</option>
                <option value={2}>2 lần/tháng</option>
                <option value={3}>3 lần/tháng</option>
                <option value={5}>5 lần/tháng</option>
              </select>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
