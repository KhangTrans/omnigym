"use client";

import { Suspense } from "react";
import { TrainerCalendar } from "@/components/trainer";

export default function TrainerCalendarPage() {
  return (
    <Suspense fallback={<div className="p-8 text-zinc-400">Loading calendar...</div>}>
      <TrainerCalendar />
    </Suspense>
  );
}
