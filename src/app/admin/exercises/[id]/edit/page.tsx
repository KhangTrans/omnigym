"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft, Loader2, Inbox } from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import {
  EditExerciseForm,
  type ExerciseDetailResponse,
} from "../../components/EditExerciseForm";

export default function AdminExerciseEditPage() {
  const params = useParams();
  const rawId = (params?.id as string) || undefined;
  const id = rawId ? decodeURIComponent(rawId).replace(/^\$/, "") : undefined;

  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  const [exercise, setExercise] = useState<ExerciseDetailResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      if (!id) return;
      try {
        const token = await getAccessToken();
        const res = await fetch(`/api/exercises/${id}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!res.ok) {
          throw new Error("Không tìm thấy thông tin bài tập cần cập nhật.");
        }

        const data: ExerciseDetailResponse = await res.json();
        if (!ignore) {
          setExercise(data);
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message =
            err instanceof Error
              ? err.message
              : "Không tìm thấy thông tin bài tập cần cập nhật.";
          setLoadError(message);
          toast.error("Lỗi tải dữ liệu", message);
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
  }, [id, getAccessToken, toast]);

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Kho bài tập chuẩn
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Chỉnh sửa bài tập</span>
        </div>
        <div className="p-20 flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-zinc-400">Đang truy xuất thông tin bài tập từ hệ thống...</p>
        </div>
      </div>
    );
  }

  if (loadError || !exercise) {
    return (
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Kho bài tập chuẩn
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Không tìm thấy bài tập</span>
        </div>
        <div className="p-16 rounded-xl border border-zinc-800 bg-zinc-900/30 text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Không tìm thấy thông tin bài tập cần cập nhật.
            </h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Bài tập này có thể đã bị xóa hoặc đường dẫn liên kết không chính xác.
            </p>
          </div>
          <Link
            href="/admin/exercises"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại kho bài tập
          </Link>
        </div>
      </div>
    );
  }

  return <EditExerciseForm initialExercise={exercise} />;
}
