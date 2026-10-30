"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CheckInStatisticsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/check-in?tab=statistics");
  }, [router]);

  return (
    <div className="min-h-[400px] flex items-center justify-center text-zinc-400">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-emerald-500/40 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-xs font-medium tracking-wide text-zinc-400">Redirecting to Check-in Density tab...</p>
      </div>
    </div>
  );
}
