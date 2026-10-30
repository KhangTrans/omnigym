"use client";

import React, { use, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { 
  ArrowLeft, 
  Clock, 
  CheckCircle2, 
  ThumbsUp, 
  Share2, 
  Send,
  BookOpen,
  Calendar,
  Sparkles
} from "lucide-react";
import { latestArticles } from "../articlesData";

interface PageProps {
  params: Promise<{ slug: string }>;
}

export default function ArticleDetailPage({ params }: PageProps) {
  const router = useRouter();
  const resolvedParams = use(params);
  const slug = resolvedParams.slug;
  
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(42);

  // Find the matching article
  const article = latestArticles.find(art => art.slug === slug);

  if (!article) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-center space-y-4">
        <h2 className="text-2xl font-black text-white">Article Not Found</h2>
        <p className="text-sm text-zinc-500">The requested article does not exist or has been removed.</p>
        <Link 
          href="/kien-thuc"
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl transition-all"
        >
          Back to Knowledge Hub
        </Link>
      </div>
    );
  }

  const handleLike = () => {
    if (liked) {
      setLiked(false);
      setLikeCount(prev => prev - 1);
    } else {
      setLiked(true);
      setLikeCount(prev => prev + 1);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-3xl mx-auto pb-16">
      
      {/* Back link */}
      <Link 
        href="/kien-thuc"
        className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4" /> Back to Knowledge Hub
      </Link>

      {/* Main Container */}
      <article className="p-6 sm:p-8 rounded-xl bg-[#111622] border border-white/[0.07] space-y-6 relative overflow-hidden">
        {/* Category & Read Time */}
        <div className="flex items-center gap-3">
          <span className="px-2.5 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-[10px] font-medium uppercase">
            {article.category}
          </span>
          <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {article.readTime} read
          </span>
        </div>

        {/* Title */}
        <h1 className="text-xl sm:text-3xl font-semibold text-white leading-tight">
          {article.title}
        </h1>

        {/* Author Details bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-y border-white/[0.06] gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#090d14] border border-white/[0.08] flex items-center justify-center text-zinc-300 text-xs font-medium">
              {article.authorAvatar}
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-sm font-medium text-zinc-200">{article.author}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              </div>
              <span className="text-[11px] text-zinc-500 block mt-0.5">Expert Author • Published {article.date}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 text-zinc-400 text-xs self-end sm:self-center">
            <button 
              onClick={handleLike}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] hover:text-white cursor-pointer transition-all ${
                liked ? "text-emerald-400 border-emerald-500/20 bg-emerald-500/10" : ""
              }`}
            >
              <ThumbsUp className={`w-3.5 h-3.5 ${liked ? "fill-current" : ""}`} /> 
              <span className="tabular-nums">{likeCount} likes</span>
            </button>
            <button 
              onClick={() => alert("Article link copied to clipboard!")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] hover:text-white cursor-pointer transition-all"
            >
              <Share2 className="w-3.5 h-3.5" /> <span>Share</span>
            </button>
          </div>
        </div>

        {/* Rich text paragraphs */}
        <div className="space-y-5 text-sm sm:text-base text-zinc-300 leading-relaxed font-normal">
          {article.content.map((paragraph, index) => (
            <p key={index}>
              {paragraph}
            </p>
          ))}
        </div>

        {/* Author bio widget */}
        <div className="mt-8 p-4 rounded-xl bg-[#090d14] border border-white/[0.08] flex gap-4 items-center">
          <div className="w-10 h-10 rounded-full bg-[#111622] border border-white/[0.08] flex items-center justify-center text-zinc-300 text-xs font-medium shrink-0">
            {article.authorAvatar}
          </div>
          <div className="space-y-0.5">
            <h4 className="font-medium text-xs text-white">Written by {article.author}</h4>
            <p className="text-[11px] text-zinc-500 leading-normal">
              Personal Trainer at OmniGym. Specializing in nutritional programming and advanced athletic training.
            </p>
          </div>
        </div>

      </article>

      {/* Recommended Reads */}
      <div className="space-y-4">
        <h3 className="text-xs font-semibold text-white tracking-wider uppercase">Related Articles</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {latestArticles
            .filter(art => art.slug !== slug)
            .slice(0, 2)
            .map(art => (
              <Link 
                key={art.id}
                href={`/kien-thuc/${art.slug}`}
                className="group p-4 rounded-xl border border-white/[0.07] bg-[#111622] hover:border-white/20 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <span className="inline-block px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400 text-[9px] font-medium uppercase">
                    {art.category}
                  </span>
                  <h4 className="font-medium text-xs text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-relaxed">
                    {art.title}
                  </h4>
                </div>
                <span className="text-[10px] text-zinc-500 flex items-center gap-1 font-medium">
                  <Clock className="w-3 h-3" /> {art.readTime} read
                </span>
              </Link>
            ))}
        </div>
      </div>

      {/* Newsletter signup */}
      <div className="p-6 rounded-xl bg-[#111622] border border-white/[0.07] space-y-3 max-w-xl mx-auto text-center">
        <div>
          <h3 className="font-semibold text-sm text-white tracking-wide">Receive More Helpful Guides</h3>
          <p className="text-[11px] text-zinc-400 mt-1 max-w-xs mx-auto">
            Get healthy recipes and in-depth workout routines every week.
          </p>
        </div>
        
        <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center max-w-md mx-auto mt-2">
          <input
            type="email"
            required
            placeholder="Your email address..."
            className="w-full pl-4 pr-12 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
          />
          <button 
            type="submit" 
            className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold rounded-md flex items-center justify-center transition-colors cursor-pointer shadow-xs"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
