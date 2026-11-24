"use client";

import React from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Compass,
  Dumbbell,
  Flame,
  Home,
  Package,
  Users,
} from "lucide-react";

const RECOVERY_ZONES = [
  {
    href: "/workout",
    label: "Workout Split",
    description: "Resume active sets & routines",
    icon: Flame,
  },
  {
    href: "/exercises",
    label: "Exercise Library",
    description: "Browse movements & form cues",
    icon: Dumbbell,
  },
  {
    href: "/trainers",
    label: "Coaches",
    description: "Book or message your PT",
    icon: Users,
  },
  {
    href: "/packages",
    label: "Memberships",
    description: "View active passes & tiers",
    icon: Package,
  },
] as const;

export default function NotFound() {
  const router = useRouter();

  return (
    <main className="relative flex min-h-dvh flex-col items-center justify-center overflow-hidden bg-[#0b0d11] px-4 py-12 text-[#ededef] sm:px-6">
      {/* Subtle radial spotlight behind the barbell centerpiece */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/3 left-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#10b981]/[0.06] blur-3xl"
      />

      <div className="relative z-10 flex w-full max-w-2xl flex-col items-center text-center animate-page-enter">
        {/* Calibrated Barbell 404 Lockup */}
        <div className="mb-8 flex flex-col items-center">
          <div
            aria-hidden="true"
            className="mb-4 flex items-center justify-center gap-3 sm:gap-5 select-none"
          >
            {/* Left Barbell Sleeve & Plates */}
            <svg
              width="76"
              height="64"
              viewBox="0 0 76 64"
              fill="none"
              className="hidden sm:block text-[#2e3440]"
            >
              <rect x="0" y="28" width="76" height="8" rx="2" fill="#1f232b" />
              <rect
                x="18"
                y="12"
                width="10"
                height="40"
                rx="3"
                fill="#171b22"
                stroke="#2e3440"
                strokeWidth="1.5"
              />
              <rect
                x="32"
                y="6"
                width="14"
                height="52"
                rx="3"
                fill="#12151b"
                stroke="#10b981"
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />
              <rect x="50" y="22" width="8" height="20" rx="2" fill="#2e3440" />
            </svg>

            {/* 4 - Olympic Plate (0) - 4 */}
            <div className="flex items-center gap-2 sm:gap-3">
              <span className="font-mono text-6xl font-bold tracking-tight text-[#ededef] tabular-nums sm:text-7xl">
                4
              </span>

              <svg
                width="76"
                height="76"
                viewBox="0 0 76 76"
                fill="none"
                className="h-16 w-16 sm:h-[76px] sm:w-[76px]"
              >
                {/* Outer calibrated bumper plate */}
                <circle
                  cx="38"
                  cy="38"
                  r="35"
                  fill="#12151b"
                  stroke="#2e3440"
                  strokeWidth="2"
                />
                {/* Emerald competition stripe */}
                <circle
                  cx="38"
                  cy="38"
                  r="27"
                  stroke="#10b981"
                  strokeWidth="2.5"
                  strokeDasharray="12 6"
                  strokeLinecap="round"
                />
                {/* Inner hub */}
                <circle
                  cx="38"
                  cy="38"
                  r="13"
                  fill="#171b22"
                  stroke="#2e3440"
                  strokeWidth="1.5"
                />
                {/* Barbell sleeve hole */}
                <circle cx="38" cy="38" r="5" fill="#0b0d11" stroke="#10b981" strokeWidth="1.5" />
              </svg>

              <span className="font-mono text-6xl font-bold tracking-tight text-[#ededef] tabular-nums sm:text-7xl">
                4
              </span>
            </div>

            {/* Right Barbell Sleeve & Plates */}
            <svg
              width="76"
              height="64"
              viewBox="0 0 76 64"
              fill="none"
              className="hidden sm:block text-[#2e3440]"
            >
              <rect x="0" y="28" width="76" height="8" rx="2" fill="#1f232b" />
              <rect x="18" y="22" width="8" height="20" rx="2" fill="#2e3440" />
              <rect
                x="30"
                y="6"
                width="14"
                height="52"
                rx="3"
                fill="#12151b"
                stroke="#10b981"
                strokeOpacity="0.55"
                strokeWidth="1.5"
              />
              <rect
                x="48"
                y="12"
                width="10"
                height="40"
                rx="3"
                fill="#171b22"
                stroke="#2e3440"
                strokeWidth="1.5"
              />
            </svg>
          </div>

          {/* Telemetry status pill */}
          <div className="inline-flex items-center gap-2 rounded-full border border-[#1f232b] bg-[#12151b] px-3.5 py-1.5 font-mono text-xs text-[#8a919e] tabular-nums">
            <span className="h-2 w-2 rounded-full bg-[#f59e0b]" />
            <span>ERR 404</span>
            <span className="text-[#2e3440]">|</span>
            <span>0 REPS FOUND</span>
          </div>
        </div>

        {/* Main Heading */}
        <h1 className="text-3xl font-bold tracking-tight text-[#ededef] sm:text-4xl">
          Off the training floor.
        </h1>

        <p className="mt-3 max-w-lg text-sm leading-relaxed text-[#8a919e] sm:text-base">
          This route isn&apos;t on today&apos;s split. The page may have been
          moved, retired, or the link has a typo—re-rack and head back to your
          main floor.
        </p>

        {/* Primary & Secondary Actions */}
        <div className="mt-8 flex w-full flex-col items-center justify-center gap-3 sm:w-auto sm:flex-row">
          <Link
            href="/"
            className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[#10b981] px-5 py-2.5 text-sm font-semibold text-[#0b0d11] transition-colors hover:bg-[#34d399] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0d11] sm:w-auto"
          >
            <Home className="h-4 w-4" aria-hidden="true" />
            <span>Back to Gym Floor</span>
          </Link>

          <button
            type="button"
            onClick={() => router.back()}
            className="inline-flex min-h-[44px] w-full cursor-pointer items-center justify-center gap-2 rounded-lg border border-[#2e3440] bg-[#171b22] px-5 py-2.5 text-sm font-medium text-[#ededef] transition-colors hover:bg-[#1f242e] active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981] focus-visible:ring-offset-2 focus-visible:ring-offset-[#0b0d11] sm:w-auto"
          >
            <ArrowLeft className="h-4 w-4 text-[#8a919e]" aria-hidden="true" />
            <span>Previous Station</span>
          </button>
        </div>

        {/* Quick Recovery Zones */}
        <section
          aria-label="Quick navigation"
          className="mt-10 w-full rounded-xl border border-[#1f232b] bg-[#12151b] p-4 text-left sm:p-5"
        >
          <div className="mb-3 flex items-center gap-2 text-xs font-medium text-[#8a919e]">
            <Compass className="h-3.5 w-3.5 text-[#10b981]" aria-hidden="true" />
            <span>Jump to an active zone</span>
          </div>

          <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
            {RECOVERY_ZONES.map((zone) => {
              const Icon = zone.icon;
              return (
                <Link
                  key={zone.href}
                  href={zone.href}
                  className="group flex min-h-[52px] items-center gap-3 rounded-lg border border-[#1f232b] bg-[#171b22] px-3.5 py-2.5 transition-colors hover:border-[#2e3440] hover:bg-[#1c212b] active:scale-[0.99] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#10b981]"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-[#12151b] text-[#10b981] transition-colors group-hover:bg-[#10b981]/10">
                    <Icon className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-semibold text-[#ededef]">
                      {zone.label}
                    </div>
                    <div className="truncate text-xs text-[#8a919e]">
                      {zone.description}
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}
