"use client";

import React from "react";
import { Users, Star, ChevronRight, Clock } from "lucide-react";

interface GymCoachesTabProps {
  coaches: any[];
  onSelectCoach: (coach: any) => void;
}

export default function GymCoachesTab({ coaches, onSelectCoach }: GymCoachesTabProps) {
  return (
    <div className="space-y-6">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
            <Users className="w-5 h-5 text-emerald-400" /> Đội ngũ huấn luyện viên tại OmniGym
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
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 sm:gap-6">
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
                  className="p-5 rounded-xl border border-white/[0.07] bg-[#090d14] hover:border-white/20 cursor-pointer transition-all duration-200 space-y-4 group"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      {coach.avatarUrl ? (
                        <img
                          src={coach.avatarUrl}
                          alt={coach.name}
                          className="w-12 h-12 rounded-xl object-cover border border-white/10 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-xl bg-white/[0.04] flex items-center justify-center text-emerald-400 text-sm font-semibold shrink-0 border border-white/10">
                          {initials}
                        </div>
                      )}
                      <div>
                        <h3 className="font-semibold text-sm text-white group-hover:text-emerald-400 transition-colors">
                          {coach.name}
                        </h3>
                        <p className="text-[11px] text-emerald-400 font-medium mt-0.5">
                          {coach.role}
                        </p>
                        <p className="text-xs text-zinc-400 mt-0.5">{coach.exp}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20 text-amber-400 text-xs font-medium tabular-nums shrink-0">
                      <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" /> {coach.rating || "5.0"}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">{coach.bio}</p>

                  {coach.specs && Array.isArray(coach.specs) && (
                    <div className="flex flex-wrap gap-1.5 pt-0.5">
                      {coach.specs.map((spec: string, i: number) => (
                        <span
                          key={i}
                          className="px-2 py-0.5 bg-[#111622] border border-white/[0.07] text-[10px] font-medium text-zinc-300 rounded-md"
                        >
                          {spec}
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="pt-3 border-t border-white/[0.07] flex items-center justify-between text-xs">
                    <span className="text-zinc-500 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      <span className="tabular-nums font-mono">{coach.schedule || "06:00 - 21:00"}</span>
                    </span>
                    <span className="text-emerald-400 font-medium flex items-center gap-1 group-hover:underline">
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
