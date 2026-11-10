"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, BookOpen, ArrowUpRight, Calendar } from "lucide-react";
import { PublicBlogArticle, estimateReadTime } from "./types";
import { formatDate } from "@/lib/format";

interface FeaturedArticleCardProps {
  article: PublicBlogArticle;
}

export function FeaturedArticleCard({ article }: FeaturedArticleCardProps) {
  const [imageError, setImageError] = useState(false);
  const readTime = estimateReadTime(article.content);
  const formattedDate = formatDate(article.createdAt);

  return (
    <section className="space-y-3">
      <div className="flex items-center justify-between">
        <h2 className="text-xs font-semibold text-zinc-400 tracking-wider uppercase flex items-center gap-1.5">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          Featured Article
        </h2>
        <span className="text-[11px] text-zinc-500 font-medium">Top Editorial Pick</span>
      </div>

      <Link
        href={`/knowledge/${article.slug}`}
        className="group relative rounded-2xl overflow-hidden border border-white/[0.08] bg-[#111622] hover:border-emerald-500/30 transition-all duration-300 shadow-lg block w-full cursor-pointer"
      >
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[300px]">
          {/* Left Thumbnail Banner */}
          <div className="md:col-span-5 relative bg-[#090d14] overflow-hidden min-h-[220px] md:min-h-full flex items-center justify-center">
            {article.thumbnailUrl && !imageError ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={article.thumbnailUrl}
                alt={article.title}
                onError={() => setImageError(true)}
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
            ) : (
              <div className="w-full h-full flex flex-col items-center justify-center gap-2 p-6 bg-gradient-to-br from-emerald-950/30 to-[#090d14] text-emerald-400">
                <BookOpen className="w-12 h-12 stroke-[1.5]" />
                <span className="text-xs font-semibold uppercase tracking-wider text-zinc-400">
                  {article.category}
                </span>
              </div>
            )}
            <div className="absolute inset-0 bg-gradient-to-t from-[#111622] via-transparent to-transparent md:hidden" />
          </div>

          {/* Right Content Details */}
          <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              {/* Badges row */}
              <div className="flex flex-wrap items-center gap-2.5 min-w-0">
                <span className="px-2.5 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-[10px] font-semibold uppercase tracking-wider">
                  {article.category}
                </span>
                <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide flex items-center gap-1">
                  <Clock className="w-3 h-3 text-zinc-500" />
                  {readTime} read
                </span>
                <span className="text-[10px] text-zinc-500 font-medium flex items-center gap-1">
                  <Calendar className="w-3 h-3 text-zinc-500" />
                  {formattedDate}
                </span>
              </div>

              {/* Title */}
              <h3
                className="text-lg sm:text-2xl font-bold text-white group-hover:text-emerald-400 transition-colors leading-snug line-clamp-2"
                title={article.title}
              >
                {article.title}
              </h3>

              {/* Summary */}
              {article.summary && (
                <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed line-clamp-3">
                  {article.summary}
                </p>
              )}
            </div>

            {/* Footer with Date/Read time & Read Action */}
            <div className="pt-4 border-t border-white/[0.06] flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 text-xs text-zinc-400 font-medium">
                <span className="text-[11px] text-zinc-500">Published on {formattedDate}</span>
              </div>

              <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 group-hover:text-emerald-300 transition-colors shrink-0">
                Read Article
                <ArrowUpRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    </section>
  );
}
