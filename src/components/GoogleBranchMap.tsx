"use client";

import React, { useState, useEffect } from "react";
import { Navigation, Locate, Loader2, Sparkles, ExternalLink, MapPin } from "lucide-react";

export interface BranchLocation {
  id: string;
  name: string;
  address: string;
  phone?: string;
  hours?: string;
  tag?: string;
  rating?: string;
  distance?: string;
  lat: number;
  lng: number;
  [key: string]: any;
}

interface GoogleBranchMapProps {
  branches: BranchLocation[];
  selectedBranch?: BranchLocation | null;
  onSelectBranch?: (branch: BranchLocation) => void;
  mode?: "all" | "single";
  height?: string;
}

function computeDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371; // km
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return Math.round(R * c * 10) / 10;
}

export default function GoogleBranchMap({
  branches,
  selectedBranch,
  onSelectBranch,
  mode = "all",
  height = "450px",
}: GoogleBranchMapProps) {
  const [activeBranch, setActiveBranch] = useState<BranchLocation>(
    selectedBranch || branches[0] || {
      id: "b1",
      name: "OmniGym - Quận 1 (Flagship)",
      address: "85 Lê Lợi, Phường Bến Thành, Quận 1, TP. HCM",
      lat: 10.7725,
      lng: 106.6980,
    }
  );

  const [nearestBranch, setNearestBranch] = useState<{
    branch: BranchLocation;
    distance: number;
  } | null>(null);
  const [isLocating, setIsLocating] = useState(false);
  const [mapLoaded, setMapLoaded] = useState(false);

  useEffect(() => {
    if (selectedBranch) {
      setActiveBranch(selectedBranch);
    }
  }, [selectedBranch]);

  // Handle GPS location to find nearest branch
  const handleLocateMe = () => {
    if (!navigator.geolocation) {
      alert("Trình duyệt của bạn không hỗ trợ định vị GPS.");
      return;
    }

    setIsLocating(true);

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const userLat = pos.coords.latitude;
        const userLng = pos.coords.longitude;

        let minDistance = Infinity;
        let nearest: BranchLocation | null = null;

        branches.forEach((b) => {
          const dist = computeDistance(userLat, userLng, b.lat, b.lng);
          if (dist < minDistance) {
            minDistance = dist;
            nearest = b;
          }
        });

        if (nearest) {
          setNearestBranch({ branch: nearest, distance: minDistance });
          setActiveBranch(nearest);
          if (onSelectBranch) {
            onSelectBranch(nearest);
          }
        }

        setIsLocating(false);
      },
      (err) => {
        console.warn("GPS Error:", err);
        alert("Không thể lấy vị trí hiện tại của bạn. Vui lòng cho phép quyền định vị trên trình duyệt.");
        setIsLocating(false);
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  const handleSwitchBranch = (b: BranchLocation) => {
    setActiveBranch(b);
    setMapLoaded(false);
    if (onSelectBranch) {
      onSelectBranch(b);
    }
  };

  // Official Google Maps Embed URL centered on coordinates
  const mapUrl = `https://maps.google.com/maps?q=${activeBranch.lat},${activeBranch.lng}+(${encodeURIComponent(
    activeBranch.name
  )})&t=&z=${mode === "single" ? 16 : 15}&ie=UTF8&iwloc=B&output=embed`;

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-[#1a2438] bg-[#070b13] shadow-2xl flex flex-col">
      {/* Top Floating Control Bar (Mode "all") */}
      {mode === "all" && (
        <div className="p-3 bg-[#0d1527] border-b border-[#1a2438] flex flex-wrap items-center justify-between gap-2.5 z-10">
          {/* Branch Selectors */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0 scrollbar-none">
            <span className="text-[10px] uppercase font-black text-emerald-400 tracking-wider mr-1 hidden sm:inline">
              Chi nhánh:
            </span>
            {branches.map((b) => {
              const isSelected = activeBranch.id === b.id;
              return (
                <button
                  key={b.id}
                  onClick={() => handleSwitchBranch(b)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 flex items-center gap-1.5 cursor-pointer border ${
                    isSelected
                      ? "bg-emerald-500 text-zinc-950 border-emerald-500 shadow-md shadow-emerald-500/20"
                      : "bg-[#070b13] text-zinc-400 border-zinc-800 hover:text-white hover:border-zinc-700"
                  }`}
                >
                  <MapPin className="w-3 h-3" />
                  <span>{b.name.replace("OmniGym - ", "")}</span>
                </button>
              );
            })}
          </div>

          {/* Right Actions: GPS Locate & Open Google Maps */}
          <div className="flex items-center gap-2 shrink-0">
            {nearestBranch && (
              <div className="hidden lg:flex items-center gap-1.5 px-2.5 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-lg text-[11px] font-bold text-emerald-400">
                <span>Gần nhất: ~{nearestBranch.distance} km</span>
              </div>
            )}

            <button
              onClick={handleLocateMe}
              disabled={isLocating}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#070b13] hover:bg-emerald-500 hover:text-zinc-950 text-emerald-400 font-bold text-xs rounded-xl border border-emerald-500/30 transition-all shadow-md disabled:opacity-50 cursor-pointer"
            >
              {isLocating ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Locate className="w-3.5 h-3.5" />
              )}
              <span>{isLocating ? "Đang định vị..." : "Gần tôi"}</span>
            </button>

            <a
              href={`https://www.google.com/maps/dir/?api=1&destination=${activeBranch.lat},${activeBranch.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-black text-xs rounded-xl transition-all shadow-md shadow-emerald-500/20"
            >
              <Navigation className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Chỉ đường</span>
            </a>
          </div>
        </div>
      )}

      {/* Main Map Container: 100% Official Google Maps */}
      <div className="relative w-full" style={{ height }}>
        {!mapLoaded && (
          <div className="absolute inset-0 z-10 bg-[#070b13] flex flex-col items-center justify-center gap-2 text-xs font-bold text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
            <span>Đang tải Google Maps chính chủ...</span>
          </div>
        )}

        <iframe
          title={activeBranch.name}
          src={mapUrl}
          width="100%"
          height="100%"
          style={{
            border: 0,
            filter: "invert(90%) hue-rotate(180deg) contrast(95%)",
          }}
          allowFullScreen
          loading="lazy"
          referrerPolicy="no-referrer-when-downgrade"
          onLoad={() => setMapLoaded(true)}
          className="w-full h-full"
        />

        {/* Overlay Google Badge */}
        <div className="absolute bottom-2 left-2 z-10 pointer-events-none">
          <div className="px-2.5 py-1 rounded-lg bg-black/80 backdrop-blur-md border border-white/10 text-[10px] font-bold text-zinc-300 flex items-center gap-1.5 shadow-lg">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            <span>Google Maps • {activeBranch.name}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
