"use client";

import React from "react";
import {
  Layers,
  Sparkles,
  CheckCircle2,
  ChevronRight,
  Dumbbell,
  Flame,
  HeartPulse,
  Lock,
  Car,
  Coffee,
  Wifi,
} from "lucide-react";

interface GymZonesTabProps {
  workoutZones: any[];
  amenities: any[];
  onSelectZone: (zone: any) => void;
  onOpenBooking: () => void;
}

export default function GymZonesTab({
  workoutZones,
  amenities,
  onSelectZone,
  onOpenBooking,
}: GymZonesTabProps) {
  // Icon mapper for amenities
  const renderAmenityIcon = (iconName: string) => {
    switch (iconName) {
      case "dumbbell":
        return <Dumbbell className="w-5 h-5 text-emerald-400" />;
      case "flame":
        return <Flame className="w-5 h-5 text-orange-400" />;
      case "heartPulse":
        return <HeartPulse className="w-5 h-5 text-rose-400" />;
      case "lock":
        return <Lock className="w-5 h-5 text-amber-400" />;
      case "car":
        return <Car className="w-5 h-5 text-blue-400" />;
      case "coffee":
        return <Coffee className="w-5 h-5 text-amber-400" />;
      case "wifi":
        return <Wifi className="w-5 h-5 text-cyan-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Workout Zones Section */}
      <div className="space-y-4">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" /> Các Khu Vực & Không Gian Tập Luyện
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Không gian thiết kế mở, đạt tiêu chuẩn quốc tế phân chia chuyên biệt từng nhóm chức năng
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {workoutZones.map((zone) => (
            <div
              key={zone.id}
              className="bg-[#0d1527] border border-[#1a2438] rounded-3xl overflow-hidden hover:border-emerald-500/40 transition-all flex flex-col justify-between shadow-xl group"
            >
              <div className="relative h-64 w-full overflow-hidden bg-zinc-900">
                <img
                  src={zone.image || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"}
                  alt={zone.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#0d1527] via-transparent to-transparent" />
                {zone.area && (
                  <span className="absolute top-4 left-4 px-3 py-1 rounded-xl bg-black/70 backdrop-blur-md border border-emerald-500/30 text-emerald-400 font-black text-xs uppercase tracking-wider">
                    {zone.area}
                  </span>
                )}
              </div>

              <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-3">
                  <h3 className="text-lg font-black text-white group-hover:text-emerald-400 transition-colors">
                    {zone.name}
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">{zone.description}</p>

                  {zone.highlights && Array.isArray(zone.highlights) && zone.highlights.length > 0 && (
                    <div className="space-y-1.5 pt-2">
                      {zone.highlights.slice(0, 3).map((h: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-zinc-400">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {zone.equipments && Array.isArray(zone.equipments) && zone.equipments.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-2">
                      {zone.equipments.slice(0, 4).map((eq: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 bg-[#070b13] border border-zinc-800 text-[10px] font-bold text-zinc-300 rounded-lg"
                        >
                          {eq}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                  <button
                    onClick={() => onSelectZone(zone)}
                    className="text-xs font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                  >
                    Xem chi tiết khu vực <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={onOpenBooking}
                    className="px-4 py-2 bg-emerald-500/10 hover:bg-emerald-500 text-emerald-400 hover:text-zinc-950 font-bold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Tập thử khu này
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Amenities Section */}
      {amenities && amenities.length > 0 && (
        <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
          <div>
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" /> Hệ Thống Tiện Ích Đẳng Cấp Đi Kèm
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Phục vụ miễn phí cho toàn bộ học viên và hội viên đang tập luyện tại OmniGym
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {amenities
              .filter((a) => a.enabled !== false)
              .map((item) => (
                <div
                  key={item.id}
                  className="bg-[#070b13] border border-[#1a2438] rounded-2xl p-5 space-y-2.5 hover:border-emerald-500/30 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="p-2.5 bg-[#0d1527] rounded-xl border border-zinc-800 shrink-0">
                      {renderAmenityIcon(item.icon)}
                    </div>
                    <h3 className="text-sm font-extrabold text-white">{item.name}</h3>
                  </div>
                  <p className="text-xs text-zinc-400 leading-relaxed pl-1">{item.description}</p>
                </div>
              ))}
          </div>
        </div>
      )}
    </div>
  );
}
