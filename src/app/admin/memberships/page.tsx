"use client";

import React from "react";
import { CreditCard, Sparkles } from "lucide-react";

export default function AdminMembershipsPage() {
  const plans = [
    { name: "Platinum VIP 12 Tháng", price: "9,600,000 đ", duration: "365 ngày", benefits: "Tập full giờ, Free nước, 12 ca PT" },
    { name: "Gold Standard 6 Tháng", price: "5,400,000 đ", duration: "180 ngày", benefits: "Tập full giờ, 5 ca PT" },
    { name: "Silver Basic 3 Tháng", price: "3,000,000 đ", duration: "90 ngày", benefits: "Tập giờ off-peak" }
  ];

  return (
    <div className="space-y-6 text-zinc-100 animate-fade-in text-left">
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <CreditCard className="w-7 h-7 text-emerald-400" />
          Gói Tập & Dịch Vụ
        </h1>
        <p className="text-xs text-zinc-400 mt-1">Cài đặt các gói cước thành viên và thẻ tập dịch vụ</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {plans.map((p) => (
          <div key={p.name} className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-5 shadow-md space-y-4 hover:border-zinc-700/60 transition-all flex flex-col justify-between">
            <div className="space-y-2">
              <h3 className="font-extrabold text-white text-xs">{p.name}</h3>
              <p className="text-xl font-black text-emerald-400">{p.price}</p>
              <p className="text-[10px] text-zinc-500 font-bold">Thời hạn sử dụng: {p.duration}</p>
            </div>
            <div className="border-t border-zinc-800/60 pt-3 text-[10px] font-bold text-zinc-400">
              <p className="text-[9px] text-zinc-550 uppercase tracking-widest mb-1">Quyền lợi gói:</p>
              <p className="leading-relaxed">{p.benefits}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
