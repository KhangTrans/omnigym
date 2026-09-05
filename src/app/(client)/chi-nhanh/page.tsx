"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  MapPin, 
  Zap, 
  Phone, 
  Clock, 
  Search, 
  Sparkles, 
  ChevronRight,
  Star,
  Navigation,
  Map,
  LayoutGrid,
  ArrowRight
} from "lucide-react";
import GoogleBranchMap from "@/components/GoogleBranchMap";
import { BRANCHES_DATA, Branch } from "@/lib/branchesData";

export default function BranchesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [viewMode, setViewMode] = useState<"grid" | "map">("grid");
  const [selectedBranch, setSelectedBranch] = useState<Branch | null>(null);

  const branches = BRANCHES_DATA;

  const filteredBranches = branches.filter((branch) => {
    const matchesSearch = branch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          branch.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "all" || branch.tag === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-16 relative">
      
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
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
        </div>
      </div>

      {/* Tags Filters & View Switcher */}
      <div className="flex flex-col sm:flex-row justify-between items-stretch sm:items-center gap-3">
        {/* Tags Filters */}
        <div className="flex gap-2 pb-1 overflow-x-auto">
          {["all", "flagship", "elite", "wellness"].map((filter) => (
            <button 
              key={filter}
              onClick={() => setActiveFilter(filter)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider cursor-pointer ${
                activeFilter === filter
                  ? "bg-emerald-500 text-zinc-950 border-emerald-500"
                  : "bg-[#0d1527] text-zinc-400 border-[#1a2438] hover:text-zinc-200"
              }`}
            >
              {filter === "all" ? "Tất cả" : filter}
            </button>
          ))}
        </div>

        {/* View Mode Toggle: Grid vs Map */}
        <div className="flex items-center p-1 bg-[#0c101d] border border-zinc-800 rounded-xl self-start sm:self-auto shrink-0">
          <button
            onClick={() => setViewMode("grid")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === "grid"
                ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Danh sách ({filteredBranches.length})</span>
          </button>
          <button
            onClick={() => setViewMode("map")}
            className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              viewMode === "map"
                ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <Map className="w-3.5 h-3.5" />
            <span>Bản đồ Google Maps</span>
          </button>
        </div>
      </div>

      {/* Mode 1: Interactive Full Google Maps View */}
      {viewMode === "map" ? (
        <div className="space-y-4 animate-fade-in">
          <GoogleBranchMap
            branches={filteredBranches}
            selectedBranch={selectedBranch}
            onSelectBranch={(b) => setSelectedBranch(b as Branch)}
            mode="all"
            height="500px"
          />

          {/* Quick branch cards beneath the map */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {filteredBranches.map((b) => (
              <div
                key={b.id}
                className="p-4 rounded-2xl border bg-[#0d1527] border-[#1a2438] hover:border-emerald-500/40 transition-all flex flex-col justify-between space-y-3 shadow-lg group"
              >
                <div>
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-black uppercase text-emerald-400 tracking-wider">
                      {b.tag}
                    </span>
                    <span className="text-[10px] text-amber-400 font-bold flex items-center gap-0.5">
                      <Star className="w-3 h-3 fill-current" /> {b.rating}
                    </span>
                  </div>
                  <h4 className="text-sm font-extrabold text-white mt-1 group-hover:text-emerald-400 transition-colors">
                    {b.name}
                  </h4>
                  <p className="text-[11px] text-zinc-400 line-clamp-1 mt-1">📍 {b.address}</p>
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-zinc-800/60">
                  <Link
                    href={`/chi-nhanh/${b.id}`}
                    className="flex-1 py-2 bg-emerald-500/10 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-400 text-xs font-bold rounded-xl text-center transition-all border border-emerald-500/20"
                  >
                    Xem chi tiết
                  </Link>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${b.lat},${b.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 hover:text-emerald-400 rounded-xl transition-colors border border-zinc-800"
                    title="Chỉ đường Google Maps"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                  </a>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        /* Mode 2: Grid List View with Google Maps Banner */
        <div className="space-y-6">
          {/* Quick GPS Locator bar */}
          <div className="p-5 rounded-2xl border border-emerald-500/25 bg-gradient-to-r from-[#0d1527] to-[#070b13] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xl">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-white">Bạn đang tìm phòng tập OmniGym gần mình nhất?</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Xem tất cả các chi nhánh trên Google Maps và định vị GPS để tìm phòng gần bạn</p>
              </div>
            </div>
            <button
              onClick={() => setViewMode("map")}
              className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs rounded-xl flex items-center gap-2 transition-all self-end sm:self-auto shrink-0 shadow-lg shadow-emerald-500/20 cursor-pointer"
            >
              <Map className="w-3.5 h-3.5" />
              <span>Xem trên Google Maps</span>
            </button>
          </div>

          {/* Branches List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredBranches.map((branch, index) => (
              <div 
                key={index}
                className="group relative rounded-3xl overflow-hidden border border-[#1a2438] bg-[#0d1527] p-6 flex flex-col justify-between space-y-6 hover:border-emerald-500/30 transition-all duration-300 shadow-xl"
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
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-amber-400 flex items-center gap-0.5">
                        <Star className="w-3 h-3 fill-amber-400" /> {branch.rating}
                      </span>
                      <span className="text-xs font-extrabold text-zinc-400 font-mono">{branch.distance}</span>
                    </div>
                  </div>

                  <div>
                    <Link href={`/chi-nhanh/${branch.id}`} className="block group/title">
                      <h3 className="text-xl font-black text-white group-hover/title:text-emerald-400 transition-colors leading-tight">
                        {branch.name}
                      </h3>
                    </Link>
                    <p className="text-xs text-zinc-400 mt-2 flex items-start gap-2">
                      <MapPin className="w-3.5 h-3.5 text-emerald-500 shrink-0 mt-0.5" />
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

                {/* CTA Action buttons */}
                <div className="flex items-center gap-2 pt-2">
                  <Link 
                    href={`/chi-nhanh/${branch.id}`}
                    className="flex-1 py-3 bg-[#070b13] border border-[#1a2438] hover:border-emerald-500/30 hover:bg-emerald-500/5 text-xs font-extrabold text-zinc-200 hover:text-white rounded-xl flex items-center justify-center gap-1.5 transition-all group/btn"
                  >
                    <span>Xem phòng tập & Đánh giá</span>
                    <ArrowRight className="w-3.5 h-3.5 text-emerald-400 group-hover/btn:translate-x-1 transition-transform" />
                  </Link>

                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${branch.lat},${branch.lng}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 bg-[#070b13] border border-[#1a2438] hover:border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 rounded-xl transition-all"
                    title="Chỉ đường Google Maps"
                  >
                    <Navigation className="w-4 h-4" />
                  </a>
                </div>

              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
