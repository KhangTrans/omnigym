"use client";

import React from "react";
import {
  Star,
  MapPin,
  Phone,
  Sparkles,
  Navigation,
  Activity,
  Thermometer,
  Wind,
} from "lucide-react";

interface GymHeroBannerProps {
  gymInfo: {
    name: string;
    slogan: string;
    status: string;
    hoursText: string;
    rating: string | number;
    totalReviews: number;
    address: string;
    hotline: string;
    currentOccupancy: number;
    maxCapacity: number;
    temp: string;
  };
  onOpenBooking: () => void;
  onOpenReview: () => void;
}

export default function GymHeroBanner({
  gymInfo,
  onOpenBooking,
  onOpenReview,
}: GymHeroBannerProps) {
  return (
    <div className="relative rounded-2xl sm:rounded-3xl overflow-hidden border border-zinc-800/80 bg-gradient-to-b from-[#0e1628] via-[#0b101d] to-[#070b13] shadow-2xl p-4 sm:p-6 lg:p-10">
      {/* Background Ambient Glow & Patterns */}
      <div className="absolute top-0 right-0 w-96 h-96 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
      <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-blue-500/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative z-0 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 sm:gap-8">
        <div className="space-y-4 max-w-3xl w-full">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              {gymInfo.status} • {gymInfo.hoursText}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20">
              <Star className="w-3 h-3 fill-amber-400 stroke-none" /> {gymInfo.rating} ({gymInfo.totalReviews}+ Đánh giá)
            </span>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-zinc-850/80 text-zinc-350 border border-zinc-750">
              2,500 m² Olympic Hub
            </span>
          </div>

          {/* Title & Slogan */}
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl overflow-hidden bg-black shadow-lg shadow-emerald-500/20 border border-emerald-500/30 shrink-0">
                <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
              </div>
              <h1 className="text-2xl sm:text-4xl lg:text-5xl font-black text-white tracking-tight leading-tight">
                {gymInfo.name}
              </h1>
            </div>
            <p className="text-emerald-400 text-xs sm:text-base font-bold mt-1 tracking-wide">
              ✦ {gymInfo.slogan}
            </p>
          </div>

          {/* Address & Hotline quick info */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-y-1.5 sm:gap-y-2 gap-x-6 text-xs text-zinc-400 pt-1">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                gymInfo.address || "OmniGym Cần Thơ"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-emerald-400 transition-colors cursor-pointer text-left group"
              title="Bấm để mở bản đồ vị trí"
            >
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0 group-hover:scale-110 transition-transform" />
              <span className="hover:underline">{gymInfo.address}</span>
            </a>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Hotline: <strong className="text-white font-mono">{gymInfo.hotline}</strong>
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3 pt-2 sm:pt-3">
            <button
              onClick={onOpenBooking}
              className="w-full sm:w-auto justify-center px-6 py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/25 transition-all uppercase tracking-wider flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5 active:scale-95"
            >
              <Sparkles className="w-4 h-4" /> Đặt Lịch Tập Thử Miễn Phí
            </button>

            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                gymInfo.address || "OmniGym Cần Thơ"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto justify-center px-5 py-3 bg-[#131b2e] hover:bg-[#1a253d] border border-[#223150] text-zinc-200 hover:text-white font-bold text-xs rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-md shadow-emerald-500/5 hover:-translate-y-0.5 active:scale-95"
            >
              <Navigation className="w-4 h-4 text-emerald-400" /> Chỉ Đường Google Maps
            </a>

            <button
              onClick={onOpenReview}
              className="w-full sm:w-auto justify-center px-4 py-3 bg-[#131b2e] hover:bg-[#1a253d] border border-[#223150] text-zinc-300 hover:text-white font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Star className="w-4 h-4 text-amber-400" /> Viết Đánh Giá
            </button>
          </div>

          {/* Live Center Status Indicators */}
          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-zinc-800/60 text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Mật độ:{" "}
                <strong className="text-white font-mono">
                  {gymInfo.currentOccupancy}/{gymInfo.maxCapacity}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                Nhiệt độ sàn: <strong className="text-white font-mono">{gymInfo.temp}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Không khí: <strong className="text-emerald-400 font-mono">PM2.5 Rất tốt</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right Live Google Map Embed directly visible */}
        <div className="w-full lg:w-[440px] bg-[#070b13]/90 backdrop-blur-md border border-[#1a2438] rounded-2xl p-4 space-y-3 shadow-2xl shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Bản Đồ Vị Trí Phòng Tập
            </span>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                gymInfo.address || "OmniGym Cần Thơ"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 hover:underline"
            >
              <Navigation className="w-3 h-3" /> Chỉ đường đi
            </a>
          </div>

          {/* Live Map Iframe */}
          <div className="relative w-full h-[220px] sm:h-[240px] rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
            <iframe
              title="OmniGym Live Map Hero"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                gymInfo.address || "OmniGym Cần Thơ"
              )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-full border-0"
              loading="lazy"
              allowFullScreen
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <div className="flex items-center gap-1.5 truncate max-w-[270px]">
              <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">{gymInfo.address}</span>
            </div>
            <span className="font-mono text-white text-[11px] shrink-0 font-bold">{gymInfo.hotline}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
