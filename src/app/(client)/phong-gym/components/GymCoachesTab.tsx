"use client";

import React from "react";
import { Users, Star, ChevronRight } from "lucide-react";

interface GymCoachesTabProps {
  coaches: any[];
  onSelectCoach: (coach: any) => void;
}

export default function GymCoachesTab({ coaches, onSelectCoach }: GymCoachesTabProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" /> Đội Ngũ Huấn Luyện Viên Trưởng Tại OmniGym
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Đội ngũ HLV sở hữu chứng chỉ quốc tế uy tín, giàu kinh nghiệm thực chiến và tận tâm với từng học viên.
          </p>
        </div>

        {coaches.length === 0 ? (
          <div className="p-12 text-center text-zinc-500 text-xs">
            Đang cập nhật danh sách huấn luyện viên...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {coaches.map((coach) => {
              const initials = coach.name
                ? coach.name
                    .split(" ")
                    .slice(-2)
                    .map((n: string) => n[0])
                    .join("")
                    .toUpperCase()
                : "PT";

              return (
                <div
                  key={coach.id}
                  onClick={() => onSelectCoach(coach)}
                  className="p-6 rounded-2xl border border-[#1a2438] bg-[#070b13] hover:border-emerald-500/40 cursor-pointer transition-all duration-300 space-y-5 group shadow-lg"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-4">
                      {coach.avatarUrl ? (
                        <img
                          src={coach.avatarUrl}
                          alt={coach.name}
                          className="w-14 h-14 rounded-2xl object-cover border border-white/10 shrink-0 shadow-md"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-teal-600/30 flex items-center justify-center text-emerald-400 text-lg font-black shrink-0 shadow-md border border-white/10">
                          {initials}
                        </div>
                      )}
                      <div>
                        <h3 className="font-black text-base text-white group-hover:text-emerald-400 transition-colors">
                          {coach.name}
                        </h3>
                        <p className="text-[10px] text-emerald-400 font-extrabold uppercase mt-0.5">
                          {coach.role}
                        </p>
                        <p className="text-xs text-zinc-500 mt-1">{coach.exp}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-500/10 px-2.5 py-1 rounded-xl border border-amber-500/20 text-amber-400 text-xs font-black shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" /> {coach.rating || "5.0"}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{coach.bio}</p>

                  {coach.specs && Array.isArray(coach.specs) && (
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {coach.specs.map((spec: string, i: number) => (
                        <span
                          key={i}
                          className="px-2.5 py-1 bg-[#0d1527] border border-zinc-800 text-[10px] font-bold text-zinc-300 rounded-lg"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 border-t border-zinc-850 flex items-center justify-between text-xs">
                    <span className="text-zinc-500 font-mono">⏱️ {coach.schedule || "06:00 - 21:00"}</span>
                    <span className="text-emerald-400 font-bold flex items-center gap-1 group-hover:underline">
                      Xem hồ sơ & Đặt lịch <ChevronRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
