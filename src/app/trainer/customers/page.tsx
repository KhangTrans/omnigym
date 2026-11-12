"use client";

import { Suspense } from "react";
import { TrainerCustomers } from "@/components/trainer";

export default function TrainerCustomersPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-400">Loading clients...</div>}>
      <TrainerCustomers />
    </Suspense>
  );
}
