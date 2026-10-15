"use client";

import React, { useEffect, useState } from "react";
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  Clock,
  Coffee,
  Dumbbell,
  ExternalLink,
  Info,
  Pencil,
  Sparkles,
  Target,
  User,
  Video,
  X,
} from "lucide-react";

import {
  ButtonLink,
  InfoList,
  OPage,
  Panel,
  TextLink,
} from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { EmptyState, LoadingState } from "@/components/shared/states";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  ExerciseVideoPlayer,
  ExerciseTechnicalGuidance,
} from "@/components/shared/ExerciseComponents";
import { api } from "@/lib/api-client";
import { useId } from "../useId";

interface ExerciseDetail {
  id: string;
  dayOfWeek: number;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number | null;
  restSeconds?: number | null;
  exercise: {
    id: string;
    name: string;
    muscleGroup: string;
    equipment?: string | null;
    level?: string | null;
    videoUrl?: string | null;
    instruction?: string | null;
  };
}

interface LessonPlanDetailData {
  id: string;
  trainerId: string;
  planName: string;
  goal: string;
  durationWeeks: number;
  isAiGenerated: boolean;
  status: "ACTIVE" | "DRAFT" | "ARCHIVED";
  parentPlanId?: string | null;
  customer?: {
    id: string;
    fullName: string;
    customerCode: string;
    avatarUrl?: string | null;
  } | null;
  details: ExerciseDetail[];
}

const PLANS_PARENT = { label: "Danh sách giáo án", to: "/trainer/lesson-plans" };

const ALL_DAYS: Array<{ num: number; label: string }> = [
  { num: 2, label: "Thứ 2" },
  { num: 3, label: "Thứ 3" },
  { num: 4, label: "Thứ 4" },
  { num: 5, label: "Thứ 5" },
  { num: 6, label: "Thứ 6" },
  { num: 7, label: "Thứ 7" },
  { num: 8, label: "Chủ nhật" },
];

