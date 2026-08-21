"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Search, 
  BookOpen, 
  Clock, 
  User, 
  Send, 
  ArrowUpRight, 
  Zap, 
  Sparkles,
  CheckCircle2,
  ChevronRight
} from "lucide-react";
import { latestArticles } from "./articlesData";

export default function KnowledgePage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = [
    { id: "all", label: "Tất cả" },
    { id: "nutrition", label: "Dinh dưỡng" },
    { id: "workout", label: "Tập luyện" },
    { id: "mindset", label: "Tâm lý" },
  ];

  const filteredArticles = latestArticles.filter((art) => {
    const matchesTab = activeTab === "all" || art.type === activeTab;
    const matchesSearch = art.title.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          art.category.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesTab && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-4xl mx-auto pb-12">
      
      {/* Header and Search */}
      <div className="flex items-center justify-between gap-4 border-b border-zinc-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Kiến thức</h1>
          <p className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-widest mt-1">Cẩm nang OmniGym</p>
        </div>
        
        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm bài viết..."
            className="w-48 sm:w-60 pl-9 pr-4 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-550" />
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex gap-2 pb-1 overflow-x-auto select-none">
        {categories.map((cat) => {
          const isActive = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 border uppercase tracking-wider cursor-pointer ${
                isActive
                  ? "bg-emerald-500 text-zinc-950 border-emerald-500 shadow-md shadow-emerald-500/20"
                  : "bg-zinc-900/50 text-zinc-400 border-zinc-800 hover:text-zinc-200"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Featured Articles - NỔI BẬT HÔM NAY */}
      {activeTab === "all" && !searchQuery && (
        <div className="space-y-4">
          <h3 className="text-xs font-extrabold text-emerald-500 tracking-widest uppercase">Nổi bật hôm nay</h3>
          
          <Link 
            href={`/kien-thuc/${latestArticles[0].slug}`}
            className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#0d1527] p-6 lg:p-8 flex flex-col justify-between h-[340px] shadow-lg hover:border-emerald-500/30 transition-all duration-300 cursor-pointer"
          >
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_50%)] pointer-events-none" />
            <div className="absolute right-6 bottom-6 opacity-5 pointer-events-none select-none">
              <BookOpen className="w-48 h-48 stroke-[1]" />
            </div>

            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-extrabold rounded-md uppercase tracking-wider">
                {latestArticles[0].category}
              </span>
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> {latestArticles[0].readTime} đọc
              </span>
            </div>

            <div className="space-y-4 max-w-xl">
              <h2 className="text-xl sm:text-2xl font-black text-white group-hover:text-emerald-400 transition-colors leading-snug">
                {latestArticles[0].title}
              </h2>
              
              <div className="flex items-center gap-3 pt-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500/20 to-cyan-500/30 border border-emerald-500/20 flex items-center justify-center text-white text-xs font-bold">
                  {latestArticles[0].authorAvatar}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-zinc-200">{latestArticles[0].author}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 fill-zinc-950" />
                </div>
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Latest Articles - Bài viết mới nhất */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-zinc-800/40 pb-3">
          <h3 className="text-xs font-extrabold text-white tracking-widest uppercase">Bài viết mới nhất</h3>
          <span className="text-[10px] text-zinc-500 font-semibold">{filteredArticles.length} bài viết được tìm thấy</span>
        </div>

        <div className="space-y-4">
          {filteredArticles.map((article) => (
            <Link 
              key={article.id}
              href={`/kien-thuc/${article.slug}`}
              className="group flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-[#1a2438] bg-[#0d1527] hover:border-emerald-500/20 transition-all gap-4 cursor-pointer"
            >
              <div className="flex gap-4 items-start">
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-850 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-zinc-700 group-hover:text-emerald-400/60 transition-colors" />
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[9px] font-extrabold tracking-wider">
                    <span className={`px-2 py-0.5 rounded border ${article.categoryColor}`}>{article.category}</span>
                    <span className="text-zinc-555 dark:text-zinc-500">{article.date}</span>
                  </div>
                  <h4 className="font-bold text-sm text-zinc-200 group-hover:text-emerald-400 transition-colors leading-relaxed">
                    {article.title}
                  </h4>
                  
                  <div className="flex items-center gap-2 pt-0.5">
                    <div className={`w-5 h-5 rounded-full bg-gradient-to-tr ${article.avatarBg} flex items-center justify-center text-white text-[9px] font-black`}>
                      {article.authorAvatar}
                    </div>
                    <span className="text-[10px] text-zinc-550 font-semibold">{article.author}</span>
                  </div>
                </div>
              </div>

              <span className="text-zinc-555 hover:text-zinc-350 p-2 shrink-0 sm:self-center">
                <ArrowUpRight className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Newsletter Block - ĐĂNG KÝ BẢN TIN */}
      <div className="glass-panel p-6 rounded-2xl bg-[#0d1527] border border-[#1a2438] space-y-4 max-w-xl mx-auto text-center shadow-lg relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_bottom_left,rgba(16,185,129,0.03),transparent_50%)] pointer-events-none" />
        
        <div>
          <h3 className="font-black text-base text-white tracking-wide">Đăng ký bản tin</h3>
          <p className="text-xs text-zinc-450 mt-1 max-w-md mx-auto">
            Nhận bí quyết tập luyện & thực đơn dinh dưỡng hàng tuần từ chuyên gia hàng đầu.
          </p>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center max-w-md mx-auto mt-2">
          <input
            type="email"
            required
            placeholder="Email của bạn..."
            className="w-full pl-4 pr-16 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 bottom-1.5 px-4 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/25 transition-all uppercase tracking-wider"
          >
            Gửi
          </button>
        </form>
      </div>

    </div>
  );
}
