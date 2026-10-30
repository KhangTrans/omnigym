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
        return <Dumbbell className="w-4 h-4 text-emerald-400" />;
      case "flame":
        return <Flame className="w-4 h-4 text-amber-400" />;
      case "sparkles":
        return <Sparkles className="w-4 h-4 text-purple-400" />;
      case "heartPulse":
        return <HeartPulse className="w-4 h-4 text-rose-400" />;
      case "lock":
        return <Lock className="w-4 h-4 text-cyan-400" />;
      case "car":
        return <Car className="w-4 h-4 text-blue-400" />;
      case "coffee":
        return <Coffee className="w-4 h-4 text-orange-400" />;
      case "wifi":
        return <Wifi className="w-4 h-4 text-emerald-300" />;
      default:
        return <Dumbbell className="w-4 h-4 text-zinc-400" />;
    }
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-emerald-400" />
              Available Amenities & Services
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">Enable or disable amenities visible to members on the member portal</p>
          </div>
          <span className="text-xs font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full w-fit tabular-nums">
            {amenities.filter(a => a.enabled).length}/{amenities.length} active amenities
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
          {amenities.map(item => (
            <div
              key={item.id}
              onClick={() => onToggleAmenity(item.id)}
              className={`p-3.5 rounded-xl border transition-all cursor-pointer flex items-start gap-3 ${
                item.enabled
                  ? "bg-[#090d14] border-emerald-500/30 hover:border-emerald-500/50"
                  : "bg-[#090d14]/50 border-white/[0.05] opacity-60 hover:opacity-100"
              }`}
            >
              <div className="p-2 rounded-lg bg-[#111622] border border-white/[0.07] shrink-0">
                {renderAmenityIcon(item.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <h4 className={`text-xs font-semibold truncate ${item.enabled ? "text-white" : "text-zinc-400"}`}>
                    {item.name}
                  </h4>
                  <input
                    type="checkbox"
                    checked={item.enabled}
                    onChange={() => {}}
                    className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                  />
                </div>
                <p className="text-[11px] text-zinc-400 mt-0.5 line-clamp-2 leading-relaxed">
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