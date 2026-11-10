"use client";

import React from "react";

export function KnowledgeSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      {/* Featured Card Skeleton */}
      <div className="rounded-2xl border border-white/[0.08] bg-[#111622] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-12 min-h-[300px]">
          <div className="md:col-span-5 bg-white/[0.03] min-h-[200px]" />
          <div className="md:col-span-7 p-6 sm:p-8 space-y-4">
            <div className="flex gap-2">
              <div className="h-5 w-20 bg-white/[0.05] rounded-full" />
              <div className="h-5 w-16 bg-white/[0.05] rounded-full" />
            </div>
            <div className="h-7 w-3/4 bg-white/[0.05] rounded-md" />
            <div className="space-y-2">
              <div className="h-4 w-full bg-white/[0.04] rounded-md" />
              <div className="h-4 w-5/6 bg-white/[0.04] rounded-md" />
            </div>
            <div className="pt-4 border-t border-white/[0.04] flex items-center justify-between">
              <div className="h-4 w-28 bg-white/[0.05] rounded-md" />
              <div className="h-4 w-20 bg-white/[0.05] rounded-md" />
            </div>
          </div>
        </div>
      </div>

      {/* Grid Skeleton */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {[1, 2, 3, 4, 5, 6].map((i) => (
          <div
            key={i}
            className="rounded-xl border border-white/[0.08] bg-[#111622] overflow-hidden space-y-3"
          >
            <div className="aspect-video w-full bg-white/[0.03]" />
            <div className="p-4 space-y-3">
              <div className="h-3.5 w-24 bg-white/[0.04] rounded-full" />
              <div className="h-5 w-4/5 bg-white/[0.05] rounded-md" />
              <div className="h-3.5 w-full bg-white/[0.04] rounded-md" />
              <div className="pt-2 border-t border-white/[0.04] flex items-center justify-between">
                <div className="h-3.5 w-16 bg-white/[0.04] rounded-md" />
                <div className="h-3.5 w-20 bg-white/[0.04] rounded-md" />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
