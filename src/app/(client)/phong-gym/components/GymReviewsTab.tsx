"use client";

import React, { useState } from "react";
import { Star, MessageSquare } from "lucide-react";

interface GymReviewsTabProps {
  rating: string | number;
  totalReviews: number;
  reviews: any[];
  onOpenReviewModal: () => void;
  starDistribution?: { star: string; count: number; pct: number }[];
}

export default function GymReviewsTab({
  rating,
  totalReviews,
  reviews,
  onOpenReviewModal,
  starDistribution,
}: GymReviewsTabProps) {
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  const filteredReviews = selectedRating
    ? reviews.filter((r) => r.rating === selectedRating)
    : reviews;

  const defaultDistribution = [
    { star: "5 sao", count: 0, pct: 100 },
    { star: "4 sao", count: 0, pct: 0 },
    { star: "3 sao", count: 0, pct: 0 },
    { star: "2 sao", count: 0, pct: 0 },
    { star: "1 sao", count: 0, pct: 0 },
  ];

  const distribution = starDistribution && starDistribution.length > 0
    ? starDistribution
    : defaultDistribution;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" /> Đánh Giá & Trải Nghiệm Của Hội Viên (UC-10)
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Cảm nhận thực tế từ các học viên và hội viên đã trải nghiệm tập luyện tại OmniGym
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
                <Star
                  key={i}
                  className={`w-4 h-4 stroke-none ${
                    i < Math.round(Number(rating) || 5) ? "fill-amber-400 text-amber-400" : "fill-zinc-700 text-zinc-700"
                  }`}
                />
              ))}
            </div>
            <span className="text-xs text-zinc-400 mt-1 block font-bold">
              {totalReviews} nhận xét thực tế
            </span>
          </div>

          <div className="flex-1 w-full space-y-2 text-xs text-zinc-400">
            {distribution.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-12 font-bold">{s.star}</span>
                <div className="flex-1 h-2 bg-zinc-900 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${s.pct}%` }} />
                </div>
                <span className="w-10 text-right font-mono text-white font-bold">{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-zinc-800/80">
          <span className="text-xs font-bold text-zinc-400 mr-2">Lọc theo sao:</span>
          <button
            onClick={() => setSelectedRating(null)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              selectedRating === null
                ? "bg-emerald-500 text-zinc-950 font-black"
                : "bg-zinc-900 text-zinc-400 hover:text-white"
            }`}
          >
            Tất cả ({reviews.length})
          </button>
          {[5, 4, 3, 2, 1].map((s) => {
            const count = reviews.filter((r) => r.rating === s).length;
            return (
              <button
                key={s}
                onClick={() => setSelectedRating(selectedRating === s ? null : s)}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer ${
                  selectedRating === s
                    ? "bg-amber-500 text-zinc-950 font-black"
                    : "bg-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                <span>{s} sao</span>
                <span className="text-[10px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Reviews List */}
        {filteredReviews.length === 0 ? (
          <div className="p-10 text-center text-zinc-500 text-xs bg-[#070b13] rounded-2xl border border-zinc-800/60 space-y-2">
            <MessageSquare className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="font-semibold text-zinc-400">
              {selectedRating
                ? `Chưa có đánh giá nào ${selectedRating} sao.`
                : "Chưa có đánh giá nào. Hãy là hội viên đầu tiên để lại cảm nhận về phòng tập!"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReviews.map((rev) => (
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
                      <Star key={i} className="w-3.5 h-3.5 fill-amber-400 stroke-none" />
                    ))}
                  </div>
                </div>

                <p className="text-zinc-300 leading-relaxed">{rev.comment || "(Không có nhận xét chi tiết)"}</p>

                {rev.reply && (
                  <div className="p-3 bg-[#0d1527] rounded-xl border border-zinc-800 text-zinc-400 text-[11px] space-y-1">
                    <strong className="text-emerald-400 font-bold block">Phản hồi từ OmniGym:</strong>
                    <p>{rev.reply}</p>
                  </div>
                )}

                <div className="pt-2 border-t border-zinc-850 flex justify-between items-center text-[10px] text-zinc-500 font-bold">
                  <span className="px-2 py-0.5 bg-[#0d1527] rounded text-emerald-400 border border-zinc-800">
                    #TrảiNghiệmPhòngTập
                  </span>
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
