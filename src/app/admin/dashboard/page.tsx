"use client";

import React, { useState } from "react";
import { 
  TrendingUp, 
  Users, 
  GraduationCap, 
  AlertTriangle, 
  DollarSign, 
  ChevronRight, 
  ArrowUpRight,
  ShieldCheck,
  Zap,
  Activity
} from "lucide-react";

export default function AdminDashboardPage() {
  const [hoveredBar, setHoveredBar] = useState<number | null>(null);

  const revenueData = [
    { label: "T2", amount: 15 },
    { label: "T3", amount: 22 },
    { label: "T4", amount: 18 },
    { label: "T5", amount: 25 },
    { label: "T6", amount: 30 },
    { label: "T7", amount: 38 },
    { label: "CN", amount: 42 }
  ];

  const recentActivities = [
    { text: "HLV Phạm Hoàng D ứng tuyển làm PT", time: "10 phút trước", type: "system" },
    { text: "Học viên Lê Minh Quân gia hạn Platinum", time: "1 giờ trước", type: "success" },
    { text: "Phát hiện 5 học viên vắng tập quá 10 ngày", time: "3 giờ trước", type: "warning" },
    { text: "Chi nhánh Quận 1 đạt doanh thu mốc ngày", time: "5 giờ trước", type: "success" }
  ];

  return (
    <div className="space-y-8 animate-fade-in pb-20 text-zinc-300">
      
      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <ShieldCheck className="w-8 h-8 text-emerald-400" />
            <span>Admin Control Center</span>
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Hệ thống quản trị doanh thu, nhân sự & phân tích churn cảnh báo sớm</p>
        </div>
        
        <div className="bg-[#121c32] border border-[#1a2b4b] rounded-xl px-4 py-2 flex items-center gap-2">
          <Activity className="w-4 h-4 text-emerald-400 animate-pulse" />
          <span className="text-xs font-bold text-white">Hệ thống: Live</span>
        </div>
      </div>

      {/* Grid Stats Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        
        {/* Doanh thu */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-between h-36 hover:border-emerald-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-zinc-550 uppercase font-bold tracking-wider">Doanh thu tháng này</span>
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <DollarSign className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black text-white">142,500,000đ</p>
            <p className="text-xs text-emerald-400 font-bold flex items-center gap-0.5 mt-1">
              <TrendingUp className="w-3.5 h-3.5" /> ▲ 12% <span className="text-zinc-500 font-medium">vs tháng trước</span>
            </p>
          </div>
        </div>

        {/* Tổng Học Viên */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-between h-36 hover:border-blue-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-zinc-550 uppercase font-bold tracking-wider">Tổng hội viên</span>
            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400">
              <Users className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black text-white">324 Thành viên</p>
            <p className="text-xs text-zinc-400 font-bold flex items-center gap-0.5 mt-1">
              <Zap className="w-3.5 h-3.5 text-blue-400" /> +42 <span className="text-zinc-500 font-medium">đăng ký mới tuần này</span>
            </p>
          </div>
        </div>

        {/* Tổng HLV */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-between h-36 hover:border-amber-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-zinc-550 uppercase font-bold tracking-wider">HLV Hoạt động</span>
            <div className="w-8 h-8 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
              <GraduationCap className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black text-white">16 PT</p>
            <p className="text-xs text-amber-500 font-bold flex items-center gap-0.5 mt-1">
              <AlertTriangle className="w-3.5 h-3.5" /> 2 hồ sơ <span className="text-zinc-500 font-medium">mới chờ duyệt</span>
            </p>
          </div>
        </div>

        {/* Churn Rate */}
        <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-between h-36 hover:border-red-500/30 transition-all duration-300">
          <div className="flex justify-between items-start">
            <span className="text-[10px] text-zinc-550 uppercase font-bold tracking-wider">Cảnh báo rời bỏ</span>
            <div className="w-8 h-8 rounded-lg bg-red-500/10 flex items-center justify-center text-red-400">
              <AlertTriangle className="w-4.5 h-4.5" />
            </div>
          </div>
          <div>
            <p className="text-2xl font-black text-red-500">5 Học viên</p>
            <p className="text-xs text-red-400 font-bold flex items-center gap-0.5 mt-1">
              Gợi ý PT chăm sóc khẩn cấp
            </p>
          </div>
        </div>

      </div>

      {/* Main analytical contents layout split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left pane: Revenue chart analysis (8 cols) */}
        <div className="lg:col-span-8 glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h3 className="font-extrabold text-white text-base">Thống kê doanh thu ngày</h3>
              <p className="text-xs text-zinc-400 mt-0.5">Biểu đồ doanh thu tuần hiện tại (Đơn vị: Triệu đồng)</p>
            </div>
            <span className="text-xs text-zinc-400 font-semibold">Tuần này</span>
          </div>

          {/* Graphical Mockup Chart using CSS flex bars */}
          <div className="flex-1 min-h-[220px] flex items-end justify-between px-2 pt-6 border-b border-[#1a2438] pb-2">
            {revenueData.map((data, index) => {
              const barHeight = `${(data.amount / 50) * 100}%`;
              const isHovered = hoveredBar === index;
              return (
                <div 
                  key={index}
                  className="flex flex-col items-center flex-1 group"
                  onMouseEnter={() => setHoveredBar(index)}
                  onMouseLeave={() => setHoveredBar(null)}
                >
                  <div className="relative w-full flex justify-center mb-1">
                    {/* Tooltip on hover */}
                    <span className={`absolute -top-10 bg-[#121c32] border border-[#1a2b4b] text-[10px] text-white px-2 py-1 rounded font-bold transition-opacity z-10 ${
                      isHovered ? "opacity-100" : "opacity-0"
                    }`}>
                      {data.amount} Tr
                    </span>
                  </div>

                  {/* Colored column block */}
                  <div className="w-8 md:w-10 rounded-t-lg bg-[#121c32] border border-[#1a2b4b]/60 overflow-hidden relative h-[180px] flex items-end justify-center">
                    <div 
                      className={`w-full rounded-t-md transition-all duration-500 cursor-pointer ${
                        isHovered 
                          ? "bg-gradient-to-t from-emerald-600 to-emerald-400 shadow-[0_0_12px_rgba(52,211,153,0.3)]" 
                          : "bg-gradient-to-t from-orange-600 to-orange-500"
                      }`}
                      style={{ height: barHeight }}
                    />
                  </div>

                  <span className="text-[10px] text-zinc-500 font-bold uppercase mt-2.5 block">{data.label}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right pane: System Logs activity feed (4 cols) */}
        <div className="lg:col-span-4 glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col space-y-5">
          <h3 className="font-extrabold text-white text-base">Hoạt động gần đây</h3>
          
          <div className="flex-1 overflow-y-auto space-y-4 pr-1">
            {recentActivities.map((act, index) => (
              <div key={index} className="flex gap-3 items-start text-xs border-b border-[#1a2438]/40 pb-3 last:border-b-0">
                <span className={`w-2 h-2 rounded-full mt-1.5 shrink-0 ${
                  act.type === "success" 
                    ? "bg-emerald-500" 
                    : act.type === "warning" 
                    ? "bg-red-500" 
                    : "bg-orange-500"
                }`} />
                <div className="space-y-1">
                  <p className="font-medium text-zinc-200 leading-snug">{act.text}</p>
                  <span className="text-[10px] text-zinc-500 block">{act.time}</span>
                </div>
              </div>
            ))}
          </div>

          <button className="w-full py-2.5 bg-[#121c32]/50 hover:bg-[#121c32] border border-[#1a2b4b]/60 text-zinc-350 hover:text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer">
            Xem nhật ký hệ thống <ArrowUpRight className="w-4 h-4" />
          </button>
        </div>

      </div>

    </div>
  );
}
