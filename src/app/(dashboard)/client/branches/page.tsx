"use client";

import React, { useState } from "react";
import { 
  MapPin, 
  Zap, 
  Phone, 
  Clock, 
  Search, 
  Sparkles, 
  ShieldCheck, 
  ChevronRight 
} from "lucide-react";

export default function BranchesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");

  const branches = [
    {
      name: "OmniGym - Quận 1 (Flagship)",
      address: "85 Lê Lợi, Phường Bến Thành, Quận 1, TP. HCM",
      phone: "1900 1234 (Ext 1)",
      hours: "06:00 - 22:00",
      status: "Đang mở cửa",
      isOpen: true,
      distance: "1.2 km",
      amenities: ["Phòng tắm xông hơi", "Khăn tập miễn phí", "Protein Bar", "Chỗ đậu xe ô tô"],
      tag: "flagship",
    },
    {
      name: "OmniGym - Quận 7 (Elite)",
      address: "Tầng 4, Crescent Mall, Quận 7, TP. HCM",
      phone: "1900 1234 (Ext 2)",
      hours: "06:00 - 22:00",
      status: "Đang mở cửa",
      isOpen: true,
      distance: "5.8 km",
      amenities: ["Hồ bơi bốn mùa", "Khu tập Cardio biệt lập", "InBody Test miễn phí"],
      tag: "elite",
    },
    {
      name: "OmniGym - Thảo Điền (Wellness)",
      address: "24 Xuân Thủy, Thảo Điền, TP. Thủ Đức",
      phone: "1900 1234 (Ext 3)",
      hours: "06:00 - 22:00",
      status: "Sắp đóng (22:00)",
      isOpen: false,
      distance: "8.4 km",
      amenities: ["Khu tập Yoga ngoài trời", "Trị liệu & Phục hồi cơ", "Nước uống thảo mộc"],
      tag: "wellness",
    },
  ];

  const filteredBranches = branches.filter((branch) => {
    const matchesSearch = branch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          branch.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "all" || branch.tag === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-12">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Hệ thống chi nhánh</h1>
          <p className="text-sm text-zinc-400 mt-1">Không gian tập luyện hiện đại, đạt chuẩn quốc tế gần bạn nhất</p>
        </div>
        
        {/* Search */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm chi nhánh..."
            className="w-full pl-9 pr-4 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-550" />
        </div>
      </div>

      {/* Tags Filters */}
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
          onClick={() => setActiveFilter("flagship")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
            activeFilter === "flagship"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Flagship
        </button>
        <button 
          onClick={() => setActiveFilter("elite")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
            activeFilter === "elite"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Elite
        </button>
        <button 
          onClick={() => setActiveFilter("wellness")}
          className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
            activeFilter === "wellness"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Wellness
        </button>
      </div>

      {/* Branches List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredBranches.map((branch, index) => (
          <div 
            key={index}
            className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#0d1527] p-6 flex flex-col justify-between space-y-6 hover:border-emerald-500/20 transition-all duration-300 shadow-lg"
          >
            {/* Top row */}
            <div className="space-y-3">
              <div className="flex justify-between items-start gap-4">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border ${
                  branch.isOpen 
                    ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20" 
                    : "bg-amber-500/5 text-amber-400 border-amber-500/20"
                }`}>
                  <Zap className="w-2.5 h-2.5 fill-current" /> {branch.status}
                </span>
                <span className="text-xs font-extrabold text-zinc-500 font-mono">{branch.distance}</span>
              </div>

              <div>
                <h3 className="text-lg font-black text-white group-hover:text-emerald-400 transition-colors leading-tight">
                  {branch.name}
                </h3>
                <p className="text-xs text-zinc-400 mt-2 flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                  <span>{branch.address}</span>
                </p>
              </div>
            </div>

            {/* Info lists */}
            <div className="space-y-2.5 border-t border-zinc-800/40 pt-4 text-xs text-zinc-400">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-zinc-500" />
                <span>Hotline: <strong className="text-zinc-200">{branch.phone}</strong></span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                <span>Giờ mở cửa: <strong className="text-zinc-200">{branch.hours}</strong></span>
              </p>
            </div>

            {/* Amenities badges */}
            <div className="space-y-2 border-t border-zinc-800/40 pt-4">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Tiện ích đẳng cấp:</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {branch.amenities.map((amenity, key) => (
                  <span 
                    key={key} 
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#070b13] border border-[#1a2438] text-[10px] text-zinc-400 rounded-md"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                    <span>{amenity}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* CTA Action button */}
            <button className="w-full py-2.5 bg-[#070b13] border border-[#1a2438] hover:border-emerald-500/20 text-xs font-bold text-zinc-200 hover:text-white rounded-xl flex items-center justify-center gap-1 transition-all">
              <span>Xem phòng tập này</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

          </div>
        ))}
      </div>

    </div>
  );
}
