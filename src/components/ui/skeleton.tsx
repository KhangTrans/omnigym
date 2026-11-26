import * as React from "react";
import { cn } from "@/lib/utils";

export function Skeleton({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div
      className={cn(
        "gym-skeleton-shimmer rounded-md border border-[#1f232b]/70",
        className
      )}
      {...props}
    />
  );
}
