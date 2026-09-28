"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Flame,
  Edit,
  CheckCircle2,
  Video,
  Layers,
  Dumbbell,
  User,
  Loader2,
  Inbox,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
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

export default function AdminExerciseDetailPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || undefined;
  const id = rawId ? decodeURIComponent(rawId).replace(/^\$/, "") : undefined;

  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  const [exercise, setExercise] = useState<ExerciseDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDetail = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const token = await getAccessToken();
      const res = await fetch(`/api/exercises/${id}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
      });

      if (!res.ok) {
        throw new Error("Không tìm thấy thông tin bài tập trong kho dữ liệu hệ thống.");
      }

      const data = await res.json();
      setExercise(data);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu bài tập.";
      toast.error("Lỗi truy xuất", message);
    } finally {
      setIsLoading(false);
    }
  }, [id, getAccessToken, toast]);

  useEffect(() => {
    fetchDetail();
  }, [fetchDetail]);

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
        <div className="p-16 rounded-xl border border-zinc-800 bg-zinc-900/30 text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500">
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
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại kho bài tập
          </Link>
        </div>
      </div>
    );
  }

  const creatorName =
    exercise.accounts?.managers?.fullName ||
    exercise.accounts?.trainers?.fullName ||
    exercise.accounts?.system_admins?.fullName ||
    (exercise.isCustom ? "Huấn luyện viên cá nhân" : "Hệ thống OmniGym");

  return (
    <div className="space-y-6 pb-12">
      {/* Breadcrumb & Navigation */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800/80 pb-6">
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
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Quay lại kho bài tập
          </Link>
          <button
            onClick={() => {
              toast.info(
                "Chức năng chỉnh sửa",
                "Chức năng cập nhật bài tập đang được chuyển tiếp tới màn hình quản lý."
              );
            }}
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg shadow-lg shadow-emerald-500/20 transition active:scale-95"
          >
            <Edit className="w-3.5 h-3.5" />
            Chỉnh Sửa Bài Tập
          </button>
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
        <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-900/40 space-y-4">
          <h2 className="text-sm font-semibold text-white pb-3 border-b border-zinc-800/80">
            Thông tin tổng quan
          </h2>

          <div className="space-y-3.5">
            <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Nhóm cơ tác động chính
              </span>
              <div className="mt-1 flex items-center gap-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  {exercise.muscle_group}
                </span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Thiết bị / Dụng cụ yêu cầu
              </span>
              <span className="mt-1 text-sm font-semibold text-zinc-200 block">
                {exercise.equipment || "Không yêu cầu dụng cụ (Trọng lượng cơ thể)"}
              </span>
            </div>

            <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Phân loại bài tập
              </span>
              <div className="mt-1">
                {exercise.isCustom ? (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    Bài tập tùy chỉnh HLV
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <CheckCircle2 className="w-3 h-3" />
                    Thư viện chuẩn phòng gym
                  </span>
                )}
              </div>
            </div>

            <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Khởi tạo bởi
              </span>
              <span className="mt-1 text-xs text-zinc-300 font-medium block">
                {creatorName}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Technical Breakdown Section */}
      <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-900/30 space-y-4">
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
