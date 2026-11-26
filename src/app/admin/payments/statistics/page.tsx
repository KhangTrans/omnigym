"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { GymLoader } from "@/components/ui/gym-loader";

export default function PaymentStatisticsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/payments?tab=statistics");
  }, [router]);

  return (
    <div className="min-h-[400px] flex items-center justify-center text-zinc-400">
      <GymLoader size="lg" label="Redirecting to Revenue & Cash Flow Reports..." />
    </div>
  );
}
