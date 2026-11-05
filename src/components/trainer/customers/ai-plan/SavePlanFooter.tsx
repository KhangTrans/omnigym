"use client";

import React from "react";
import { RotateCcw, Save, CheckCircle2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface SavePlanFooterProps {
  loading: boolean;
  saving: boolean;
  onRegenerate: () => void;
  onSavePlan: (activateImmediately: boolean) => void;
}

export function SavePlanFooter({
  loading,
  saving,
  onRegenerate,
  onSavePlan,
}: SavePlanFooterProps) {
  return (
    <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-white/[0.08] mt-2">
      <div className="flex items-center gap-2 order-2 sm:order-1 flex-wrap">
        <Button
          variant="outline"
          onClick={onRegenerate}
          disabled={loading || saving}
          className="flex-1 sm:flex-none text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0 active:scale-[0.98]"
        >
          <RotateCcw className="mr-1.5 size-3.5 shrink-0" />
          Regenerate AI
        </Button>

        <Button
          variant="outline"
          onClick={() => onSavePlan(false)}
          disabled={loading || saving}
          className="flex-1 sm:flex-none text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0 active:scale-[0.98]"
        >
          {saving ? (
            <Loader2 className="mr-1.5 size-3.5 animate-spin" />
          ) : (
            <Save className="mr-1.5 size-3.5 shrink-0" />
          )}
          Save Draft
        </Button>
      </div>

      <Button
        onClick={() => onSavePlan(true)}
        disabled={loading || saving}
        className="order-1 sm:order-2 w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 font-bold sm:font-semibold text-zinc-950 text-xs shadow-xs rounded-lg cursor-pointer h-11 sm:h-9 whitespace-nowrap shrink-0 px-4 active:scale-[0.98]"
      >
        {saving ? (
          <>
            <Loader2 className="mr-1.5 size-4 animate-spin" />
            Saving &amp; Activating...
          </>
        ) : (
          <>
            <CheckCircle2 className="mr-1.5 size-4 shrink-0" />
            <span>Save &amp; Activate Plan for Client</span>
          </>
        )}
      </Button>
    </div>
  );
}
