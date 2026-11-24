"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import { Star, CheckCircle2, X, AlertCircle, Edit3 } from "lucide-react";

export interface ReviewInitialData {
  id?: string;
  rating?: number;
  comment?: string;
  editCount?: number;
  maxEditsAllowed?: number;
  remainingEdits?: number;
}

interface ReviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitReview: (reviewData: { rating: number; comment?: string }) => Promise<{ success: boolean; error?: string }>;
  initialData?: ReviewInitialData | null;
  mode?: "create" | "edit";
}

export default function ReviewModal({
  isOpen,
  onClose,
  onSubmitReview,
  initialData,
  mode = "create",
}: ReviewModalProps) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setRating(initialData?.rating || 5);
      setComment(initialData?.comment || "");
      setErrorMessage(null);
      setIsSuccess(false);
    }
  }, [isOpen, initialData]);

  if (!isOpen || typeof document === "undefined") return null;

  const isEditMode = mode === "edit";
  const currentEditCount = initialData?.editCount ?? 0;
  const remaining = initialData?.remainingEdits ?? Math.max(0, 2 - currentEditCount);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);
    setIsSubmitting(true);

    try {
      const res = await onSubmitReview({ rating, comment });
      if (res.success) {
        setIsSuccess(true);
        setTimeout(() => {
          setIsSuccess(false);
          onClose();
          setComment("");
          setRating(5);
        }, 1500);
      } else {
        setErrorMessage(res.error || "Failed to submit review. Please try again.");
      }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Connection error occurred. Please try again.";
      setErrorMessage(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl w-full max-w-lg overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
        <div className="p-5 md:p-6 border-b border-white/[0.08] flex justify-between items-center bg-[#111622]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center font-semibold">
              {isEditMode ? <Edit3 className="w-4 h-4 text-emerald-400" /> : <Star className="w-4 h-4 fill-amber-400" />}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-semibold text-base text-white">
                  {isEditMode ? "Edit Gym Review" : "Write a Gym Review"}
                </h3>

              </div>
              <p className="text-xs text-zinc-400">
                {isEditMode
                  ? "Update your feedback on facility quality and services"
                  : "Share your training experience at OmniGym"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 md:p-6">
          {isSuccess ? (
            <div className="py-8 text-center space-y-3 animate-fade-in">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-semibold text-white">
                {isEditMode ? "Review Updated Successfully!" : "Thank You for Your Review!"}
              </h4>
              <p className="text-xs text-zinc-400">
                {isEditMode
                  ? "Your updated review has been saved and applied to the facility rating."
                  : "Your review has been successfully submitted."}
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">


              {errorMessage && (
                <div className="p-3 bg-rose-500/10 border border-rose-500/20 rounded-lg text-rose-400 flex items-center gap-2 text-xs">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <div className="space-y-1.5">
                <label className="font-medium text-zinc-400">Satisfaction Rating</label>
                <div className="flex gap-2 p-2.5 bg-[#090d14] rounded-lg border border-white/[0.08] justify-center">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setRating(star)}
                      className={`p-1 rounded-lg transition-transform cursor-pointer ${
                        rating >= star ? "text-amber-400 scale-105" : "text-zinc-600"
                      }`}
                    >
                      <Star className="w-5 h-5 fill-current stroke-none" />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-zinc-400">Detailed Feedback</label>
                <textarea
                  rows={4}
                  placeholder="Share your workout experience, facility quality, or service feedback..."
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  maxLength={1000}
                  className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-white/25"
                />
                <div className="flex justify-end text-[10px] text-zinc-500">
                  {comment.length}/1000 characters
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={isSubmitting}
                  className="px-4 py-2 bg-[#090d14] border border-white/[0.08] text-zinc-300 font-medium rounded-lg cursor-pointer hover:bg-white/[0.06] hover:text-white transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-lg shadow-xs transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting
                    ? isEditMode
                      ? "Saving..."
                      : "Submitting..."
                    : isEditMode
                    ? "Save Changes"
                    : "Submit Review"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>,
    document.body
  );
}
