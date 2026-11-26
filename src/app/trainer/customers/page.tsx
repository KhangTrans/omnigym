"use client";

import { Suspense } from "react";
import { TrainerCustomers } from "@/components/trainer";
import { GymLoader } from "@/components/ui/gym-loader";

export default function TrainerCustomersPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh] flex items-center justify-center p-8">
          <GymLoader size="lg" label="Loading clients..." />
        </div>
      }
    >
      <TrainerCustomers />
    </Suspense>
  );
}
