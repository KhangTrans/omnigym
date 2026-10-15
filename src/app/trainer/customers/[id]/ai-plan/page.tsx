"use client";

import React, { useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { TrainerCustomerAiPlan } from "@/components/trainer";

export default function TrainerCustomerAiPlanPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || "";

  useEffect(() => {
    if (rawId.startsWith("$")) {
      const cleanId = rawId.replace(/^\$/, "");
      router.replace(`/trainer/customers/${cleanId}/ai-plan`);
    }
  }, [rawId, router]);

  return <TrainerCustomerAiPlan />;
}
