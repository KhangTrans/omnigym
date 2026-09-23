"use client";

import React from "react";
import { CheckCircle2, X } from "lucide-react";

interface ZoneDetailDrawerProps {
  zone: any | null;
  onClose: () => void;
  onBookZone: () => void;
}

export default function ZoneDetailDrawer({
  zone,
  onClose,
  onBookZone,
}: ZoneDetailDrawerProps) {
  if (!zone) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-[#070b13] border-l border-[#1a2438] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#0d1527]">
          <div>
            <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
              Chi tiết khu vực
            </span>
            <h2 className="text-lg font-black text-white mt-0.5">{zone.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          <div className="rounded-2xl overflow-hidden border border-zinc-800 h-56 bg-zinc-900">
            <img
              src={zone.image || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"}
              alt={zone.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-2">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Giới thiệu khu vực</h4>
            <p className="text-xs text-zinc-300 leading-relaxed bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
              {zone.description}
            </p>
          </div>

          {zone.highlights && Array.isArray(zone.highlights) && zone.highlights.length > 0 && (
            <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Điểm nổi bật</h4>
              <div className="space-y-2">
                {zone.highlights.map((h: string, i: number) => (
                  <div key={i} className="flex items-start gap-2.5 text-xs text-zinc-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {zone.equipments && Array.isArray(zone.equipments) && zone.equipments.length > 0 && (
            <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Danh mục máy móc</h4>
              <div className="flex flex-wrap gap-2">
                {zone.equipments.map((eq: string, i: number) => (
                  <span
                    key={i}
                    className="px-3 py-1.5 bg-[#070b13] border border-zinc-750 text-xs font-bold text-zinc-200 rounded-lg"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-[#0d1527] border-t border-zinc-800">
          <button
            onClick={() => {
              onClose();
              onBookZone();
            }}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer"
          >
            Đặt Lịch Trải Nghiệm Khu Vực Này
          </button>
        </div>
      </div>
    </div>
  );
}
