"use client";

import React from "react";
import { ShieldCheck, Loader2, Send, ChevronLeft } from "lucide-react";

interface TermsAndSubmitSectionProps {
  agreeTerms: boolean;
  setAgreeTerms: (val: boolean) => void;
  loading: boolean;
  isUploadingAny: boolean;
  onBack?: () => void;
}

export function TermsAndSubmitSection({
  agreeTerms,
  setAgreeTerms,
  loading,
  isUploadingAny,
  onBack,
}: TermsAndSubmitSectionProps) {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
      <label className="flex items-start gap-2.5 sm:gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={agreeTerms}
          onChange={(e) => setAgreeTerms(e.target.checked)}
          className="mt-1 w-4 h-4 shrink-0 rounded border-zinc-700 bg-zinc-950 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-zinc-900"
        />
        <span className="text-xs text-zinc-300 leading-relaxed select-none">
          I certify that all personal information, ID documents, and fitness certifications provided above are accurate and truthful. I agree to allow OmniGym Management to verify these credentials and contact me via registered email/phone.
        </span>
      </label>

      <div className="mt-5 sm:mt-6 pt-4 border-t border-zinc-800 space-y-4">
        <p className="text-xs text-zinc-400 flex items-start sm:items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Your personal information and identity documents are strictly confidential under OmniGym recruitment policy.
          </span>
        </p>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
          {onBack ? (
            <button
              type="button"
              onClick={onBack}
              className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs sm:text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" /> Back to Step 3
            </button>
          ) : (
            <div />
          )}

          <button
            type="submit"
            disabled={loading || isUploadingAny}
            className="w-full sm:w-auto px-8 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-sm shadow-md shadow-emerald-600/20 flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer ml-auto"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <Send className="w-4 h-4 shrink-0" />
                <span>Submit Application</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}