"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Star,
  User,
  Dumbbell,
  Phone,
  Mail,
  Calendar,
  MessageSquare,
  ShieldCheck,
  Award,
  Clock,
  Loader2,
} from "lucide-react";

export interface TrainerReviewDetail {
  id: string;
  rating: number;
  comment: string;
  replyComment?: string | null;
  replyAt?: string | null;
  hasReply: boolean;
  status: "Replied" | "Pending Reply";
  createdAt: string;
  formattedDate: string;
  client: {
    id: string;
    name: string;
    code: string;
    avatarUrl?: string | null;
    phone?: string | null;
    email?: string | null;
  };
  trainer: {
    id: string;
    name: string;
    specialization?: string | null;
    avatarUrl?: string | null;
    phone?: string | null;
    email?: string | null;
    qualityScore: number;
  };
  package?: {
    id?: string | null;
    name: string;
    type?: string | null;
  } | null;
}

interface TrainerReviewDetailModalProps {
  isOpen: boolean;
  isLoading: boolean;
  reviewDetail: TrainerReviewDetail | null;
  onClose: () => void;
}

export const TrainerReviewDetailModal: React.FC<TrainerReviewDetailModalProps> = ({
  isOpen,
  isLoading,
  reviewDetail,
  onClose,
}) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isOpen || !mounted) return null;

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-2xl overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100 max-h-[88vh] flex flex-col my-auto"
      >
        {/* Header */}
        <div className="p-5 border-b border-white/[0.06] flex items-center justify-between bg-[#111622]">
          <div className="flex items-center gap-3">
            <h3 className="text-sm font-semibold uppercase text-white tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Trainer Review Details
            </h3>
            {reviewDetail && (
              <span
                className={`px-2.5 py-0.5 text-[10px] font-bold rounded-full uppercase tracking-wider ${
                  reviewDetail.status === "Replied"
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                    : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                }`}
              >
                {reviewDetail.status}
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="text-zinc-400 hover:text-white cursor-pointer p-1 rounded-lg hover:bg-white/[0.04] transition-colors"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-6 overflow-y-auto flex-1">
          {isLoading ? (
            <div className="py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
              <p className="text-xs">Loading review details...</p>
            </div>
          ) : !reviewDetail ? (
            <div className="py-12 text-center text-zinc-400 text-xs">
              Review details could not be loaded.
            </div>
          ) : (
            <>
              {/* Member & Trainer Profiles Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Member Profile Card */}
                <div className="bg-[#090d14] border border-white/[0.08] p-4 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-zinc-400 text-[11px] font-semibold uppercase tracking-wider border-b border-white/[0.06] pb-2">
                    <User className="w-3.5 h-3.5 text-emerald-400" />
                    Member Profile
                  </div>
                  <div className="flex items-start gap-3">
                    {reviewDetail.client.avatarUrl ? (
                      <img
                        src={reviewDetail.client.avatarUrl}
                        alt={reviewDetail.client.name}
                        className="w-10 h-10 rounded-full object-cover border border-white/[0.08]"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-sm">
                        {reviewDetail.client.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {reviewDetail.client.name}
                      </p>
                      <span className="inline-block mt-0.5 px-2 py-0.5 bg-zinc-800 text-zinc-300 rounded text-[10px] font-mono">
                        {reviewDetail.client.code}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1 text-xs text-zinc-400">
                    <div className="flex items-center gap-2 truncate">
                      <Phone className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span>{reviewDetail.client.phone || "No phone provided"}</span>
                    </div>
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="truncate">{reviewDetail.client.email || "No email provided"}</span>
                    </div>
                    {reviewDetail.package && (
                      <div className="flex items-center gap-2 pt-1 border-t border-white/[0.04]">
                        <Dumbbell className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span className="text-[11px] font-medium text-emerald-400 truncate">
                          {reviewDetail.package.name}
                        </span>
                      </div>
                    )}
                  </div>
                </div>

                {/* Trainer Profile Card */}
                <div className="bg-[#090d14] border border-white/[0.08] p-4 rounded-xl space-y-3">
                  <div className="flex items-center justify-between border-b border-white/[0.06] pb-2">
                    <div className="flex items-center gap-2 text-zinc-400 text-[11px] font-semibold uppercase tracking-wider">
                      <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
                      Assigned Trainer
                    </div>
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-amber-400/10 border border-amber-400/20 text-amber-400 rounded text-[10px] font-bold">
                      <Star className="w-3 h-3 fill-amber-400" />
                      <span>{reviewDetail.trainer.qualityScore.toFixed(1)} / 5.0</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-3">
                    {reviewDetail.trainer.avatarUrl ? (
                      <img
                        src={reviewDetail.trainer.avatarUrl}
                        alt={reviewDetail.trainer.name}
                        className="w-10 h-10 rounded-full object-cover border border-white/[0.08]"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-sm">
                        {reviewDetail.trainer.name.charAt(0)}
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-white truncate">
                        {reviewDetail.trainer.name}
                      </p>
                      <p className="text-[11px] text-zinc-400 truncate">
                        {reviewDetail.trainer.specialization || "Personal Trainer"}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-1.5 pt-1 text-xs text-zinc-400">
                    <div className="flex items-center gap-2 truncate">
                      <Phone className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span>{reviewDetail.trainer.phone || "No phone provided"}</span>
                    </div>
                    <div className="flex items-center gap-2 truncate">
                      <Mail className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                      <span className="truncate">{reviewDetail.trainer.email || "No email provided"}</span>
                    </div>
                    <div className="flex items-center gap-1.5 pt-1 text-[10px] text-zinc-500 border-t border-white/[0.04]">
                      <Award className="w-3 h-3 text-emerald-400" />
                      <span>Rolling 12-Month Quality Standard</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rating & Submission Date */}
              <div className="bg-[#090d14] border border-white/[0.08] p-4 rounded-xl flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <span className="text-xs text-zinc-400">Rating Score:</span>
                  <div className="flex items-center gap-1 text-amber-400">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star
                        key={i}
                        className={`w-4 h-4 ${
                          i < reviewDetail.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-zinc-600"
                        }`}
                      />
                    ))}
                    <span className="ml-1.5 text-xs font-bold text-white">
                      {reviewDetail.rating} / 5
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-zinc-400">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  <span>Submitted: {reviewDetail.formattedDate}</span>
                </div>
              </div>

              {/* Feedback Qualitative Comment */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
                  <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                  Member Feedback Content
                </div>
                <div className="p-4 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">
                  {reviewDetail.comment}
                </div>
              </div>

              {/* Official Trainer Response */}
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-zinc-400 text-xs font-semibold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
                  Official Trainer Response
                </div>
                {reviewDetail.hasReply && reviewDetail.replyComment ? (
                  <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-xl space-y-2">
                    <div className="flex items-center justify-between text-[11px] text-emerald-400 font-medium border-b border-emerald-500/20 pb-1.5">
                      <span>Response by {reviewDetail.trainer.name}</span>
                      {reviewDetail.replyAt && (
                        <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                          <Clock className="w-3 h-3 text-zinc-500" />
                          <span>
                            {new Date(reviewDetail.replyAt).toLocaleString("vi-VN", {
                              hour: "2-digit",
                              minute: "2-digit",
                              day: "2-digit",
                              month: "2-digit",
                              year: "numeric",
                            })}
                          </span>
                        </div>
                      )}
                    </div>
                    <p className="text-xs text-zinc-200 leading-relaxed whitespace-pre-wrap">
                      {reviewDetail.replyComment}
                    </p>
                  </div>
                ) : (
                  <div className="p-4 bg-[#090d14] border border-dashed border-zinc-800 rounded-xl text-center text-xs text-zinc-500">
                    Trainer has not posted an official response yet (Pending Reply).
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-white/[0.06] flex justify-end bg-[#111622]">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white rounded-xl text-xs font-medium cursor-pointer transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
};
