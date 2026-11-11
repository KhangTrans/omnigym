"use client";

import React, { useState } from "react";
import { Star, MessageSquare, Edit3 } from "lucide-react";
import { ExpandableText } from "@/components/ui/expandable-text";

interface GymReviewsTabProps {
  rating: string | number;
  totalReviews: number;
  reviews: any[];
  onOpenReviewModal: () => void;
  onOpenEditModal?: (review: any) => void;
  currentUserId?: string | number | null;
  currentUser?: any;
  starDistribution?: { star: string; count: number; pct: number }[];
}

export default function GymReviewsTab({
  rating,
  totalReviews,
  reviews,
  onOpenReviewModal,
  onOpenEditModal,
  currentUserId,
  currentUser,
  starDistribution,
}: GymReviewsTabProps) {
  const [selectedRating, setSelectedRating] = useState<number | null>(null);

  const filteredReviews = selectedRating
    ? reviews.filter((r) => r.rating === selectedRating)
    : reviews;

  const defaultDistribution = [
    { star: "5 stars", count: 0, pct: 100 },
    { star: "4 stars", count: 0, pct: 0 },
    { star: "3 stars", count: 0, pct: 0 },
    { star: "2 stars", count: 0, pct: 0 },
    { star: "1 star", count: 0, pct: 0 },
  ];

  const distribution =
    starDistribution && starDistribution.length > 0
      ? starDistribution.map((s) => ({
          ...s,
          star: s.star.replace("sao", "stars").replace("1 stars", "1 star"),
        }))
      : defaultDistribution;

  const userExistingReview = (currentUserId || currentUser)
    ? reviews.find(
        (r) =>
          (currentUserId && (
            r.customerId === currentUserId ||
            r.cusId === currentUserId ||
            r.userId === currentUserId ||
            r.accId === currentUserId ||
            String(r.customerId || "").toLowerCase() === String(currentUserId).toLowerCase()
          )) ||
          (currentUser?.fullName && r.user === currentUser.fullName) ||
          (currentUser?.customerCode && r.customerCode === currentUser.customerCode),
      )
    : null;

  return (
    <div id="gym-reviews-section" className="space-y-6">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              <Star className="w-5 h-5 text-amber-400" /> Member Reviews & Experiences
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Authentic feedback from members and athletes training at OmniGym
            </p>
          </div>

          <div className="flex items-center gap-2">
            {userExistingReview && onOpenEditModal ? (
              <button
                onClick={() => onOpenEditModal(userExistingReview)}
                disabled={(userExistingReview.editCount || 0) >= 2}
                className={`px-4 py-2 font-semibold text-xs rounded-lg flex items-center gap-1.5 transition-all shrink-0 ${
                  (userExistingReview.editCount || 0) >= 2
                    ? "bg-zinc-800 text-zinc-500 cursor-not-allowed border border-white/[0.08]"
                    : "bg-emerald-500 hover:bg-emerald-400 text-zinc-950 cursor-pointer"
                }`}
                title={
                  (userExistingReview.editCount || 0) >= 2
                    ? "You have used all 2 edits allowed for the active package period"
                    : "Update your star rating and feedback"
                }
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>
                  {(userExistingReview.editCount || 0) >= 2
                    ? "Edit limit reached"
                    : "Edit Your Review"}
                </span>
              </button>
            ) : (
              <button
                onClick={onOpenReviewModal}
                className="px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg flex items-center gap-1.5 cursor-pointer transition-all shrink-0"
              >
                <Star className="w-3.5 h-3.5" /> <span>Write Your Review</span>
              </button>
            )}
          </div>
        </div>

        {/* Score Overview */}
        <div className="bg-[#090d14] border border-white/[0.07] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
          <div className="text-center sm:border-r sm:border-white/[0.07] sm:pr-8">
            <span className="text-4xl sm:text-5xl font-bold text-white font-mono tabular-nums">{rating}</span>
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
            <span className="text-xs text-zinc-400 mt-1 block tabular-nums">
              {totalReviews} verified reviews
            </span>
          </div>

          <div className="flex-1 w-full space-y-2 text-xs text-zinc-400">
            {distribution.map((s, i) => (
              <div key={i} className="flex items-center gap-3">
                <span className="w-14 font-medium">{s.star}</span>
                <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                  <div className="h-full bg-emerald-500" style={{ width: `${s.pct}%` }} />
                </div>
                <span className="w-10 text-right font-mono text-white tabular-nums">{s.pct}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-white/[0.07]">
          <span className="text-xs text-zinc-400 mr-1">Filter by rating:</span>
          <button
            onClick={() => setSelectedRating(null)}
            className={`px-3 py-1 rounded-lg text-xs font-medium transition-all cursor-pointer ${
              selectedRating === null
                ? "bg-zinc-100 text-zinc-950"
                : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.07]"
            }`}
          >
            All ({reviews.length})
          </button>
          {[5, 4, 3, 2, 1].map((s) => {
            const count = reviews.filter((r) => r.rating === s).length;
            return (
              <button
                key={s}
                onClick={() => setSelectedRating(selectedRating === s ? null : s)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-all flex items-center gap-1 cursor-pointer tabular-nums ${
                  selectedRating === s
                    ? "bg-amber-500 text-zinc-950 font-semibold"
                    : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.07]"
                }`}
              >
                <span>{s} {s === 1 ? "star" : "stars"}</span>
                <span className="text-[10px] opacity-75">({count})</span>
              </button>
            );
          })}
        </div>

        {/* Reviews List */}
        {filteredReviews.length === 0 ? (
          <div className="p-8 text-center text-zinc-500 text-xs bg-[#090d14] rounded-xl border border-white/[0.07] space-y-2">
            <MessageSquare className="w-8 h-8 text-zinc-600 mx-auto" />
            <p className="font-medium text-zinc-400">
              {selectedRating
                ? `No ${selectedRating}-star reviews yet.`
                : "No reviews yet. Be the first member to share your gym experience!"}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredReviews.map((rev) => {
              const isOwnReview = Boolean(
                (currentUserId || currentUser) &&
                ((currentUserId && (
                  rev.customerId === currentUserId ||
                  rev.cusId === currentUserId ||
                  rev.userId === currentUserId ||
                  rev.accId === currentUserId ||
                  String(rev.customerId || "").toLowerCase() === String(currentUserId).toLowerCase()
                )) ||
                (currentUser?.fullName && rev.user === currentUser.fullName) ||
                (currentUser?.customerCode && rev.customerCode === currentUser.customerCode))
              );
              const isEdited = rev.isEdited || (rev.editCount && rev.editCount > 0);

              return (
                <div
                  key={rev.id}
                  className={`p-4 sm:p-5 rounded-xl bg-[#090d14] border space-y-3 text-xs ${
                    isOwnReview
                      ? "border-emerald-500/30 ring-1 ring-emerald-500/20"
                      : "border-white/[0.07]"
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                        {rev.user ? rev.user[0] : "M"}
                      </div>
                      <div>
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="font-semibold text-white">{rev.user}</h4>
                          {isOwnReview && (
                            <span className="px-1.5 py-0.2 rounded text-[10px] font-medium bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                              You
                            </span>
                          )}
                          {isEdited && (
                            <span className="text-[10px] text-zinc-500">
                              (Edited)
                            </span>
                          )}
                        </div>
                        <p className="text-[10px] text-zinc-500">{rev.tier || "OmniGym Member"}</p>
                      </div>
                    </div>
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating || 5)].map((_, i) => (
                        <Star key={i} className="w-3.5 h-3.5 fill-amber-400 stroke-none" />
                      ))}
                    </div>
                  </div>

                  <ExpandableText
                    text={rev.comment || "(No written feedback provided)"}
                    maxLength={180}
                    maxLines={3}
                    className="text-zinc-300 leading-relaxed text-xs"
                    buttonClassName="text-emerald-400 hover:text-emerald-300"
                  />

                  {rev.reply && (
                    <div className="p-3 bg-[#111622] rounded-lg border border-white/[0.07] text-zinc-400 text-[11px] space-y-1">
                      <strong className="text-emerald-400 font-semibold block">OmniGym Customer Support Staff:</strong>
                      <ExpandableText
                        text={rev.reply}
                        maxLength={160}
                        maxLines={3}
                        className="text-zinc-300 leading-relaxed text-[11px]"
                        buttonClassName="text-emerald-400 hover:text-emerald-300"
                      />
                    </div>
                  )}

                  <div className="pt-2 border-t border-white/[0.07] flex justify-between items-center text-[10px] text-zinc-500">
                    <div>
                      {isOwnReview && onOpenEditModal && (
                        (rev.editCount || 0) >= 2 ? (
                          <span className="text-zinc-500 italic">Edit limit reached</span>
                        ) : (
                          <button
                            onClick={() => onOpenEditModal(rev)}
                            className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3" />
                            <span>Edit</span>
                          </button>
                        )
                      )}
                    </div>
                    <span className="tabular-nums">{rev.date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
