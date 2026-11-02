"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function TrainerRescheduleCreatePage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/trainer/calendar");
  }, [router]);

  return null;
}
