"use client";

import React from "react";
import { Award, X } from "lucide-react";

interface CoachDetailDrawerProps {
  coach: any | null;
  onClose: () => void;
  onBookCoach: () => void;
}

export default function CoachDetailDrawer({
  coach,
  onClose,
  onBookCoach,
}: CoachDetailDrawerProps) {
  if (!coach) return null;

  const initials = coach.name
    ? coach.name
        .split(" ")
        .slice(-2)
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
    : "PT";

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative w-full max-w-md bg-[#070b13] border-l border-[#1a2438] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#0d1527]">
          <div className="flex items-center gap-3">
            {coach.avatarUrl ? (
              <img
                src={coach.avatarUrl}
                alt={coach.name}
                className="w-12 h-12 rounded-2xl object-cover border border-white/10 shrink-0 shadow-md"
              />
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-600/30 flex items-center justify-center text-emerald-400 text-lg font-black shadow-md border border-white/10">
                {initials}
              </div>
            )}
            <div>
              <h2 className="text-sm font-black text-white">{coach.name}</h2>
              <p className="text-[10px] text-emerald-400 font-extrabold uppercase mt-0.5">
                {coach.role}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-6 flex-1 overflow-y-auto">
          <div className="space-y-2">
            <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Tiểu sử & Kinh nghiệm</h4>
            <p className="text-xs text-zinc-300 leading-relaxed bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
              {coach.bio}
            </p>
          </div>

          {coach.certs && Array.isArray(coach.certs) && coach.certs.length > 0 && (
            <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Chứng chỉ quốc tế</h4>
              <div className="space-y-2">
                {coach.certs.map((cert: string, i: number) => (
                  <div key={i} className="flex items-center gap-2.5 text-xs text-zinc-200">
                    <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{cert}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {coach.specs && Array.isArray(coach.specs) && coach.specs.length > 0 && (
            <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-zinc-800">
              <h4 className="text-xs font-bold text-zinc-400 uppercase tracking-wider">Chuyên môn sâu</h4>
              <div className="flex flex-wrap gap-2">
                {coach.specs.map((spec: string, i: number) => (
                  <span
                    key={i}
                    className="px-3 py-1 bg-[#070b13] border border-zinc-800 text-xs font-bold text-emerald-400 rounded-lg"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="p-4 bg-[#0d1527] rounded-xl border border-zinc-800 text-xs space-y-1">
            <span className="text-zinc-500 uppercase font-bold text-[10px]">Khung giờ trực sàn:</span>
            <p className="font-mono font-bold text-white text-sm">{coach.schedule || "06:00 - 21:00"}</p>
          </div>
        </div>

        <div className="p-4 bg-[#0d1527] border-t border-zinc-800">
          <button
            onClick={() => {
              onClose();
              onBookCoach();
            }}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all cursor-pointer"
          >
            Đăng Ký Tập Với {coach.name}
          </button>
        </div>
      </div>
    </div>
  );
}
