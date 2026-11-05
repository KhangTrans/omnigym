"use client";

import React from "react";
import { SlidersHorizontal, Pencil, Undo2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface PlanReviewToolbarProps {
  totalModifications: number;
  onResetToAiOriginal: () => void;
  onOpenEditPlanModal: () => void;
}

export function PlanReviewToolbar({
  totalModifications,
  onResetToAiOriginal,
  onOpenEditPlanModal,
}: PlanReviewToolbarProps) {
  return (
    <div className="card-surface p-4 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
      {/* Modification Status Badges */}
      <div className="flex items-center gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <SlidersHorizontal className="size-3.5" />
          Trainer Review Mode
        </span>
        {totalModifications > 0 ? (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
            <Pencil className="size-3" />
            Manually modified {totalModifications} detail{totalModifications > 1 ? "s" : ""}
          </span>
        ) : (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-800 text-zinc-300">
            Original AI Recommendation
          </span>
        )}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 w-full sm:w-auto justify-end sm:justify-start">
        {totalModifications > 0 && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={onResetToAiOriginal}
            className="flex-1 sm:flex-initial text-xs text-zinc-400 hover:text-white cursor-pointer h-9 sm:h-8 active:scale-95"
          >
            <Undo2 className="mr-1.5 size-3.5" />
            Revert to AI
          </Button>
        )}
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={onOpenEditPlanModal}
          className="flex-1 sm:flex-initial text-xs border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white cursor-pointer h-9 sm:h-8 active:scale-95"
        >
          <Pencil className="mr-1.5 size-3.5 text-emerald-400" />
          Edit Plan Details
        </Button>
      </div>
    </div>
  );
}
