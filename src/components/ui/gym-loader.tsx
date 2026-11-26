import * as React from "react";
import { cn } from "@/lib/utils";

export interface GymLoaderProps {
  /** Visual size preset */
  size?: "sm" | "md" | "lg";
  /** Gym-themed geometric indicator style */
  variant?: "barbell" | "plate" | "bars";
  /** Optional status label shown below (or beside for inline) */
  label?: string;
  /** Optional secondary caption */
  sublabel?: string;
  /** Centers inside a full-viewport obsidian canvas */
  fullScreen?: boolean;
  /** Render inline (horizontal) instead of stacked */
  inline?: boolean;
  className?: string;
}

function OlympicPlateGraphic({ size }: { size: "sm" | "md" | "lg" }) {
  const dims =
    size === "lg"
      ? "w-14 h-14"
      : size === "sm"
        ? "w-4 h-4"
        : "w-10 h-10";

  if (size === "sm") {
    return (
      <svg
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={cn(dims, "animate-gym-plate shrink-0")}
        aria-hidden="true"
      >
        <circle
          cx="16"
          cy="16"
          r="13"
          stroke="currentColor"
          strokeOpacity="0.25"
          strokeWidth="3"
        />
        <path
          d="M16 3 A13 13 0 0 1 29 16"
          stroke="currentColor"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <circle
          cx="16"
          cy="16"
          r="4.5"
          stroke="currentColor"
          strokeOpacity="0.65"
          strokeWidth="1.5"
        />
      </svg>
    );
  }

  return (
    <div
      className={cn(
        "relative flex items-center justify-center",
        size === "lg" && "drop-shadow-[0_0_16px_rgba(16,185,129,0.2)]"
      )}
    >
      <svg
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={dims}
        aria-hidden="true"
      >
        {/* Outer orbital track */}
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke="#1f232b"
          strokeWidth="2.5"
        />

        {/* Orbiting Emerald Tension Arc */}
        <circle
          cx="32"
          cy="32"
          r="28"
          stroke="#10b981"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeDasharray="176"
          strokeDashoffset="120"
          className="animate-gym-arc"
        />

        {/* Rotating Machined Olympic Bumper Plate */}
        <g className="animate-gym-plate origin-center" style={{ transformOrigin: "32px 32px" }}>
          {/* Plate body */}
          <circle
            cx="32"
            cy="32"
            r="22"
            fill="#12151b"
            stroke="#2e3440"
            strokeWidth="1.75"
          />

          {/* Inner calibrated rim */}
          <circle
            cx="32"
            cy="32"
            r="17.5"
            stroke="#1f232b"
            strokeWidth="1"
          />

          {/* 4 Competition Plate Grip Cutouts */}
          <path
            d="M25.5 16.5 A16.5 16.5 0 0 1 38.5 16.5"
            stroke="#0b0d11"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M47.5 25.5 A16.5 16.5 0 0 1 47.5 38.5"
            stroke="#0b0d11"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M38.5 47.5 A16.5 16.5 0 0 1 25.5 47.5"
            stroke="#0b0d11"
            strokeWidth="3.5"
            strokeLinecap="round"
          />
          <path
            d="M16.5 38.5 A16.5 16.5 0 0 1 16.5 25.5"
            stroke="#0b0d11"
            strokeWidth="3.5"
            strokeLinecap="round"
          />

          {/* Subtle Emerald Calibration Dots */}
          <circle cx="32" cy="12.5" r="1.2" fill="#10b981" />
          <circle cx="32" cy="51.5" r="1.2" fill="#10b981" fillOpacity="0.55" />

          {/* Steel Olympic Collar / Hub */}
          <circle
            cx="32"
            cy="32"
            r="7"
            fill="#171b22"
            stroke="#8a919e"
            strokeWidth="1.75"
          />
          <circle
            cx="32"
            cy="32"
            r="2.6"
            fill="#10b981"
          />
        </g>
      </svg>
    </div>
  );
}

function RepBarsGraphic({ size }: { size: "sm" | "md" | "lg" }) {
  const heightClass =
    size === "lg" ? "h-8" : size === "sm" ? "h-4" : "h-6";
  const barWidth =
    size === "lg" ? "w-1.5" : size === "sm" ? "w-[3px]" : "w-1";

  return (
    <div
      className={cn("flex items-end gap-1", heightClass)}
      aria-hidden="true"
    >
      {[0, 140, 280, 420].map((delay, idx) => (
        <span
          key={idx}
          className={cn(
            barWidth,
            "h-full rounded-full animate-gym-rep",
            idx % 2 === 0 ? "bg-emerald-500" : "bg-cyan-400"
          )}
          style={{ animationDelay: `${delay}ms` }}
        />
      ))}
    </div>
  );
}

export function GymLoader({
  size = "md",
  variant = "barbell",
  label,
  sublabel,
  fullScreen = false,
  inline = false,
  className,
}: GymLoaderProps) {
  const graphic =
    variant === "bars" ? (
      <RepBarsGraphic size={size} />
    ) : (
      <OlympicPlateGraphic size={size} />
    );

  const content = (
    <div
      role="status"
      aria-live="polite"
      aria-label={label || "Loading"}
      className={cn(
        "flex items-center justify-center",
        inline ? "flex-row gap-2.5" : "flex-col gap-3 text-center",
        className
      )}
    >
      {graphic}

      {(label || sublabel) && (
        <div className={cn("flex flex-col", inline ? "items-start" : "items-center gap-1")}>
          {label && (
            <p
              className={cn(
                "font-mono tracking-wider text-zinc-300",
                size === "sm" ? "text-xs" : "text-xs uppercase"
              )}
            >
              {label}
            </p>
          )}
          {sublabel && (
            <p className="text-xs text-zinc-400">{sublabel}</p>
          )}
        </div>
      )}
    </div>
  );

  if (fullScreen) {
    return (
      <div className="min-h-screen bg-[#0b0d11] flex items-center justify-center px-4 text-zinc-400">
        {content}
      </div>
    );
  }

  return content;
}
