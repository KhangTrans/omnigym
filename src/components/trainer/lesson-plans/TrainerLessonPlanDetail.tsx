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
    videoUrl?: string | null;
  };
}

interface LessonPlanDetailData {
  id: string;
  trainerId: string;
  planName: string;
  goal: string;
  durationWeeks: number;
  version: number;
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
  const [activeVideo, setActiveVideo] = useState<{ name: string; url: string } | null>(null);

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
          <LoadingState message="Đang tải nội dung chi tiết giáo án từ cơ sở dữ liệu..." />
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
              label: "Học viên chỉ định",
              value: plan.customer ? (
                <div className="flex items-center gap-2">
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
                <span className="text-zinc-400 italic">
                  Khung mẫu chung (Chưa gán học viên cụ thể)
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
              label: "Thời lượng giáo án",
              value: (
                <div className="flex items-center gap-1.5 text-zinc-300">
                  <Calendar className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                  <span>
                    {plan.durationWeeks} tuần · {activeDayNums.length} buổi tập/tuần
                  </span>
                </div>
              ),
            },
            {
              label: "Phiên bản giáo án",
              value: (
                <span className="font-mono text-zinc-300 font-semibold bg-zinc-800/60 px-2 py-0.5 rounded">
                  v{plan.version}
                </span>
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

      {/* Danh sách các buổi tập và bài tập theo từng buổi */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            <Dumbbell className="w-4 h-4 text-emerald-400" />
            <h2 className="text-base font-semibold text-white">
              Khung tập luyện các buổi trong tuần
            </h2>
            <span className="text-xs text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded-full ml-1">
              Tổng cộng {plan.details.length} bài tập
            </span>
          </div>

          {/* Nút chuyển đổi chế độ xem tuần */}
          <div className="inline-flex items-center rounded-lg border border-zinc-800 bg-zinc-900/60 p-1 text-xs">
            <button
              type="button"
              onClick={() => setViewMode("full_week")}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                viewMode === "full_week"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Lịch tuần đầy đủ (7 ngày)
            </button>
            <button
              type="button"
              onClick={() => setViewMode("workout_only")}
              className={`px-3 py-1 rounded-md font-medium transition-colors ${
                viewMode === "workout_only"
                  ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                  : "text-zinc-400 hover:text-white"
              }`}
            >
              Chỉ các ngày tập ({activeDayNums.length} buổi)
            </button>
          </div>
        </div>

        {plan.details.length === 0 ? (
          <Panel>
            <div className="py-12 text-center text-xs text-zinc-400">
              Giáo án này chưa được thiết lập bài tập chi tiết nào.
            </div>
          </Panel>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {daysToDisplay.map((dayObj) => {
              const dayItems = groupedDays[dayObj.num] || [];
              const isWorkoutDay = dayItems.length > 0;

              // Trích xuất danh sách các nhóm cơ tập trong ngày này
              const targetMuscles = Array.from(
                new Set(dayItems.map((i) => i.exercise.muscleGroup).filter(Boolean))
              );

              if (!isWorkoutDay) {
                // Thẻ Ngày nghỉ ngơi (Rest Day)
                return (
                  <div
                    key={dayObj.num}
                    className="flex flex-col justify-between rounded-2xl border border-zinc-800/60 bg-zinc-900/20 p-4 transition-colors hover:border-zinc-700/60"
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-zinc-800/50 pb-2.5 mb-3">
                        <span className="font-bold text-zinc-300 text-sm">
                          {dayObj.label}
                        </span>
                        <span className="inline-flex items-center gap-1 text-[11px] text-amber-400/90 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                          <Coffee className="w-3 h-3" />
                          <span>Nghỉ ngơi</span>
                        </span>
                      </div>

                      <div className="py-6 flex flex-col items-center justify-center text-center gap-2">
                        <Sparkles className="w-7 h-7 text-zinc-600" />
                        <p className="text-xs font-semibold text-zinc-400">
                          Ngày phục hồi cơ bắp (Rest Day)
                        </p>
                        <p className="text-[11px] text-zinc-500 max-w-[200px]">
                          Thư giãn, nạp đủ dinh dưỡng và nghỉ ngơi để sợi cơ hồi phục và phát triển.
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-zinc-800/40 text-[10px] text-zinc-600 text-center">
                      Không có bài tập
                    </div>
                  </div>
                );
              }

              // Thẻ Ngày tập luyện (Workout Day)
              return (
                <div
                  key={dayObj.num}
                  className="flex flex-col rounded-2xl border border-zinc-800 bg-zinc-900/50 p-4 shadow-sm hover:border-zinc-700 transition-colors"
                >
                  <div className="flex items-start justify-between border-b border-zinc-800/80 pb-2.5 mb-3">
                    <div>
                      <span className="font-bold text-white text-sm block">
                        {dayObj.label}
                      </span>
                      {targetMuscles.length > 0 ? (
                        <span className="text-[10px] text-zinc-400">
                          Nhóm cơ: {targetMuscles.join(", ")}
                        </span>
                      ) : null}
                    </div>

                    <span className="text-[11px] font-medium text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full shrink-0">
                      {dayItems.length} bài tập
                    </span>
                  </div>

                  <ol className="space-y-2.5 flex-1">
                    {dayItems.map((item, idx) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3 text-xs hover:border-zinc-700 transition-colors"
                      >
                        <div className="flex items-start justify-between gap-2 mb-2">
                          <div className="min-w-0 pr-1">
                            <TextLink
                              to="/trainer/exercises/$id"
                              params={{ id: item.exercise.id }}
                            >
                              <span className="font-bold text-white hover:text-emerald-400 transition-colors line-clamp-1">
                                {idx + 1}. {item.exercise.name}
                              </span>
                            </TextLink>
                            <div className="flex items-center gap-1.5 mt-0.5 flex-wrap">
                              <span className="text-[10px] text-emerald-400 bg-emerald-500/10 px-1.5 py-0.2 rounded">
                                {item.exercise.muscleGroup}
                              </span>
                              {item.exercise.equipment ? (
                                <span className="text-[10px] text-zinc-400">
                                  · {item.exercise.equipment}
                                </span>
                              ) : null}
                            </div>
                          </div>

                          {item.exercise.videoUrl ? (
                            <button
                              type="button"
                              onClick={() =>
                                setActiveVideo({
                                  name: item.exercise.name,
                                  url: item.exercise.videoUrl!,
                                })
                              }
                              className="text-zinc-400 hover:text-emerald-400 p-1 rounded hover:bg-zinc-800/60 transition-colors shrink-0"
                              title="Xem video thị phạm bài tập"
                            >
                              <Video className="w-3.5 h-3.5" />
                            </button>
                          ) : null}
                        </div>

                        {/* Chi tiết thông số kỹ thuật tập luyện */}
                        <div className="grid grid-cols-2 gap-1.5 pt-2 border-t border-zinc-800/60 text-zinc-300">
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
                              Mức tạ & thời gian nghỉ
                            </span>
                            <span>
                              {item.targetWeightKg !== null &&
                              item.targetWeightKg !== undefined &&
                              item.targetWeightKg > 0
                                ? `${item.targetWeightKg} kg`
                                : "Tạ tự do"}{" "}
                              · Nghỉ {item.restSeconds || 60}s
                            </span>
                          </div>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Dialog xem video thị phạm bài tập */}
      <Dialog
        open={!!activeVideo}
        onOpenChange={(open) => {
          if (!open) setActiveVideo(null);
        }}
      >
        <DialogContent className="max-w-2xl bg-zinc-900 border-zinc-800 text-white p-6">
          <DialogHeader>
            <DialogTitle className="text-base font-bold flex items-center gap-2">
              <Video className="w-4 h-4 text-emerald-400" />
              <span>Video thị phạm: {activeVideo?.name}</span>
            </DialogTitle>
          </DialogHeader>

          <div className="mt-4 aspect-video rounded-xl overflow-hidden bg-black flex items-center justify-center border border-zinc-800">
            {activeVideo?.url ? (
              <video
                src={activeVideo.url}
                controls
                autoPlay
                className="w-full h-full object-contain"
              >
                Trình duyệt của bạn không hỗ trợ phát video HTML5.
              </video>
            ) : (
              <div className="text-xs text-zinc-400">
                Chưa có video thị phạm cho bài tập này.
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </OPage>
  );
}
