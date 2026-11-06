"use client";

import React, { useState } from "react";
import { ChevronDown, ChevronUp } from "lucide-react";
import { cn } from "@/lib/utils";

interface ExpandableTextProps {
  text?: string | null;
  maxLength?: number;
  maxLines?: number;
  clampClass?: string;
  className?: string;
  buttonClassName?: string;
}

export function ExpandableText({
  text,
  maxLength = 180,
  maxLines = 3,
  clampClass = "line-clamp-3",
  className = "text-zinc-300 leading-relaxed text-xs",
  buttonClassName = "text-emerald-400 hover:text-emerald-300",
}: ExpandableTextProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!text) return null;

  const shouldTruncate =
    text.length > maxLength || text.split("\n").length > maxLines;

  if (!shouldTruncate) {
    return <p className={cn(className, "whitespace-pre-line")}>{text}</p>;
  }

  return (
    <div>
      <p
        className={cn(
          className,
          "whitespace-pre-line",
          !isExpanded && clampClass
        )}
      >
        {text}
      </p>
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className={cn(
          "mt-1 text-[11px] font-semibold transition-colors cursor-pointer inline-flex items-center gap-0.5 select-none",
          buttonClassName
        )}
      >
        <span>{isExpanded ? "Show less" : "Show more"}</span>
        {isExpanded ? (
          <ChevronUp className="w-3 h-3" />
        ) : (
          <ChevronDown className="w-3 h-3" />
        )}
      </button>
    </div>
  );
}
