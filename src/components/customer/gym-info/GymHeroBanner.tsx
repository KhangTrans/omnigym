"use client";

import React from "react";
import {
  Star,
  Edit3,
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
  hasReviewed?: boolean;
}

export default function GymHeroBanner({
  gymInfo,
  onOpenBooking,
  onOpenReview,
  hasReviewed = false,
}: GymHeroBannerProps) {
  return (
    <div className="relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#111622] shadow-xl p-4 sm:p-6 lg:p-8">
      <div className="relative z-0 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 sm:gap-8">
        <div className="space-y-4 max-w-3xl w-full">
          {/* Top Badges */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {gymInfo.status} • {gymInfo.hoursText}
            </span>
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-semibold uppercase tracking-wider bg-amber-500/10 text-amber-400 border border-amber-500/20 tabular-nums">
              <Star className="w-3 h-3 fill-amber-400 stroke-none" /> {gymInfo.rating} ({gymInfo.totalReviews}+ Reviews)
            </span>
            <span className="px-2.5 py-1 rounded-full text-[10px] font-medium uppercase tracking-wider bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
              2,500 m² Olympic Hub
            </span>
          </div>

          {/* Title & Slogan */}
          <div>
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl overflow-hidden bg-black border border-white/[0.08] shrink-0">
                <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
              </div>
              <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
                {gymInfo.name}
              </h1>
            </div>
            <p className="text-emerald-400 text-xs sm:text-sm font-medium mt-1">
              {gymInfo.slogan}
            </p>
          </div>

          {/* Address & Hotline quick info */}
          <div className="flex flex-col sm:flex-row sm:flex-wrap gap-y-1.5 sm:gap-y-2 gap-x-6 text-xs text-zinc-400 pt-1">
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                gymInfo.address || "OmniGym Can Tho"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-2 hover:text-emerald-400 transition-colors cursor-pointer text-left group"
              title="Click to open map location"
            >
              <MapPin className="w-4 h-4 text-emerald-400 shrink-0" />
              <span className="hover:underline">{gymInfo.address}</span>
            </a>
            <div className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>
                Hotline: <strong className="text-white font-mono tabular-nums">{gymInfo.hotline}</strong>
              </span>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-col sm:flex-row flex-wrap gap-2.5 sm:gap-3 pt-2">
            <button
              onClick={onOpenBooking}
              className="w-full sm:w-auto justify-center px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" /> Book Free Trial
            </button>

            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                gymInfo.address || "OmniGym Can Tho"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white font-medium text-xs rounded-lg transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Navigation className="w-4 h-4 text-emerald-400" /> Directions on Google Maps
            </a>

            <button
              onClick={onOpenReview}
              className="w-full sm:w-auto justify-center px-4 py-2.5 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white font-medium text-xs rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              {hasReviewed ? (
                <>
                  <Edit3 className="w-4 h-4 text-emerald-400" /> Edit Your Review
                </>
              ) : (
                <>
                  <Star className="w-4 h-4 text-amber-400" /> Write a Review
                </>
              )}
            </button>
          </div>

          {/* Live Center Status Indicators */}
          <div className="flex flex-wrap items-center gap-4 pt-3 border-t border-white/[0.08] text-xs text-zinc-400">
            <div className="flex items-center gap-2">
              <Activity className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Occupancy:{" "}
                <strong className="text-white font-mono tabular-nums">
                  {gymInfo.currentOccupancy}/{gymInfo.maxCapacity}
                </strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Thermometer className="w-3.5 h-3.5 text-cyan-400" />
              <span>
                Floor Temp: <strong className="text-white font-mono tabular-nums">{gymInfo.temp}</strong>
              </span>
            </div>
            <div className="flex items-center gap-1.5">
              <Wind className="w-3.5 h-3.5 text-emerald-400" />
              <span>
                Air Quality: <strong className="text-emerald-400 font-mono">PM2.5 Excellent</strong>
              </span>
            </div>
          </div>
        </div>

        {/* Right Live Google Map Embed */}
        <div className="w-full lg:w-[420px] bg-[#090d14] border border-white/[0.08] rounded-xl p-4 space-y-3 shadow-xl shrink-0">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-emerald-400 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5" /> Gym Location Map
            </span>
            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
                gymInfo.address || "OmniGym Can Tho"
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-[10px] font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-1 hover:underline"
            >
              <Navigation className="w-3 h-3" /> Get Directions
            </a>
          </div>

          {/* Live Map Iframe */}
          <div className="relative w-full h-[200px] sm:h-[220px] rounded-lg overflow-hidden border border-white/[0.08] bg-[#111622]">
            <iframe
              title="OmniGym Live Map Hero"
              src={`https://maps.google.com/maps?q=${encodeURIComponent(
                gymInfo.address || "OmniGym Can Tho"
              )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
              className="w-full h-full border-0"
              loading="lazy"
              allowFullScreen
            />
          </div>

          <div className="flex items-center justify-between text-[11px] text-zinc-400">
            <div className="flex items-center gap-1.5 truncate max-w-[260px]">
              <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="truncate">{gymInfo.address}</span>
            </div>
            <span className="font-mono text-white text-[11px] shrink-0 font-medium tabular-nums">{gymInfo.hotline}</span>
          </div>
        </div>
      </div>
    </div>
  );
}