export function TrainerLessonPlanDetail() {
  const id = useId();
  const [plan, setPlan] = useState<LessonPlanDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [viewMode, setViewMode] = useState<"full_week" | "workout_only">("full_week");
  const [selectedExercise, setSelectedExercise] = useState<ExerciseDetail | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchPlanDetail() {
      if (!id) {
        setErrorMsg("Không tìm thấy mã giáo án.");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        setErrorMsg(null);
        const res = await api.get<any>(`/api/workout-plans/${id}`);

        if (isMounted) {
          if (res?.data) {
            setPlan(res.data);
          } else {
            setErrorMsg("Không nhận được dữ liệu chi tiết giáo án từ hệ thống.");
          }
        }
      } catch (err: any) {
        console.error("Lỗi khi tải chi tiết giáo án từ database:", err);
        if (isMounted) {
          setErrorMsg(
            err?.message ||
              "Không thể tải chi tiết giáo án. Vui lòng kiểm tra lại quyền truy cập hoặc kết nối mạng."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchPlanDetail();

    return () => {
      isMounted = false;
    };
  }, [id]);

  if (loading) {
    return (
      <OPage area="trainer" title="Chi tiết giáo án" parent={PLANS_PARENT}>
        <div className="py-20">
          <LoadingState />
        </div>
      </OPage>
    );
  }

  if (errorMsg || !plan) {
    return (
      <OPage area="trainer" title="Chi tiết giáo án" parent={PLANS_PARENT}>
        <div className="py-12">
          <EmptyState
            title="Không tìm thấy giáo án"
            description={
              errorMsg ||
              "Giáo án này không tồn tại hoặc bạn không có quyền truy cập vào giáo án của HLV khác."
            }
            action={
              <ButtonLink variant="outline" to="/trainer/lesson-plans">
                <ArrowLeft className="w-4 h-4 mr-1.5" />
                <span>Quay lại danh sách giáo án</span>
              </ButtonLink>
            }
          />
        </div>
      </OPage>
    );
  }

  // Nhóm các bài tập theo ngày trong tuần (dayOfWeek: 2..8)
  const groupedDays = plan.details.reduce<Record<number, ExerciseDetail[]>>(
    (acc, curr) => {
      if (!acc[curr.dayOfWeek]) {
        acc[curr.dayOfWeek] = [];
      }
      acc[curr.dayOfWeek]!.push(curr);
      return acc;
    },
    {}
  );

  const activeDayNums = Object.keys(groupedDays)
    .map(Number)
    .sort((a, b) => a - b);

  // Danh sách các ngày cần hiển thị dựa theo viewMode
  const daysToDisplay =
    viewMode === "full_week"
      ? ALL_DAYS
      : ALL_DAYS.filter((d) => (groupedDays[d.num]?.length ?? 0) > 0);

  let statusBadgeType: "active" | "draft" | "expired" = "active";
  let statusText = "Đang áp dụng";
  if (plan.status === "DRAFT") {
    statusBadgeType = "draft";
    statusText = "Bản nháp";
  } else if (plan.status === "ARCHIVED") {
    statusBadgeType = "expired";
    statusText = "Đã lưu trữ";
  }

  return (
    <OPage
      area="trainer"
      title={plan.planName}
      parent={PLANS_PARENT}
      actions={
        <div className="flex items-center gap-2">
          {plan.status !== "ARCHIVED" && (
            <ButtonLink
              variant="outline"
              to="/trainer/lesson-plans/$id/edit"
              params={{ id: plan.id }}
            >
              <Pencil className="w-3.5 h-3.5 mr-1" />
              <span>Chỉnh sửa giáo án</span>
            </ButtonLink>
          )}
          <ButtonLink to="/trainer/lesson-plans">
            <ArrowLeft className="w-3.5 h-3.5 mr-1" />
            <span>Quay lại danh sách</span>
          </ButtonLink>
        </div>
      }
    >
      {/* Khối Thông tin tổng quan */}
      <Panel title="Thông tin tổng quan giáo án">
        <InfoList
          items={[
            {
              label: "Phân loại",
              value: plan.customer ? (
                <div className="flex items-center gap-2">
                  <span className="text-xs text-zinc-400">Áp dụng cho:</span>
                  <TextLink
                    to="/trainer/customers/$id"
                    params={{ id: plan.customer.id }}
                  >
                    <span className="font-semibold text-emerald-400 hover:underline">
                      {plan.customer.fullName}
                    </span>
                  </TextLink>
                  <span className="text-xs text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded">
                    {plan.customer.customerCode}
                  </span>
                </div>
              ) : (
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                  Khung giáo án mẫu
                </span>
              ),
            },
            {
              label: "Mục tiêu rèn luyện",
              value: (
                <div className="flex items-center gap-1.5 text-zinc-200">
                  <Target className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{plan.goal}</span>
                </div>
              ),
            },
            {
              label: "Quy mô giáo án",
              value: (
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <Dumbbell className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>
                    {plan.details.length} bài tập chuyên đề
                  </span>
                </div>
              ),
            },
            {
              label: "Trạng thái giáo án",
              value: (
                <StatusBadge
                  status={statusBadgeType}
                  label={statusText}
                  className="w-32 justify-center"
                />
              ),
            },
          ]}
        />
      </Panel>

      {/* Danh sách bài tập trong giáo án */}
      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-white">
              Danh sách bài tập trong giáo án
            </h2>
            <span className="text-xs text-zinc-400 bg-zinc-800/80 px-2.5 py-0.5 rounded-full ml-1">
              {plan.details.length} bài tập
            </span>
          </div>
        </div>

        {plan.details.length === 0 ? (
          <Panel>
            <div className="py-12 text-center text-xs text-zinc-400">
              Giáo án này chưa được thiết lập bài tập chi tiết nào.
            </div>
          </Panel>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {plan.details.map((item, idx) => (
              <div
                key={item.id}
                className="rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 shadow-sm hover:border-zinc-700 transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-start justify-between gap-2 mb-2">
                    <div className="min-w-0 pr-1 flex-1">
                      <button
                        type="button"
                        onClick={() => setSelectedExercise(item)}
                        className="text-left font-bold text-white hover:text-emerald-400 transition-colors line-clamp-1 cursor-pointer"
                        title="Nhấn để xem video & hướng dẫn kỹ thuật bài tập"
                      >
                        {idx + 1}. {item.exercise.name}
                      </button>
                      <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                        <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded font-medium">
                          {item.exercise.muscleGroup}
                        </span>
                        {item.exercise.equipment ? (
                          <span className="text-[10px] text-zinc-400">
                            · {item.exercise.equipment}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setSelectedExercise(item)}
                      className="flex items-center gap-1 text-[11px] font-medium text-emerald-400 bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/20 px-2 py-1 rounded-lg transition-colors shrink-0 cursor-pointer"
                      title="Xem video & hướng dẫn chi tiết"
                    >
                      <Info className="w-3.5 h-3.5" />
                      <span>Hướng dẫn</span>
                    </button>
                  </div>
                </div>

                {/* Chi tiết thông số kỹ thuật tập luyện */}
                <div className="grid grid-cols-2 gap-2 pt-3 mt-2 border-t border-zinc-800/60 text-zinc-300 text-xs">
                  <div>
                    <span className="text-zinc-500 block text-[10px]">
                      Số hiệp & lần lặp
                    </span>
                    <span className="font-semibold text-white">
                      {item.targetSets} hiệp × {item.targetReps}
                    </span>
                  </div>

                  <div>
                    <span className="text-zinc-500 block text-[10px]">
                      Mức tạ & nghỉ
                    </span>
                    <span>
                      {item.targetWeightKg !== null &&
                      item.targetWeightKg !== undefined &&
                      item.targetWeightKg > 0
                        ? `${item.targetWeightKg} kg`
                        : "Tạ tự do"}{" "}
                      · {item.restSeconds || 60}s
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Dialog xem video thị phạm & hướng dẫn kỹ thuật bài tập */}
      <Dialog
        open={!!selectedExercise}
        onOpenChange={(open) => {
          if (!open) setSelectedExercise(null);
        }}
      >
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-zinc-950 border-zinc-800 text-white p-6 shadow-2xl">
          <DialogHeader className="border-b border-zinc-800/80 pb-4">
            <div className="flex items-start justify-between gap-4">
              <div>
                <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
                  <Dumbbell className="w-5 h-5 text-emerald-400 shrink-0" />
                  <span>{selectedExercise?.exercise.name}</span>
                </DialogTitle>
                <div className="flex items-center gap-2 mt-2 flex-wrap text-xs">
                  <span className="text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-0.5 rounded-full font-medium">
                    Nhóm cơ: {selectedExercise?.exercise.muscleGroup}
                  </span>
                  {selectedExercise?.exercise.equipment ? (
                    <span className="text-zinc-300 bg-zinc-800/80 px-2.5 py-0.5 rounded-full">
                      Dụng cụ: {selectedExercise.exercise.equipment}
                    </span>
                  ) : null}
                  {selectedExercise?.exercise.level ? (
                    <span className="text-sky-300 bg-sky-500/10 border border-sky-500/20 px-2.5 py-0.5 rounded-full">
                      Cấp độ: {selectedExercise.exercise.level}
                    </span>
                  ) : null}
                </div>
              </div>

              {selectedExercise ? (
                <TextLink
                  to="/trainer/exercises/$id"
                  params={{ id: selectedExercise.exercise.id }}
                >
                  <span
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 hover:text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 rounded-lg transition-colors cursor-pointer"
                    title="Xem trang chi tiết bài tập đầy đủ"
                  >
                    <ExternalLink className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Trang bài tập</span>
                  </span>
                </TextLink>
              ) : null}
            </div>

            {/* Thông số áp dụng trong giáo án này */}
            {selectedExercise ? (
              <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2 p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-300">
                <div>
                  <span className="text-[10px] text-zinc-500 block">Số hiệp (Sets)</span>
                  <span className="font-semibold text-white">{selectedExercise.targetSets} hiệp</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">Số lần lặp (Reps)</span>
                  <span className="font-semibold text-white">{selectedExercise.targetReps}</span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">Mức tạ mục tiêu</span>
                  <span className="font-semibold text-white">
                    {selectedExercise.targetWeightKg !== null &&
                    selectedExercise.targetWeightKg !== undefined &&
                    selectedExercise.targetWeightKg > 0
                      ? `${selectedExercise.targetWeightKg} kg`
                      : "Tạ tự do"}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-zinc-500 block">Thời gian nghỉ</span>
                  <span className="font-semibold text-white">{selectedExercise.restSeconds || 60} giây</span>
                </div>
              </div>
            ) : null}
          </DialogHeader>

          <div className="mt-4 space-y-6">
            {/* 1. Video thị phạm chuyển động */}
            <div>
              <div className="flex items-center gap-2 mb-2">
                <Video className="w-4 h-4 text-emerald-400" />
                <h4 className="text-sm font-semibold text-zinc-200">
                  Video thị phạm động tác
                </h4>
              </div>
              <ExerciseVideoPlayer
                videoUrl={selectedExercise?.exercise.videoUrl}
                exerciseName={selectedExercise?.exercise.name || "Bài tập"}
              />
            </div>

            {/* 2. Hướng dẫn kỹ thuật chuyển động chuyên sâu */}
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Info className="w-4 h-4 text-emerald-400" />
                <h4 className="text-sm font-semibold text-zinc-200">
                  Hướng dẫn kỹ thuật & Lưu ý an toàn
                </h4>
              </div>
              <ExerciseTechnicalGuidance
                instruction={selectedExercise?.exercise.instruction}
              />
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </OPage>
  );
}
