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
    { id: "all", label: "All" },
    { id: "nutrition", label: "Nutrition" },
    { id: "workout", label: "Workout" },
    { id: "mindset", label: "Mindset" },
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
      <div className="flex items-center justify-between gap-4 border-b border-white/[0.08] pb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-semibold text-white tracking-tight">Fitness Knowledge</h1>
          <p className="text-[10px] text-emerald-400 font-medium uppercase tracking-wider mt-1">OmniGym Handbook</p>
        </div>
        
        {/* Search Input */}
        <div className="relative">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles..."
            className="w-48 sm:w-60 pl-9 pr-4 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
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
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium transition-all shrink-0 border uppercase tracking-wider cursor-pointer ${
                isActive
                  ? "bg-zinc-100 text-zinc-950 border-white font-semibold shadow-xs"
                  : "bg-[#111622] text-zinc-400 border-white/[0.08] hover:text-white"
              }`}
            >
              {cat.label}
            </button>
          );
        })}
      </div>

      {/* Featured Articles - FEATURED TODAY */}
      {activeTab === "all" && !searchQuery && latestArticles.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-xs font-semibold text-zinc-400 tracking-wider uppercase">Featured Today</h3>
          
          <Link 
            href={`/kien-thuc/${latestArticles[0].slug}`}
            className="group relative rounded-xl overflow-hidden border border-white/[0.07] bg-[#111622] p-6 lg:p-8 flex flex-col justify-between h-[320px] shadow-sm hover:border-white/20 transition-all duration-300 cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <span className="px-2.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-medium rounded-full uppercase tracking-wider">
                {latestArticles[0].category}
              </span>
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wide flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5" /> {latestArticles[0].readTime} read
              </span>
            </div>

            <div className="space-y-3 max-w-xl">
              <h2 className="text-xl sm:text-2xl font-semibold text-white group-hover:text-emerald-400 transition-colors leading-snug">
                {latestArticles[0].title}
              </h2>
              
              <div className="flex items-center gap-3 pt-1">
                <div className="w-7 h-7 rounded-full bg-[#090d14] border border-white/[0.08] flex items-center justify-center text-zinc-300 text-xs font-medium">
                  {latestArticles[0].authorAvatar}
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-medium text-zinc-300">{latestArticles[0].author}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              </div>
            </div>
          </Link>
        </div>
      )}

      {/* Latest Articles */}
      <div className="space-y-4">
        <div className="flex justify-between items-center border-b border-white/[0.08] pb-3">
          <h3 className="text-xs font-semibold text-white tracking-wider uppercase">Latest Articles</h3>
          <span className="text-[11px] text-zinc-500 font-medium tabular-nums">{filteredArticles.length} articles</span>
        </div>

        <div className="space-y-3">
          {filteredArticles.map((article) => (
            <Link 
              key={article.id}
              href={`/kien-thuc/${article.slug}`}
              className="group flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-white/[0.07] bg-[#111622] hover:border-white/20 transition-all gap-4 cursor-pointer"
            >
              <div className="flex gap-4 items-start">
                <div className="w-14 h-14 rounded-lg bg-[#090d14] border border-white/[0.08] flex items-center justify-center shrink-0">
                  <BookOpen className="w-5 h-5 text-zinc-500 group-hover:text-emerald-400 transition-colors" />
                </div>
                
                <div className="space-y-1">
                  <div className="flex items-center gap-2 text-[10px] font-medium tracking-wider">
                    <span className="px-2 py-0.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 text-emerald-400">{article.category}</span>
                    <span className="text-zinc-500 tabular-nums">{article.date}</span>
                  </div>
                  <h4 className="font-medium text-sm text-zinc-200 group-hover:text-white transition-colors leading-relaxed">
                    {article.title}
                  </h4>
                  
                  <div className="flex items-center gap-2 pt-0.5">
                    <div className="w-5 h-5 rounded-full bg-[#090d14] border border-white/[0.08] flex items-center justify-center text-zinc-300 text-[9px] font-medium">
                      {article.authorAvatar}
                    </div>
                    <span className="text-[10px] text-zinc-400">{article.author}</span>
                  </div>
                </div>
              </div>

              <span className="text-zinc-500 group-hover:text-white p-2 shrink-0 sm:self-center transition-colors">
                <ArrowUpRight className="w-4 h-4" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Newsletter Block */}
      <div className="p-6 rounded-xl bg-[#111622] border border-white/[0.07] space-y-3 max-w-xl mx-auto text-center">
        <div>
          <h3 className="font-semibold text-base text-white tracking-wide">Subscribe to Newsletter</h3>
          <p className="text-xs text-zinc-400 mt-1 max-w-md mx-auto">
            Receive weekly training tips and science-backed nutritional meal plans from top fitness coaches.
          </p>
        </div>

        <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center max-w-md mx-auto mt-2">
          <input
            type="email"
            required
            placeholder="Your email address..."
            className="w-full pl-4 pr-24 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white focus:outline-none transition-colors"
          />
          <button
            type="submit"
            className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold rounded-md flex items-center justify-center shadow-xs transition-colors cursor-pointer"
          >
            Subscribe
          </button>
        </form>
      </div>

    </div>
  );
}
