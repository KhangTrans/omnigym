"use client";

import React, { useState } from "react";
import { Image as ImageIcon, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface BlogImagePreviewProps {
  url?: string;
  className?: string;
}

export function BlogImagePreview({ url, className }: BlogImagePreviewProps) {
  const [hasError, setHasError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  if (!url || !url.trim()) {
    return (
      <div
        className={cn(
          "w-full aspect-video rounded-xl bg-zinc-900/60 border border-dashed border-zinc-800 flex flex-col items-center justify-center text-zinc-500 p-4 text-center",
          className
        )}
      >
        <ImageIcon className="w-8 h-8 mb-2 stroke-1 text-zinc-600" />
        <span className="text-xs font-medium">Cover Image Preview</span>
        <span className="text-[11px] text-zinc-600 mt-0.5">
          Provide a valid HTTPS image URL to see a live visual card
        </span>
      </div>
    );
  }

  return (
    <div
      className={cn(
        "relative w-full aspect-video rounded-xl overflow-hidden bg-zinc-950 border border-zinc-800",
        className
      )}
    >
      {hasError ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center p-4 text-center bg-zinc-900/80">
          <AlertCircle className="w-7 h-7 text-amber-400 mb-1.5" />
          <span className="text-xs font-semibold text-zinc-300">
            Image Failed to Load
          </span>
          <span className="text-[11px] text-zinc-500 mt-0.5">
            Check the image link or CORS permissions
          </span>
        </div>
      ) : (
        /* eslint-disable-next-line @next/next/no-img-element */
        <img
          src={url}
          alt="Blog cover preview"
          className={cn(
            "w-full h-full object-cover transition-opacity duration-300",
            isLoading ? "opacity-0" : "opacity-100"
          )}
          onLoad={() => setIsLoading(false)}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
        />
      )}
    </div>
  );
}
