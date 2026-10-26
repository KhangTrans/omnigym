"use client";

import { useEffect, useState } from "react";
import {
  ArrowLeft,
  Dumbbell,
  FileText,
  Info,
  Layers,
  Pencil,
  Repeat,
  Target,
  Timer,
  Video,
  Weight,
} from "lucide-react";

import {
  ButtonLink,
  OPage,
  Panel,
} from "@/components/ops/kit";
import { EmptyState, LoadingState } from "@/components/shared/states";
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

interface SetDetailItem {
  set: number;
  reps: string;
  weight?: number | null;
}

interface ExerciseDetail {
  id: string;
  dayOfWeek: number;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number | null;
  restSeconds?: number | null;
  setDetails?: SetDetailItem[] | null;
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

function formatRestTime(seconds?: number | null): string {
  if (!seconds || seconds <= 0) return "1 phút";
  if (seconds < 60) return `${seconds}s`;
  const minutes = seconds / 60;
  if (Number.isInteger(minutes)) {
    return `${minutes} phút`;
  }
  return `${Number(minutes.toFixed(1))} phút`;
}

function getWeightSummary(item: ExerciseDetail): string {
  if (Array.isArray(item.setDetails) && item.setDetails.length > 0) {
    const weights = item.setDetails
      .map((s) => s.weight)
      .filter((w): w is number => w !== undefined && w !== null && w > 0);
    if (weights.length === 0) return "Tạ tự do";
    const minW = Math.min(...weights);
    const maxW = Math.max(...weights);
    return minW === maxW ? `${minW} kg` : `${minW} - ${maxW} kg`;
  }
  if (
    item.targetWeightKg !== null &&
    item.targetWeightKg !== undefined &&
    item.targetWeightKg > 0
  ) {
    return `${item.targetWeightKg} kg`;
  }
  return "Tạ tự do";
}

function getRepsSummary(item: ExerciseDetail): string {
  if (Array.isArray(item.setDetails) && item.setDetails.length > 0) {
    const allReps = item.setDetails.map((s) => s.reps.trim()).filter(Boolean);
    const uniqueReps = Array.from(new Set(allReps));
    if (uniqueReps.length === 1) return uniqueReps[0]!;

    // Nếu reps khác nhau (vd: "12", "10", "8" hoặc "10-12")
    const numericReps = allReps.flatMap((r) => {
      const parts = r
        .split("-")
        .map((p) => parseFloat(p.trim()))
        .filter((n) => !isNaN(n));
      return parts;
    });

    if (numericReps.length > 0) {
      const minR = Math.min(...numericReps);
      const maxR = Math.max(...numericReps);
      return minR === maxR ? `${minR}` : `${minR} - ${maxR}`;
    }
    return uniqueReps.join(", ");
  }
  return item.targetReps || "10-12";
}

export function TrainerLessonPlanDetail() {
  const id = useId();
  const [plan, setPlan] = useState<LessonPlanDetailData | null>(null);
  const [loading, setLoading] = useState(true);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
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
        const res = await api.get<{ data?: LessonPlanDetailData }>(`/api/workout-plans/${id}`);

        if (isMounted) {
          if (res?.data) {
            setPlan(res.data);
          } else {
            setErrorMsg("Không nhận được dữ liệu chi tiết giáo án từ hệ thống.");
          }
        }
      } catch (err: unknown) {
        console.error("Lỗi khi tải chi tiết giáo án từ database:", err);
        if (isMounted) {
          const message = err instanceof Error ? err.message : "Không thể tải chi tiết giáo án. Vui lòng kiểm tra lại quyền truy cập hoặc kết nối mạng.";
          setErrorMsg(message);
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
      <Panel title="Thông tin giáo án">
        <div className="grid gap-3.5 sm:grid-cols-2">
          {/* Tên giáo án */}
          <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-4 flex items-center gap-3.5 hover:border-zinc-700/80 transition-all shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Tên giáo án
              </span>
              <p className="text-sm font-bold text-white mt-0.5 truncate" title={plan.planName}>
                {plan.planName}
              </p>
            </div>
          </div>

          {/* Mục tiêu rèn luyện */}
          <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-4 flex items-center gap-3.5 hover:border-zinc-700/80 transition-all shadow-sm">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
              <Target className="w-5 h-5 text-emerald-400" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                Mục tiêu rèn luyện
              </span>
              <p className="text-sm font-bold text-white mt-0.5 truncate" title={plan.goal}>
                {plan.goal}
              </p>
            </div>
          </div>
        </div>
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

                {/* Thông số tập luyện tóm tắt gọn gàng trên thẻ bên ngoài */}
                <div className="grid grid-cols-2 gap-2 pt-3 mt-2 border-t border-zinc-800/60 text-zinc-300 text-xs">
                  <div>
                    <span className="text-zinc-500 block text-[10px]">
                      Số hiệp & lần lặp
                    </span>
                    <span className="font-semibold text-white">
                      {item.targetSets} hiệp × {getRepsSummary(item)}
                    </span>
                  </div>

                  <div>
                    <span className="text-zinc-500 block text-[10px]">
                      Mức tạ & nghỉ
                    </span>
                    <span className="truncate block" title={getWeightSummary(item)}>
                      {getWeightSummary(item)} · {formatRestTime(item.restSeconds)}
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
        <DialogContent
          className="w-[95vw] max-w-6xl max-h-[90vh] !flex !flex-col !overflow-hidden bg-zinc-950 border-zinc-800 text-white p-5 sm:p-6 shadow-2xl"
        >
          <DialogHeader className="shrink-0 pb-3.5 pr-12 border-b border-zinc-800/80">
            <div>
              <DialogTitle className="text-xl font-bold text-white flex items-center gap-2.5">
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
          </DialogHeader>

          {/* Vùng thân nội dung cuộn mượt mà, thanh cuộn nằm gọn bên dưới Header không đè nút đóng */}
          <div
            style={{ colorScheme: "dark" }}
            className="flex-1 min-h-0 overflow-y-auto mt-4 pr-2 scrollbar-thin scrollbar-thumb-zinc-700 scrollbar-track-zinc-900/60"
          >
            <div className="grid grid-cols-1 lg:grid-cols-[1.25fr_1fr] gap-6 items-start pb-4">
            {/* Cột trái: Video thị phạm & Thông số bài tập (Căn chuẩn cùng chiều ngang) */}
            <div className="flex flex-col space-y-3 min-w-0">
              <div className="flex items-center gap-2">
                <Video className="w-4 h-4 text-emerald-400" />
                <h4 className="text-sm font-semibold text-zinc-200">
                  Video thị phạm động tác
                </h4>
              </div>

              <div className="w-full max-w-140 mx-auto space-y-3">
                <ExerciseVideoPlayer
                  videoUrl={selectedExercise?.exercise.videoUrl}
                  exerciseName={selectedExercise?.exercise.name || "Bài tập"}
                />

                {/* Thông số áp dụng trong giáo án: chiều ngang khớp chuẩn 100% với video */}
                {selectedExercise ? (
                  <div className="grid grid-cols-4 gap-2 w-full">
                    <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-2.5 flex flex-col items-center justify-center text-center hover:border-zinc-700/80 transition-all shadow-sm">
                      <div className="w-6 h-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-1 shrink-0">
                        <Layers className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
                        Hiệp
                      </span>
                      <span className="text-sm font-bold text-white mt-0.5">
                        {selectedExercise.targetSets}
                      </span>
                    </div>

                    <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-2.5 flex flex-col items-center justify-center text-center hover:border-zinc-700/80 transition-all shadow-sm">
                      <div className="w-6 h-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-1 shrink-0">
                        <Repeat className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
                        Lần lặp
                      </span>
                      <span className="text-sm font-bold text-white mt-0.5 truncate max-w-full" title={getRepsSummary(selectedExercise)}>
                        {getRepsSummary(selectedExercise)}
                      </span>
                    </div>

                    <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-2.5 flex flex-col items-center justify-center text-center hover:border-zinc-700/80 transition-all shadow-sm">
                      <div className="w-6 h-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-1 shrink-0">
                        <Weight className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
                        Mức tạ
                      </span>
                      <span className="text-sm font-bold text-white mt-0.5 truncate max-w-full" title={getWeightSummary(selectedExercise)}>
                        {getWeightSummary(selectedExercise)}
                      </span>
                    </div>

                    <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-2.5 flex flex-col items-center justify-center text-center hover:border-zinc-700/80 transition-all shadow-sm">
                      <div className="w-6 h-6 rounded-md bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-1 shrink-0">
                        <Timer className="w-3.5 h-3.5" />
                      </div>
                      <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider block">
                        Nghỉ
                      </span>
                      <span className="text-sm font-bold text-white mt-0.5">
                        {formatRestTime(selectedExercise.restSeconds)}
                      </span>
                    </div>
                  </div>
                ) : null}

                {/* Chi tiết từng hiệp trong Dialog (Tăng / Hạ tạ riêng biệt, hiển thị đầy đủ và lướt cuộn tự do) */}
                {selectedExercise?.setDetails && selectedExercise.setDetails.length > 0 ? (
                  <div className="rounded-xl border border-zinc-800/90 bg-zinc-900/60 p-3.5 space-y-2.5">
                    <div className="flex items-center justify-between">
                      <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                        Cấu hình chi tiết ({selectedExercise.setDetails.length} hiệp):
                      </span>
                    </div>

                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                      {selectedExercise.setDetails.map((s, sIdx) => (
                        <div
                          key={sIdx}
                          className="flex items-center justify-between px-2.5 py-2 rounded-lg bg-zinc-950/70 border border-zinc-800/80 text-xs hover:border-zinc-700/80 transition-colors"
                        >
                          <span className="font-semibold text-emerald-400">
                            Hiệp {s.set}
                          </span>
                          <span className="text-zinc-200">
                            {s.reps} reps ·{" "}
                            {s.weight !== undefined && s.weight !== null && s.weight > 0
                              ? `${s.weight}kg`
                              : "Tự do"}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Cột phải: Hướng dẫn kỹ thuật chuyển động chuyên sâu */}
            <div className="flex flex-col min-h-0 h-full overflow-hidden space-y-2">
              <div className="flex items-center gap-2 shrink-0">
                <Info className="w-4 h-4 text-emerald-400" />
                <h4 className="text-sm font-semibold text-zinc-200">
                  Hướng dẫn kỹ thuật & Lưu ý an toàn
                </h4>
              </div>
              <div className="flex-1 min-h-0">
                <ExerciseTechnicalGuidance
                  instruction={selectedExercise?.exercise.instruction}
                  variant="tabs"
                />
              </div>
            </div>
          </div>
        </div>
        </DialogContent>
      </Dialog>
    </OPage>
  );
}
