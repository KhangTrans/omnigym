"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { GymLoader } from "@/components/ui/gym-loader";

export default function CheckInStatisticsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/check-in?tab=statistics");
  }, [router]);

  return (
    <div className="min-h-[400px] flex items-center justify-center text-zinc-400">
      <GymLoader size="lg" label="Redirecting to Check-in Density tab..." />
    </div>
  );
}
