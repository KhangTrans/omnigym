"use client";

import React from "react";
import { ShieldCheck, Dumbbell, Sparkles, CheckCircle2, Lock, ShieldAlert } from "lucide-react";

interface GymRulesTabProps {
  rules: (string | { title: string; desc: string })[];
}

export default function GymRulesTab({ rules }: GymRulesTabProps) {
  const getRuleIcon = (idx: number) => {
    const icons = [
      <Dumbbell key="1" className="w-4 h-4 text-emerald-400" />,
      <Sparkles key="2" className="w-4 h-4 text-emerald-400" />,
      <CheckCircle2 key="3" className="w-4 h-4 text-emerald-400" />,
      <Lock key="4" className="w-4 h-4 text-emerald-400" />,
      <ShieldCheck key="5" className="w-4 h-4 text-emerald-400" />,
      <ShieldAlert key="6" className="w-4 h-4 text-amber-400" />,
    ];
    return icons[idx % icons.length];
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6 max-w-4xl mx-auto">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <ShieldCheck className="w-5 h-5 text-emerald-400" /> Nội Quy & Tiêu Chuẩn Văn Minh Sàn Tập
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Nhằm tạo môi trường tập luyện an toàn, tích cực và văn minh cho toàn thể cộng đồng hội viên OmniGym.
          </p>
        </div>

        {rules.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs">
            Nội quy phòng tập đang được cập nhật...
          </div>
        ) : (
          <div className="space-y-4">
            {rules.map((rule, idx) => {
              const isObj = typeof rule === "object" && rule !== null;
              const title = isObj ? (rule as any).title : `Quy định ${idx + 1}`;
              const desc = isObj ? (rule as any).desc : String(rule);

              return (
                <div
                  key={idx}
                  className="flex items-start gap-4 p-4 rounded-2xl bg-[#070b13] border border-[#1a2438]"
                >
                  <div className="w-8 h-8 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 font-mono font-black text-xs">
                    {idx < 9 ? `0${idx + 1}` : idx + 1}
                  </div>
                  <div className="space-y-1">
                    <h3 className="font-extrabold text-sm text-white flex items-center gap-2">
                      {title}
                      {getRuleIcon(idx)}
                    </h3>
                    <p className="text-xs text-zinc-400 leading-relaxed">{desc}</p>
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
