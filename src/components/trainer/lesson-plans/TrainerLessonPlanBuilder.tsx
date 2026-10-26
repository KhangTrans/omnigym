"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  Plus,
  Trash2,
  Loader2,
  Dumbbell,
  CheckCircle2,
  FileText,
  Search,
  UserCheck,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { ButtonLink, Field, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { api } from "@/lib/api-client";

export interface SetDetailItem {
  set: number;
  reps: string;
  weight?: number;
}

export interface PlanExerciseItem {
  exerciseId: string;
  sets: number;
  reps: string;
  rest: string;
  weight?: number;
  setDetails?: SetDetailItem[];
}

export interface LessonPlanInitial {
  id?: string;
  name?: string;
  goal?: string;
  muscleGroup?: string;
  items?: PlanExerciseItem[];
  // Tương thích ngược nếu có days
  days?: Array<{
    day: string;
    title: string;
    items: PlanExerciseItem[];
  }>;
}

interface ExerciseOption {
  id: string;
  name: string;
  muscle: string;
  equipment?: string | null;
  videoUrl?: string | null;
  isCustom: boolean;
}

const MUSCLE_GROUPS = [
  "Ngực",
  "Lưng",
  "Bụng",
  "Chân",
  "Vai",
  "Tay trước",
  "Tay sau",
];

export function PlanBuilder({
  initial,
  mode,
}: {
  initial?: LessonPlanInitial;
  mode: "create" | "edit";
}) {
  const router = useRouter();

  // Khởi tạo danh sách bài tập từ initial (hỗ trợ cả items trực tiếp hoặc gom từ days cũ)
  const initialItems: PlanExerciseItem[] = (() => {
    const raw = (() => {
      if (initial?.items && initial.items.length > 0) return initial.items;
      if (initial?.days && initial.days.length > 0) {
        return initial.days.flatMap((d) => d.items || []);
      }
      return [];
    })();
    return raw.map((it) => {
      const restClean =
        typeof it.rest === "string"
          ? it.rest.replace(/[^\d.]/g, "") || "1"
          : String(it.rest ?? "1");

      const setsNum = Math.max(1, Number(it.sets) || 3);
      const setDetails: SetDetailItem[] =
        Array.isArray(it.setDetails) && it.setDetails.length > 0
          ? it.setDetails.map((s, idx) => ({
              set: idx + 1,
              reps: String(s.reps || it.reps || "10-12").trim(),
              weight:
                s.weight !== undefined && s.weight !== null
                  ? Number(s.weight)
                  : it.weight !== undefined && it.weight !== null
                  ? Number(it.weight)
                  : undefined,
            }))
          : Array.from({ length: setsNum }).map((_, idx) => ({
              set: idx + 1,
              reps: String(it.reps || "10-12").trim(),
              weight:
                it.weight !== undefined && it.weight !== null
                  ? Number(it.weight)
                  : 20,
            }));

      return {
        ...it,
        sets: setDetails.length,
        rest: restClean,
        setDetails,
      };
    });
  })();

  // Form states
  const [planName, setPlanName] = useState(initial?.name || "");
  const [muscleGroup, setMuscleGroup] = useState(initial?.muscleGroup || "Ngực");
  const [goal, setGoal] = useState(initial?.goal || "");
  const [items, setItems] = useState<PlanExerciseItem[]>(initialItems);

  // Thư viện bài tập & Tìm kiếm
  const [q, setQ] = useState("");
  const [filterMuscle, setFilterMuscle] = useState<string>("all");
  const [originFilter, setOriginFilter] = useState<"all" | "system" | "custom">("all");
  const [exercisesList, setExercisesList] = useState<ExerciseOption[]>([]);
  const [loadingData, setLoadingData] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState<{
    planName?: string;
    goal?: string;
  }>({});

  // Tải danh mục bài tập từ API
  useEffect(() => {
    let isMounted = true;

    async function loadData() {
      try {
        setLoadingData(true);
        const exRes = await api.get<any>("/api/exercises?limit=100");
        if (isMounted && exRes?.data && Array.isArray(exRes.data)) {
          const mappedEx: ExerciseOption[] = exRes.data.map((e: any) => ({
            id: e.id,
            name: e.name,
            muscle: e.muscle_group || e.muscleGroup || "Toàn thân",
            equipment: e.equipment,
            videoUrl: e.videoUrl,
            isCustom: Boolean(e.isCustom),
          }));
          setExercisesList(mappedEx);
        }
      } catch (err) {
        console.error("Lỗi khi tải danh mục bài tập từ database:", err);
      } finally {
        if (isMounted) {
          setLoadingData(false);
        }
      }
    }

    loadData();

    return () => {
      isMounted = false;
    };
  }, []);

  // Di chuyển thứ tự bài tập (Lên / Xuống)
  const moveItem = (i: number, dir: -1 | 1) => {
    const newItems = [...items];
    const j = i + dir;
    if (j < 0 || j >= newItems.length) return;
    [newItems[i], newItems[j]] = [newItems[j]!, newItems[i]!];
    setItems(newItems);
  };

  // Cập nhật thuộc tính của bài tập (ví dụ rest)
  const updateItem = (index: number, patch: Partial<PlanExerciseItem>) => {
    setItems((prev) =>
      prev.map((item, i) => (i === index ? { ...item, ...patch } : item))
    );
  };

  // Xóa bài tập khỏi giáo án
  const removeItem = (index: number) => {
    setItems((prev) => prev.filter((_, i) => i !== index));
  };

  // Thêm hiệp mới cho bài tập
  const addSetToExercise = (exerciseIndex: number) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== exerciseIndex) return item;
        const currentSets = item.setDetails || [];
        const lastSet = currentSets[currentSets.length - 1];
        const newSetNumber = currentSets.length + 1;
        const newSet: SetDetailItem = {
          set: newSetNumber,
          reps: lastSet?.reps ? lastSet.reps : "10",
          weight: lastSet?.weight !== undefined ? lastSet.weight : 20,
        };
        const nextSets = [...currentSets, newSet];
        return {
          ...item,
          sets: nextSets.length,
          setDetails: nextSets,
        };
      })
    );
  };

  // Xóa hiệp của bài tập
  const removeSetFromExercise = (exerciseIndex: number, setIndex: number) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== exerciseIndex) return item;
        const currentSets = item.setDetails || [];
        if (currentSets.length <= 1) {
          toast.error("Mỗi bài tập cần duy trì ít nhất 1 hiệp");
          return item;
        }
        const updated = currentSets
          .filter((_, sIdx) => sIdx !== setIndex)
          .map((s, sIdx) => ({ ...s, set: sIdx + 1 }));
        return {
          ...item,
          sets: updated.length,
          setDetails: updated,
        };
      })
    );
  };

  // Cập nhật thông số của 1 hiệp (reps hoặc weight)
  const updateSetInExercise = (
    exerciseIndex: number,
    setIndex: number,
    field: "reps" | "weight",
    value: string | number | undefined
  ) => {
    setItems((prev) =>
      prev.map((item, idx) => {
        if (idx !== exerciseIndex) return item;
        const currentSets = [...(item.setDetails || [])];
        if (!currentSets[setIndex]) return item;

        if (field === "reps") {
          currentSets[setIndex] = {
            ...currentSets[setIndex]!,
            reps: String(value ?? ""),
          };
        } else if (field === "weight") {
          currentSets[setIndex] = {
            ...currentSets[setIndex]!,
            weight:
              value === "" || value === undefined ? undefined : Number(value),
          };
        }

        return {
          ...item,
          setDetails: currentSets,
        };
      })
    );
  };

  // Thêm bài tập từ thư viện vào giáo án với mặc định 1 hiệp
  const handleAddExercise = (exerciseId: string) => {
    const isExisted = items.some((it) => it.exerciseId === exerciseId);
    if (isExisted) {
      toast.error("Bài tập này đã có trong danh sách của giáo án.");
      return;
    }

    setItems((prev) => [
      ...prev,
      {
        exerciseId,
        sets: 1,
        reps: "10-12",
        weight: 20,
        rest: "1",
        setDetails: [
          { set: 1, reps: "10-12", weight: 20 },
        ],
      },
    ]);
    toast.success("Đã thêm bài tập vào giáo án");
  };

  // Tìm thông tin bài tập theo ID
  const getExerciseInfo = (id: string) => {
    const found = exercisesList.find((e) => e.id === id);
    if (found) return found;
    return { id, name: "Bài tập thể hình", muscle: "Chung", isCustom: false };
  };

  // Xử lý gửi biểu mẫu tạo / cập nhật giáo án mẫu (UC-41.3)
  const handleSubmitPlan = async (targetStatus: "DRAFT" | "ACTIVE") => {
    const newErrors: {
      planName?: string;
      goal?: string;
    } = {};

    if (!planName || !planName.trim()) {
      newErrors.planName = "Vui lòng nhập tên giáo án mẫu.";
    }

    if (!goal || !goal.trim()) {
      newErrors.goal = "Vui lòng nhập mục tiêu thể hình / mô tả buổi tập.";
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      const firstError = newErrors.planName || newErrors.goal;
      toast.error(firstError || "Vui lòng kiểm tra lại các trường bắt buộc.");
      return;
    }

    if (items.length === 0) {
      toast.error(
        "Giáo án cần ít nhất một bài tập. Hãy chọn bài tập từ Thư viện ở cột bên phải."
      );
      return;
    }

    // Kiểm tra tính hợp lệ của từng bài tập và từng hiệp
    for (let i = 0; i < items.length; i++) {
      const it = items[i]!;
      const sets = it.setDetails || [];
      if (sets.length === 0) {
        toast.error(`Bài tập thứ ${i + 1} phải có ít nhất 1 hiệp.`);
        return;
      }

      for (let s = 0; s < sets.length; s++) {
        const curSet = sets[s]!;
        if (!curSet.reps || !String(curSet.reps).trim()) {
          toast.error(
            `Vui lòng nhập số lần lặp (Reps) cho Hiệp ${s + 1} của bài tập thứ ${i + 1}.`
          );
          return;
        }
      }
    }

    setErrors({});

    // Chuẩn bị dữ liệu chi tiết bài tập gửi lên server
    const allDetails = items.map((it) => {
      let restSec = 60;
      if (typeof it.rest === "number") {
        const num = Number(it.rest);
        restSec = num >= 30 ? Math.round(num) : Math.round(num * 60);
      } else if (typeof it.rest === "string") {
        const match = it.rest.match(/\d+(\.\d+)?/);
        if (match) {
          const val = parseFloat(match[0]);
          restSec = val >= 30 ? Math.round(val) : Math.round(val * 60);
        }
      }

      const sets = it.setDetails && it.setDetails.length > 0
        ? it.setDetails
        : [{ set: 1, reps: it.reps || "10-12", weight: it.weight }];

      const firstSet = sets[0]!;
      const detailItem: any = {
        dayOfWeek: 2, // Giá trị mặc định tương thích với Database CHECK constraint
        exerciseId: it.exerciseId,
        targetSets: sets.length,
        targetReps: String(firstSet.reps || "10-12").trim(),
        restSeconds: isNaN(restSec) || restSec <= 0 ? 60 : restSec,
        setDetails: sets.map((s, idx) => ({
          set: idx + 1,
          reps: String(s.reps || "10-12").trim(),
          ...(s.weight !== undefined && s.weight !== null && !isNaN(Number(s.weight)) && Number(s.weight) >= 0
            ? { weight: Number(s.weight) }
            : {}),
        })),
      };

      if (
        firstSet.weight !== undefined &&
        firstSet.weight !== null &&
        !isNaN(Number(firstSet.weight)) &&
        Number(firstSet.weight) >= 0
      ) {
        detailItem.targetWeightKg = Number(firstSet.weight);
      } else if (
        it.weight !== undefined &&
        it.weight !== null &&
        !isNaN(Number(it.weight)) &&
        Number(it.weight) >= 0
      ) {
        detailItem.targetWeightKg = Number(it.weight);
      }

      return detailItem;
    });

    try {
      setIsSubmitting(true);

      const payload: any = {
        planName: planName.trim(),
        goal: goal.trim(),
        durationWeeks: 1, // Mặc định 1 buổi tập theo nhóm cơ
        status: targetStatus,
        details: allDetails,
      };

      if (mode === "edit" && initial?.id) {
        const updateRes = await api.put<any>(`/api/workout-plans/${initial.id}`, payload);
        toast.success(updateRes?.message || "Cập nhật giáo án mẫu thành công!");
      } else {
        const createRes = await api.post<any>("/api/workout-plans", payload);
        if (createRes?.message) {
          toast.success(createRes.message);
        } else {
          toast.success("Tạo giáo án mẫu thành công!");
        }
      }

      router.push("/trainer/lesson-plans");
    } catch (err: any) {
      console.error("Lỗi khi lưu giáo án:", err);
      let msg = "Không thể lưu giáo án. Vui lòng kiểm tra lại thông tin.";
      if (err?.data?.message) {
        msg = Array.isArray(err.data.message)
          ? err.data.message.join(", ")
          : err.data.message;
      } else if (err?.message) {
        msg = err.message;
      }
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  // Lọc danh sách bài tập theo từ khóa, nhóm cơ và nguồn gốc
  const filteredExercises = exercisesList.filter((e) => {
    const matchName = e.name.toLowerCase().includes(q.toLowerCase());
    const matchMuscle = filterMuscle === "all" || e.muscle === filterMuscle;
    const matchOrigin =
      originFilter === "all"
        ? true
        : originFilter === "custom"
        ? e.isCustom
        : !e.isCustom;
    return matchName && matchMuscle && matchOrigin;
  });

  return (
    <div className="space-y-6">
      {/* THÔNG TIN TỔNG QUAN GIÁO ÁN MẪU */}
      <Panel title="Thông tin giáo án mẫu">
        <div className="space-y-4">
          <div>
            <label className="text-xs font-semibold text-zinc-300 block mb-2">
              Nhóm cơ tiêu điểm
            </label>
            <div className="flex flex-wrap gap-2">
              {MUSCLE_GROUPS.map((mg) => {
                const isSelected = muscleGroup === mg;
                return (
                  <button
                    key={mg}
                    type="button"
                    onClick={() => setMuscleGroup(mg)}
                    className={cn(
                      "px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer",
                      isSelected
                        ? "bg-emerald-500 text-zinc-950 border-emerald-400 shadow-sm shadow-emerald-950/20"
                        : "bg-zinc-900/60 border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700"
                    )}
                  >
                    {mg}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Tên giáo án *">
              <Input
                value={planName}
                onChange={(e) => {
                  setPlanName(e.target.value);
                  if (errors.planName) {
                    setErrors((prev) => ({ ...prev, planName: undefined }));
                  }
                }}
                placeholder="VD: Giáo án tập Ngực & Tay sau"
                className={cn(
                  errors.planName &&
                    "border-rose-500 focus-visible:ring-rose-500 bg-rose-500/5"
                )}
              />
              {errors.planName && (
                <p className="text-[11px] text-rose-400 font-medium mt-1">
                  {errors.planName}
                </p>
              )}
            </Field>

            <Field label="Mục tiêu thể hình *">
              <Input
                value={goal}
                onChange={(e) => {
                  setGoal(e.target.value);
                  if (errors.goal) {
                    setErrors((prev) => ({ ...prev, goal: undefined }));
                  }
                }}
                placeholder="VD: Tăng cơ ngực, cắt nét tay sau"
                className={cn(
                  errors.goal &&
                    "border-rose-500 focus-visible:ring-rose-500 bg-rose-500/5"
                )}
              />
              {errors.goal && (
                <p className="text-[11px] text-rose-400 font-medium mt-1">
                  {errors.goal}
                </p>
              )}
            </Field>
          </div>
        </div>
      </Panel>

      {/* KHU VỰC THIẾT LẬP BÀI TẬP (2 CỘT: DANH SÁCH BÀI TẬP VÀ THƯ VIỆN BÀI TẬP) */}
      <div className="grid gap-6 lg:grid-cols-[1.3fr_1fr]">
        {/* CỘT TRÁI: CÁC BÀI TẬP TRONG GIÁO ÁN */}
        <Panel
          title={
            <div className="flex items-center gap-2">
              <Dumbbell className="w-4 h-4 text-emerald-400" />
              <span>Danh sách bài tập trong giáo án</span>
            </div>
          }
          action={
            <span className="text-xs text-zinc-400 font-medium px-2.5 py-0.5 rounded-full bg-zinc-800/80 border border-zinc-700/60">
              {items.length} bài
            </span>
          }
        >
          {items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-zinc-800 p-10 text-center text-xs text-zinc-400 flex flex-col items-center justify-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
                <Dumbbell className="w-6 h-6" />
              </div>
              <div className="space-y-1">
                <p className="font-semibold text-zinc-300">
                  Chưa có bài tập nào trong giáo án này
                </p>
                <p className="text-[11px] text-zinc-500 max-w-sm">
                  Chọn các bài tập từ Thư viện bài tập ở cột bên phải để thêm vào giáo án theo đúng trình tự rèn luyện.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-3.5">
              {items.map((it, i) => {
                const exInfo = getExerciseInfo(it.exerciseId);
                return (
                  <div
                    key={it.exerciseId + "-" + i}
                    className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 space-y-3 hover:border-zinc-700/80 transition-all shadow-sm"
                  >
                    {/* Header bài tập */}
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-6 h-6 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center text-xs font-mono font-bold shrink-0">
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <p className="text-xs font-bold text-white truncate">
                              {exInfo.name}
                            </p>
                            {exInfo.isCustom ? (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
                                <UserCheck className="w-2.5 h-2.5" />
                                Của tôi
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[9px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                                <CheckCircle2 className="w-2.5 h-2.5" />
                                Hệ thống
                              </span>
                            )}
                          </div>
                          <span className="text-[10px] text-emerald-400 font-medium">
                            {exInfo.muscle}
                          </span>
                        </div>
                      </div>

                      {/* Nút Lên / Xuống / Xóa */}
                      <div className="flex items-center gap-1 shrink-0">
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-zinc-400 hover:text-white cursor-pointer"
                          aria-label="Lên"
                          disabled={i === 0}
                          onClick={() => moveItem(i, -1)}
                          title="Di chuyển lên"
                        >
                          <ArrowUp className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-zinc-400 hover:text-white cursor-pointer"
                          aria-label="Xuống"
                          disabled={i === items.length - 1}
                          onClick={() => moveItem(i, 1)}
                          title="Di chuyển xuống"
                        >
                          <ArrowDown className="size-3.5" />
                        </Button>
                        <Button
                          type="button"
                          size="icon"
                          variant="ghost"
                          className="h-7 w-7 text-rose-400 hover:bg-rose-500/10 cursor-pointer ml-1"
                          aria-label="Xoá"
                          onClick={() => removeItem(i)}
                          title="Xoá bài tập"
                        >
                          <Trash2 className="size-3.5" />
                        </Button>
                      </div>
                    </div>

                    {/* Thanh công cụ bài tập: Thời gian nghỉ & Nút thêm hiệp */}
                    <div className="flex items-center justify-between gap-3 pt-2.5 border-t border-zinc-800/60 flex-wrap">
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-zinc-400 font-medium whitespace-nowrap">
                          Nghỉ giữa hiệp:
                        </span>
                        <div className="flex items-center gap-1 w-24">
                          <Input
                            type="number"
                            step={0.5}
                            min={0}
                            value={it.rest}
                            placeholder="1"
                            onChange={(e) =>
                              updateItem(i, { rest: e.target.value })
                            }
                            className="h-7 text-xs font-medium px-2"
                          />
                          <span className="text-[10px] text-zinc-400">phút</span>
                        </div>
                      </div>

                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        onClick={() => addSetToExercise(i)}
                        className="h-7 px-2.5 text-[11px] font-medium border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/50 cursor-pointer flex items-center gap-1"
                      >
                        <Plus className="w-3 h-3" />
                        <span>Thêm hiệp</span>
                      </Button>
                    </div>

                    {/* BẢNG CÁC HIỆP TẬP RIÊNG BIỆT (PYRAMID / DROP SET) */}
                    <div className="space-y-1.5 pt-1">
                      {/* Tiêu đề cột */}
                      <div className="grid grid-cols-[80px_1fr_1fr_32px] gap-2 px-1 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
                        <span>Hiệp</span>
                        <span>Số reps *</span>
                        <span>Mức tạ (kg)</span>
                        <span className="text-center">Xóa</span>
                      </div>

                      {/* Danh sách từng hiệp (Cuộn kéo lên xuống khi có nhiều hiệp) */}
                      <div className="space-y-1.5 max-h-56 overflow-y-auto pr-1">
                        {(it.setDetails || []).map((s, sIdx) => {
                          const canDelete = (it.setDetails || []).length > 1;
                          return (
                            <div
                              key={sIdx}
                              className="grid grid-cols-[80px_1fr_1fr_32px] gap-2 items-center bg-zinc-950/60 border border-zinc-800/60 rounded-xl px-2 py-1.5 hover:border-zinc-700/60 transition-colors"
                            >
                              {/* Cột 1: Tên hiệp */}
                              <span className="inline-flex items-center justify-center px-2 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700/50 whitespace-nowrap">
                                Hiệp {s.set}
                              </span>

                              {/* Cột 2: Số lần lặp (Reps) */}
                              <Input
                                value={s.reps}
                                placeholder="VD: 10-12"
                                onChange={(e) =>
                                  updateSetInExercise(i, sIdx, "reps", e.target.value)
                                }
                                className="h-7 text-xs px-2 font-medium bg-zinc-900 border-zinc-800 focus-visible:border-emerald-500"
                              />

                              {/* Cột 3: Mức tạ (kg) */}
                              <Input
                                type="number"
                                min={0}
                                step={0.5}
                                placeholder="Tự do"
                                value={s.weight !== undefined && s.weight !== null ? s.weight : ""}
                                onChange={(e) =>
                                  updateSetInExercise(
                                    i,
                                    sIdx,
                                    "weight",
                                    e.target.value === "" ? undefined : e.target.value
                                  )
                                }
                                className="h-7 text-xs px-2 font-medium bg-zinc-900 border-zinc-800 focus-visible:border-emerald-500"
                              />

                              {/* Cột 4: Nút xóa hiệp */}
                              <div className="flex justify-center">
                                <Button
                                  type="button"
                                  size="icon"
                                  variant="ghost"
                                  disabled={!canDelete}
                                  onClick={() => removeSetFromExercise(i, sIdx)}
                                  className={cn(
                                    "h-6 w-6 rounded-md cursor-pointer transition-colors",
                                    canDelete
                                      ? "text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10"
                                      : "text-zinc-700 opacity-30 cursor-not-allowed"
                                  )}
                                  title={canDelete ? "Xóa hiệp này" : "Tối thiểu 1 hiệp"}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Panel>

        {/* CỘT PHẢI: THƯ VIỆN BÀI TẬP */}
        <Panel
          title="Thư viện bài tập"
          action={
            <span className="text-xs text-zinc-400 font-medium px-2.5 py-0.5 rounded-full bg-zinc-800/80 border border-zinc-700/60">
              {filteredExercises.length} bài
            </span>
          }
        >
          {/* Ô tìm kiếm & lọc nhanh */}
          <div className="space-y-2.5 mb-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <Input
                placeholder="Tìm tên bài tập..."
                value={q}
                onChange={(e) => setQ(e.target.value)}
                className="pl-8 text-xs"
              />
            </div>

            {/* Bộ lọc nguồn bài tập: Tất cả / Hệ thống / Của tôi */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-900/80 border border-zinc-800 text-xs">
              <button
                type="button"
                onClick={() => setOriginFilter("all")}
                className={cn(
                  "flex-1 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer text-center",
                  originFilter === "all"
                    ? "bg-zinc-800 text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                )}
              >
                Tất cả
              </button>
              <button
                type="button"
                onClick={() => setOriginFilter("system")}
                className={cn(
                  "flex-1 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer flex items-center justify-center gap-1",
                  originFilter === "system"
                    ? "bg-blue-500/20 text-blue-400 border border-blue-500/30 shadow-sm"
                    : "text-zinc-400 hover:text-blue-300"
                )}
              >
                <CheckCircle2 className="w-3 h-3" />
                <span>Hệ thống</span>
              </button>
              <button
                type="button"
                onClick={() => setOriginFilter("custom")}
                className={cn(
                  "flex-1 py-1 rounded-lg text-[11px] font-semibold transition-all cursor-pointer flex items-center justify-center gap-1",
                  originFilter === "custom"
                    ? "bg-purple-500/20 text-purple-400 border border-purple-500/30 shadow-sm"
                    : "text-zinc-400 hover:text-purple-300"
                )}
              >
                <UserCheck className="w-3 h-3" />
                <span>Của tôi</span>
              </button>
            </div>

            {/* Filter nhóm cơ nhanh trong thư viện */}
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs no-scrollbar">
              <button
                type="button"
                onClick={() => setFilterMuscle("all")}
                className={cn(
                  "px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0 cursor-pointer transition-colors",
                  filterMuscle === "all"
                    ? "bg-emerald-500 text-zinc-950 font-bold"
                    : "bg-zinc-900 text-zinc-400 hover:text-white"
                )}
              >
                Tất cả
              </button>
              {MUSCLE_GROUPS.map((mg) => (
                <button
                  key={mg}
                  type="button"
                  onClick={() => setFilterMuscle(mg)}
                  className={cn(
                    "px-2.5 py-1 rounded-lg text-[11px] font-medium shrink-0 cursor-pointer transition-colors",
                    filterMuscle === mg
                      ? "bg-emerald-500 text-zinc-950 font-bold"
                      : "bg-zinc-900 text-zinc-400 hover:text-white"
                  )}
                >
                  {mg}
                </button>
              ))}
            </div>
          </div>

          {/* Danh sách bài tập */}
          {loadingData ? (
            <div className="py-12 text-center text-xs text-zinc-500 flex flex-col items-center justify-center gap-2">
              <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
              <span>Đang tải thư viện bài tập...</span>
            </div>
          ) : filteredExercises.length === 0 ? (
            <div className="py-8 text-center text-xs text-zinc-500">
              Không tìm thấy bài tập nào phù hợp.
            </div>
          ) : (
            <ul className="space-y-2 max-h-125 overflow-y-auto pr-1">
              {filteredExercises.map((e) => {
                const isAdded = items.some((it) => it.exerciseId === e.id);
                return (
                  <li
                    key={e.id}
                    className={cn(
                      "flex items-center justify-between gap-2 rounded-xl border p-2.5 transition-all",
                      isAdded
                        ? "border-emerald-500/40 bg-emerald-500/5 text-zinc-300"
                        : "border-zinc-800/80 bg-zinc-900/40 hover:border-zinc-700"
                    )}
                  >
                    <div className="min-w-0 pr-2">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <p className="truncate text-xs font-bold text-white">
                          {e.name}
                        </p>
                        {e.isCustom ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
                            <UserCheck className="w-2.5 h-2.5" />
                            Của tôi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded text-[9px] font-semibold bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                            <CheckCircle2 className="w-2.5 h-2.5" />
                            Hệ thống
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-zinc-400 mt-0.5">{e.muscle}</p>
                    </div>
                    <Button
                      type="button"
                      size="sm"
                      variant={isAdded ? "secondary" : "outline"}
                      disabled={isAdded}
                      className={cn(
                        "h-7 px-2.5 text-xs shrink-0 cursor-pointer transition-all",
                        isAdded
                          ? "bg-emerald-500/20 text-emerald-400 border-transparent cursor-default"
                          : "border-zinc-700 hover:border-emerald-500 hover:text-emerald-400"
                      )}
                      onClick={() => handleAddExercise(e.id)}
                    >
                      {isAdded ? (
                        <span className="flex items-center gap-1 text-[11px] font-semibold">
                          <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                          Đã thêm
                        </span>
                      ) : (
                        <span className="flex items-center gap-1 text-[11px]">
                          <Plus className="w-3 h-3" />
                          Thêm
                        </span>
                      )}
                    </Button>
                  </li>
                );
              })}
            </ul>
          )}
        </Panel>
      </div>

      {/* THANH HÀNH ĐỘNG DƯỚI CÙNG */}
      <div className="flex items-center justify-between border-t border-zinc-800/80 pt-4">
        <ButtonLink variant="outline" to="/trainer/lesson-plans">
          Quay lại danh sách
        </ButtonLink>

        <Button
          type="button"
          disabled={isSubmitting}
          onClick={() => handleSubmitPlan("ACTIVE")}
          className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-900/20 cursor-pointer"
        >
          {isSubmitting ? (
            <Loader2 className="size-4 animate-spin mr-1.5" />
          ) : (
            <FileText className="size-4 mr-1.5" />
          )}
          <span>{mode === "create" ? "Lưu giáo án mẫu" : "Cập nhật giáo án mẫu"}</span>
        </Button>
      </div>
    </div>
  );
}
