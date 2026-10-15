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

export default function AdminExerciseDetailPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const params = useParams();
  const rawId = (params?.id as string) || undefined;
  const id = rawId ? decodeURIComponent(rawId).replace(/^\$/, "") : undefined;

  const { toast } = useToast();

  // Kiểm tra quyền truy cập bài tập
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
        toast.error("Từ chối truy cập", "Bạn không có quyền xem chi tiết bài tập.");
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
          err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu bài tập.";
        toast.error("Lỗi truy xuất", message);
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
            Kho bài tập chuẩn
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Chi tiết bài tập</span>
        </div>
        <div className="p-20 flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-zinc-400">Đang truy xuất thông tin bài tập từ hệ thống...</p>
        </div>
      </div>
    );
  }

  if (!exercise) {
    return (
      <div className="space-y-6 pb-12">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Kho bài tập chuẩn
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Không tìm thấy bài tập</span>
        </div>
        <div className="p-16 rounded-xl border border-[#1a2438] bg-[#0c1424]/40 text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-[#121c32] border border-[#1a2438] text-zinc-500">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Không tìm thấy thông tin bài tập trong kho dữ liệu hệ thống.
            </h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Bài tập này có thể đã bị xóa hoặc đường dẫn liên kết không chính xác.
            </p>
          </div>
          <Link
            href="/admin/exercises"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-[#121c32] border border-[#1a2b4b] hover:bg-[#1a2b4b] hover:text-white rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại kho bài tập
          </Link>
        </div>
      </div>
    );
  }

  const exerciseLevel = exercise.level?.trim() || "Mới bắt đầu";

  return (
    <div className="space-y-6 pb-12">
      {/* Breadcrumb & Navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-[#1a2438] pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs text-zinc-400 mb-2">
            <Link
              href="/admin/exercises"
              className="hover:text-emerald-400 transition flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Kho bài tập chuẩn
            </Link>
            <span>/</span>
            <span className="text-zinc-300 font-medium">Chi tiết bài tập</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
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
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-300 bg-[#121c32] border border-[#1a2b4b] rounded-lg hover:bg-[#1a2b4b] hover:text-white transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Quay lại kho bài tập
          </Link>
          <Link
            href={`/admin/exercises/${id}/edit`}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg shadow-lg shadow-emerald-500/20 transition active:scale-95"
          >
            <Edit className="w-3.5 h-3.5" />
            Chỉnh Sửa Bài Tập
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
        <div className="p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 space-y-4 shadow-xl">
          <h2 className="text-sm font-semibold text-white pb-3 border-b border-[#1a2438]">
            Thông tin tổng quan
          </h2>

          <div className="space-y-3.5">
            <div className="p-3.5 rounded-xl bg-[#121c32]/50 border border-[#1a2438]">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Nhóm cơ tác động chính
              </span>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {exercise.muscle_group}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-[#121c32]/50 border border-[#1a2438]">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Thiết bị / Dụng cụ yêu cầu
              </span>
              <span className="mt-1 text-sm font-semibold text-zinc-200 block">
                {exercise.equipment || "Không yêu cầu dụng cụ (Trọng lượng cơ thể)"}
              </span>
            </div>

            {/* Mức độ vận động với 3 màu Xanh lá / Vàng / Đỏ */}
            <div className="p-3.5 rounded-xl bg-[#121c32]/50 border border-[#1a2438]">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Mức độ
              </span>
              <div className="mt-1.5">
                {exerciseLevel.toLowerCase().includes("mới") || exerciseLevel.toLowerCase().includes("bắt đầu") ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                    Mới bắt đầu
                  </span>
                ) : exerciseLevel.toLowerCase().includes("nâng cao") || exerciseLevel.toLowerCase().includes("khó") ? (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
                    Nâng cao
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <span className="w-2 h-2 rounded-full bg-amber-400 animate-pulse" />
                    Trung bình
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Breakdown Section */}
      <div className="p-6 rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 space-y-4 shadow-xl">
        <div>
          <h2 className="text-base font-bold text-white tracking-tight">
            Hướng dẫn kỹ thuật chuyên sâu & Tiêu chuẩn vận động
          </h2>
          <p className="text-xs text-zinc-400 mt-0.5">
            Cung cấp hướng dẫn chi tiết từng bước chuyển động, nhịp thở chuẩn và lưu ý an toàn cho HLV và học viên.
          </p>
        </div>
        <ExerciseTechnicalGuidance instruction={exercise.instruction} />
      </div>
    </div>
  );
}

