"use client";

import React from "react";
import { BookOpen, RotateCcw } from "lucide-react";

interface KnowledgeEmptyStateProps {
  hasFilters?: boolean;
  onResetFilters?: () => void;
}

export function KnowledgeEmptyState({
  hasFilters = false,
  onResetFilters,
}: KnowledgeEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center p-12 text-center rounded-2xl border border-white/[0.08] bg-[#111622] space-y-4 my-6">
      <div className="w-14 h-14 rounded-full bg-emerald-950/30 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
        <BookOpen className="w-7 h-7 stroke-[1.5]" />
      </div>

      <div className="space-y-1.5 max-w-md">
        <h3 className="text-base font-semibold text-white">
          No published articles found
        </h3>
        <p className="text-xs text-zinc-400 leading-relaxed">
          No published articles found matching your criteria. Try searching with
          different keywords or select another category.
        </p>
      </div>

      {hasFilters && onResetFilters && (
        <button
          type="button"
          onClick={onResetFilters}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset Filters
        </button>
      )}
    </div>
  );
}
