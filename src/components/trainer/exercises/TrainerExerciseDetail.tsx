"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Loader2,
  ArrowLeft,
} from "lucide-react";
import { ButtonLink, OPage, Panel } from "@/components/ops/kit";
import { useId } from "../useId";
import { api } from "@/lib/api-client";
import { useToast } from "@/components/ToastProvider";
import {
  ExerciseVideoPlayer,
  ExerciseTechnicalGuidance,
} from "@/components/shared/ExerciseComponents";

export interface ExerciseDetailData {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  level?: string | null;
  videoUrl: string | null;
  instruction: string | null;
  isCustom: boolean;
  acc_id: string | null;
  accounts?: {
    id: string;
    email: string;
    managers?: {
      fullName: string;
      managerCode?: string;
    } | null;
    trainers?: {
      fullName: string;
    } | null;
    system_admins?: {
      fullName: string;
    } | null;
  } | null;
}

const EX = { label: "Exercise Library", to: "/trainer/exercises" };

export function TrainerExerciseDetail() {
  const id = useId();
  const { toast } = useToast();

  const [exercise, setExercise] = useState<ExerciseDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await api.get<ExerciseDetailData>(`/api/exercises/${id}`);
      setExercise(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "An error occurred while loading exercise details.";
      toast.error("Query Error", message);
    } finally {
      setIsLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

  if (isLoading) {
    return (
      <OPage area="trainer" title="Exercise Details" parent={EX}>
        <div className="p-16 flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-xs text-zinc-400">Loading exercise technical specifications...</p>
        </div>
      </OPage>
    );
  }

  if (!exercise) {
    return (
      <OPage area="trainer" title="Exercise Not Found" parent={EX}>
        <div className="p-16 rounded-xl border border-white/[0.08] bg-[#111622] text-center space-y-4">
          <p className="text-sm text-zinc-300">
            Exercise details could not be found in the system library.
          </p>
          <p className="text-xs text-zinc-500">
            The exercise may have been deleted or the link is invalid.
          </p>
          <div className="pt-2">
            <ButtonLink variant="outline" to="/trainer/exercises" className="border-white/[0.08] bg-[#090d14] text-zinc-300 rounded-lg">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back to Exercise Library
            </ButtonLink>
          </div>
        </div>
      </OPage>
    );
  }

  const exerciseLevel = exercise.level?.trim() || "Beginner";

  return (
    <OPage
      area="trainer"
      title={exercise.name}
      parent={EX}
      actions={
        <div className="flex items-center gap-2">
          <ButtonLink variant="outline" to="/trainer/exercises" className="border-white/[0.08] bg-[#090d14] text-zinc-300 rounded-lg">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Back to List
          </ButtonLink>
        </div>
      }
    >
      {/* Video CDN and Quick Specs */}
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <ExerciseVideoPlayer
            videoUrl={exercise.videoUrl}
            exerciseName={exercise.name}
          />
        </div>

        {/* Quick Specs */}
        <div className="space-y-4">
          <Panel title="Overview">
            <div className="space-y-3.5">
              <div className="p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08]">
                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider block">
                  Primary Muscle Group
                </span>
                <div className="mt-1 flex items-center gap-1.5">
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {exercise.muscle_group}
                  </span>
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08]">
                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider block">
                  Required Equipment
                </span>
                <span className="mt-1 text-sm font-semibold text-zinc-200 block">
                  {exercise.equipment || "No equipment required (Bodyweight)"}
                </span>
              </div>

              <div className="p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08]">
                <span className="text-[11px] font-medium text-zinc-400 uppercase tracking-wider block">
                  Difficulty Level
                </span>
                <div className="mt-1.5">
                  {exerciseLevel.toLowerCase().includes("mới") || exerciseLevel.toLowerCase().includes("bắt đầu") || exerciseLevel.toLowerCase().includes("begin") ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                      Beginner
                    </span>
                  ) : exerciseLevel.toLowerCase().includes("nâng cao") || exerciseLevel.toLowerCase().includes("khó") || exerciseLevel.toLowerCase().includes("advanc") ? (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                      <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                      Advanced
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                      Intermediate
                    </span>
                  )}
                </div>
              </div>
            </div>
          </Panel>
        </div>
      </div>

      {/* Technical Guidance */}
      <Panel title="Detailed Technical Guidance & Exercise Safety">
        <ExerciseTechnicalGuidance instruction={exercise.instruction} />
      </Panel>
    </OPage>
  );
}
