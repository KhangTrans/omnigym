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
      <div className="relative w-full max-w-md bg-[#111622] border-l border-white/[0.08] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
        <div className="p-5 md:p-6 border-b border-white/[0.08] flex justify-between items-center bg-[#111622]">
          <div className="flex items-center gap-3">
            {coach.avatarUrl ? (
              <img
                src={coach.avatarUrl}
                alt={coach.name}
                className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0 shadow-md"
              />
            ) : (
              <div className="w-12 h-12 rounded-xl bg-white/[0.05] flex items-center justify-center text-white text-base font-bold shadow-md border border-white/10">
                {initials}
              </div>
            )}
            <div>
              <h2 className="text-base font-semibold text-white">{coach.name}</h2>
              <p className="text-[11px] text-emerald-400 font-medium uppercase mt-0.5">
                {coach.role}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 md:p-6 space-y-5 flex-1 overflow-y-auto">
          <div className="space-y-1.5">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Bio & Experience</h4>
            <p className="text-xs text-zinc-300 leading-relaxed bg-[#090d14] p-3.5 rounded-lg border border-white/[0.08]">
              {coach.bio}
            </p>
          </div>

          {coach.certs && Array.isArray(coach.certs) && coach.certs.length > 0 && (
            <div className="space-y-2 bg-[#090d14] p-3.5 rounded-lg border border-white/[0.08]">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">International Certifications</h4>
              <div className="space-y-1.5">
                {coach.certs.map((cert: string, i: number) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-zinc-200">
                    <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{cert}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {coach.specs && Array.isArray(coach.specs) && coach.specs.length > 0 && (
            <div className="space-y-2 bg-[#090d14] p-3.5 rounded-lg border border-white/[0.08]">
              <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">Specializations</h4>
              <div className="flex flex-wrap gap-1.5">
                {coach.specs.map((spec: string, i: number) => (
                  <span
                    key={i}
                    className="px-2.5 py-1 bg-[#111622] border border-white/[0.08] text-xs font-medium text-emerald-400 rounded-md"
                  >
                    {spec}
                  </span>
                ))}
              </div>
            </div>
          )}

          <div className="p-3.5 bg-[#090d14] rounded-lg border border-white/[0.08] text-xs space-y-1">
            <span className="text-zinc-400 uppercase font-semibold text-[10px]">Floor Coaching Hours:</span>
            <p className="font-mono font-medium text-white text-sm tabular-nums">{coach.schedule || "06:00 - 21:00"}</p>
          </div>
        </div>

        <div className="p-4 bg-[#111622] border-t border-white/[0.08]">
          <button
            onClick={() => {
              onClose();
              onBookCoach();
            }}
            className="w-full py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold rounded-lg text-xs shadow-xs transition-colors cursor-pointer"
          >
            Book Training with This Coach
          </button>
        </div>
      </div>
    </div>
  );
}