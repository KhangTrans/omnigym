"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Calendar as CalendarIcon,
  Clock,
  Dumbbell,
  Search,
  Plus,
  Trash2,
  CheckCircle2,
  Loader2,
  FolderOpen,
  Sparkles,
  Info,
  ShieldCheck,
  ArrowUp,
  ArrowDown,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { authFetch } from "@/app/AuthProvider";
import { toast } from "@/lib/toast";
import { formatDate } from "@/lib/format";
import type { WorkoutSessionItem } from "./TrainerCustomerTrainingTab";

const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};

interface PlanOption {
  id: string;
  planName: string;
  goal: string;
  durationWeeks: number;
  daysPerWeek: number;
  totalExercises?: number;
}

interface ExerciseLibraryItem {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  level: string | null;
  isCustom: boolean;
}

export interface SetDetailItem {
  set: number;
  reps: string;
  weight?: number;
}

interface SelectedExerciseConfig {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  weightKg?: number;
  restSeconds: number;
  setDetails?: SetDetailItem[];
}

interface EditScheduledSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  session: WorkoutSessionItem | null;
  customerName?: string;
  onSuccess?: () => void;
  onDelete?: () => void;
}

export function EditScheduledSessionModal({
  open,
  onOpenChange,
  session,
  customerName,
  onSuccess,
  onDelete,
}: EditScheduledSessionModalProps) {
  // Chế độ chọn nội dung: "template" (đổi sang giáo án mẫu) | "custom" (tự chỉnh sửa các bài tập)
  const [workoutMode, setWorkoutMode] = useState<"template" | "custom">("custom");

  // State danh sách giáo án (Templates)
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [planSearch, setPlanSearch] = useState("");
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");

  // State danh sách bài tập từ thư viện (Exercises Library)
  const [exerciseLibrary, setExerciseLibrary] = useState<ExerciseLibraryItem[]>([]);
  const [loadingExercises, setLoadingExercises] = useState(false);
  const [exerciseSearch, setExerciseSearch] = useState("");
  const [exerciseFilter, setExerciseFilter] = useState<"all" | "gym" | "mine">("all");

  // State bài tập và tiêu đề của buổi tập
  const [customWorkoutTitle, setCustomWorkoutTitle] = useState("");
  const [selectedExercises, setSelectedExercises] = useState<SelectedExerciseConfig[]>([]);

  // Ghi chú ca tập
  const [sessionNotes, setSessionNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  // Khởi tạo state từ dữ liệu session được chọn
  useEffect(() => {
    if (!open || !session) return;

    setCustomWorkoutTitle(session.planName || "Buổi tập cá nhân");

    // Khởi tạo ghi chú sạch (loại bỏ prefix [Slot X | ...] nếu có)
    const rawNotes = session.sessionNotes || "";
    const cleanNotes = rawNotes.replace(/^\[Slot\s+\d+\s*\|[^\]]+\]\s*/i, "").trim();
    setSessionNotes(cleanNotes);

    // Nếu session có sẵn các bài tập cụ thể
    if (session.exercises && session.exercises.length > 0) {
      setWorkoutMode("custom");
      setSelectedExercises(
        session.exercises.map((e) => {
          let setsList: SetDetailItem[] = [];
          if (Array.isArray(e.setDetails) && e.setDetails.length > 0) {
            setsList = e.setDetails.map((s: any, idx: number) => ({
              set: idx + 1,
              reps: String(s.reps || e.reps || "10-12"),
              weight:
                s.weight !== undefined && s.weight !== null
                  ? Number(s.weight)
                  : e.weightKg != null
                  ? Number(e.weightKg)
                  : undefined,
            }));
          } else {
            const count = e.sets || 3;
            for (let sIdx = 1; sIdx <= count; sIdx++) {
              setsList.push({
                set: sIdx,
                reps: e.reps || "10-12",
                weight: e.weightKg != null ? Number(e.weightKg) : undefined,
              });
            }
          }

          return {
            exerciseId: e.id,
            exerciseName: e.name,
            muscleGroup: e.muscleGroup,
            sets: setsList.length,
            reps: e.reps || "10-12",
            weightKg: e.weightKg != null ? Number(e.weightKg) : undefined,
            restSeconds: e.restSeconds || 60,
            setDetails: setsList,
          };
        })
      );
    } else {
      // Nếu là buổi tập theo planId có sẵn
      setSelectedPlanId(session.planId || "");
      setSelectedExercises([]);
      setWorkoutMode(session.planId ? "template" : "custom");
    }
  }, [open, session]);

  // 1. Tải danh sách giáo án có sẵn từ kho HLV
  useEffect(() => {
    if (!open) return;

    async function fetchPlans() {
      try {
        setLoadingPlans(true);
        const res = await authFetch(getApiUrl("/workout-plans/my-plans?limit=50"));
        if (res.ok) {
          const json = await res.json();
          const planList = Array.isArray(json?.data)
            ? json.data
            : json?.data?.items || [];
          setPlans(planList);
        }
      } catch (err) {
        console.error("Lỗi khi tải danh sách giáo án:", err);
      } finally {
        setLoadingPlans(false);
      }
    }

    fetchPlans();
  }, [open]);

  // 2. Tải danh sách bài tập từ thư viện
  useEffect(() => {
    if (!open) return;

    async function fetchExercises() {
      try {
        setLoadingExercises(true);
        const res = await authFetch(getApiUrl("/exercises?limit=100"));
        if (res.ok) {
          const json = await res.json();
          const items = Array.isArray(json?.data)
            ? json.data
            : json?.data?.items || [];
          setExerciseLibrary(items);
        }
      } catch (err) {
        console.error("Lỗi khi tải thư viện bài tập:", err);
      } finally {
        setLoadingExercises(false);
      }
    }

    fetchExercises();
  }, [open]);

  // Lọc giáo án theo từ khóa tìm kiếm
  const filteredPlans = useMemo(() => {
    if (!planSearch.trim()) return plans;
    const term = planSearch.toLowerCase();
    return plans.filter(
      (p) =>
        p.planName?.toLowerCase().includes(term) ||
        p.goal?.toLowerCase().includes(term)
    );
  }, [plans, planSearch]);

  // Lọc bài tập thư viện
  const filteredExercises = useMemo(() => {
    return exerciseLibrary.filter((ex) => {
      if (exerciseFilter === "gym" && ex.isCustom) return false;
      if (exerciseFilter === "mine" && !ex.isCustom) return false;
      if (!exerciseSearch.trim()) return true;
      const term = exerciseSearch.toLowerCase();
      return (
        ex.name?.toLowerCase().includes(term) ||
        ex.muscle_group?.toLowerCase().includes(term)
      );
    });
  }, [exerciseLibrary, exerciseFilter, exerciseSearch]);

  // Thêm bài tập vào danh sách
  const handleAddExercise = (ex: ExerciseLibraryItem) => {
    if (selectedExercises.some((item) => item.exerciseId === ex.id)) {
      toast.info(`Bài tập "${ex.name}" đã có trong danh sách.`);
      return;
    }

    const defaultSets: SetDetailItem[] = [
      { set: 1, reps: "10-12", weight: undefined },
      { set: 2, reps: "10-12", weight: undefined },
      { set: 3, reps: "10-12", weight: undefined },
    ];

    setSelectedExercises((prev) => [
      ...prev,
      {
        exerciseId: ex.id,
        exerciseName: ex.name,
        muscleGroup: ex.muscle_group,
        sets: 3,
        reps: "10-12",
        weightKg: undefined,
        restSeconds: 60,
        setDetails: defaultSets,
      },
    ]);
  };

  // Xóa bài tập khỏi danh sách
  const handleRemoveExercise = (exerciseId: string) => {
    setSelectedExercises((prev) =>
      prev.filter((item) => item.exerciseId !== exerciseId)
    );
  };

  // Thêm hiệp cho bài tập
  const addSetToExercise = (exerciseIndex: number) => {
    setSelectedExercises((prev) =>
      prev.map((item, idx) => {
        if (idx !== exerciseIndex) return item;
        const currentSets = item.setDetails || [];
        const lastSet = currentSets[currentSets.length - 1];
        const newSetNumber = currentSets.length + 1;
        const newSet: SetDetailItem = {
          set: newSetNumber,
          reps: lastSet?.reps ? lastSet.reps : "10-12",
          weight: lastSet?.weight !== undefined ? lastSet.weight : undefined,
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
    setSelectedExercises((prev) =>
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

  // Cập nhật thông số hiệp (reps hoặc weight)
  const updateSetInExercise = (
    exerciseIndex: number,
    setIndex: number,
    field: "reps" | "weight",
    value: string | number | undefined
  ) => {
    setSelectedExercises((prev) =>
      prev.map((item, idx) => {
        if (idx !== exerciseIndex) return item;
        const currentSets = [...(item.setDetails || [])];
        if (!currentSets[setIndex]) return item;

        if (field === "reps") {
          currentSets[setIndex] = {
            ...currentSets[setIndex],
            reps: String(value ?? ""),
          };
        } else if (field === "weight") {
          currentSets[setIndex] = {
            ...currentSets[setIndex],
            weight:
              value === "" || value === undefined ? undefined : Number(value),
          };
        }
        return {
          ...item,
          reps: currentSets[0]?.reps || item.reps,
          weightKg: currentSets[0]?.weight ?? item.weightKg,
          setDetails: currentSets,
        };
      })
    );
  };

  // Cập nhật thời gian nghỉ của bài tập
  const updateExerciseRest = (exerciseIndex: number, restSeconds: number) => {
    setSelectedExercises((prev) =>
      prev.map((item, idx) =>
        idx === exerciseIndex ? { ...item, restSeconds } : item
      )
    );
  };

  // Di chuyển thứ tự bài tập lên/xuống
  const moveExercise = (exerciseIndex: number, direction: -1 | 1) => {
    setSelectedExercises((prev) => {
      const targetIndex = exerciseIndex + direction;
      if (targetIndex < 0 || targetIndex >= prev.length) return prev;
      const copy = [...prev];
      const temp = copy[exerciseIndex];
      copy[exerciseIndex] = copy[targetIndex];
      copy[targetIndex] = temp;
      return copy;
    });
  };

  // Gửi cập nhật ca tập
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!session) return;

    if (session.status === "COMPLETED") {
      toast.error("Không thể chỉnh sửa ca tập đã hoàn thành.");
      return;
    }

    try {
      setSubmitting(true);

      const payload: any = {
        sessionNotes: sessionNotes.trim() || undefined,
      };

      if (workoutMode === "template") {
        if (!selectedPlanId) {
          toast.error("Vui lòng chọn 1 giáo án mẫu.");
          return;
        }
        payload.planId = selectedPlanId;
      } else {
        // Soạn bài tập riêng
        payload.workoutTitle = customWorkoutTitle.trim() || "Buổi tập cá nhân";
        if (selectedExercises.length > 0) {
          payload.customExercises = selectedExercises.map((ex) => ({
            exerciseId: ex.exerciseId,
            sets: ex.setDetails?.length || Number(ex.sets) || 3,
            reps: String(ex.setDetails?.[0]?.reps || ex.reps || "10-12"),
            weightKg:
              ex.setDetails?.[0]?.weight !== undefined
                ? Number(ex.setDetails[0].weight)
                : ex.weightKg != null && !isNaN(Number(ex.weightKg))
                ? Number(ex.weightKg)
                : undefined,
            restSeconds: Number(ex.restSeconds) || 60,
            setDetails: (ex.setDetails || []).map((s, idx) => ({
              set: idx + 1,
              reps: String(s.reps || "10-12").trim(),
              weight:
                s.weight !== undefined && s.weight !== null && !isNaN(Number(s.weight))
                  ? Number(s.weight)
                  : undefined,
            })),
          }));
        }
      }

      const res = await authFetch(
        getApiUrl(`/workout-plans/sessions/${session.id}`),
        {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json?.message || "Không thể cập nhật ca tập này."
        );
      }

      toast.success(json?.message || "Cập nhật nội dung ca tập thành công!");
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi cập nhật ca tập.");
    } finally {
      setSubmitting(false);
    }
  };

  if (!session) return null;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#0c1424] border border-zinc-800 text-zinc-100 p-6 rounded-2xl shadow-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <Dumbbell className="w-4 h-4" />
            <span>Chỉnh sửa ca tập</span>
          </div>
          <DialogTitle className="text-lg font-bold text-white flex items-center justify-between">
            <span>Cập nhật buổi tập cho {customerName || "học viên"}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Điều chỉnh danh sách bài tập, số hiệp, mức tạ, thời gian nghỉ hoặc đổi giáo án mẫu.
          </DialogDescription>
        </DialogHeader>

        {/* Thông tin ca tập hiện tại & Ghi chú không giới hạn thời gian */}
        <div className="space-y-2.5 pt-1">
          <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  {session.dayLabel}, {formatDate(session.date)}
                </p>
                <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 font-mono mt-0.5">
                  <Clock className="w-3 h-3 text-blue-400" />
                  <span>
                    {session.startTime} - {session.endTime}
                  </span>
                  {session.slotNumber && (
                    <span className="px-1.5 py-0.2 rounded bg-zinc-800 text-zinc-300 text-[10px]">
                      Slot {session.slotNumber}
                    </span>
                  )}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20">
                {session.status === "COMPLETED" ? "Đã tập" : "Lịch hẹn"}
              </span>
              <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded">
                <ShieldCheck className="w-3 h-3" />
                Không giới hạn thời gian
              </span>
            </div>
          </div>

          <div className="p-2.5 bg-blue-950/20 border border-blue-500/25 rounded-xl flex items-start gap-2 text-xs text-blue-300/90 leading-relaxed">
            <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <span>
              Huấn luyện viên có thể linh hoạt điều chỉnh bài tập, đổi mức tạ hoặc giáo án bất kỳ lúc nào để kịp thời hỗ trợ khi học viên gặp sự cố sức khỏe hoặc muốn thay đổi lộ trình.
            </span>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* Tabs chuyển đổi giữa Giáo án có sẵn và Soạn bài tập riêng */}
          <div className="space-y-3 pt-2 border-t border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-blue-400" />
                <span>Nội dung bài tập cập nhật:</span>
              </label>

              <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs font-semibold">
                <button
                  type="button"
                  onClick={() => setWorkoutMode("custom")}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                    workoutMode === "custom"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <Plus className="w-3 h-3" />
                  <span>Soạn bài tập riêng</span>
                </button>
                <button
                  type="button"
                  onClick={() => setWorkoutMode("template")}
                  className={`px-3 py-1 rounded-md transition-all flex items-center gap-1.5 ${
                    workoutMode === "template"
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  <FolderOpen className="w-3 h-3" />
                  <span>Giáo án mẫu</span>
                </button>
              </div>
            </div>

            {/* TAB 1: SOẠN BÀI TẬP RIÊNG (CUSTOM EXERCISES) */}
            {workoutMode === "custom" && (
              <div className="space-y-3">
                {/* Tên buổi tập */}
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 mb-1">
                    Tên buổi tập:
                  </label>
                  <input
                    type="text"
                    value={customWorkoutTitle}
                    onChange={(e) => setCustomWorkoutTitle(e.target.value)}
                    required
                    placeholder="VD: Ngực và tay sau phục hồi"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Danh sách bài tập đã chọn (1 bài nhiều set theo format tạo plan) */}
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-emerald-400">
                      Bài tập trong ca ({selectedExercises.length}):
                    </span>
                    <span className="text-[11px] text-zinc-400 font-normal">
                      Mỗi bài tập có thể thiết lập nhiều hiệp riêng biệt
                    </span>
                  </div>

                  {selectedExercises.length === 0 ? (
                    <div className="p-4 rounded-xl bg-zinc-900/50 border border-dashed border-zinc-800 text-center text-xs text-zinc-400">
                      Chưa có bài tập nào. Hãy chọn bài tập bên dưới để thêm vào buổi tập.
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-72 overflow-y-auto pr-1">
                      {selectedExercises.map((item, i) => (
                        <div
                          key={item.exerciseId + "-" + i}
                          className="rounded-2xl border border-zinc-800/80 bg-zinc-900/60 p-3 space-y-2.5 hover:border-zinc-700/80 transition-all shadow-sm"
                        >
                          {/* Header bài tập */}
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <span className="w-5 h-5 rounded-lg bg-zinc-800 text-zinc-300 flex items-center justify-center text-[10px] font-mono font-bold shrink-0">
                                {i + 1}
                              </span>
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-white truncate">
                                  {item.exerciseName}
                                </p>
                                <span className="text-[10px] text-emerald-400 font-medium">
                                  {item.muscleGroup}
                                </span>
                              </div>
                            </div>

                            {/* Nút Lên / Xuống / Xóa bài */}
                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                disabled={i === 0}
                                onClick={() => moveExercise(i, -1)}
                                className={`p-1 rounded text-zinc-400 hover:text-white transition-colors ${
                                  i === 0 ? "opacity-30 cursor-not-allowed" : "cursor-pointer hover:bg-zinc-800"
                                }`}
                                title="Di chuyển lên"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={i === selectedExercises.length - 1}
                                onClick={() => moveExercise(i, 1)}
                                className={`p-1 rounded text-zinc-400 hover:text-white transition-colors ${
                                  i === selectedExercises.length - 1 ? "opacity-30 cursor-not-allowed" : "cursor-pointer hover:bg-zinc-800"
                                }`}
                                title="Di chuyển xuống"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRemoveExercise(item.exerciseId)}
                                className="p-1 rounded text-rose-400 hover:bg-rose-500/10 cursor-pointer ml-0.5"
                                title="Xóa bài tập"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          {/* Thanh công cụ bài tập: Nghỉ giữa hiệp & Thêm hiệp */}
                          <div className="flex items-center justify-between gap-3 pt-2 border-t border-zinc-800/60 flex-wrap">
                            <div className="flex items-center gap-2">
                              <span className="text-[11px] text-zinc-400 font-medium whitespace-nowrap">
                                Nghỉ giữa hiệp:
                              </span>
                              <div className="flex items-center gap-1 w-24">
                                <input
                                  type="number"
                                  step={0.5}
                                  min={0}
                                  max={10}
                                  value={
                                    item.restSeconds != null
                                      ? Number((item.restSeconds / 60).toFixed(1))
                                      : 1
                                  }
                                  placeholder="1"
                                  onChange={(e) => {
                                    const mins = parseFloat(e.target.value);
                                    const secs =
                                      isNaN(mins) || mins < 0 ? 60 : Math.round(mins * 60);
                                    updateExerciseRest(i, secs);
                                  }}
                                  className="h-6 w-14 px-1.5 text-xs font-medium text-center bg-zinc-950 border border-zinc-800 rounded text-white font-mono focus:outline-none focus:border-emerald-500"
                                />
                                <span className="text-[10px] text-zinc-400">phút</span>
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => addSetToExercise(i)}
                              className="h-6 px-2 text-[11px] font-medium border border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 hover:border-emerald-500/50 rounded-lg cursor-pointer flex items-center gap-1 transition-colors"
                            >
                              <Plus className="w-3 h-3" />
                              <span>Thêm hiệp</span>
                            </button>
                          </div>

                          {/* BẢNG CÁC HIỆP TẬP RIÊNG BIỆT */}
                          <div className="space-y-1.5 pt-1">
                            <div className="grid grid-cols-[70px_1fr_1fr_32px] gap-2 px-1 text-[10px] font-semibold text-zinc-500 uppercase tracking-wider">
                              <span>Hiệp</span>
                              <span>Số reps *</span>
                              <span>Mức tạ (kg)</span>
                              <span className="text-center">Xóa</span>
                            </div>

                            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                              {(item.setDetails || []).map((s, sIdx) => {
                                const canDelete = (item.setDetails || []).length > 1;
                                return (
                                  <div
                                    key={sIdx}
                                    className="grid grid-cols-[70px_1fr_1fr_32px] gap-2 items-center bg-zinc-950/60 border border-zinc-800/60 rounded-xl px-2 py-1 hover:border-zinc-700/60 transition-colors"
                                  >
                                    <span className="inline-flex items-center justify-center px-1.5 py-0.5 rounded text-[10px] font-semibold bg-zinc-800 text-zinc-200 border border-zinc-700/50 whitespace-nowrap">
                                      Hiệp {s.set}
                                    </span>

                                    <input
                                      type="text"
                                      value={s.reps}
                                      placeholder="10-12"
                                      onChange={(e) =>
                                        updateSetInExercise(i, sIdx, "reps", e.target.value)
                                      }
                                      className="h-6 text-xs px-2 font-medium bg-zinc-900 border border-zinc-800 rounded focus:outline-none focus:border-emerald-500 text-white font-mono text-center"
                                    />

                                    <input
                                      type="number"
                                      min={0}
                                      step={0.5}
                                      placeholder="Tự do"
                                      value={
                                        s.weight !== undefined && s.weight !== null
                                          ? s.weight
                                          : ""
                                      }
                                      onChange={(e) =>
                                        updateSetInExercise(
                                          i,
                                          sIdx,
                                          "weight",
                                          e.target.value === "" ? undefined : e.target.value
                                        )
                                      }
                                      className="h-6 text-xs px-2 font-medium bg-zinc-900 border border-zinc-800 rounded focus:outline-none focus:border-emerald-500 text-white font-mono text-center"
                                    />

                                    <div className="flex justify-center">
                                      <button
                                        type="button"
                                        disabled={!canDelete}
                                        onClick={() => removeSetFromExercise(i, sIdx)}
                                        className={`h-6 w-6 rounded flex items-center justify-center transition-colors ${
                                          canDelete
                                            ? "text-zinc-500 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                                            : "text-zinc-700 opacity-30 cursor-not-allowed"
                                        }`}
                                        title={canDelete ? "Xóa hiệp này" : "Tối thiểu 1 hiệp"}
                                      >
                                        <Trash2 className="w-3 h-3" />
                                      </button>
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Khu vực tìm kiếm & thêm bài tập từ Thư viện */}
                <div className="space-y-2 pt-2 border-t border-zinc-800/80">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1">
                      <Plus className="w-3.5 h-3.5 text-blue-400" />
                      <span>Thêm bài tập từ Thư viện:</span>
                    </label>

                    <div className="flex items-center gap-1 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setExerciseFilter("all")}
                        className={`px-2 py-0.5 rounded ${
                          exerciseFilter === "all"
                            ? "bg-zinc-700 text-white font-bold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Tất cả
                      </button>
                      <button
                        type="button"
                        onClick={() => setExerciseFilter("gym")}
                        className={`px-2 py-0.5 rounded ${
                          exerciseFilter === "gym"
                            ? "bg-zinc-700 text-white font-bold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Phòng gym
                      </button>
                      <button
                        type="button"
                        onClick={() => setExerciseFilter("mine")}
                        className={`px-2 py-0.5 rounded ${
                          exerciseFilter === "mine"
                            ? "bg-zinc-700 text-white font-bold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Của tôi
                      </button>
                    </div>
                  </div>

                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
                    <input
                      type="text"
                      value={exerciseSearch}
                      onChange={(e) => setExerciseSearch(e.target.value)}
                      placeholder="Tìm bài tập theo tên hoặc nhóm cơ (Ngực, Lưng, Chân...)"
                      className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {loadingExercises && (
                    <div className="py-3 text-center text-zinc-500 text-xs flex items-center justify-center gap-2">
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-blue-400" />
                      <span>Đang tải bài tập...</span>
                    </div>
                  )}

                  <div className="max-h-36 overflow-y-auto space-y-1 pr-1">
                    {filteredExercises.slice(0, 15).map((ex) => {
                      const isAdded = selectedExercises.some(
                        (item) => item.exerciseId === ex.id
                      );
                      return (
                        <div
                          key={ex.id}
                          className="flex items-center justify-between p-2 rounded-lg bg-zinc-900/60 border border-zinc-800/80 hover:bg-zinc-800/60 transition-colors text-xs"
                        >
                          <div>
                            <span className="font-semibold text-white block">
                              {ex.name}
                            </span>
                            <span className="text-[10px] text-zinc-400">
                              {ex.muscle_group} {ex.isCustom ? "· Bài tự tạo" : ""}
                            </span>
                          </div>
                          <button
                            type="button"
                            disabled={isAdded}
                            onClick={() => handleAddExercise(ex)}
                            className={`px-2 py-1 rounded text-[11px] font-semibold transition-all ${
                              isAdded
                                ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
                                : "bg-blue-600/30 text-blue-300 hover:bg-blue-600 hover:text-white"
                            }`}
                          >
                            {isAdded ? "Đã chọn" : "+ Thêm"}
                          </button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: ĐỔI SANG GIÁO ÁN MẪU (TEMPLATE) */}
            {workoutMode === "template" && (
              <div className="space-y-2.5">
                <div className="relative">
                  <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
                  <input
                    type="text"
                    value={planSearch}
                    onChange={(e) => setPlanSearch(e.target.value)}
                    placeholder="Tìm kiếm giáo án theo tên hoặc mục tiêu..."
                    className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {loadingPlans && (
                    <div className="py-6 text-center text-zinc-500 text-xs flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                      <span>Đang tải danh sách giáo án...</span>
                    </div>
                  )}

                  {!loadingPlans && filteredPlans.length === 0 && (
                    <div className="py-6 text-center text-zinc-500 text-xs">
                      Không tìm thấy giáo án nào phù hợp. Bạn có thể chuyển sang tab{" "}
                      <span
                        className="text-blue-400 font-semibold cursor-pointer"
                        onClick={() => setWorkoutMode("custom")}
                      >
                        "Soạn bài tập riêng"
                      </span>{" "}
                      để chỉnh sửa bài tập trực tiếp.
                    </div>
                  )}

                  {filteredPlans.map((plan) => {
                    const isSelected = selectedPlanId === plan.id;
                    return (
                      <div
                        key={plan.id}
                        onClick={() => setSelectedPlanId(plan.id)}
                        className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                          isSelected
                            ? "bg-blue-500/15 border-blue-500/60 ring-1 ring-blue-500/30 text-white"
                            : "bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-lg bg-blue-500/20 border border-blue-500/30 text-blue-400 flex items-center justify-center font-bold text-xs uppercase">
                            {plan.planName.slice(0, 2)}
                          </div>
                          <div>
                            <p className="font-bold text-xs text-white">
                              {plan.planName}
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              {plan.totalExercises ? `${plan.totalExercises} Bài tập` : "Đầy đủ bài tập"} · {plan.durationWeeks} tuần · {plan.goal}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700">
                            {plan.daysPerWeek} buổi/tuần
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="w-4 h-4 text-blue-400" />
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Ghi chú ca tập */}
          <div className="pt-2 border-t border-zinc-800">
            <label className="block text-xs font-semibold text-zinc-300 mb-1">
              Ghi chú / Dặn dò cho ca tập:
            </label>
            <textarea
              rows={2}
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              placeholder="VD: Học viên mỏi vai nhẹ, chuyển sang tập máy Pec Fly hỗ trợ lưng..."
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
            />
          </div>

          <DialogFooter className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={submitting}
              onClick={() => onOpenChange(false)}
              className="text-xs"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              size="sm"
              disabled={submitting}
              className="bg-blue-600 hover:bg-blue-500 text-white text-xs px-4"
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                  Đang lưu...
                </>
              ) : (
                "Lưu thay đổi"
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
