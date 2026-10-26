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
        return <Dumbbell className="w-4 h-4 text-emerald-400" />;
      case "flame":
        return <Flame className="w-4 h-4 text-orange-400" />;
      case "heartPulse":
        return <HeartPulse className="w-4 h-4 text-rose-400" />;
      case "lock":
        return <Lock className="w-4 h-4 text-amber-400" />;
      case "car":
        return <Car className="w-4 h-4 text-blue-400" />;
      case "coffee":
        return <Coffee className="w-4 h-4 text-amber-400" />;
      case "wifi":
        return <Wifi className="w-4 h-4 text-cyan-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Workout Zones Section */}
      <div className="space-y-4">
        <div>
          <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
            <Layers className="w-5 h-5 text-emerald-400" /> Các khu vực tập luyện
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Không gian thiết kế mở, đạt tiêu chuẩn quốc tế phân chia chuyên biệt từng nhóm chức năng
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6">
          {workoutZones.map((zone) => (
            <div
              key={zone.id}
              className="bg-[#111622] border border-white/[0.08] rounded-xl overflow-hidden hover:border-white/20 transition-all flex flex-col justify-between group"
            >
              <div className="relative h-56 w-full overflow-hidden bg-zinc-900">
                <img
                  src={zone.image || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"}
                  alt={zone.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                {zone.area && (
                  <span className="absolute top-3 left-3 px-2.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/10 text-white font-medium text-xs">
                    {zone.area}
                  </span>
                )}
              </div>

              <div className="p-5 space-y-4 flex-1 flex flex-col justify-between">
                <div className="space-y-2.5">
                  <h3 className="text-base font-semibold text-white group-hover:text-emerald-400 transition-colors">
                    {zone.name}
                  </h3>
                  <p className="text-xs text-zinc-300 leading-relaxed">{zone.description}</p>

                  {zone.highlights && Array.isArray(zone.highlights) && zone.highlights.length > 0 && (
                    <div className="space-y-1.5 pt-1">
                      {zone.highlights.slice(0, 3).map((h: string, idx: number) => (
                        <div key={idx} className="flex items-center gap-2 text-xs text-zinc-400">
                          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  {zone.equipments && Array.isArray(zone.equipments) && zone.equipments.length > 0 && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {zone.equipments.slice(0, 4).map((eq: string, idx: number) => (
                        <span
                          key={idx}
                          className="px-2 py-0.5 bg-[#090d14] border border-white/[0.07] text-[10px] font-medium text-zinc-300 rounded-md"
                        >
                          {eq}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between">
                  <button
                    onClick={() => onSelectZone(zone)}
                    className="text-xs font-medium text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer"
                  >
                    <span>Xem chi tiết khu vực</span> <ChevronRight className="w-3.5 h-3.5" />
                  </button>

                  <button
                    onClick={onOpenBooking}
                    className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-all cursor-pointer"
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
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-5">
          <div>
            <h2 className="text-base sm:text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-emerald-400" /> Hệ thống tiện ích đi kèm
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Phục vụ miễn phí cho toàn bộ học viên và hội viên đang tập luyện tại OmniGym
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4">
            {amenities
              .filter((a) => a.enabled !== false)
              .map((item) => (
                <div
                  key={item.id}
                  className="bg-[#090d14] border border-white/[0.07] rounded-xl p-4 space-y-2 hover:border-white/15 transition-all"
                >
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 bg-[#111622] rounded-lg border border-white/[0.07] shrink-0">
                      {renderAmenityIcon(item.icon)}
                    </div>
                    <h3 className="text-xs font-semibold text-white">{item.name}</h3>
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
