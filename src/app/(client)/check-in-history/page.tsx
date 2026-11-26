"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { GymLoader } from "@/components/ui/gym-loader";

export default function CheckInHistoryPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/profile?tab=check-in-history");
  }, [router]);

  return <GymLoader fullScreen size="lg" label="Redirecting to Profile..." />;
}
