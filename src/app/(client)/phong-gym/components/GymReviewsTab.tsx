"use client";

import React from "react";
import { Star } from "lucide-react";

interface GymReviewsTabProps {
  rating: string | number;
  totalReviews: number;
  reviews: any[];
  onOpenReviewModal: () => void;
}

export default function GymReviewsTab({
  rating,
  totalReviews,
  reviews,
  onOpenReviewModal,
}: GymReviewsTabProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" /> Đánh Giá & Trải Nghiệm Của Hội Viên
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Cảm nhận thực tế từ các học viên và hội viên đang tập luyện tại OmniGym
            </p>
          </div>

          <button
            onClick={onOpenReviewModal}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all shrink-0"
          >
            <Star className="w-4 h-4" /> Viết Đánh Giá Của Bạn
          </button>
        </div>

        {/* Score Overview */}
        <div className="bg-[#070b13] border border-zinc-800 rounded-2xl p-6 flex flex-col sm:flex-row items-center gap-8">
          <div className="text-center sm:border-r sm:border-zinc-800 sm:pr-8">
            <span className="text-5xl font-black text-white font-mono">{rating}</span>
            <div className="flex justify-center text-amber-400 mt-2 gap-0.5">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-amber-400 stroke-none" />
              ))}
            </div>
            <span className="text-xs text-zinc-400 mt-1 block font-bold">
              {totalReviews}+ nhận xét
            </span>
          </div>

          <div className="flex-1 w-full space-y-2 text-xs text-zinc-400">
            {[
              { star: "5 sao", pct: 92 },
              { star: "4 sao", pct: 6 },
              { star: "3 sao", pct: 2 },
            ].map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-10 font-bold">{s.star}</span>
                <div className="flex-1 h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${s.pct}%` }} />
                </div>
                <span className="w-10 text-right font-mono text-white font-bold">{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Reviews List */}
        {reviews.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs">
            Chưa có đánh giá nào. Hãy là người đầu tiên để lại cảm nhận về phòng tập!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div
                key={rev.id}
                className="p-5 rounded-2xl bg-[#070b13] border border-zinc-800/80 space-y-3 text-xs"
              >
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-black">
                      {rev.user ? rev.user[0] : "H"}
                    </div>
                    <div>
                      <h4 className="font-extrabold text-white">{rev.user}</h4>
                      <p className="text-[10px] text-zinc-500">{rev.tier || "Hội viên OmniGym"}</p>
                    </div>
                  </div>
                  <div className="flex text-amber-400">
                    {[...Array(rev.rating || 5)].map((_, i) => (
                      <Star key={i} className="w-3 h-3 fill-amber-400 stroke-none" />
                    ))}
                  </div>
                </div>

                <p className="text-zinc-300 leading-relaxed">{rev.comment}</p>

                {rev.reply && (
                  <div className="p-3 bg-[#0d1527] rounded-xl border border-zinc-800 text-zinc-400 text-[11px] space-y-1">
                    <strong className="text-emerald-400 font-bold block">Phản hồi từ OmniGym:</strong>
                    <p>{rev.reply}</p>
                  </div>
                )}

                <div className="pt-2 border-t border-zinc-850 flex justify-between items-center text-[10px] text-zinc-500 font-bold">
                  {rev.tag && (
                    <span className="px-2 py-0.5 bg-[#0d1527] rounded text-emerald-400 border border-zinc-800">
                      #{rev.tag}
                    </span>
                  )}
                  <span>{rev.date}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
