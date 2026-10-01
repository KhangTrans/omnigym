"use client";

import { useState, useEffect, useCallback } from "react";
import {
  Loader2,
  ArrowLeft,
  Edit,
} from "lucide-react";
import { ButtonLink, OPage, Panel } from "@/components/ops/kit";
import { useId } from "../useId";
import { useAuth } from "@/app/AuthProvider";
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

const EX = { label: "Danh sách bài tập", to: "/trainer/exercises" };

export function TrainerExerciseDetail() {
  const id = useId();
  const { user, getAccessToken } = useAuth();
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
        throw new Error("Không thể tải thông tin chi tiết bài tập.");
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
      <OPage area="trainer" title="Chi tiết bài tập" parent={EX}>
        <div className="p-16 flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-xs text-zinc-400">Đang tải thông tin kỹ thuật bài tập...</p>
        </div>
      </OPage>
    );
  }

  if (!exercise) {
    return (
      <OPage area="trainer" title="Không tìm thấy bài tập" parent={EX}>
        <div className="p-16 rounded-2xl border border-zinc-800 bg-[#0c1424]/40 text-center space-y-4">
          <p className="text-sm text-zinc-300">
            Không tìm thấy thông tin bài tập trong kho dữ liệu hệ thống.
          </p>
          <p className="text-xs text-zinc-500">
            Bài tập có thể đã bị xóa hoặc đường dẫn truy cập không chính xác.
          </p>
          <div className="pt-2">
            <ButtonLink variant="outline" to="/trainer/exercises">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Quay lại danh sách bài tập
            </ButtonLink>
          </div>
        </div>
      </OPage>
    );
  }

  // Quyền chỉnh sửa: Chỉ hiển thị nếu bài tập là tùy chỉnh (isCustom = true) và do chính Trainer đó khởi tạo
  const canEdit =
    exercise.isCustom &&
    (user ? String(user.id) === String(exercise.acc_id) : true);

  const exerciseLevel = exercise.level?.trim() || "Mới bắt đầu";

  return (
    <OPage
      area="trainer"
      title={exercise.name}
      parent={EX}
      actions={
        <div className="flex items-center gap-2">
          <ButtonLink variant="outline" to="/trainer/exercises">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Quay lại danh sách
          </ButtonLink>
          {canEdit && (
            <ButtonLink to="/trainer/exercises/$id/edit" params={{ id: exercise.id }}>
              <Edit className="w-3.5 h-3.5 mr-1" />
              Chỉnh sửa bài tập
            </ButtonLink>
          )}
        </div>
      }
    >
      {/* Khối hiển thị Video CDN và Thông tin nhanh */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* 1. Trình phát Video CDN Cloudinary / YouTube với xử lý lỗi EX-02 */}
        <div className="lg:col-span-2">
          <ExerciseVideoPlayer
            videoUrl={exercise.videoUrl}
            exerciseName={exercise.name}
          />
        </div>

        {/* 2. Bảng thông tin kỹ thuật cơ bản (Quick Specs) */}
        <div className="space-y-4">
          <Panel title="Thông tin tổng quan">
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
          </Panel>
        </div>
      </div>

      {/* Khối hướng dẫn kỹ thuật chuyên sâu (Setup, Nhịp thở, Lỗi sai thường gặp) */}
      <Panel title="Hướng dẫn kỹ thuật chuyên sâu & An toàn tập luyện">
        <ExerciseTechnicalGuidance instruction={exercise.instruction} />
      </Panel>
    </OPage>
  );
}
