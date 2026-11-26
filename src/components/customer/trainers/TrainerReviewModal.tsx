"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Star, X, Loader2, AlertCircle, CheckCircle2, MessageSquare, Edit3 } from "lucide-react";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api-client";
import { GymLoader } from "@/components/ui/gym-loader";

interface TrainerReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  trainerId: string;
  trainerName: string;
  onSuccess: (updatedOrNewReview: any) => void;
  mode?: "create" | "edit";
  reviewId?: string;
  initialData?: {
    rating?: number;
    comment?: string | null;
  } | null;
}

export default function TrainerReviewModal({
  isOpen,
  onClose,
  trainerId,
  trainerName,
  onSuccess,
  mode = "create",
  reviewId,
  initialData,
}: TrainerReviewModalProps) {
  const [rating, setRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const [comment, setComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isEditMode = mode === "edit";

  useEffect(() => {
    if (isOpen) {
      setRating(initialData?.rating || 5);
      setComment(initialData?.comment || "");
      setErrorMessage(null);
      setHoverRating(null);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (rating < 1 || rating > 5) {
      setErrorMessage("Please select a star rating (from 1 to 5 stars).");
      return;
    }

    try {
      setIsSubmitting(true);
      setErrorMessage(null);

      let res: any;
      if (isEditMode && reviewId) {
        res = await api.put<any>(`/api/trainers/${trainerId}/reviews/${reviewId}`, {
          rating,
          comment: comment.trim() || undefined,
        });
      } else {
        res = await api.post<any>(`/api/trainers/${trainerId}/reviews`, {
          rating,
          comment: comment.trim() || undefined,
        });
      }

      const data = res && "data" in res && res.data ? res.data : res;
      onSuccess(data);
      onClose();
    } catch (err: any) {
      setErrorMessage(
        err?.message ||
          (isEditMode
            ? "Unable to update review. Please try again later."
            : "Unable to submit review. Please try again later.")
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const getRatingLabel = (stars: number) => {
    switch (stars) {
      case 5:
        return "5 Stars - Excellent & Highly Recommended";
      case 4:
        return "4 Stars - Very Good & Professional";
      case 3:
        return "3 Stars - Average & Met Expectations";
      case 2:
        return "2 Stars - Below Expectations";
      case 1:
        return "1 Star - Unsatisfactory";
      default:
        return "";
    }
  };

  const currentStars = hoverRating || rating;
  const coachName = /^(?:master\s+)?coach(?:\s|$)/i.test(trainerName.trim())
    ? trainerName.trim()
    : `Coach ${trainerName.trim()}`;

  if (typeof document === "undefined") return null;

  return createPortal(
    <div className="fixed inset-0 z-[10000] flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl border border-white/10 bg-[#0e1422] p-5 sm:p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-200">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-white/[0.08]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              {isEditMode ? (
                <Edit3 className="w-5 h-5 text-emerald-400" />
              ) : (
                <Star className="w-5 h-5 fill-amber-400/20" />
              )}
            </div>
            <div>
              <h3 className="text-base font-bold text-white">
                {isEditMode ? "Edit Trainer Review" : "Review Personal Trainer"}
              </h3>
              <p className="text-xs text-zinc-400">
                {isEditMode
                  ? `Update your training feedback for ${coachName}`
                  : `Share your training experience with ${coachName}`}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Error message */}
        {errorMessage && (
          <div className="mt-4 p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 flex items-start gap-2.5 text-xs text-rose-300">
            <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
            <span>{errorMessage}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-5 space-y-5">
          {/* Star selector */}
          <div className="space-y-2 text-center bg-white/[0.02] border border-white/[0.05] p-4 rounded-xl">
            <label className="text-xs font-semibold text-zinc-300 block">
              Your Overall Rating
            </label>
            <div className="flex items-center justify-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(null)}
                  className="p-1 focus:outline-hidden transition-transform hover:scale-110"
                >
                  <Star
                    className={cn(
                      "w-7 h-7 transition-colors",
                      star <= currentStars
                        ? "text-amber-400 fill-amber-400 drop-shadow-[0_0_8px_rgba(251,191,36,0.3)]"
                        : "text-zinc-600 hover:text-zinc-500"
                    )}
                  />
                </button>
              ))}
            </div>
            <div className="text-xs font-medium text-amber-300">
              {getRatingLabel(currentStars)}
            </div>
          </div>

          {/* Comment textarea */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <label htmlFor="trainer-review-comment" className="font-semibold text-zinc-300 flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-emerald-400" />
                <span>Detailed Feedback</span>
              </label>
              <span className={cn(
                "text-[11px] font-mono",
                comment.length > 450 ? "text-amber-400" : "text-zinc-500"
              )}>
                {comment.length}/500
              </span>
            </div>
            <textarea
              id="trainer-review-comment"
              rows={4}
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Share your experience regarding trainer punctuality, enthusiasm, technique guidance, and training effectiveness..."
              className="w-full px-3.5 py-2.5 rounded-xl bg-white/[0.03] border border-white/[0.08] text-xs text-white placeholder:text-zinc-500 focus:outline-hidden focus:border-emerald-500/50 focus:ring-1 focus:ring-emerald-500/30 transition-colors resize-none"
            />
            <p className="text-[11px] text-zinc-500 italic">
              * Honest and constructive reviews will be displayed publicly on the trainer&apos;s profile.
            </p>
          </div>

          {/* Actions */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white bg-white/[0.03] border border-white/[0.07] hover:bg-white/[0.06] transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 rounded-xl text-xs font-bold text-zinc-950 bg-emerald-400 hover:bg-emerald-300 transition-colors flex items-center gap-1.5 shadow-sm shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <GymLoader size="sm" variant="plate" />
                  <span>{isEditMode ? "Saving..." : "Submitting..."}</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>{isEditMode ? "Save Changes" : "Submit Review"}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  );
}
