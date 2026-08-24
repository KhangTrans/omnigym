"use client";

import React from "react";
import { Building2, Sparkles, MapPin } from "lucide-react";

export default function AdminBranchesPage() {
  const branches = [
    { name: "📍 OmniGym Cần Thơ", address: "3/2 Ninh Kiều, Cần Thơ", ptCount: 14, memberCount: 524 },
    { name: "📍 OmniGym Quận 1", address: "Lê Lợi, Bến Nghé, Quận 1, TP. HCM", ptCount: 18, memberCount: 724 }
  ];

  return (
    <div className="space-y-6 text-zinc-100 animate-fade-in text-left">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <Building2 className="w-7 h-7 text-emerald-400" />
          Quản Lý Chi Nhánh
        </h1>
        <p className="text-xs text-zinc-400 mt-1">Danh sách hệ thống phòng tập cao cấp của OmniGym</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {branches.map((b) => (
          <div key={b.name} className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-5 shadow-md space-y-4 hover:border-zinc-700/60 transition-all">
            <div className="flex justify-between items-start">
              <h3 className="font-extrabold text-white text-base">{b.name}</h3>
              <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-black rounded uppercase tracking-wider">Active</span>
            </div>
            <p className="text-xs text-zinc-400 flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-zinc-550" /> {b.address}</p>
            <div className="border-t border-zinc-800/60 pt-3 flex gap-6 text-[10px] font-bold text-zinc-400">
              <span>👥 PT: {b.ptCount} HLV</span>
              <span>💳 Hội viên: {b.memberCount} người</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
