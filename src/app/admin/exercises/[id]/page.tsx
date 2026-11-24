"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/app/AuthProvider";
import {
  ArrowLeft,
  Flame,
  Edit,
  Loader2,
  Inbox,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import {
  ExerciseVideoPlayer,
  ExerciseTechnicalGuidance,
} from "@/components/shared/ExerciseComponents";

interface ExerciseDetailData {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  videoUrl: string | null;
  instruction: string | null;
  level?: string | null;
  isCustom: boolean;
  acc_id: string | null;
}

const MUSCLE_TRANSLATIONS: Record<string, string> = {
  "ngực": "Chest",
  "lưng": "Back",
  "bụng": "Abs",
  "chân": "Legs",
  "vai": "Shoulders",
  "tay trước": "Biceps",
  "tay sau": "Triceps",
};

const EQUIPMENT_TRANSLATIONS: Record<string, string> = {
  "tạ đơn": "Dumbbell",
  "tạ đòn": "Barbell",
  "máy khối": "Machine",
  "dây cáp": "Cable",
  "trọng lượng cơ thể": "Bodyweight",
};

export default function AdminExerciseDetailPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const rawId = (params?.id as string) || undefined;
  const id = rawId ? decodeURIComponent(rawId).replace(/^\$/, "") : undefined;

  const { toast } = useToast();

  // Role check: Staff cannot access exercise details
  useEffect(() => {
    if (!authLoading && user) {
      const role = (user.role || "").toUpperCase();
      const roles = (user.roles || []).map((r) => r.toUpperCase());
      const allRoles = Array.from(new Set([role, ...roles]));
      const isAllowed =
        allRoles.includes("MANAGER") ||
        allRoles.includes("ADMIN") ||
        allRoles.includes("SYSTEM_ADMIN");

      if (!isAllowed) {
        toast.error("Access Denied", "You do not have permission to view exercise details.");
        router.replace("/admin/dashboard");
      }
    }
  }, [authLoading, user, router, toast]);

  const [exercise, setExercise] = useState<ExerciseDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      if (!id) return;
      try {
        const data = await api.get(`/api/exercises/${id}`);
        if (ignore) return;
        setExercise(data);
      } catch (err: unknown) {
        if (ignore) return;
        const message =
          err instanceof Error ? err.message : "An error occurred while loading exercise data.";
        toast.error("Query Error", message);
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, [id, toast]);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Standard Exercise Library
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Exercise Details</span>
        </div>
        <div className="p-20 flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-zinc-400">Loading exercise details from system...</p>
        </div>
      </div>
    );
  }

  if (!exercise) {
    return (
      <div className="space-y-6 pb-12">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Standard Exercise Library
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Exercise Not Found</span>
        </div>
        <div className="p-16 rounded-2xl border border-white/[0.08] bg-[#111622] text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-[#090d14] border border-white/[0.08] text-zinc-500">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Exercise not found in the system library.
            </h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              This exercise may have been deleted or the link is invalid.
            </p>
          </div>
          <Link
            href="/admin/exercises"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] hover:text-white rounded-xl transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Exercise Library
          </Link>
        </div>
      </div>
    );
  }

  const exerciseLevel = exercise.level?.trim() || "Beginner";
  const displayMuscle =
    MUSCLE_TRANSLATIONS[exercise.muscle_group?.toLowerCase()] || exercise.muscle_group;
  const displayEquipment = exercise.equipment
    ? EQUIPMENT_TRANSLATIONS[exercise.equipment.toLowerCase()] || exercise.equipment
    : "No equipment required (Bodyweight)";

  return (
    <div className="space-y-6 pb-12">
      {/* Breadcrumb & Navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-white/[0.07] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
            <Link
              href="/admin/exercises"
              className="hover:text-white transition flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Standard Exercise Library
            </Link>
            <span>/</span>
            <span className="text-zinc-300 font-medium">Exercise Details</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-xl bg-white/[0.06] text-white border border-white/[0.08]">
              <Flame className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              {exercise.name}
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/admin/exercises"
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-semibold text-zinc-300 bg-[#090d14] border border-white/[0.08] rounded-xl hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Library
          </Link>
          <Link
            href={`/admin/exercises/${id}/edit`}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl shadow-xs transition active:scale-95 cursor-pointer"
          >
            <Edit className="w-3.5 h-3.5" />
            Edit Exercise
          </Link>
        </div>
      </div>

      {/* Main Grid: Video + Quick Specs */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Video Player */}
        <div className="lg:col-span-2">
          <ExerciseVideoPlayer
            videoUrl={exercise.videoUrl}
            exerciseName={exercise.name}
          />
        </div>

        {/* Quick Specs Panel */}
        <div className="p-5 rounded-2xl border border-white/[0.07] bg-[#111622] space-y-4 shadow-xl">
          <h2 className="text-sm font-semibold text-white pb-3 border-b border-white/[0.07]">
            Overview Information
          </h2>

          <div className="space-y-3.5">
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08]">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Primary Target Muscle
              </span>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-white/[0.06] text-zinc-200 border border-white/[0.08]">
                  {displayMuscle}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08]">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Required Equipment
              </span>
              <span className="mt-1 text-sm font-semibold text-zinc-200 block">
                {displayEquipment}
              </span>
            </div>

            {/* Level with 3 badges: Green / Amber / Rose */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08]">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Difficulty Level
              </span>
              <div className="mt-1.5">
                {exerciseLevel.toLowerCase().includes("mới") ||
                exerciseLevel.toLowerCase().includes("bắt đầu") ||
                exerciseLevel.toLowerCase().includes("begin") ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                    Beginner
                  </span>
                ) : exerciseLevel.toLowerCase().includes("nâng cao") ||
                  exerciseLevel.toLowerCase().includes("khó") ||
                  exerciseLevel.toLowerCase().includes("advanc") ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                    Advanced
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                    Intermediate
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Breakdown Section */}
      <div className="p-6 rounded-2xl border border-white/[0.07] bg-[#111622] space-y-4 shadow-xl">
        <div>
          <h2 className="text-base font-bold text-white tracking-tight">
            Technical Guidance & Movement Standards
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Detailed step-by-step instructions, proper breathing patterns, and safety precautions for trainers and members.
          </p>
        </div>
        <ExerciseTechnicalGuidance instruction={exercise.instruction} />
      </div>
    </div>
  );
}
