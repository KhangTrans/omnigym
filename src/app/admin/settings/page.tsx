"use client";

import React from "react";
import { Settings, Shield, Sparkles } from "lucide-react";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 text-zinc-100 animate-fade-in text-left">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <Settings className="w-7 h-7 text-emerald-400" />
          Cài Đặt Hệ Thống
        </h1>
        <p className="text-xs text-zinc-400 mt-1">Cấu hình tham số vận hành của toàn bộ hệ thống phòng tập</p>
      </div>

      <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-6 shadow-md max-w-xl space-y-4">
        <h3 className="font-extrabold text-white text-sm flex items-center gap-1.5"><Shield className="w-4 h-4 text-emerald-400" /> Tham số bảo mật & Vận hành</h3>
        <p className="text-xs text-zinc-400 leading-relaxed">
          Quản lý các cài đặt cốt lõi bao gồm cấu hình kết nối mạng NFC, đồng bộ dữ liệu điểm danh, phân quyền PT, và thông số nhắc nhở vắng tập tự động của AI.
        </p>
        <div className="border-t border-zinc-800/60 pt-4 text-[10px] text-zinc-500 font-bold text-center">
          ⚡ Mọi thay đổi cấu hình cần được xác nhận bởi Ban Quản Trị tối cao.
        </div>
      </div>
    </div>
  );
}
