"use client";

import React from "react";
import Link from "next/link";
import { AssignedTrainerInfo } from "./types";
import { UserCheck, MessageSquare, ArrowRight, Sparkles, Phone } from "lucide-react";

interface AssignedTrainerCardProps {
  trainer: AssignedTrainerInfo | null;
}

export function AssignedTrainerCard({ trainer }: AssignedTrainerCardProps) {
  if (!trainer) {
    return (
      <div className="bg-gradient-to-br from-[#111622] to-[#141b2a] border border-white/[0.08] rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-start gap-3.5 max-w-xl">
          <span className="grid size-11 place-items-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
            <Sparkles className="size-5" />
          </span>
          <div className="space-y-1">
            <h4 className="text-sm font-semibold text-white">
              Accelerate Your Fitness Journey With a Personal Coach
            </h4>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Pair with an OmniGym certified trainer for 1-on-1 private coaching, scientific nutrition plans, and regular professional InBody body composition audits.
            </p>
          </div>
        </div>

        <Link
          href="/trainers"
          className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-medium text-xs shadow-md shadow-emerald-600/20 transition-all shrink-0"
        >
          <span>Find a Trainer</span>
          <ArrowRight className="size-3.5" />
        </Link>
      </div>
    );
  }

  return (
    <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
      <div className="flex items-center gap-3.5">
        <div className="relative size-12 rounded-full overflow-hidden bg-zinc-800 border border-zinc-700/80 shrink-0">
          {trainer.avatarUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={trainer.avatarUrl}
              alt={trainer.fullName}
              className="size-full object-cover"
            />
          ) : (
            <div className="size-full flex items-center justify-center text-zinc-400 font-semibold text-sm">
              {trainer.fullName.slice(0, 2).toUpperCase()}
            </div>
          )}
          <span className="absolute bottom-0 right-0 size-3 rounded-full bg-emerald-500 border-2 border-[#111622]" />
        </div>

        <div className="space-y-0.5">
          <div className="flex items-center gap-2">
            <h4 className="text-sm font-semibold text-white">
              {trainer.fullName}
            </h4>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <UserCheck className="size-3" />
              <span>Dedicated PT</span>
            </span>
          </div>

          <p className="text-xs text-zinc-400">
            {trainer.packageName || "Personal Coaching Package"}
          </p>

          {trainer.phone && (
            <p className="text-[11px] text-zinc-500 flex items-center gap-1 pt-0.5">
              <Phone className="size-3 text-zinc-400" />
              <span>{trainer.phone}</span>
            </p>
          )}
        </div>
      </div>

      <div className="flex items-center gap-2.5 w-full sm:w-auto">
        <Link
          href="/messages"
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-3.5 py-2 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-medium border border-zinc-700/60 transition-colors"
        >
          <MessageSquare className="size-3.5 text-emerald-400" />
          <span>Message Coach</span>
        </Link>
      </div>
    </div>
  );
}
