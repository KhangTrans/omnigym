"use client";

import React, { useState } from "react";
import Link from "next/link";
import { latestArticles } from "../kien-thuc/articlesData";
import { 
  Zap, 
  Calendar, 
  MapPin, 
  Star, 
  BookOpen, 
  Smartphone, 
  Clock, 
  Wifi, 
  Bell, 
  Send,
  ChevronRight,
  X,
  CheckCircle2,
  ThumbsUp,
  Share2,
  Sparkles
} from "lucide-react";

// Custom Mock QR Code SVG Component with centered OMNIGYM lightning brand logo
const MockQRCode = () => (
  <div className="relative p-3 bg-white rounded-2xl shadow-inner inline-block">
    <svg className="w-36 h-36" viewBox="0 0 100 100">
      {/* Outer corner finders */}
      <rect x="2" y="2" width="22" height="22" fill="none" stroke="black" strokeWidth="3" />
      <rect x="6" y="6" width="14" height="14" fill="black" />
      
      <rect x="76" y="2" width="22" height="22" fill="none" stroke="black" strokeWidth="3" />
      <rect x="80" y="6" width="14" height="14" fill="black" />
      
      <rect x="2" y="76" width="22" height="22" fill="none" stroke="black" strokeWidth="3" />
      <rect x="6" y="80" width="14" height="14" fill="black" />
      
      {/* QR code mock pixel layout pattern */}
      <rect x="30" y="2" width="4" height="4" fill="black" />
      <rect x="38" y="2" width="8" height="4" fill="black" />
      <rect x="50" y="6" width="4" height="4" fill="black" />
      <rect x="58" y="2" width="12" height="4" fill="black" />
      <rect x="30" y="10" width="12" height="4" fill="black" />
      <rect x="46" y="14" width="8" height="4" fill="black" />
      <rect x="58" y="10" width="4" height="12" fill="black" />
      
      <rect x="2" y="30" width="4" height="8" fill="black" />
      <rect x="10" y="38" width="8" height="4" fill="black" />
      <rect x="30" y="30" width="16" height="12" fill="black" />
      <rect x="50" y="30" width="4" height="4" fill="black" />
      <rect x="58" y="30" width="12" height="4" fill="black" />
      <rect x="74" y="30" width="4" height="12" fill="black" />
      
      <rect x="30" y="50" width="8" height="4" fill="black" />
      <rect x="42" y="58" width="12" height="12" fill="black" />
      <rect x="58" y="50" width="4" height="8" fill="black" />
      <rect x="74" y="50" width="4" height="4" fill="black" />
      
      <rect x="30" y="76" width="8" height="8" fill="black" />
      <rect x="42" y="76" width="4" height="12" fill="black" />
      <rect x="50" y="84" width="20" height="4" fill="black" />
      <rect x="76" y="76" width="4" height="4" fill="black" />
      <rect x="84" y="80" width="12" height="8" fill="black" />
      <rect x="80" y="92" width="8" height="4" fill="black" />
      
      {/* Central Brand Badge */}
      <rect x="38" y="38" width="24" height="24" rx="5" fill="white" stroke="#10B981" strokeWidth="2" />
      <path d="M50 42 L43 51 L48 51 L47 58 L57 49 L52 49 Z" fill="#10B981" />
    </svg>
  </div>
);

