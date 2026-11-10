"use client";

import React from "react";
import { Search, X } from "lucide-react";

interface KnowledgeHeaderProps {
  searchQuery: string;
  onSearchChange: (value: string) => void;
}

export function KnowledgeHeader({
  searchQuery,
  onSearchChange,
}: KnowledgeHeaderProps) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
      <div>
        <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">
          Fitness Blog
        </h1>
        <p className="text-[11px] text-emerald-400 font-medium uppercase tracking-wider mt-1">
          OmniGym Training, Nutrition &amp; Wellness Articles
        </p>
      </div>

      {/* Live Search Input */}
      <div className="relative w-full sm:w-72">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => onSearchChange(e.target.value)}
          placeholder="Search articles..."
          aria-label="Search articles"
          className="w-full pl-9 pr-8 py-2 bg-[#090d14] border border-white/[0.08] focus:border-emerald-500/50 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
        />
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500 pointer-events-none" />
        {searchQuery && (
          <button
            type="button"
            onClick={() => onSearchChange("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-white p-0.5 rounded cursor-pointer transition-colors"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
