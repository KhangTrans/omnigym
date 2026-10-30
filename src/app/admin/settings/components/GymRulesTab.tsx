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
    <div className="max-w-3xl space-y-6">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
        <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400" />
          Floor Rules & Facility Policies
        </h3>

        <div className="space-y-2">
          {rules.map((rule, idx) => (
            <div
              key={idx}
              className="flex items-start justify-between gap-3 p-3 bg-[#090d14] border border-white/[0.07] rounded-lg"
            >
              <div className="flex items-start gap-2.5">
                <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-medium flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/20 tabular-nums">
                  {idx + 1}
                </span>
                <p className="text-xs text-zinc-300 leading-relaxed">{rule}</p>
              </div>
              <button
                type="button"
                onClick={() => onDeleteRule(idx)}
                className="text-zinc-500 hover:text-rose-400 p-1 rounded-md transition-colors shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-3 border-t border-white/[0.07]">
          <input
            type="text"
            placeholder="Enter new facility rule or guideline..."
            value={newRule}
            onChange={e => setNewRule(e.target.value)}
            onKeyDown={e => {
              if (e.key === "Enter") onAddRule();
            }}
            className="flex-1 bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-white/30"
          />
          <button
            type="button"
            onClick={onAddRule}
            className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold rounded-lg flex items-center gap-1 cursor-pointer transition-colors"
          >
            <Plus className="w-3.5 h-3.5" /> <span>Add</span>
          </button>
        </div>
      </div>
    </div>
  );
}