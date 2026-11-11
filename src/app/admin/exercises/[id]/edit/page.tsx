"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Loader2, Inbox } from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import {
  EditExerciseForm,
  type ExerciseDetailResponse,
} from "@/components/admin/exercises/EditExerciseForm";

export default function AdminExerciseEditPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const rawId = (params?.id as string) || undefined;
  const id = rawId ? decodeURIComponent(rawId).replace(/^\$/, "") : undefined;

  const { toast } = useToast();

  // Role check: Staff cannot edit exercises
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
        toast.error("Access Denied", "You do not have permission to edit exercises.");
        router.replace("/admin/dashboard");
      }
    }
  }, [authLoading, user, router, toast]);

  const [exercise, setExercise] = useState<ExerciseDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      if (!id) return;
      try {
        const data: ExerciseDetailResponse = await api.get(`/api/exercises/${id}`);
        if (!ignore) {
          setExercise(data);
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message =
            err instanceof Error
              ? err.message
              : "Unable to find exercise details to update.";
          setLoadError(message);
          toast.error("Data Loading Error", message);
        }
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
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Standard Exercise Library
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Edit Exercise</span>
        </div>
        <div className="p-20 flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-zinc-400">Loading exercise details from system...</p>
        </div>
      </div>
    );
  }

  if (loadError || !exercise) {
    return (
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Standard Exercise Library
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Exercise Not Found</span>
        </div>
        <div className="p-16 rounded-xl border border-zinc-800 bg-zinc-900/30 text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Unable to find exercise details to update.
            </h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              This exercise may have been deleted or the link is invalid.
            </p>
          </div>
          <Link
            href="/admin/exercises"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Exercise Library
          </Link>
        </div>
      </div>
    );
  }

  return <EditExerciseForm initialExercise={exercise} />;
}