export default function ClientDashboardPage() {
  const gymInfo = {
    name: "OmniGym Fitness & Yoga Center",
    address: "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ",
    status: "Đang mở cửa",
    hours: "05:30 - 22:00",
    rating: "4.9",
    occupancy: 86,
    maxCapacity: 350,
    isOpen: true,
  };

  const coaches = [
    {
      name: "Coach Minh Tú",
      role: "MASTER PT • TĂNG CƠ",
      rating: "4.9",
      reviews: "120",
      exp: "8 năm kinh nghiệm",
      avatarBg: "from-amber-500/20 to-orange-600/30",
      avatarInitials: "MT",
    },
    {
      name: "Coach Lan Anh",
      role: "WELLNESS • YOGA",
      rating: "5.0",
      reviews: "88",
      exp: "6 năm kinh nghiệm",
      avatarBg: "from-pink-500/20 to-rose-600/30",
      avatarInitials: "LA",
    },
    {
      name: "Coach Quốc Bảo",
      role: "SENIOR • GIẢM MỠ",
      rating: "4.8",
      reviews: "156",
      exp: "10 năm kinh nghiệm",
      avatarBg: "from-blue-500/20 to-cyan-600/30",
      avatarInitials: "QB",
    },
  ];

  const news = latestArticles.slice(0, 3);

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300">
      
      {/* Top section: Check-in QR & Gym Center Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: CHECK-IN ID CARD */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between items-center text-center space-y-4 bg-[#0d1527] border border-[#1a2438] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none select-none">
            <Zap className="w-32 h-32 fill-emerald-500 stroke-none" />
          </div>
          
          <div className="w-full flex justify-between items-center text-zinc-550 text-[10px] font-extrabold uppercase tracking-widest px-2">
            <span className="flex items-center gap-1"><Smartphone className="w-3 h-3 text-zinc-500" /> Check-in ID</span>
            <Wifi className="w-3.5 h-3.5 text-zinc-500" />
          </div>

          <div className="my-auto py-2">
            <MockQRCode />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-white tracking-widest font-mono">D0492-9182</h3>
            <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Quét mã tại quầy lễ tân để bắt đầu</p>
          </div>
        </div>

        {/* Right Columns: GYM CENTER INFO OVERVIEW */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 flex flex-col justify-between space-y-5 bg-[#0d1527] border border-[#1a2438]">
          <div className="flex justify-between items-center border-b border-zinc-800/40 pb-4">
            <div className="flex items-center gap-2">
              <h3 className="font-extrabold text-base text-white tracking-wide uppercase">Thông tin phòng tập OmniGym</h3>
              <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                Trực tiếp
              </span>
            </div>
            <Link
              href="/phong-gym"
              className="px-3 py-1.5 bg-emerald-500/10 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold transition-all flex items-center gap-1"
            >
              <span>Xem chi tiết</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex gap-3 items-start">
                <div className="p-2.5 rounded-2xl bg-zinc-900/80 border border-zinc-800 text-emerald-400 shrink-0">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-extrabold text-base text-white hover:text-emerald-400 transition-colors">
                    {gymInfo.name}
                  </h4>
                  <p className="text-xs text-zinc-400 mt-0.5">{gymInfo.address}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase border bg-emerald-500/10 text-emerald-400 border-emerald-500/20">
                  <Zap className="w-3 h-3 fill-current" /> {gymInfo.status}
                </span>
                <span className="text-xs font-black text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2.5 py-1 rounded-full border border-amber-500/20">
                  <Star className="w-3 h-3 fill-amber-400 stroke-none" /> {gymInfo.rating}
                </span>
              </div>
            </div>

            {/* Live stats */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
              <div className="p-3 bg-[#070b13] border border-zinc-800/80 rounded-xl space-y-1">
                <span className="text-[10px] text-zinc-500 font-bold uppercase">Giờ mở cửa:</span>
                <p className="font-mono font-bold text-xs text-white flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" /> {gymInfo.hours}
                </p>
              </div>

              <div className="p-3 bg-[#070b13] border border-zinc-800/80 rounded-xl space-y-1">
                <span className="text-[10px] text-zinc-500 font-bold uppercase">Mật độ hiện tại:</span>
                <p className="font-mono font-bold text-xs text-emerald-400">
                  {gymInfo.occupancy} / {gymInfo.maxCapacity} người (24%)
                </p>
              </div>

              <div className="p-3 bg-[#070b13] border border-zinc-800/80 rounded-xl space-y-1">
                <span className="text-[10px] text-zinc-500 font-bold uppercase">Diện tích sàn:</span>
                <p className="font-bold text-xs text-white">2,500 m² Olympic Hub</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 pt-2 border-t border-zinc-800/40">
            {["Xông hơi đá muối", "Khăn tập miễn phí", "Protein Bar", "InBody 770 Test", "Bãi đỗ ô tô"].map((item, idx) => (
              <span key={idx} className="px-2.5 py-1 bg-[#070b13] border border-zinc-800 rounded-lg text-[10px] text-zinc-400 flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-emerald-400" /> {item}
              </span>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom section: PT grid list & Knowledge widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: MEET THE PTS (2/3 width) */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-6 bg-[#0d1527] border border-[#1a2438]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800/40 pb-4 gap-3">
            <h3 className="font-extrabold text-base text-white tracking-wide uppercase">Gặp gỡ Huấn luyện viên</h3>
            <div className="flex items-center gap-4 text-[10px] font-extrabold">
              <span className="text-zinc-500 uppercase tracking-widest">Chuyên môn: All</span>
              <button className="text-emerald-400 border-b-2 border-emerald-500 pb-1 uppercase tracking-widest">Tất cả</button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {coaches.map((coach, index) => (
              <div key={index} className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#070b13] hover:border-emerald-500/30 transition-all duration-300 p-4 space-y-4">
                
                {/* Image Placeholder with Rating */}
                <div className="relative h-36 rounded-xl overflow-hidden bg-gradient-to-tr from-[#0e1628] to-[#172545] flex items-center justify-center border border-zinc-800/30">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-tr ${coach.avatarBg} flex items-center justify-center text-white text-xl font-black shadow-md`}>
                    {coach.avatarInitials}
                  </div>
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-amber-400 flex items-center gap-1 border border-zinc-800/50">
                    <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" /> {coach.rating} ({coach.reviews})
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-zinc-100 group-hover:text-emerald-400 transition-colors">{coach.name}</h4>
                  <p className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-wider">{coach.role}</p>
                  <p className="text-xs text-zinc-550 mt-1">{coach.exp}</p>
                </div>

                {/* Calendar Button */}
                <button className="absolute bottom-4 right-4 p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all shadow-md">
                  <Calendar className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: KNOWLEDGE & NEWSLETTER (1/3 width) */}
        <div className="space-y-6">
          
          {/* KIẾN THỨC MỚI CARD */}
          <div className="glass-panel p-6 rounded-2xl space-y-4 bg-[#0d1527] border border-[#1a2438]">
            <div className="flex justify-between items-center border-b border-zinc-800/40 pb-3">
              <h3 className="font-extrabold text-xs text-white tracking-widest uppercase">Kiến thức mới</h3>
              <Link href="/kien-thuc" className="text-[10px] font-bold text-zinc-400 hover:text-white transition-colors flex items-center uppercase tracking-widest gap-0.5">
                Xem thêm <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {news.map((item, index) => (
                <Link 
                  key={index} 
                  href={`/kien-thuc/${item.slug}`}
                  className="block group p-3 rounded-xl border border-zinc-800 bg-[#070b13] hover:border-zinc-700 hover:bg-zinc-950/40 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-[9px] font-extrabold">
                    <span className="text-emerald-400 tracking-wider uppercase">{item.category}</span>
                    <span className="text-zinc-550 dark:text-zinc-500">{item.readTime}</span>
                  </div>
                  <h4 className="font-bold text-xs text-zinc-200 mt-1.5 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-relaxed">
                    {item.title}
                  </h4>
                </Link>
              ))}
            </div>
          </div>

          {/* NEWSLETTER SUBSCRIBE CARD */}
          <div className="glass-panel p-6 rounded-2xl bg-[#0d1527] border border-[#1a2438] space-y-3 shadow-md relative overflow-hidden">
            <div>
              <h3 className="font-black text-sm text-white tracking-wide">OmniGym Newsletter</h3>
              <p className="text-[11px] text-zinc-450 mt-1 leading-relaxed">Nhận thực đơn dinh dưỡng và bí quyết luyện tập từ chuyên gia hàng tuần.</p>
            </div>
            
            <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center mt-2">
              <input
                type="email"
                required
                placeholder="Email của bạn..."
                className="w-full pl-4 pr-12 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
              />
              <button 
                type="submit" 
                className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/20 transition-all"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
