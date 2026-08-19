"use client";

import React, { useState } from "react";
import { 
  Search, 
  BookOpen, 
  Clock, 
  User, 
  Send, 
  ArrowUpRight, 
  Zap, 
  Sparkles,
  CheckCircle2
} from "lucide-react";

export default function KnowledgePage() {
  const [activeTab, setActiveTab] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  const categories = [
    { id: "all", label: "Tất cả" },
    { id: "nutrition", label: "Dinh dưỡng" },
    { id: "workout", label: "Tập luyện" },
  ];

  const latestArticles = [
    {
      category: "TẬP LUYỆN",
      categoryColor: "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
      date: "12 TH05",
      title: "Lịch tập Push–Pull–Leg cho người bận rộn",
      author: "PT. Hoàng Nam",
      authorAvatar: "HN",
      avatarBg: "from-blue-500 to-indigo-500",
      readTime: "12 phút",
      type: "workout"
    },
    {
      category: "TÂM THẦN",
      categoryColor: "text-purple-400 border-purple-500/20 bg-purple-500/5",
      date: "10 TH05",
      title: "Cách duy trì động lực tập luyện mỗi ngày",
      author: "Coach Lan Anh",
      authorAvatar: "LA",
      avatarBg: "from-pink-500 to-rose-500",
      readTime: "10 phút",
      type: "mindset"
    },
    {
      category: "DINH DƯỠNG",
      categoryColor: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
      date: "08 TH05",
      title: "Sự thật về Whey Protein và Creatine bạn cần biết",
      author: "PT. Quốc Bảo",
      authorAvatar: "QB",
      avatarBg: "from-emerald-500 to-teal-500",
      readTime: "5 phút",
      type: "nutrition"
    }
  ];

  const filteredArticles = activeTab === "all" 
    ? latestArticles 
    : latestArticles.filter(art => art.type === activeTab);

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-4xl mx-auto pb-12">
      
      {/* Header and Search */}
      <div className="flex items-center justify-between gap-4 border-b border-zinc-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Kiến thức</h1>
          <p className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-widest mt-1">Cẩm nang OmniGym</p>
        </div>
        
        {/* Search button trigger */}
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
      <div className="flex gap-2 pb-1 overflow-x-auto">
        {categories.map((cat) => {
          const isActive = activeTab === cat.id;
          return (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all shrink-0 border uppercase tracking-wider ${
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
      <div className="space-y-4">
        <h3 className="text-xs font-extrabold text-emerald-500 tracking-widest uppercase">Nổi bật hôm nay</h3>
        
        {/* Large Featured Card with simulated image container */}
        <div className="group relative rounded-2xl overflow-hidden border border-zinc-850 bg-gradient-to-br from-[#0c1220] via-[#0d1627] to-[#060a12] p-6 lg:p-8 flex flex-col justify-between h-[340px] shadow-lg hover:border-emerald-500/20 transition-all duration-300">
          {/* Subtle gym background mock illustration */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(16,185,129,0.08),transparent_50%)] pointer-events-none" />
          <div className="absolute right-6 bottom-6 opacity-5 pointer-events-none select-none">
            <BookOpen className="w-48 h-48 stroke-[1]" />
          </div>

          <div className="flex items-center gap-3">
            <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-extrabold rounded-md uppercase tracking-wider">
              Dinh dưỡng
            </span>
            <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wide flex items-center gap-1">
              <Clock className="w-3 h-3" /> 8 phút đọc
            </span>
          </div>

          <div className="space-y-4 max-w-xl">
            <h2 className="text-xl sm:text-2xl font-black text-white group-hover:text-emerald-400 transition-colors leading-snug">
              Top 5 thực phẩm giúp phục hồi cơ bắp thần tốc sau tập
            </h2>
            
            {/* Author details */}
            <div className="flex items-center gap-3 pt-2">
              <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-emerald-500/20 to-cyan-500/30 border border-emerald-500/20 flex items-center justify-center text-white text-xs font-bold">
                MT
              </div>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-zinc-200">Coach Minh Tú</span>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 fill-zinc-950" />
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Latest Articles - Bài viết mới nhất */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-zinc-800/40 pb-3">
          <h3 className="text-xs font-extrabold text-white tracking-widest uppercase">Bài viết mới nhất</h3>
          <button className="text-[9px] font-black text-emerald-400 tracking-widest uppercase hover:underline">Xem tất cả</button>
        </div>

        <div className="space-y-4">
          {filteredArticles.map((article, index) => (
            <div 
              key={index}
              className="group flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-zinc-850 bg-zinc-950/20 hover:border-emerald-500/20 hover:bg-zinc-950/40 transition-all gap-4 cursor-pointer"
            >
              <div className="flex gap-4 items-start">
                {/* Simulated Thumbnail */}
                <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-zinc-900 to-zinc-950 border border-zinc-850 flex items-center justify-center shrink-0">
                  <BookOpen className="w-6 h-6 text-zinc-700 group-hover:text-emerald-400/60 transition-colors" />
                </div>
                
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2 text-[9px] font-extrabold tracking-wider">
                    <span className={`px-2 py-0.5 rounded border ${article.categoryColor}`}>{article.category}</span>
                    <span className="text-zinc-550 dark:text-zinc-500">{article.date}</span>
                  </div>
                  <h4 className="font-bold text-sm text-zinc-200 group-hover:text-emerald-400 transition-colors leading-relaxed">
                    {article.title}
                  </h4>
                  
                  {/* Author badge */}
                  <div className="flex items-center gap-2 pt-0.5">
                    <div className={`w-5 h-5 rounded-full bg-gradient-to-tr ${article.avatarBg} flex items-center justify-center text-white text-[9px] font-black`}>
                      {article.authorAvatar}
                    </div>
                    <span className="text-[10px] text-zinc-500 font-semibold">{article.author}</span>
                  </div>
                </div>
              </div>

              <span className="text-zinc-500 hover:text-zinc-300 p-2 shrink-0 sm:self-center">
                <ArrowUpRight className="w-4 h-4 group-hover:text-emerald-400 transition-colors" />
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Newsletter Block - ĐĂNG KÝ BẢN TIN */}
      <div className="glass-panel p-6 rounded-2xl bg-gradient-to-b from-[#0e1726]/40 to-[#070b13]/60 border-zinc-800/40 space-y-4 max-w-xl mx-auto text-center shadow-lg relative overflow-hidden">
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
