"use client";

import React, { useEffect, useState, useRef, Suspense } from "react";
import { usePathname, useSearchParams } from "next/navigation";

function ProgressBarInner() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const tricklerRef = useRef<NodeJS.Timeout | null>(null);

  const start = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (tricklerRef.current) clearInterval(tricklerRef.current);

    setIsVisible(true);
    setProgress(18);

    tricklerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 88) {
          if (tricklerRef.current) clearInterval(tricklerRef.current);
          return prev;
        }
        // Asymptotically slow down as it gets closer to 90%
        const diff = (90 - prev) * 0.18;
        return Math.min(prev + Math.max(diff, 1.5), 88);
      });
    }, 120);
  };

  const complete = () => {
    if (tricklerRef.current) clearInterval(tricklerRef.current);
    setProgress(100);

    timerRef.current = setTimeout(() => {
      setIsVisible(false);
      timerRef.current = setTimeout(() => {
        setProgress(0);
      }, 300);
    }, 220);
  };

  // Complete progress bar whenever pathname or search params change
  useEffect(() => {
    complete();
  }, [pathname, searchParams]);

  // Intercept all internal anchor clicks for instant feedback
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      try {
        // Only left clicks without modifier keys
        if (
          e.button !== 0 ||
          e.metaKey ||
          e.ctrlKey ||
          e.shiftKey ||
          e.altKey ||
          e.defaultPrevented
        ) {
          return;
        }

        // Find closest anchor tag
        const target = (e.target as HTMLElement)?.closest?.("a");
        if (!target) return;

        const href = target.getAttribute("href");
        if (!href) return;

        // Ignore external, target=_blank, download, mailto, tel, javascript, hash-only
        if (
          target.getAttribute("target") === "_blank" ||
          target.hasAttribute("download") ||
          href.startsWith("http://") ||
          href.startsWith("https://") ||
          href.startsWith("mailto:") ||
          href.startsWith("tel:") ||
          href.startsWith("javascript:") ||
          href.startsWith("#")
        ) {
          return;
        }

        // Check if it's the exact current URL (including search params)
        try {
          const targetUrl = new URL(href, window.location.href);
          const currentUrl = new URL(window.location.href);
          if (
            targetUrl.pathname === currentUrl.pathname &&
            targetUrl.search === currentUrl.search
          ) {
            return;
          }
        } catch {
          if (href === pathname) return;
        }

        start();
      } catch {
        // Safe fallback - never break global document clicks
      }
    };

    window.addEventListener("click", handleClick, { capture: true });
    return () => {
      window.removeEventListener("click", handleClick, { capture: true });
      if (timerRef.current) clearTimeout(timerRef.current);
      if (tricklerRef.current) clearInterval(tricklerRef.current);
    };
  }, [pathname]);

  if (!isVisible && progress === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="fixed top-0 left-0 right-0 z-[9999] pointer-events-none transition-opacity duration-300"
      style={{ opacity: isVisible ? 1 : 0 }}
    >
      {/* Progress Track & Gradient Glow */}
      <div
        className="h-[2.5px] bg-gradient-to-r from-emerald-500 via-teal-400 to-emerald-300 shadow-[0_0_12px_rgba(16,185,129,0.9)] transition-all ease-out"
        style={{
          width: `${progress}%`,
          transitionDuration: progress === 100 ? "200ms" : "250ms",
        }}
      />
      {/* Leading glowing spark */}
      {progress > 0 && progress < 100 && (
        <div
          className="absolute top-0 -mt-[2.5px] w-3.5 h-2 rounded-full bg-emerald-300 shadow-[0_0_10px_#34d399] transition-all ease-out"
          style={{
            left: `calc(${progress}% - 6px)`,
            transitionDuration: "250ms",
          }}
        />
      )}
    </div>
  );
}

export default function TopProgressBar() {
  return (
    <Suspense fallback={null}>
      <ProgressBarInner />
    </Suspense>
  );
}
