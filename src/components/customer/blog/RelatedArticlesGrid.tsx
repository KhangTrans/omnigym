"use client";

import React, { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Calendar, Dumbbell } from "lucide-react";
import { formatDate } from "@/lib/format";
import { RelatedArticle } from "./types";

interface RelatedArticlesGridProps {
  articles: RelatedArticle[];
}

function RelatedArticleCard({ article }: { article: RelatedArticle }) {
  const [imgError, setImgError] = useState(false);

  return (
    <Link
      href={`/blog/${article.slug}`}
      className="group p-4 rounded-xl border border-white/[0.07] bg-[#111622] hover:border-emerald-500/30 hover:bg-[#131b2e] transition-all flex flex-col justify-between space-y-4 overflow-hidden"
    >
      <div className="space-y-3">
        {/* Cover thumbnail */}
        <div className="relative w-full aspect-video rounded-lg overflow-hidden bg-[#090d14] border border-white/[0.05]">
          {article.thumbnailUrl && !imgError ? (
            <Image
              src={article.thumbnailUrl}
              alt={article.title}
              fill
              className="object-cover group-hover:scale-105 transition-transform duration-300"
              onError={() => setImgError(true)}
              sizes="(max-width: 768px) 100vw, 300px"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-emerald-950/20 to-[#090d14]">
              <Dumbbell className="w-6 h-6 text-emerald-500/40" />
            </div>
          )}
        </div>

        {/* Category Badge & Publication Date */}
        <div className="flex items-center justify-between gap-2">
          <span className="inline-block px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-[9px] font-semibold uppercase tracking-wider">
            {article.category}
          </span>
          <span className="text-[10px] text-zinc-500 flex items-center gap-1 font-medium">
            <Calendar className="w-3 h-3 text-zinc-600" />
            <span>{formatDate(article.createdAt)}</span>
          </span>
        </div>

        {/* Title */}
        <h4 className="font-semibold text-xs sm:text-sm text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug">
          {article.title}
        </h4>

        {/* Excerpt Summary */}
        {article.summary && (
          <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed">
            {article.summary}
          </p>
        )}
      </div>

      {/* Read link indicator */}
      <div className="pt-2 border-t border-white/[0.05] flex items-center justify-between text-[11px] text-zinc-400 font-medium group-hover:text-emerald-400 transition-colors">
        <span>Read article</span>
        <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-1" />
      </div>
    </Link>
  );
}

export function RelatedArticlesGrid({ articles }: RelatedArticlesGridProps) {
  if (!articles || articles.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 pt-4 border-t border-white/[0.08]">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-bold text-white tracking-wider uppercase flex items-center gap-2">
          <span className="w-1.5 h-3.5 bg-emerald-500 rounded-full inline-block" />
          Related Articles
        </h3>
        <span className="text-[11px] text-zinc-500">
          More from this category
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
        {articles.map((art) => (
          <RelatedArticleCard key={art.id} article={art} />
        ))}
      </div>
    </div>
  );
}
