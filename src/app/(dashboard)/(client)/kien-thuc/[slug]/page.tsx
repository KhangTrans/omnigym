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
        <h2 className="text-2xl font-black text-white">Không tìm thấy bài viết</h2>
        <p className="text-sm text-zinc-500">Bài viết bạn yêu cầu không tồn tại hoặc đã bị xóa.</p>
        <Link 
          href="/kien-thuc"
          className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl transition-all"
        >
          Quay lại Cẩm nang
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
        className="inline-flex items-center gap-2 text-xs font-bold text-zinc-400 hover:text-emerald-450 transition-colors uppercase tracking-widest"
      >
        <ArrowLeft className="w-4 h-4" /> Quay lại Cẩm nang
      </Link>

      {/* Main Container */}
      <article className="glass-panel p-6 sm:p-10 rounded-3xl bg-[#0d1527] border border-[#1a2438] space-y-6 shadow-xl relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.04),transparent_50%)] pointer-events-none" />
        
        {/* Category & Read Time */}
        <div className="flex items-center gap-3">
          <span className={`px-2.5 py-0.5 rounded border text-[9px] font-extrabold uppercase ${article.categoryColor}`}>
            {article.category}
          </span>
          <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide flex items-center gap-1.5">
            <Clock className="w-3.5 h-3.5" /> {article.readTime} đọc
          </span>
        </div>

        {/* Title */}
        <h1 className="text-2xl sm:text-4xl font-black text-white leading-tight">
          {article.title}
        </h1>

        {/* Author Details bar */}
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-4 border-y border-zinc-800/60 gap-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${article.avatarBg} flex items-center justify-center text-white text-xs font-black shadow-md`}>
              {article.authorAvatar}
            </div>
            <div>
              <div className="flex items-center gap-1">
                <span className="text-sm font-bold text-zinc-200">{article.author}</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 fill-zinc-950" />
              </div>
              <span className="text-[10px] text-zinc-500 block mt-0.5">Tác giả chuyên môn • Đăng ngày {article.date}</span>
            </div>
          </div>

          <div className="flex items-center gap-4 text-zinc-400 text-xs self-end sm:self-center">
            <button 
              onClick={handleLike}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-850 hover:bg-[#070b13] hover:text-emerald-400 cursor-pointer transition-all ${
                liked ? "text-emerald-450 border-emerald-500/20 bg-emerald-500/5" : ""
              }`}
            >
              <ThumbsUp className={`w-4 h-4 ${liked ? "fill-current" : ""}`} /> 
              <span>{likeCount} Thích</span>
            </button>
            <button 
              onClick={() => alert("Đã copy liên kết bài viết vào clipboard!")}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-zinc-850 hover:bg-[#070b13] hover:text-emerald-400 cursor-pointer transition-all"
            >
              <Share2 className="w-4 h-4" /> <span>Chia sẻ</span>
            </button>
          </div>
        </div>

        {/* Rich text paragraphs */}
        <div className="space-y-6 text-sm sm:text-base text-zinc-300 leading-relaxed font-normal">
          {article.content.map((paragraph, index) => (
            <p key={index} className="indent-4 sm:indent-0">
              {paragraph}
            </p>
          ))}
        </div>

        {/* Author bio widget */}
        <div className="mt-8 p-4 rounded-2xl bg-[#070b13]/60 border border-zinc-850 flex gap-4 items-center">
          <div className={`w-12 h-12 rounded-full bg-gradient-to-tr ${article.avatarBg} flex items-center justify-center text-white text-sm font-black shrink-0`}>
            {article.authorAvatar}
          </div>
          <div className="space-y-0.5">
            <h4 className="font-bold text-xs text-white">Viết bởi {article.author}</h4>
            <p className="text-[10px] text-zinc-500 leading-normal">
              Huấn luyện viên tại hệ thống OmniGym. Chuyên về lập lộ trình dinh dưỡng và kế hoạch tập nâng cao.
            </p>
          </div>
        </div>

      </article>

      {/* Recommended Reads */}
      <div className="space-y-4">
        <h3 className="text-xs font-extrabold text-white tracking-widest uppercase">Bài viết liên quan</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {latestArticles
            .filter(art => art.slug !== slug)
            .slice(0, 2)
            .map(art => (
              <Link 
                key={art.id}
                href={`/kien-thuc/${art.slug}`}
                className="group p-4 rounded-2xl border border-[#1a2438] bg-[#0d1527] hover:border-emerald-500/20 transition-all flex flex-col justify-between space-y-4"
              >
                <div className="space-y-2">
                  <span className={`inline-block px-2 py-0.5 rounded border text-[8px] font-extrabold uppercase ${art.categoryColor}`}>
                    {art.category}
                  </span>
                  <h4 className="font-bold text-xs text-zinc-200 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-relaxed">
                    {art.title}
                  </h4>
                </div>
                <span className="text-[9px] text-zinc-500 flex items-center gap-1 font-bold">
                  <Clock className="w-3 h-3" /> {art.readTime} đọc
                </span>
              </Link>
            ))}
        </div>
      </div>

      {/* Newsletter signup */}
      <div className="glass-panel p-6 rounded-2xl bg-[#0d1527] border border-[#1a2438] space-y-3 max-w-xl mx-auto text-center relative overflow-hidden">
        <div>
          <h3 className="font-black text-sm text-white tracking-wide">Nhận thêm cẩm nang hữu ích</h3>
          <p className="text-[11px] text-zinc-450 mt-1 max-w-xs mx-auto">
            Nhận công thức nấu ăn lành mạnh và giáo án tập luyện chuyên sâu hàng tuần.
          </p>
        </div>
        
        <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center max-w-md mx-auto mt-2">
          <input
            type="email"
            required
            placeholder="Email của bạn..."
            className="w-full pl-4 pr-12 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
          />
          <button 
            type="submit" 
            className="absolute right-1.5 top-1.5 bottom-1.5 px-3.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black rounded-lg flex items-center justify-center transition-all"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </div>

    </div>
  );
}
