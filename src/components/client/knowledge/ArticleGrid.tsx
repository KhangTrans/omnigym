"use client";

import React, { useState } from "react";
import Link from "next/link";
import { Clock, BookOpen, Calendar, ArrowUpRight } from "lucide-react";
import { PublicBlogArticle, estimateReadTime } from "./types";
import { formatDate } from "@/lib/format";

interface ArticleGridProps {
  articles: PublicBlogArticle[];
  title?: string;
}

export function ArticleGrid({
  articles,
  title = "Latest Articles",
}: ArticleGridProps) {
  if (!articles || articles.length === 0) {
    return null;
  }

  return (
    <section className="space-y-4">
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-3">
        <h2 className="text-xs font-semibold text-white tracking-wider uppercase">
          {title}
        </h2>
        <span className="text-[11px] text-zinc-500 font-medium tabular-nums">
          {articles.length} {articles.length === 1 ? "article" : "articles"}
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {articles.map((article) => (
          <ArticleCard key={article.id} article={article} />
        ))}
      </div>
    </section>
  );
}

interface ArticleCardProps {
  article: PublicBlogArticle;
}

function ArticleCard({ article }: ArticleCardProps) {
  const [imageError, setImageError] = useState(false);
  const readTime = estimateReadTime(article.content);
  const formattedDate = formatDate(article.createdAt);

  return (
    <Link
      href={`/knowledge/${article.slug}`}
      className="group flex flex-col justify-between rounded-xl overflow-hidden border border-white/[0.08] bg-[#111622] hover:border-emerald-500/30 transition-all duration-300 w-full cursor-pointer shadow-sm hover:shadow-md hover:-translate-y-0.5"
    >
      <div className="space-y-3">
        {/* Cover Thumbnail */}
        <div className="relative aspect-video w-full bg-[#090d14] overflow-hidden flex items-center justify-center">
          {article.thumbnailUrl && !imageError ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={article.thumbnailUrl}
              alt={article.title}
              onError={() => setImageError(true)}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center gap-1.5 bg-gradient-to-br from-emerald-950/20 to-[#090d14] text-emerald-400/80">
              <BookOpen className="w-8 h-8 stroke-[1.5]" />
              <span className="text-[10px] font-semibold tracking-wider uppercase text-zinc-500">
                {article.category}
              </span>
            </div>
          )}
          <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full border border-emerald-500/20 bg-[#090d14]/80 backdrop-blur-xs text-emerald-400 text-[9px] font-semibold uppercase tracking-wider">
            {article.category}
          </span>
        </div>

        {/* Text Details */}
        <div className="px-4 space-y-2">
          <div className="flex items-center gap-2 text-[10px] text-zinc-500 font-medium">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {formattedDate}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {readTime} read
            </span>
          </div>

          <h3
            className="font-semibold text-sm text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-snug"
            title={article.title}
          >
            {article.title}
          </h3>

          {article.summary && (
            <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
              {article.summary}
            </p>
          )}
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 px-4 py-3 border-t border-white/[0.06] flex items-center justify-between text-xs">
        <span className="text-[11px] text-zinc-500 font-medium">
          {article.category}
        </span>
        <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-400 group-hover:text-emerald-300 transition-colors">
          Read Article
          <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </span>
      </div>
    </Link>
  );
}
