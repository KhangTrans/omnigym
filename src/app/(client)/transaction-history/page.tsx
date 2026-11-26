"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { GymLoader } from "@/components/ui/gym-loader";

export default function PurchaseHistoryPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/profile?tab=transactions");
  }, [router]);

  return <GymLoader fullScreen size="lg" label="Redirecting to Profile..." />;
}
