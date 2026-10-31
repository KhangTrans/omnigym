"use client";

import React from "react";
import { CreditCard, ZoomIn, AlertCircle } from "lucide-react";
import { Panel } from "@/components/ops/kit";
import { TrainerProfileData } from "./types";

interface TrainerIdentityPanelProps {
  data: TrainerProfileData;
  onOpenLightbox: (url: string, title: string) => void;
}

export function TrainerIdentityPanel({
  data,
  onOpenLightbox,
}: TrainerIdentityPanelProps) {
  return (
    <Panel
      title={
        <span className="flex items-center gap-2">
          <CreditCard className="size-4 text-primary" />
          Citizen Identity Card (National ID)
        </span>
      }
    >
      <div className="space-y-4">
        <div>
          <span className="text-xs text-zinc-400">Citizen ID Number:</span>
          <p className="mt-0.5 font-mono text-sm font-bold text-white tracking-wider">
            {data.identityNumber || (
              <span className="text-amber-400 font-sans text-xs italic">
                ID number not updated
              </span>
            )}
          </p>
        </div>

        {/* Front & Back Photos */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-400">
              Front side:
            </span>
            {data.identityCardFront ? (
              <div
                onClick={() =>
                  onOpenLightbox(
                    data.identityCardFront!,
                    "Citizen ID Front Photo"
                  )
                }
                className="group relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 cursor-pointer transition-all hover:border-primary/50"
              >
                <img
                  src={data.identityCardFront}
                  alt="Citizen ID Front"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="size-5 text-white" />
                </div>
              </div>
            ) : (
              <div className="flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border border-dashed border-red-500/40 bg-red-500/5 p-2 text-center text-[11px] text-red-400">
                <AlertCircle className="size-4 mb-1 text-red-400" />
                <span>Front missing</span>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <span className="text-[11px] font-medium text-zinc-400">
              Back side:
            </span>
            {data.identityCardBack ? (
              <div
                onClick={() =>
                  onOpenLightbox(
                    data.identityCardBack!,
                    "Citizen ID Back Photo"
                  )
                }
                className="group relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 cursor-pointer transition-all hover:border-primary/50"
              >
                <img
                  src={data.identityCardBack}
                  alt="Citizen ID Back"
                  className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                  <ZoomIn className="size-5 text-white" />
                </div>
              </div>
            ) : (
              <div className="flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border border-dashed border-red-500/40 bg-red-500/5 p-2 text-center text-[11px] text-red-400">
                <AlertCircle className="size-4 mb-1 text-red-400" />
                <span>Back missing</span>
              </div>
            )}
          </div>
        </div>

        {(!data.identityCardFront || !data.identityCardBack) && (
          <div className="rounded-lg bg-red-500/10 border border-red-500/25 p-2.5 text-xs text-red-300 flex items-center gap-2">
            <AlertCircle className="size-4 shrink-0 text-red-400" />
            <span>
              Please upload both front and back photos of your Citizen ID for review.
            </span>
          </div>
        )}
      </div>
    </Panel>
  );
}
