"use client";

import React, { useState } from "react";
import { 
  Star, 
  Calendar, 
  Search, 
  Award, 
  Users, 
  Zap, 
  CheckCircle2, 
  ChevronRight 
} from "lucide-react";

export default function CoachesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const coaches = [
    {
      name: "Coach Minh Tú",
      role: "MASTER PT • TĂNG CƠ",
      rating: "4.9",
      reviews: "120",
      exp: "8 năm kinh nghiệm",
      avatarBg: "from-amber-500/20 to-orange-600/30",
      avatarInitials: "MT",
      description: "Chuyên gia thiết kế giáo án tăng cơ, phục hồi chuyển động khớp và lập chế độ dinh dưỡng thể hình nâng cao.",
      specs: ["Tăng cơ", "Phục hồi", "Dinh dưỡng"],
      tag: "muscle",
    },
    {
      name: "Coach Lan Anh",
      role: "WELLNESS • YOGA",
      rating: "5.0",
      reviews: "88",
      exp: "6 năm kinh nghiệm",
      avatarBg: "from-pink-500/20 to-rose-600/30",
      avatarInitials: "LA",
      description: "Huấn luyện viên Yoga Hatha & Vinyasa quốc tế. Tập trung cải thiện độ dẻo dai toàn thân và giải tỏa căng thẳng tâm trí.",
      specs: ["Yoga", "Dẻo dai", "Thiền"],
      tag: "yoga",
    },
    {
      name: "Coach Quốc Bảo",
      role: "SENIOR • GIẢM MỠ",
      rating: "4.8",
      reviews: "156",
      exp: "10 năm kinh nghiệm",
      avatarBg: "from-blue-500/20 to-cyan-600/30",
      avatarInitials: "QB",
      description: "Chuyên gia giảm béo cấp tốc thông qua các giáo án cường độ cao HIIT/Tabata, cải thiện sức bền tim mạch.",
      specs: ["Giảm mỡ", "HIIT", "Tabata"],
      tag: "fatloss",
    },
  ];

  const filteredCoaches = coaches.filter((coach) => {
    const matchesSearch = coach.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          coach.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "all" || coach.tag === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Đội ngũ Huấn luyện viên</h1>
          <p className="text-sm text-zinc-400 mt-1">Đạt chứng chỉ quốc tế, đồng hành cùng bạn đạt mục tiêu hình thể tối ưu</p>
        </div>
        
        {/* Search */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm PT..."
            className="w-full pl-9 pr-4 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-550" />
        </div>
      </div>

      {/* Tabs Filters */}
      <div className="flex gap-2 pb-1 overflow-x-auto">
        <button 
          onClick={() => setActiveFilter("all")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
            activeFilter === "all"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Tất cả
        </button>
        <button 
          onClick={() => setActiveFilter("muscle")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
            activeFilter === "muscle"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Tăng cơ
        </button>
        <button 
          onClick={() => setActiveFilter("yoga")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
            activeFilter === "yoga"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Yoga / Wellness
        </button>
        <button 
          onClick={() => setActiveFilter("fatloss")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
            activeFilter === "fatloss"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Giảm mỡ
        </button>
      </div>

      {/* Coaches List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredCoaches.map((coach, index) => (
          <div 
            key={index}
            className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#0d1527] p-5 flex flex-col justify-between space-y-5 hover:border-emerald-500/20 transition-all duration-300 shadow-lg"
          >
            
            {/* Top avatar box */}
            <div className="space-y-4">
              <div className="relative h-44 rounded-xl overflow-hidden bg-gradient-to-tr from-[#0e1628] to-[#172545] flex items-center justify-center border border-zinc-800/30">
                <div className={`w-20 h-20 rounded-full bg-gradient-to-tr ${coach.avatarBg} flex items-center justify-center text-white text-2xl font-black shadow-md ring-4 ring-white/5`}>
                  {coach.avatarInitials}
                </div>
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-amber-400 flex items-center gap-1 border border-zinc-850">
                  <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" /> {coach.rating} ({coach.reviews})
                </div>
                <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[9px] font-extrabold uppercase flex items-center gap-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5 fill-zinc-950" /> Verified
                </div>
              </div>

              {/* PT details */}
              <div className="space-y-1">
                <h3 className="text-base font-black text-white group-hover:text-emerald-400 transition-colors leading-tight">
                  {coach.name}
                </h3>
                <p className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-wider">
                  {coach.role}
                </p>
                <p className="text-xs text-zinc-500 font-medium pt-0.5">{coach.exp}</p>
              </div>

              {/* Description */}
              <p className="text-xs text-zinc-400 leading-relaxed min-h-[50px] line-clamp-3">
                {coach.description}
              </p>
            </div>

            {/* Specialties & CTA Button */}
            <div className="space-y-4 border-t border-zinc-800/40 pt-4">
              <div className="flex flex-wrap gap-1">
                {coach.specs.map((spec, specIdx) => (
                  <span 
                    key={specIdx}
                    className="px-2.5 py-0.5 bg-[#070b13] border border-[#1a2438] text-[9px] text-zinc-400 font-bold rounded-md"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              {/* Calendar Action */}
              <button className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-emerald-500/20 transition-all uppercase tracking-wider">
                <Calendar className="w-3.5 h-3.5" />
                <span>Đặt lịch PT ngay</span>
              </button>
            </div>

          </div>
        ))}
      </div>

    </div>
  );
}
