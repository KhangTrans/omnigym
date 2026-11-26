"use client";

import { Suspense } from "react";
import { TrainerCalendar } from "@/components/trainer";
import { GymLoader } from "@/components/ui/gym-loader";

export default function TrainerCalendarPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[50vh] flex items-center justify-center p-8">
          <GymLoader size="lg" label="Loading calendar..." />
        </div>
      }
    >
      <TrainerCalendar />
    </Suspense>
  );
}
