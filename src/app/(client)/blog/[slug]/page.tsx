"use client";

import React, { use } from "react";
import Link from "next/link";
import useSWR from "swr";
import { ArrowLeft, BookOpen } from "lucide-react";
import { api } from "@/lib/api-client";
import {
  PublicBlogDetailResponse,
  ArticleDetailHeader,
  ArticleDetailBody,
  RelatedArticlesGrid,
} from "@/components/customer/blog";
import { GymLoader } from "@/components/ui/gym-loader";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ArticleDetailPage({ params }: PageProps) {
  const resolvedParams = use(params);
  const slug = resolvedParams?.slug;

  // Fetch real article details from public API
  const { data: article, isLoading, error } = useSWR<PublicBlogDetailResponse>(
    slug ? `/api/blogs/public/${slug}` : null,
    (url: string) => api.get<PublicBlogDetailResponse>(url),
    {
      revalidateOnFocus: false,
    }
  );

  if (isLoading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center py-16">
        <GymLoader size="lg" label="Loading article..." />
      </div>
    );
  }

  // 404 / Error State (EX-01)
  if (error || !article || !article.id) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-5 max-w-md mx-auto px-4 animate-fade-in">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-white/[0.08] flex items-center justify-center text-zinc-500">
          <BookOpen className="w-8 h-8 text-emerald-400/80" />
        </div>
        <div className="space-y-2">
          <h2 className="text-2xl font-black text-white tracking-tight">
            Article Not Found
          </h2>
          <p className="text-sm text-zinc-400 leading-relaxed">
            The requested article does not exist or has been unpublished.
          </p>
        </div>
        <Link
          href="/blog"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold text-xs rounded-xl transition-all cursor-pointer shadow-lg shadow-emerald-500/10"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Fitness Blog</span>
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-3xl mx-auto pb-16">
      {/* Header with Navigation, Category Badge, Date, and Share Action */}
      <ArticleDetailHeader
        category={article.category}
        createdAt={article.createdAt}
      />

      {/* Main Article Body with Rich HTML rendering */}
      <ArticleDetailBody
        title={article.title}
        summary={article.summary}
        content={article.content}
        thumbnailUrl={article.thumbnailUrl}
      />

      {/* Related Articles Grid (AF-1) */}
      {article.relatedArticles && article.relatedArticles.length > 0 && (
        <RelatedArticlesGrid articles={article.relatedArticles} />
      )}
    </div>
  );
}
