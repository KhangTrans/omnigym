"use client";

import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface KnowledgePaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function KnowledgePagination({
  currentPage,
  totalPages,
  onPageChange,
}: KnowledgePaginationProps) {
  if (totalPages <= 1) {
    return null;
  }

  // Create page numbers to display
  const pages: number[] = [];
  const maxButtons = 5;
  let startPage = Math.max(1, currentPage - Math.floor(maxButtons / 2));
  let endPage = startPage + maxButtons - 1;

  if (endPage > totalPages) {
    endPage = totalPages;
    startPage = Math.max(1, endPage - maxButtons + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.push(i);
  }

  return (
    <div className="flex items-center justify-center gap-1.5 pt-6 select-none">
      {/* Previous Button */}
      <button
        type="button"
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        className={cn(
          "flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer",
          currentPage <= 1
            ? "border-white/[0.04] text-zinc-600 bg-transparent cursor-not-allowed"
            : "border-white/[0.08] text-zinc-300 bg-[#111622] hover:bg-white/[0.05] hover:text-white"
        )}
      >
        <ChevronLeft className="w-3.5 h-3.5" />
        <span className="hidden sm:inline">Previous</span>
      </button>

      {/* First Page button if far away */}
      {startPage > 1 && (
        <>
          <button
            type="button"
            onClick={() => onPageChange(1)}
            className="w-8 h-8 rounded-lg border border-white/[0.08] bg-[#111622] text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            1
          </button>
          {startPage > 2 && (
            <span className="text-zinc-600 text-xs px-1">...</span>
          )}
        </>
      )}

      {/* Numbered Page Buttons */}
      {pages.map((page) => {
        const isActive = page === currentPage;
        return (
          <button
            key={page}
            type="button"
            onClick={() => onPageChange(page)}
            className={cn(
              "w-8 h-8 rounded-lg text-xs font-semibold transition-all cursor-pointer border",
              isActive
                ? "bg-emerald-500 text-zinc-950 border-emerald-400 shadow-sm"
                : "border-white/[0.08] bg-[#111622] text-zinc-300 hover:text-white hover:bg-white/[0.05]"
            )}
          >
            {page}
          </button>
        );
      })}

      {/* Last Page button if far away */}
      {endPage < totalPages && (
        <>
          {endPage < totalPages - 1 && (
            <span className="text-zinc-600 text-xs px-1">...</span>
          )}
          <button
            type="button"
            onClick={() => onPageChange(totalPages)}
            className="w-8 h-8 rounded-lg border border-white/[0.08] bg-[#111622] text-xs font-medium text-zinc-300 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            {totalPages}
          </button>
        </>
      )}

      {/* Next Button */}
      <button
        type="button"
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        className={cn(
          "flex items-center gap-1 px-3 py-1.5 rounded-lg border text-xs font-medium transition-colors cursor-pointer",
          currentPage >= totalPages
            ? "border-white/[0.04] text-zinc-600 bg-transparent cursor-not-allowed"
            : "border-white/[0.08] text-zinc-300 bg-[#111622] hover:bg-white/[0.05] hover:text-white"
        )}
      >
        <span className="hidden sm:inline">Next</span>
        <ChevronRight className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
