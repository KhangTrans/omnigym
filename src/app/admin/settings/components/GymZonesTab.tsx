"use client";

import React from "react";
import { Layers, Plus, Edit3, Trash2, Check } from "lucide-react";

interface GymZonesTabProps {
  workoutZones: any[];
  onOpenCreateZone: () => void;
  onOpenEditZone: (zone: any) => void;
  onDeleteZone: (id: string, name: string) => void;
}

export default function GymZonesTab({
  workoutZones,
  onOpenCreateZone,
  onOpenEditZone,
  onDeleteZone,
}: GymZonesTabProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Layers className="w-4 h-4 text-emerald-400" />
              Không Gian Tập Luyện & Phân Khu Chuyên Sâu ({workoutZones.length} khu vực)
            </h3>
            <p className="text-xs text-zinc-400">
              Quản lý các khu vực sàn tập (tạ tự do, cardio, yoga studio, xông hơi...) hiển thị tới học viên
            </p>
          </div>
          <button
            type="button"
            onClick={onOpenCreateZone}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black rounded-xl shadow-md transition-all cursor-pointer uppercase tracking-wider self-start sm:self-auto"
          >
            <Plus className="w-4 h-4" /> Thêm Không Gian Mới
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
          {workoutZones.map(zone => (
            <div
              key={zone.id}
              className="rounded-2xl border border-zinc-800 bg-[#0f172a] overflow-hidden flex flex-col justify-between shadow-lg group hover:border-emerald-500/40 transition-all"
            >
              <div>
                <div className="relative h-44 w-full bg-zinc-900 overflow-hidden">
                  <img
                    src={zone.image || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"}
                    alt={zone.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-black uppercase text-emerald-400 border border-emerald-500/30">
                    {zone.area}
                  </span>
                  <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-zinc-900/80 text-[10px] font-bold uppercase text-zinc-300 border border-zinc-700">
                    #{zone.tag}
                  </span>
                </div>

                <div className="p-4 space-y-2">
                  <h4 className="font-black text-sm text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                    {zone.name}
                  </h4>
                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                    {zone.description}
                  </p>

                  {Array.isArray(zone.highlights) && zone.highlights.length > 0 && (
                    <div className="pt-2 border-t border-zinc-800/80">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                        Đặc điểm nổi bật:
                      </span>
                      <ul className="text-[11px] text-zinc-300 space-y-0.5">
                        {zone.highlights.slice(0, 2).map((h: string, i: number) => (
                          <li key={i} className="flex items-center gap-1.5 truncate">
                            <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                            <span className="truncate">{h}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-3 border-t border-zinc-800 bg-[#162032] flex items-center justify-between">
                <span className="text-[10px] text-zinc-400 font-mono">
                  {Array.isArray(zone.equipments) ? `${zone.equipments.length} máy tập` : ""}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => onOpenEditZone(zone)}
                    className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                  >
                    <Edit3 className="w-3 h-3 text-emerald-400" /> Sửa
                  </button>
                  <button
                    type="button"
                    onClick={() => onDeleteZone(zone.id, zone.name)}
                    className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3 h-3" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
