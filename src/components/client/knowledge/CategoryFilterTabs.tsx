"use client";

import React from "react";
import { CATEGORY_OPTIONS, CategoryTab } from "./types";
import { cn } from "@/lib/utils";

interface CategoryFilterTabsProps {
  activeCategory: CategoryTab;
  onSelectCategory: (category: CategoryTab) => void;
}

export function CategoryFilterTabs({
  activeCategory,
  onSelectCategory,
}: CategoryFilterTabsProps) {
  return (
    <div className="flex gap-2 pb-1 overflow-x-auto select-none no-scrollbar">
      {CATEGORY_OPTIONS.map((cat) => {
        const isActive = activeCategory === cat.id;
        return (
          <button
            key={cat.id}
            type="button"
            onClick={() => onSelectCategory(cat.id)}
            className={cn(
              "px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 border uppercase tracking-wider cursor-pointer",
              isActive
                ? "bg-emerald-500 text-zinc-950 border-emerald-400 font-semibold shadow-sm"
                : "bg-[#111622] text-zinc-400 border-white/[0.08] hover:text-white hover:border-white/20"
            )}
          >
            {cat.label}
          </button>
        );
      })}
    </div>
  );
}
