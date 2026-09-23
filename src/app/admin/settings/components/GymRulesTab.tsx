"use client";

import React from "react";
import { ShieldCheck, Plus, Trash2 } from "lucide-react";

interface GymRulesTabProps {
  rules: string[];
  newRule: string;
  setNewRule: React.Dispatch<React.SetStateAction<string>>;
  onAddRule: () => void;
  onDeleteRule: (index: number) => void;
}

export default function GymRulesTab({
  rules,
  newRule,
  setNewRule,
  onAddRule,
  onDeleteRule,
}: GymRulesTabProps) {
  return (
    <div className="max-w-3xl space-y-6 animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
        <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Nội Quy & Tiêu Chuẩn Sàn Tập
        </h3>

        <div className="space-y-2.5">
          {rules.map((rule, idx) => (
            <div
              key={idx}
              className="flex items-start justify-between gap-3 p-3.5 bg-[#0f172a] border border-zinc-800/80 rounded-xl"
            >
              <div className="flex items-start gap-3">
                <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/20">
                  {idx + 1}
                </span>
                <p className="text-xs text-zinc-300 leading-relaxed">{rule}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteRule(idx)}
                className="text-zinc-500 hover:text-rose-400 p-1 rounded-lg transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-3 border-t border-zinc-800">
          <input
            type="text"
            placeholder="Nhập thêm quy định mới cho sàn tập..."
            value={newRule}
            onChange={e => setNewRule(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") onAddRule();
            }}
            className="flex-1 bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
          />
          <button
            type="button"
            onClick={onAddRule}
            className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-xs font-bold rounded-xl border border-emerald-500/30 flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> Thêm
          </button>
        </div>
      </div>
    </div>
  );
}
