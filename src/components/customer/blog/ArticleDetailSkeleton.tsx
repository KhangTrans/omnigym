import React from "react";

export function ArticleDetailSkeleton() {
  return (
    <div className="space-y-8 animate-pulse text-zinc-300 max-w-3xl mx-auto pb-16">
      {/* Back button skeleton */}
      <div className="h-4 w-36 bg-zinc-800 rounded-md" />

      {/* Meta Bar skeleton (Category & Date) */}
      <div className="flex items-center gap-3 pb-4 border-b border-white/[0.08]">
        <div className="h-5 w-20 bg-zinc-800 rounded-full" />
        <div className="h-4 w-28 bg-zinc-800 rounded-md" />
      </div>

      {/* Main Container skeleton */}
      <div className="p-6 sm:p-8 rounded-2xl bg-[#111622] border border-white/[0.07] space-y-6">
        {/* Title skeleton */}
        <div className="space-y-3">
          <div className="h-8 w-4/5 bg-zinc-800 rounded-lg" />
          <div className="h-8 w-2/3 bg-zinc-800 rounded-lg" />
        </div>

        {/* Lead summary skeleton */}
        <div className="h-16 w-full bg-zinc-800/50 rounded-lg" />

        {/* Cover image skeleton */}
        <div className="w-full aspect-video rounded-xl bg-zinc-800/70" />

        {/* Content lines skeleton */}
        <div className="space-y-3 pt-4">
          <div className="h-4 w-full bg-zinc-800 rounded-md" />
          <div className="h-4 w-full bg-zinc-800 rounded-md" />
          <div className="h-4 w-5/6 bg-zinc-800 rounded-md" />
          <div className="h-4 w-4/6 bg-zinc-800 rounded-md" />
        </div>
      </div>
    </div>
  );
}
