"use client";

import React from "react";
import { ProgressBar } from "@/components/customer/common";
import { cn } from "@/lib/utils";

interface CustomerProgressCellProps {
  completedSessions: number;
  totalSessions: number;
  progressPercentage: number;
  className?: string;
}

export function CustomerProgressCell({
  completedSessions,
  totalSessions,
  progressPercentage,
  className,
}: CustomerProgressCellProps) {
  const isFinished = progressPercentage >= 100 || (totalSessions > 0 && completedSessions >= totalSessions);
  const isNearlyFinished = totalSessions - completedSessions <= 3 && !isFinished && totalSessions > 0;

  return (
    <div className={cn("w-36 space-y-1.5", className)}>
      <div className="flex items-center justify-between text-xs">
        <span className="font-medium text-zinc-200">
          {completedSessions}/{totalSessions} sessions
        </span>
        <span
          className={cn(
            "text-[11px] font-semibold",
            isFinished
              ? "text-emerald-400"
              : isNearlyFinished
              ? "text-amber-400"
              : "text-zinc-400"
          )}
        >
          {progressPercentage}%
        </span>
      </div>
      <ProgressBar
        value={progressPercentage}
        className={cn(
          "h-1.5",
          isFinished && "[&>div]:bg-emerald-400",
          isNearlyFinished && "[&>div]:bg-amber-400"
        )}
      />
    </div>
  );
}
