"use client";

import React from "react";
import Link from "next/link";
import { BookOpen, Plus, RotateCcw } from "lucide-react";

interface BlogEmptyStateProps {
  hasFilters: boolean;
  onResetFilters?: () => void;
}

export function BlogEmptyState({
  hasFilters,
  onResetFilters,
}: BlogEmptyStateProps) {
  return (
    <div className="flex flex-col items-center justify-center py-16 px-4 text-center">
      <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center mb-4 text-zinc-500">
        <BookOpen className="w-8 h-8 text-emerald-400/80" />
      </div>
      <h3 className="text-lg font-semibold text-zinc-100 mb-1">
        {hasFilters ? "No blog articles found" : "No articles published yet"}
      </h3>
      <p className="text-sm text-zinc-400 max-w-md mb-6 leading-relaxed">
        {hasFilters
          ? "No articles matched your active search query or selected filter criteria. Try adjusting or clearing your filters."
          : "Start creating engaging health, fitness, workout, and nutrition content for your gym community."}
      </p>

      <div className="flex items-center gap-3">
        {hasFilters && onResetFilters && (
          <button
            type="button"
            onClick={onResetFilters}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors border border-zinc-700"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Filters
          </button>
        )}
        <Link
          href="/admin/blogs/create"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold shadow-lg shadow-emerald-500/20 transition-all"
        >
          <Plus className="w-4 h-4" />
          Create New Post
        </Link>
      </div>
    </div>
  );
}
