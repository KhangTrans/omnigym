"use client";

import React from "react";
import Link from "next/link";
import { Clock, AlertCircle, Edit3, Send, Loader2 } from "lucide-react";

interface TrainerStatusBannerProps {
  status: string;
  isResubmitting: boolean;
  onResubmit: () => void;
}

export function TrainerStatusBanner({
  status,
  isResubmitting,
  onResubmit,
}: TrainerStatusBannerProps) {
  if (status === "PENDING") {
    return (
      <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-200 backdrop-blur-md shadow-lg shadow-amber-950/20">
        <div className="flex items-start gap-3.5">
          <Clock className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="font-bold text-base text-amber-300">
              Trainer Profile Pending Administrator Approval
            </h3>
            <p className="mt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Your credentials and certifications are currently being reviewed by administrators.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (status === "REJECTED") {
    return (
      <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 p-5 text-red-200 backdrop-blur-md shadow-lg shadow-red-950/20">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base text-red-300">
                Trainer Profile Rejected - Revision & Resubmission Required
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Your profile credentials did not meet verification criteria. Please review information, update your profile, and click <strong>Resubmit Application</strong>.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap shrink-0 items-center gap-2.5">
            <Link
              href="/trainer/profile/edit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition-colors border border-zinc-700"
            >
              <Edit3 className="size-3.5" />
              Edit Personal Profile
            </Link>
            <button
              type="button"
              onClick={onResubmit}
              disabled={isResubmitting}
              className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500 transition-colors shadow-md shadow-red-600/30 disabled:opacity-50 cursor-pointer"
            >
              {isResubmitting ? (
                <Loader2 className="size-3.5 animate-spin" />
              ) : (
                <Send className="size-3.5" />
              )}
              Resubmit Application
            </button>
          </div>
        </div>
      </div>
    );
  }

  return null;
}
