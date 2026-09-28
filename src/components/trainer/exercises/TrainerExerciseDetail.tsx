"use client";

import { useState, useEffect, useCallback } from "react";
import { Loader2 } from "lucide-react";
import { ButtonLink, InfoList, OPage, Panel } from "@/components/ops/kit";
import { useId } from "../useId";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";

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
  } | null;
}

const EX = { label: "Bài tập", to: "/trainer/exercises" };

export function TrainerExerciseDetail() {
  const id = useId();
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
          <p className="text-xs text-zinc-400">Đang tải thông tin chi tiết bài tập...</p>
        </div>
      </OPage>
    );
  }

  if (!exercise) {
    return (
      <OPage area="trainer" title="Không tìm thấy bài tập" parent={EX}>
        <div className="p-12 text-center text-xs text-zinc-400">
          Bài tập này không tồn tại trong hệ thống hoặc đã được cập nhật.
        </div>
      </OPage>
    );
  }

  return (
    <OPage
      area="trainer"
      title={exercise.name}
      parent={EX}
      actions={
        exercise.isCustom ? (
          <ButtonLink to="/trainer/exercises/$id/edit" params={{ id: exercise.id }}>
            Chỉnh sửa
          </ButtonLink>
        ) : undefined
      }
    >
      <div className="grid gap-6 lg:grid-cols-3">
        {exercise.videoUrl ? (
          <div className="lg:col-span-2 rounded-2xl overflow-hidden border border-[#1a2438] bg-black aspect-video flex items-center justify-center">
            <video
              src={exercise.videoUrl}
              controls
              className="w-full h-full object-contain"
              preload="metadata"
            />
          </div>
        ) : (
          <div className="card-surface grid aspect-video place-items-center text-xs text-zinc-500 bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl lg:col-span-2 p-6 text-center">
            Bài tập này chưa được đính kèm video thị phạm trên hệ thống.
          </div>
        )}

        <Panel title="Thông tin cơ bản">
          <InfoList
            items={[
              { label: "Nhóm cơ chính", value: exercise.muscle_group },
              {
                label: "Dụng cụ",
                value: exercise.equipment || "Không yêu cầu dụng cụ",
              },
              {
                label: "Nguồn gốc",
                value: exercise.isCustom
                  ? "Bài tập tuỳ chỉnh của HLV"
                  : "Thư viện chuẩn phòng gym",
              },
              {
                label: "Người khởi tạo",
                value:
                  exercise.accounts?.managers?.fullName ||
                  exercise.accounts?.trainers?.fullName ||
                  "Hệ thống OmniGym",
              },
            ]}
          />
        </Panel>
      </div>

      <div className="grid gap-6">
        <Panel title="Hướng dẫn kỹ thuật & Lưu ý an toàn">
          <div className="text-xs text-zinc-300 leading-relaxed whitespace-pre-line p-2">
            {exercise.instruction || "Chưa có nội dung hướng dẫn chi tiết cho bài tập này."}
          </div>
        </Panel>
      </div>
    </OPage>
  );
}
