"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function CheckInHistoryPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/profile?tab=check-in-history");
  }, [router]);

  return (
    <div className="min-h-screen bg-[#090d14] flex items-center justify-center text-zinc-400">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
        <p className="text-xs font-semibold tracking-wider uppercase text-zinc-400">
          Redirecting to Profile...
        </p>
      </div>
    </div>
  );
}
