"use client";

import React from "react";
import { Dumbbell, Flame, Sparkles, HeartPulse, Lock, Car, Coffee, Wifi } from "lucide-react";

interface Amenity {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
}

interface GymAmenitiesTabProps {
  amenities: Amenity[];
  onToggleAmenity: (id: string) => void;
}

export default function GymAmenitiesTab({ amenities, onToggleAmenity }: GymAmenitiesTabProps) {
  const renderAmenityIcon = (iconName: string) => {
    switch (iconName) {
      case "dumbbell":
        return <Dumbbell className="w-5 h-5 text-emerald-400" />;
      case "flame":
        return <Flame className="w-5 h-5 text-amber-400" />;
      case "sparkles":
        return <Sparkles className="w-5 h-5 text-purple-400" />;
      case "heartPulse":
        return <HeartPulse className="w-5 h-5 text-rose-400" />;
      case "lock":
        return <Lock className="w-5 h-5 text-cyan-400" />;
      case "car":
        return <Car className="w-5 h-5 text-blue-400" />;
      case "coffee":
        return <Coffee className="w-5 h-5 text-orange-400" />;
      case "wifi":
        return <Wifi className="w-5 h-5 text-emerald-300" />;
      default:
        return <Dumbbell className="w-5 h-5 text-zinc-400" />;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-emerald-400" />
              Danh Sách Tiện Ích Đang Cung Cấp
            </h3>
            <p className="text-xs text-zinc-400">Bật/tắt các tiện ích hiển thị ra trang học viên và ứng dụng</p>
          </div>
          <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl w-fit">
            {amenities.filter(a => a.enabled).length}/{amenities.length} tiện ích khả dụng
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
          {amenities.map(item => (
            <div
              key={item.id}
              onClick={() => onToggleAmenity(item.id)}
              className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                item.enabled
                  ? "bg-[#0f172a] border-emerald-500/40 shadow-sm shadow-emerald-500/5 hover:border-emerald-500/70"
                  : "bg-[#0b1120] border-zinc-850 opacity-60 hover:opacity-100"
              }`}
            >
              <div className="p-2.5 rounded-xl bg-zinc-800/60 border border-zinc-700/40 shrink-0">
                {renderAmenityIcon(item.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`text-xs font-black truncate ${item.enabled ? "text-white" : "text-zinc-400"}`}>
                    {item.name}
                  </h4>
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={() => {}}
                    className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                  />
                </div>
                <p className="text-[10px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
