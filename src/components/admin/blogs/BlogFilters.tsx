"use client";

import React from "react";
import Link from "next/link";
import { Search, Plus, Filter, X } from "lucide-react";
import { BlogStatus, BlogCategory } from "./types";
import {
  BLOG_STATUS_FILTER_OPTIONS,
  BLOG_CATEGORY_FILTER_OPTIONS,
} from "./blog-utils";

interface BlogFiltersProps {
  search: string;
  status: BlogStatus | "ALL";
  category: BlogCategory | "ALL";
  onSearchChange: (val: string) => void;
  onStatusChange: (val: BlogStatus | "ALL") => void;
  onCategoryChange: (val: BlogCategory | "ALL") => void;
  onReset: () => void;
}

export function BlogFilters({
  search,
  status,
  category,
  onSearchChange,
  onStatusChange,
  onCategoryChange,
  onReset,
}: BlogFiltersProps) {
  const hasActiveFilters = search.trim() !== "" || status !== "ALL" || category !== "ALL";

  return (
    <div className="flex flex-col gap-4 p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Input */}
        <div className="relative flex-1 min-w-[240px]">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by title, summary, or author..."
            className="w-full pl-10 pr-10 py-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 text-sm text-zinc-100 placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/30 transition-all"
          />
          {search && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdowns and Actions */}
        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5">
          {/* Status Dropdown */}
          <div className="relative flex-1 sm:flex-none">
            <select
              value={status}
              onChange={(e) => onStatusChange(e.target.value as BlogStatus | "ALL")}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/60 transition-all cursor-pointer appearance-none pr-8"
            >
              {BLOG_STATUS_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100">
                  {opt.label}
                </option>
              ))}
            </select>
            <Filter className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Category Dropdown */}
          <div className="relative flex-1 sm:flex-none">
            <select
              value={category}
              onChange={(e) => onCategoryChange(e.target.value as BlogCategory | "ALL")}
              className="w-full sm:w-auto px-3.5 py-2.5 rounded-xl bg-zinc-950/70 border border-zinc-800 text-sm text-zinc-200 focus:outline-none focus:border-emerald-500/60 transition-all cursor-pointer appearance-none pr-8"
            >
              {BLOG_CATEGORY_FILTER_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-zinc-900 text-zinc-100">
                  {opt.label}
                </option>
              ))}
            </select>
            <Filter className="w-3.5 h-3.5 text-zinc-500 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          </div>

          {/* Clear Filters Button */}
          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="px-3 py-2.5 rounded-xl text-xs font-medium bg-zinc-800/80 hover:bg-zinc-800 text-zinc-300 border border-zinc-700/80 transition-colors whitespace-nowrap"
            >
              Clear
            </button>
          )}

          {/* Create Button */}
          <Link
            href="/admin/blogs/create"
            className="flex-1 sm:flex-none inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-semibold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 shadow-md shadow-emerald-500/20 transition-all whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>Create New Post</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
