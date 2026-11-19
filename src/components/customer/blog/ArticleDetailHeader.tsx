"use client";

import React from "react";
import Link from "next/link";
import { ArrowLeft, Calendar } from "lucide-react";
import { formatDate } from "@/lib/format";

interface ArticleDetailHeaderProps {
  category: string;
  createdAt: string;
}

export function ArticleDetailHeader({
  category,
  createdAt,
}: ArticleDetailHeaderProps) {
  return (
    <div className="space-y-4">
      {/* Back Navigation Link */}
      <Link
        href="/blog"
        className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-emerald-400 transition-colors uppercase tracking-wider group"
      >
        <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
        <span>Back to Fitness Blog</span>
      </Link>

      {/* Meta Bar: Category Badge & Published Date */}
      <div className="flex flex-wrap items-center gap-3 pt-2 pb-4 border-b border-white/[0.08]">
        {/* Category Badge */}
        <span className="px-2.5 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold uppercase tracking-wider">
          {category}
        </span>

        {/* Published Date */}
        <span className="text-xs text-zinc-400 flex items-center gap-1.5 font-medium">
          <Calendar className="w-3.5 h-3.5 text-zinc-500" />
          <span>Published {formatDate(createdAt)}</span>
        </span>
      </div>
    </div>
  );
}
