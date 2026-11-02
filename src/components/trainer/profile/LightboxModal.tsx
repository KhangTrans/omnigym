"use client";

import React from "react";
import { X, ExternalLink } from "lucide-react";
import { LightboxImageData } from "./types";

interface LightboxModalProps {
  image: LightboxImageData | null;
  onClose: () => void;
}

export function LightboxModal({ image, onClose }: LightboxModalProps) {
  if (!image) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-4 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
          <h3 className="font-bold text-sm text-zinc-200">{image.title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
          >
            <X className="size-5" />
          </button>
        </div>
        <div className="mt-4 flex items-center justify-center max-h-[75vh] overflow-auto rounded-xl bg-black/60 p-2">
          <img
            src={image.url}
            alt={image.title}
            className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
          />
        </div>
        <div className="mt-3 flex justify-end">
          <a
            href={image.url}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
          >
            <ExternalLink className="size-3.5" />
            Open original image in new tab
          </a>
        </div>
      </div>
    </div>
  );
}
