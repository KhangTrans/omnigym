"use client";

import { Suspense } from "react";
import { TrainerChat } from "@/components/trainer";
import { GymLoader } from "@/components/ui/gym-loader";

export default function TrainerChatPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[60vh] flex items-center justify-center">
          <GymLoader size="md" />
        </div>
      }
    >
      <TrainerChat />
    </Suspense>
  );
}
