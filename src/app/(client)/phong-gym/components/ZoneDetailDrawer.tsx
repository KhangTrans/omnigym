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
      <div className="relative w-full max-w-lg bg-[#111622] border-l border-white/[0.08] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
        <div className="p-5 md:p-6 border-b border-white/[0.08] flex justify-between items-center bg-[#111622]">
          <div>
            <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
              Chi tiết khu vực
            </span>
            <h2 className="text-base font-semibold text-white mt-0.5">{zone.name}</h2>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 md:p-6 space-y-5 flex-1 overflow-y-auto">
          <div className="rounded-xl overflow-hidden border border-white/[0.08] h-52 bg-[#090d14]">
            <img
              src={zone.image || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"}
              alt={zone.name}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Giới thiệu khu vực</h4>
            <p className="text-xs text-zinc-300 leading-relaxed bg-[#090d14] p-3.5 rounded-lg border border-white/[0.08]">
              {zone.description}
            </p>
          </div>

          {zone.highlights && Array.isArray(zone.highlights) && zone.highlights.length > 0 && (
            <div className="space-y-2.5 bg-[#090d14] p-3.5 rounded-lg border border-white/[0.08]">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Điểm nổi bật</h4>
              <div className="space-y-1.5">
                {zone.highlights.map((h: string, i: number) => (
                  <div key={i} className="flex items-start gap-2 text-xs text-zinc-200">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                    <span>{h}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {zone.equipments && Array.isArray(zone.equipments) && zone.equipments.length > 0 && (
            <div className="space-y-2.5 bg-[#090d14] p-3.5 rounded-lg border border-white/[0.08]">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Danh mục máy móc</h4>
              <div className="flex flex-wrap gap-1.5">
                {zone.equipments.map((eq: string, i: number) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-[#111622] border border-white/[0.08] text-xs font-medium text-zinc-200 rounded-md"
                  >
                    {eq}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>

        <div className="p-4 bg-[#111622] border-t border-white/[0.08]">
          <button
            onClick={() => {
              onClose();
              onBookZone();
            }}
            className="w-full py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold rounded-lg text-xs shadow-xs transition-colors cursor-pointer"
          >
            Đặt lịch trải nghiệm khu vực này
          </button>
        </div>
      </div>
    </div>
  );
}
