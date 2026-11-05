"use client";

import React from "react";
import useSWR from "swr";
import { Loader2 } from "lucide-react";
import { api } from "@/lib/api-client";
import { RoadmapApiResponse, RoadmapExercise, WorkoutRoadmap } from "./types";
import { RoadmapHeader } from "./RoadmapHeader";
import { RoadmapScheduleList } from "./RoadmapScheduleList";
import { RoadmapEmptyState } from "./RoadmapEmptyState";

interface RoadmapTabProps {
  onSelectExercise: (exercise: RoadmapExercise) => void;
}

export function RoadmapTab({ onSelectExercise }: RoadmapTabProps) {
  const { data: rawData, error, isLoading } = useSWR<
    RoadmapApiResponse | WorkoutRoadmap
  >("/api/workout-plans/my-roadmap", (url: string) => api.get(url));

  // Safe API data unpacking: (res?.data ?? res)
  const roadmap: WorkoutRoadmap | null = React.useMemo(() => {
    if (!rawData) return null;
    if ("data" in rawData) {
      return (rawData as RoadmapApiResponse).data;
    }
    return rawData as WorkoutRoadmap;
  }, [rawData]);

  if (isLoading) {
    return (
      <div className="w-full py-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
        <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
        <p className="text-sm font-medium">Loading your training roadmap...</p>
      </div>
    );
  }

  // EX-01: When customer has no ACTIVE roadmap -> Render Empty State
  if (error || !roadmap) {
    return <RoadmapEmptyState />;
  }

  return (
    <div className="w-full space-y-6 animate-in fade-in duration-300">
      <RoadmapHeader roadmap={roadmap} />
      <RoadmapScheduleList
        schedule={roadmap.schedule}
        onSelectExercise={onSelectExercise}
      />
    </div>
  );
}
