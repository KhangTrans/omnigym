"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  AlertTriangle,
  Flame,
  Dumbbell,
  ShieldCheck,
  CheckCircle2,
  Calendar,
  Save,
  RotateCcw,
  Loader2,
  Info,
  Clock,
  HeartPulse,
  Play,
  Video,
  ExternalLink,
  X,
  Target,
  Layers,
  PackageCheck,
  Pencil,
  Plus,
  Trash2,
  ArrowUp,
  ArrowDown,
  RefreshCw,
  Search,
  Filter,
  Check,
  Undo2,
  SlidersHorizontal,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { OPage } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";
import { useId } from "../useId";
import { authFetch } from "@/app/AuthProvider";
import { ExerciseVideoPlayer } from "@/components/shared/ExerciseComponents";

const getApiUrl = (path: string) => {
  const base =
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000";
  const cleanBase = base.replace(/\/api\/?$/, "");
  return `${cleanBase}/api${path.startsWith("/") ? path : `/${path}`}`;
};

export interface SetDetailItem {
  setNumber: number;
  reps: number | string;
  weightKg: number;
  note?: string;
}

export interface ExerciseItem {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  targetSets: number;
  targetReps: string;
  targetWeightKg?: number;
  restSeconds?: number;
  notes?: string;
  videoUrl?: string;
  instruction?: string;
  setDetails?: SetDetailItem[];
  // Trainer customization metadata
  isCustomized?: boolean;
  isCustomAdded?: boolean;
  isReplaced?: boolean;
  originalExerciseName?: string;
}

export interface DaySchedule {
  dayOfWeek: number;
  dayTitle: string;
  exercises: ExerciseItem[];
}

export interface AvailableDayItem {
  dayOfWeek: number;
  dayLabel: string;
  timeRange: string;
}

export interface ActivePackageItem {
  cpkgId: string;
  packageName: string;
  packageType: string;
  durationDays: number;
  totalSessions: number;
  remainingSessions: number;
  packageWeeks: number;
  status: string;
  startDate?: string;
  endDate?: string;
}

interface CustomerProfile {
  customerId: string;
  fullName: string;
  gender: string;
  age: number;
  weightKg: number;
  heightCm: number;
  bmi: number;
  bodyFatPercentage?: number;
  healthNotes?: string;
  customerGoal?: string;
  customerGoalLabel?: string;
  rawGoalText?: string;
  targetWeightKg?: number;
  hasAssessment?: boolean;
  availableDays: AvailableDayItem[];
  activePackage?: ActivePackageItem;
  recommendedDurationWeeks?: number;
  recommendedDurationReason?: string;
}

interface PlanStructure {
  planName: string;
  goal: string;
  durationWeeks: number;
  daysPerWeek: number;
  isAiGenerated: boolean;
  schedule: DaySchedule[];
}

interface AiResponseData {
  success: boolean;
  message: string;
  customerSummary: {
    customerId: string;
    fullName: string;
    gender: string;
    age?: number;
    weightKg?: number;
    heightCm?: number;
    bmi?: number;
    bodyFatPercentage?: number;
    healthNotes?: string;
    availableDays?: AvailableDayItem[];
    activePackage?: ActivePackageItem;
    recommendedDurationWeeks?: number;
    recommendedDurationReason?: string;
  };
  aiInsights: {
    strategy: string;
    estimatedCaloriesBurnPerSession?: number;
    recoveryAdvice: string;
    safetyCautions: string[];
  };
  suggestedPlan: PlanStructure;
}

export interface LibraryExerciseItem {
  id: string;
  name: string;
  muscle_group: string;
  equipment?: string | null;
  level?: string | null;
  videoUrl?: string | null;
  instruction?: string | null;
  isCustom?: boolean;
}

const FALLBACK_EXERCISES: LibraryExerciseItem[] = [
  { id: "fb-1", name: "Barbell Bench Press", muscle_group: "Ngực", equipment: "Barbell", level: "Trung bình" },
  { id: "fb-2", name: "Incline Dumbbell Press", muscle_group: "Ngực", equipment: "Dumbbell", level: "Trung bình" },
  { id: "fb-3", name: "Dumbbell Flyes", muscle_group: "Ngực", equipment: "Dumbbell", level: "Cơ bản" },
  { id: "fb-4", name: "Push-ups (Hít đất)", muscle_group: "Ngực", equipment: "Bodyweight", level: "Cơ bản" },
  { id: "fb-5", name: "Barbell Back Squat", muscle_group: "Đùi & Mông", equipment: "Barbell", level: "Nâng cao" },
  { id: "fb-6", name: "Leg Press", muscle_group: "Đùi & Mông", equipment: "Machine", level: "Trung bình" },
  { id: "fb-7", name: "Romanian Deadlift", muscle_group: "Đùi sau & Mông", equipment: "Barbell", level: "Trung bình" },
  { id: "fb-8", name: "Leg Extension", muscle_group: "Đùi trước", equipment: "Machine", level: "Cơ bản" },
  { id: "fb-9", name: "Lying Leg Curl", muscle_group: "Đùi sau", equipment: "Machine", level: "Cơ bản" },
  { id: "fb-10", name: "Lat Pulldown", muscle_group: "Lưng / Xô", equipment: "Cable", level: "Cơ bản" },
  { id: "fb-11", name: "Barbell Bent-Over Row", muscle_group: "Lưng / Xô", equipment: "Barbell", level: "Trung bình" },
  { id: "fb-12", name: "Seated Cable Row", muscle_group: "Lưng / Xô", equipment: "Cable", level: "Cơ bản" },
  { id: "fb-13", name: "Pull-ups (Hít xà đơn)", muscle_group: "Lưng / Xô", equipment: "Bodyweight", level: "Nâng cao" },
  { id: "fb-14", name: "Dumbbell Overhead Shoulder Press", muscle_group: "Vai", equipment: "Dumbbell", level: "Trung bình" },
  { id: "fb-15", name: "Dumbbell Lateral Raise", muscle_group: "Vai", equipment: "Dumbbell", level: "Cơ bản" },
  { id: "fb-16", name: "Face Pulls", muscle_group: "Vai sau", equipment: "Cable", level: "Cơ bản" },
  { id: "fb-17", name: "Barbell Bicep Curl", muscle_group: "Tay trước", equipment: "Barbell", level: "Cơ bản" },
  { id: "fb-18", name: "Dumbbell Hammer Curl", muscle_group: "Tay trước", equipment: "Dumbbell", level: "Cơ bản" },
  { id: "fb-19", name: "Tricep Rope Pushdown", muscle_group: "Tay sau", equipment: "Cable", level: "Cơ bản" },
  { id: "fb-20", name: "Skull Crushers (Tricep Extension)", muscle_group: "Tay sau", equipment: "Barbell", level: "Trung bình" },
  { id: "fb-21", name: "Plank giữ thân", muscle_group: "Bụng & Core", equipment: "Bodyweight", level: "Cơ bản" },
  { id: "fb-22", name: "Hanging Leg Raise", muscle_group: "Bụng & Core", equipment: "Bodyweight", level: "Trung bình" },
  { id: "fb-23", name: "Cable Woodchoppers", muscle_group: "Bụng & Core", equipment: "Cable", level: "Trung bình" },
  { id: "fb-24", name: "Treadmill Cardio HIIT", muscle_group: "Tim mạch", equipment: "Machine", level: "Cơ bản" },
  { id: "fb-25", name: "Stationary Bike Đạp xe", muscle_group: "Tim mạch", equipment: "Machine", level: "Cơ bản" },
];

/**
 * Standardize and enrich set notes
 */
function getEnrichedSetNote(
  note?: string,
  isWarmup?: boolean,
  isMain?: boolean
): string {
  if (note && note.trim().length > 12) {
    return note.trim();
  }
  const clean = (note || "").toLowerCase().trim();
  if (isWarmup || clean.includes("khởi động") || clean.includes("warmup")) {
    return "Khởi động làm quen biên độ khớp & làm nóng cơ bắp";
  }
  if (clean.includes("nặng") || clean.includes("top")) {
    return "Hiệp chính chịu tải cao nhất (Top working set), tập trung tối đa";
  }
  if (isMain || clean.includes("chính") || clean.includes("main")) {
    return "Hiệp chính đạt mục tiêu, siết cơ chuẩn xác từng lần lặp";
  }
  return "Hiệp đệm (Feeder set), chuẩn bị vào hiệp nặng";
}

export function TrainerCustomerAiPlan() {
  const rawId = useId();
  const id = rawId ? rawId.replace(/^\$/, "") : "";

  // AI configuration parameters
  const [goal, setGoal] = useState<string>("FAT_LOSS");
  const [durationWeeks, setDurationWeeks] = useState<number>(4);
  const [daysPerWeek, setDaysPerWeek] = useState<number>(4);
  const [focusMuscleGroup, setFocusMuscleGroup] = useState<string>("");
  const [customNotes, setCustomNotes] = useState<string>("");

  const [customerProfile, setCustomerProfile] = useState<CustomerProfile | null>(null);
  const [loadingProfile, setLoadingProfile] = useState<boolean>(true);
  const [loading, setLoading] = useState<boolean>(false);
  const [saving, setSaving] = useState<boolean>(false);

  // Raw AI response data and interactive editable plan state
  const [aiResult, setAiResult] = useState<AiResponseData | null>(null);
  const [editablePlan, setEditablePlan] = useState<PlanStructure | null>(null);
  const [originalAiPlan, setOriginalAiPlan] = useState<PlanStructure | null>(null);

  const [activeDayIndex, setActiveDayIndex] = useState<number>(0);
  const [selectedExerciseForVideo, setSelectedExerciseForVideo] =
    useState<ExerciseItem | null>(null);

  // Exercise Library state for replacing/adding exercises
  const [exerciseLibrary, setExerciseLibrary] = useState<LibraryExerciseItem[]>([]);
  const [loadingLibrary, setLoadingLibrary] = useState<boolean>(false);

  // Dialog states for Trainer Manual Editing
  const [pickerModal, setPickerModal] = useState<{
    isOpen: boolean;
    mode: "replace" | "add";
    dayIndex: number;
    exerciseIndex?: number;
  } | null>(null);

  const [editExerciseModal, setEditExerciseModal] = useState<{
    isOpen: boolean;
    dayIndex: number;
    exerciseIndex: number;
    form: {
      targetSets: number;
      targetReps: string;
      targetWeightKg: number;
      restSeconds: number;
      notes: string;
      setDetails: SetDetailItem[];
    };
  } | null>(null);

  const [editPlanModal, setEditPlanModal] = useState<{
    isOpen: boolean;
    planName: string;
    goal: string;
    durationWeeks: number;
  } | null>(null);

  const [editDayTitleModal, setEditDayTitleModal] = useState<{
    isOpen: boolean;
    dayIndex: number;
    dayTitle: string;
  } | null>(null);

  // Picker filters
  const [pickerSearch, setPickerSearch] = useState<string>("");
  const [pickerCategory, setPickerCategory] = useState<string>("ALL");
  const [pickerSource, setPickerSource] = useState<"all" | "gym" | "mine">("all");

  // Load customer profile
  useEffect(() => {
    if (!id) return;
    let isMounted = true;
    async function fetchCustomerProfile() {
      try {
        setLoadingProfile(true);
        const res = await authFetch(getApiUrl(`/trainers/customers/${id}/ai-profile`));
        if (res.ok) {
          const data: CustomerProfile = await res.json();
          if (isMounted) {
            setCustomerProfile(data);
            if (data.customerGoal) {
              setGoal(data.customerGoal);
            }
            if (data.activePackage && data.activePackage.packageWeeks) {
              setDurationWeeks(data.activePackage.packageWeeks);
            } else if (data.recommendedDurationWeeks) {
              setDurationWeeks(data.recommendedDurationWeeks);
            }
            if (data.availableDays && data.availableDays.length > 0) {
              setDaysPerWeek(Math.min(Math.max(data.availableDays.length, 2), 6));
            }
          }
        }
      } catch (err) {
        console.error("Error loading client availability:", err);
      } finally {
        if (isMounted) setLoadingProfile(false);
      }
    }
    fetchCustomerProfile();
    return () => {
      isMounted = false;
    };
  }, [id]);

  // Load exercise library for manual swap/add
  useEffect(() => {
    async function loadExerciseLibrary() {
      try {
        setLoadingLibrary(true);
        const res = await authFetch(getApiUrl("/exercises?limit=250"));
        if (res.ok) {
          const json = await res.json();
          const items: LibraryExerciseItem[] = Array.isArray(json?.data)
            ? json.data
            : json?.data?.items || [];
          if (items.length > 0) {
            setExerciseLibrary(items);
            return;
          }
        }
      } catch (err) {
        console.warn("Failed to load backend exercises, using fallback library:", err);
      } finally {
        setLoadingLibrary(false);
      }
      setExerciseLibrary(FALLBACK_EXERCISES);
    }
    loadExerciseLibrary();
  }, []);

  // Generate Plan via Gemini AI
  const handleGeneratePlan = async () => {
    if (!id) {
      toast.error("Không tìm thấy mã học viên hợp lệ.");
      return;
    }

    setLoading(true);
    try {
      const res = await authFetch(
        getApiUrl(`/trainers/customers/${id}/ai-suggest-plan`),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            goal,
            durationWeeks: Number(durationWeeks),
            daysPerWeek: Number(daysPerWeek),
            focusMuscleGroup: focusMuscleGroup || undefined,
            customNotes: customNotes || undefined,
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(
          errorData.message || "Không thể kết nối đến máy chủ AI Copilot."
        );
      }

      const data: AiResponseData = await res.json();
      setAiResult(data);
      // Clone deep copy for trainer manual editing
      const clonedPlan: PlanStructure = JSON.parse(
        JSON.stringify(data.suggestedPlan)
      );
      setEditablePlan(clonedPlan);
      setOriginalAiPlan(JSON.parse(JSON.stringify(data.suggestedPlan)));
      setActiveDayIndex(0);
      toast.success(
        "Google Gemini AI đã phân tích hồ sơ và tạo giáo án rèn luyện thành công!"
      );
    } catch (err: unknown) {
      let msg =
        err instanceof Error
          ? err.message
          : "Lỗi trong quá trình tạo giáo án bằng AI.";
      if (msg === "Internal server error") {
        msg = "Máy chủ AI đang bận hoặc quá tải. Vui lòng thử lại sau giây lát.";
      }
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Revert all manual changes back to original AI suggestion
  const handleResetToAiOriginal = () => {
    if (!originalAiPlan) return;
    setEditablePlan(JSON.parse(JSON.stringify(originalAiPlan)));
    toast.info("Đã khôi phục khung giáo án gốc do AI gợi ý.");
  };

  // Move exercise up or down in current session
  const handleMoveExercise = (
    dayIndex: number,
    exerciseIndex: number,
    direction: -1 | 1
  ) => {
    if (!editablePlan) return;
    const targetSchedule = [...editablePlan.schedule];
    const currentExercises = [...targetSchedule[dayIndex].exercises];
    const newIndex = exerciseIndex + direction;

    if (newIndex < 0 || newIndex >= currentExercises.length) return;

    const [moved] = currentExercises.splice(exerciseIndex, 1);
    currentExercises.splice(newIndex, 0, moved);

    targetSchedule[dayIndex] = {
      ...targetSchedule[dayIndex],
      exercises: currentExercises,
    };

    setEditablePlan({
      ...editablePlan,
      schedule: targetSchedule,
    });
    toast.success(`Đã đổi thứ tự bài tập sang vị trí ${newIndex + 1}.`);
  };

  // Delete exercise from day
  const handleDeleteExercise = (dayIndex: number, exerciseIndex: number) => {
    if (!editablePlan) return;
    const currentExercises = editablePlan.schedule[dayIndex].exercises;
    if (currentExercises.length <= 1) {
      toast.error("Buổi tập cần duy trì ít nhất 1 bài tập.");
      return;
    }

    const removedEx = currentExercises[exerciseIndex];
    const updated = currentExercises.filter((_, idx) => idx !== exerciseIndex);

    const targetSchedule = [...editablePlan.schedule];
    targetSchedule[dayIndex] = {
      ...targetSchedule[dayIndex],
      exercises: updated,
    };

    setEditablePlan({
      ...editablePlan,
      schedule: targetSchedule,
    });
    toast.info(`Đã xóa bài tập "${removedEx.exerciseName}" khỏi buổi tập.`);
  };

  // Open Exercise Picker Modal
  const openExercisePicker = (
    mode: "replace" | "add",
    dayIndex: number,
    exerciseIndex?: number
  ) => {
    setPickerSearch("");
    setPickerCategory("ALL");
    setPickerSource("all");
    setPickerModal({
      isOpen: true,
      mode,
      dayIndex,
      exerciseIndex,
    });
  };

  // Handle Select Exercise from Library
  const handleSelectFromLibrary = (selectedEx: LibraryExerciseItem) => {
    if (!pickerModal || !editablePlan) return;

    const { mode, dayIndex, exerciseIndex } = pickerModal;
    const targetSchedule = [...editablePlan.schedule];
    const currentDay = targetSchedule[dayIndex];

    if (mode === "replace" && exerciseIndex !== undefined) {
      const prevEx = currentDay.exercises[exerciseIndex];
      const updatedExercises = [...currentDay.exercises];
      updatedExercises[exerciseIndex] = {
        ...prevEx,
        exerciseId: selectedEx.id,
        exerciseName: selectedEx.name,
        muscleGroup: selectedEx.muscle_group,
        videoUrl: selectedEx.videoUrl || undefined,
        instruction: selectedEx.instruction || undefined,
        isCustomized: true,
        isReplaced: true,
        originalExerciseName: prevEx.isReplaced
          ? prevEx.originalExerciseName
          : prevEx.exerciseName,
      };
      targetSchedule[dayIndex] = {
        ...currentDay,
        exercises: updatedExercises,
      };
      toast.success(
        `Đã đổi bài tập thành "${selectedEx.name}" (Thay cho ${prevEx.exerciseName}).`
      );
    } else if (mode === "add") {
      const newEx: ExerciseItem = {
        exerciseId: selectedEx.id,
        exerciseName: selectedEx.name,
        muscleGroup: selectedEx.muscle_group,
        targetSets: 3,
        targetReps: "10-12",
        targetWeightKg: 0,
        restSeconds: 60,
        notes: "Kiểm soát kỹ thuật, gồng chắc nhóm cơ đích.",
        videoUrl: selectedEx.videoUrl || undefined,
        instruction: selectedEx.instruction || undefined,
        setDetails: [
          {
            setNumber: 1,
            reps: 12,
            weightKg: 0,
            note: "Khởi động làm quen biên độ",
          },
          {
            setNumber: 2,
            reps: 10,
            weightKg: 0,
            note: "Hiệp chính - Tăng tải dần",
          },
          {
            setNumber: 3,
            reps: 10,
            weightKg: 0,
            note: "Hiệp chính - Siết cơ tối đa",
          },
        ],
        isCustomized: true,
        isCustomAdded: true,
      };
      targetSchedule[dayIndex] = {
        ...currentDay,
        exercises: [...currentDay.exercises, newEx],
      };
      toast.success(`Đã thêm bài tập "${selectedEx.name}" vào buổi tập.`);
    }

    setEditablePlan({
      ...editablePlan,
      schedule: targetSchedule,
    });
    setPickerModal(null);
  };

  // Open Edit Parameters Modal
  const openEditExerciseModal = (dayIndex: number, exerciseIndex: number) => {
    if (!editablePlan) return;
    const ex = editablePlan.schedule[dayIndex].exercises[exerciseIndex];
    const initialSets =
      ex.setDetails && ex.setDetails.length > 0
        ? JSON.parse(JSON.stringify(ex.setDetails))
        : Array.from({ length: ex.targetSets || 3 }, (_, i) => ({
            setNumber: i + 1,
            reps: ex.targetReps || "10-12",
            weightKg: ex.targetWeightKg || 0,
            note: i === 0 ? "Khởi động" : "Hiệp chính",
          }));

    setEditExerciseModal({
      isOpen: true,
      dayIndex,
      exerciseIndex,
      form: {
        targetSets: ex.targetSets || initialSets.length,
        targetReps: ex.targetReps || "10-12",
        targetWeightKg: ex.targetWeightKg || 0,
        restSeconds: ex.restSeconds || 60,
        notes: ex.notes || "",
        setDetails: initialSets,
      },
    });
  };

  // Save changes from Edit Parameters Modal
  const handleSaveExerciseParameters = () => {
    if (!editExerciseModal || !editablePlan) return;
    const { dayIndex, exerciseIndex, form } = editExerciseModal;

    const targetSchedule = [...editablePlan.schedule];
    const currentExercises = [...targetSchedule[dayIndex].exercises];
    const targetEx = currentExercises[exerciseIndex];

    currentExercises[exerciseIndex] = {
      ...targetEx,
      targetSets: Number(form.targetSets),
      targetReps: form.targetReps.trim() || "10",
      targetWeightKg: Number(form.targetWeightKg) || 0,
      restSeconds: Number(form.restSeconds) || 60,
      notes: form.notes.trim() || undefined,
      setDetails: form.setDetails,
      isCustomized: true,
    };

    targetSchedule[dayIndex] = {
      ...targetSchedule[dayIndex],
      exercises: currentExercises,
    };

    setEditablePlan({
      ...editablePlan,
      schedule: targetSchedule,
    });
    setEditExerciseModal(null);
    toast.success(
      `Đã cập nhật thông số và giáo trình bài "${targetEx.exerciseName}".`
    );
  };

  // Save Plan to Backend Database
  const handleSavePlan = async (activateImmediately: boolean) => {
    if (!editablePlan) return;
    if (!id) {
      toast.error("Không tìm thấy mã học viên hợp lệ.");
      return;
    }
    setSaving(true);
    try {
      const res = await authFetch(
        getApiUrl(`/trainers/customers/${id}/save-ai-plan`),
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            planName: editablePlan.planName,
            goal: editablePlan.goal,
            durationWeeks: editablePlan.durationWeeks,
            activateImmediately,
            schedule: editablePlan.schedule.map((day) => ({
              dayOfWeek: day.dayOfWeek,
              dayTitle: day.dayTitle,
              exercises: day.exercises.map((ex) => ({
                exerciseId: ex.exerciseId,
                targetSets: Number(ex.targetSets),
                targetReps: String(ex.targetReps),
                targetWeightKg: ex.targetWeightKg ? Number(ex.targetWeightKg) : undefined,
                restSeconds: ex.restSeconds ? Number(ex.restSeconds) : 60,
                notes: ex.notes || undefined,
                setDetails:
                  ex.setDetails && ex.setDetails.length > 0
                    ? ex.setDetails
                    : undefined,
              })),
            })),
          }),
        }
      );

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.message || "Lỗi khi lưu giáo án rèn luyện.");
      }

      toast.success(
        activateImmediately
          ? "Đã lưu và kích hoạt giáo án (đã qua HLV kiểm duyệt) thành công cho học viên!"
          : "Đã lưu giáo án vào danh sách bản nháp!"
      );
    } catch (err: unknown) {
      let msg =
        err instanceof Error ? err.message : "Lỗi khi lưu giáo án rèn luyện.";
      if (msg === "Internal server error") {
        msg = "Máy chủ lưu trữ đang bận. Vui lòng thử lại sau ít phút.";
      }
      toast.error(msg);
    } finally {
      setSaving(false);
    }
  };

  // Count modifications compared to original AI suggestion
  const totalModifications = useMemo(() => {
    if (!editablePlan || !originalAiPlan) return 0;
    let count = 0;
    if (editablePlan.planName !== originalAiPlan.planName) count++;
    if (editablePlan.goal !== originalAiPlan.goal) count++;
    if (editablePlan.durationWeeks !== originalAiPlan.durationWeeks) count++;

    editablePlan.schedule.forEach((day, dIdx) => {
      const origDay = originalAiPlan.schedule[dIdx];
      if (!origDay || day.dayTitle !== origDay.dayTitle) count++;
      day.exercises.forEach((ex) => {
        if (ex.isCustomized || ex.isCustomAdded || ex.isReplaced) {
          count++;
        }
      });
    });
    return count;
  }, [editablePlan, originalAiPlan]);

  // Filtered exercises for Picker Modal
  const filteredLibraryExercises = useMemo(() => {
    return exerciseLibrary.filter((ex) => {
      // Source filter
      if (pickerSource === "gym" && ex.isCustom) return false;
      if (pickerSource === "mine" && !ex.isCustom) return false;

      // Category filter
      if (pickerCategory !== "ALL") {
        const cat = pickerCategory.toLowerCase();
        const mg = (ex.muscle_group || "").toLowerCase();
        if (!mg.includes(cat)) return false;
      }

      // Keyword search
      if (!pickerSearch.trim()) return true;
      const term = pickerSearch.toLowerCase().trim();
      return (
        ex.name.toLowerCase().includes(term) ||
        (ex.muscle_group || "").toLowerCase().includes(term) ||
        (ex.equipment || "").toLowerCase().includes(term)
      );
    });
  }, [exerciseLibrary, pickerSearch, pickerCategory, pickerSource]);

  return (
    <OPage
      area="trainer"
      title="Trợ lý AI Gợi Ý Giáo Án Tập Luyện (AI Copilot)"
      parent={{
        label:
          aiResult?.customerSummary?.fullName ||
          customerProfile?.fullName ||
          "Hồ sơ học viên",
        to: `/trainer/customers/${id}`,
      }}
    >
      {/* HEADER BANNER */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-white/[0.08] bg-[#111622] px-5 py-4">
        <div>
          <h2 className="font-semibold text-white text-sm tracking-tight flex items-center gap-2">
            <Sparkles className="size-4 text-emerald-400" />
            Thiết kế giáo án cá nhân hóa &amp; Cho phép HLV tinh chỉnh thủ công
          </h2>
          <p className="text-zinc-400 text-xs mt-0.5">
            AI tự động phân tích chỉ số sinh học, bệnh lý, chấn thương và mục tiêu. HLV toàn quyền kiểm tra, thay thế bài tập hoặc điều chỉnh mức tạ, số hiệp trước khi áp dụng.
          </p>
        </div>
        <div className="hidden sm:flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-white/[0.04] border border-white/[0.08] px-2.5 py-1 text-xs text-zinc-300">
            <ShieldCheck className="size-3.5 text-emerald-400" />
            Kiểm soát chấn thương &amp; An toàn
          </span>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-2 items-start">
        {/* LEFT COLUMN: PARAMETER SETUP */}
        <div className="lg:col-span-4 min-w-0 lg:sticky lg:top-4 lg:self-start lg:max-h-[calc(100vh-2rem)] lg:overflow-y-auto pr-1 flex flex-col gap-5">
          <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
            <div className="flex items-center gap-2 border-b border-white/[0.08] pb-3">
              <Dumbbell className="size-4 text-emerald-400" />
              <h3 className="font-semibold text-white text-xs">
                Cấu hình tham số AI
              </h3>
            </div>

            {/* 1. Fitness Goal */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="size-3.5" /> Mục tiêu thể hình
                </span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-300 border border-emerald-500/20 font-medium">
                  {customerProfile?.hasAssessment ? "Khảo sát học viên" : "Tự động trích xuất"}
                </span>
              </div>
              <div className="text-sm font-bold text-white">
                {customerProfile?.customerGoalLabel || "Giảm mỡ & Săn chắc"}
              </div>
              {customerProfile?.rawGoalText ? (
                <p className="text-[11px] text-zinc-300 italic">
                  Khảo sát: &ldquo;{customerProfile.rawGoalText}&rdquo;
                  {customerProfile.targetWeightKg && (
                    <span className="text-emerald-400 font-medium">
                      {" "}
                      • Mục tiêu: {customerProfile.targetWeightKg} kg
                    </span>
                  )}
                </p>
              ) : (
                <p className="text-[11px] text-zinc-400">
                  (Dựa trên chỉ số thể trạng học viên)
                </p>
              )}
              <div className="mt-1 pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-[10px] text-zinc-400 shrink-0">Thay đổi nếu cần:</span>
                <select
                  value={goal}
                  onChange={(e) => setGoal(e.target.value)}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-2.5 py-1 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  <option value="FAT_LOSS">Giảm mỡ &amp; Săn chắc (Fat Loss)</option>
                  <option value="MUSCLE_GAIN">Tăng cơ &amp; Phì đại cơ bắp (Hypertrophy)</option>
                  <option value="STRENGTH">Sức mạnh tối đa (Strength)</option>
                  <option value="GENERAL_FITNESS">Thể lực &amp; Sức bền toàn diện</option>
                </select>
              </div>
            </div>

            {/* 2. Package & Duration */}
            <div className="p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] flex flex-col gap-2.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                  <PackageCheck className="size-3.5" /> Gói PT &amp; Thời lượng
                </span>
                {customerProfile?.activePackage && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-medium">
                    {customerProfile.activePackage.status === "ACTIVE" ? "Đang hoạt động" : "Chờ kích hoạt"}
                  </span>
                )}
              </div>

              {customerProfile?.activePackage ? (
                <div className="space-y-1 rounded-lg bg-[#111622] p-2.5 border border-white/[0.04]">
                  <div className="text-xs font-bold text-white flex items-center justify-between">
                    <span>{customerProfile.activePackage.packageName}</span>
                    <span className="text-[10px] px-1.5 py-0.5 rounded bg-white/[0.05] text-zinc-400">
                      {customerProfile.activePackage.packageType}
                    </span>
                  </div>
                  <div className="flex items-center gap-2 text-[11px] text-zinc-400 flex-wrap">
                    <span>Tổng: <strong className="text-zinc-200">{customerProfile.activePackage.totalSessions} buổi</strong></span>
                    <span>•</span>
                    <span>Còn lại: <strong className="text-emerald-400 font-semibold">{customerProfile.activePackage.remainingSessions} buổi</strong></span>
                    <span>•</span>
                    <span>Hạn: <strong className="text-zinc-200">{customerProfile.activePackage.durationDays} ngày</strong></span>
                  </div>
                  <div className="text-[11px] text-emerald-400 font-medium pt-0.5 flex items-center gap-1">
                    <span>✓ Thời lượng gói:</span>
                    <strong>{customerProfile.activePackage.packageWeeks} tuần</strong>
                  </div>
                </div>
              ) : (
                <div className="text-[11px] text-zinc-400 italic">
                  Chưa có gói PT riêng. Áp dụng thời lượng tối ưu theo sinh học.
                </div>
              )}

              <div className="pt-2 border-t border-white/[0.06] flex items-center justify-between gap-2">
                <span className="text-[10px] text-zinc-400 shrink-0">Số tuần giáo án:</span>
                <select
                  value={durationWeeks}
                  onChange={(e) => setDurationWeeks(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#111622] px-2.5 py-1 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  <option value={2}>2 tuần (Khởi động)</option>
                  <option value={4}>4 tuần (Tiêu chuẩn 1 tháng)</option>
                  <option value={8}>8 tuần (Lộ trình 2 tháng)</option>
                  <option value={12}>12 tuần (Chuyển hóa hoàn chỉnh)</option>
                </select>
              </div>
            </div>

            {/* 3. Frequency */}
            <div>
              <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
                <span>Số buổi tập mỗi tuần:</span>
                <span className="text-emerald-400 font-bold">{daysPerWeek} buổi/tuần</span>
              </label>
              <div className="mt-1.5">
                <select
                  value={daysPerWeek}
                  onChange={(e) => setDaysPerWeek(Number(e.target.value))}
                  className="w-full rounded-lg border border-white/[0.08] bg-[#090d14] px-2.5 py-1.5 text-xs text-white focus:border-white/20 focus:outline-none"
                >
                  {customerProfile?.availableDays && customerProfile.availableDays.length > 0 ? (
                    <>
                      <option value={customerProfile.availableDays.length}>
                        {customerProfile.availableDays.length} buổi/tuần (Khớp 100% lịch rảnh: {customerProfile.availableDays.map(d => d.dayLabel).join(', ')})
                      </option>
                      {[2, 3, 4, 5, 6].filter(n => n !== customerProfile.availableDays.length).map(n => (
                        <option key={n} value={n}>
                          {n} buổi/tuần
                        </option>
                      ))}
                    </>
                  ) : (
                    <>
                      <option value={2}>2 buổi/tuần</option>
                      <option value={3}>3 buổi/tuần (Cơ bản)</option>
                      <option value={4}>4 buổi/tuần (Khuyên dùng)</option>
                      <option value={5}>5 buổi/tuần</option>
                      <option value={6}>6 buổi/tuần</option>
                    </>
                  )}
                </select>
              </div>
            </div>

            {/* Muscle Focus */}
            <div>
              <label className="text-xs font-medium text-zinc-300">
                Nhóm cơ ưu tiên (Tùy chọn)
              </label>
              <Input
                placeholder="VD: Ngực trên, Vai trước, Cơ đùi sau..."
                value={focusMuscleGroup}
                onChange={(e) => setFocusMuscleGroup(e.target.value)}
                className="mt-1.5 bg-[#090d14] text-xs border-white/[0.08] rounded-lg"
              />
            </div>

            {/* Notes */}
            <div>
              <label className="text-xs font-medium text-zinc-300">
                Ghi chú bổ sung từ HLV cho AI
              </label>
              <Textarea
                rows={3}
                placeholder="VD: Học viên từng đau khớp gối nhẹ, ưu tiên máy tập cố định hơn tạ tự do..."
                value={customNotes}
                onChange={(e) => setCustomNotes(e.target.value)}
                className="mt-1.5 bg-[#090d14] text-xs border-white/[0.08] rounded-lg"
              />
            </div>

            <Button
              onClick={handleGeneratePlan}
              disabled={loading}
              className="mt-2 w-full bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold py-2.5 rounded-lg text-xs shadow-xs cursor-pointer transition-all active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 size-4 animate-spin" />
                  AI đang thiết kế giáo án...
                </>
              ) : (
                <>
                  <Sparkles className="mr-2 size-4 text-zinc-950" />
                  Sinh đề xuất giáo án thông minh
                </>
              )}
            </Button>
          </div>
        </div>

        {/* RIGHT COLUMN: AI RESULTS & EDITABLE BREAKDOWN */}
        <div className="lg:col-span-8 min-w-0 flex flex-col gap-5">
          {!editablePlan && !loading && (
            <div className="card-surface p-12 bg-[#111622] border border-dashed border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <div className="size-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-3">
                <Dumbbell className="size-6" />
              </div>
              <h3 className="font-semibold text-white text-sm">
                Chưa có bản thảo giáo án
              </h3>
              <p className="mt-1.5 text-xs text-zinc-400 max-w-md">
                Kiểm tra thông số mục tiêu học viên ở cột bên trái và nhấn{" "}
                <span className="text-emerald-400 font-medium">
                  &quot;Sinh đề xuất giáo án thông minh&quot;
                </span>{" "}
                để AI lập kế hoạch chi tiết từng hiệp và mức tạ.
              </p>
            </div>
          )}

          {loading && (
            <div className="card-surface p-12 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col items-center justify-center text-center">
              <Loader2 className="size-8 animate-spin text-emerald-400 mb-3" />
              <h3 className="font-semibold text-white text-sm">
                Google Gemini AI đang tính toán &amp; thiết kế giáo án...
              </h3>
              <p className="mt-2 text-xs text-zinc-400 max-w-md">
                Phân tích chỉ số BMI, chấn thương và đối chiếu với kho bài tập OmniGym...
              </p>
            </div>
          )}

          {editablePlan && !loading && (
            <>
              {/* Biometrics card */}
              {aiResult && (
                <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                    <div>
                      <h3 className="font-semibold text-white text-xs flex items-center gap-2">
                        <HeartPulse className="size-4 text-emerald-400" />
                        Phân tích thể trạng: {aiResult.customerSummary.fullName}
                      </h3>
                      <div className="flex flex-wrap items-center gap-3 mt-1.5 text-[11px] text-zinc-400 tabular-nums">
                        <span>Tuổi: <strong className="text-zinc-200">{aiResult.customerSummary.age || 25}</strong></span>
                        <span>Chiều cao: <strong className="text-zinc-200">{aiResult.customerSummary.heightCm || 170} cm</strong></span>
                        <span>Cân nặng: <strong className="text-zinc-200">{aiResult.customerSummary.weightKg || 70} kg</strong></span>
                        <span>BMI: <strong className="text-emerald-400">{aiResult.customerSummary.bmi || 24.2}</strong></span>
                        {aiResult.customerSummary.bodyFatPercentage && (
                          <span>Mỡ cơ thể: <strong className="text-emerald-400">{aiResult.customerSummary.bodyFatPercentage}%</strong></span>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="flex items-center gap-1 rounded-full bg-orange-500/10 border border-orange-500/20 px-2.5 py-1 text-xs font-medium text-orange-400 tabular-nums">
                        <Flame className="size-3.5" />
                        ~{aiResult.aiInsights.estimatedCaloriesBurnPerSession || 350} kcal/buổi
                      </span>
                    </div>
                  </div>

                  {/* Safety cautions */}
                  {aiResult.aiInsights.safetyCautions && aiResult.aiInsights.safetyCautions.length > 0 && (
                    <div className="rounded-lg border border-amber-500/20 bg-amber-500/10 p-3.5 text-xs">
                      <div className="flex items-center gap-2 font-semibold text-amber-300">
                        <AlertTriangle className="size-4 shrink-0" />
                        Cảnh báo an toàn &amp; Phòng tránh chấn thương
                      </div>
                      <ul className="mt-2 list-disc list-inside space-y-1 text-zinc-300 pl-1 text-[11px]">
                        {aiResult.aiInsights.safetyCautions.map((caution, idx) => (
                          <li key={idx}>{caution}</li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {/* Strategy & Recovery */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
                      <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
                        <ShieldCheck className="size-3.5" />
                        Chiến lược huấn luyện AI
                      </span>
                      <p className="text-zinc-300 text-[11px] leading-relaxed">
                        {aiResult.aiInsights.strategy}
                      </p>
                    </div>

                    <div className="rounded-lg bg-[#090d14] border border-white/[0.08] p-3">
                      <span className="font-medium text-emerald-400 flex items-center gap-1.5 mb-1">
                        <Info className="size-3.5" />
                        Dinh dưỡng &amp; Phục hồi cơ
                      </span>
                      <p className="text-zinc-300 text-[11px] leading-relaxed">
                        {aiResult.aiInsights.recoveryAdvice}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* TRAINER REVIEW & MANUAL EDITING TOOLBAR */}
              <div className="card-surface p-4 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <SlidersHorizontal className="size-3.5" />
                    Chế độ kiểm duyệt HLV
                  </span>
                  {totalModifications > 0 ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                      <Pencil className="size-3" />
                      Đã sửa {totalModifications} chi tiết bằng tay
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-medium bg-zinc-800 text-zinc-300">
                      Nguyên bản AI gợi ý
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2 self-stretch sm:self-auto justify-end">
                  {totalModifications > 0 && (
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={handleResetToAiOriginal}
                      className="text-xs text-zinc-400 hover:text-white cursor-pointer h-8"
                    >
                      <Undo2 className="mr-1.5 size-3.5" />
                      Khôi phục AI gốc
                    </Button>
                  )}
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setEditPlanModal({
                        isOpen: true,
                        planName: editablePlan.planName,
                        goal: editablePlan.goal,
                        durationWeeks: editablePlan.durationWeeks,
                      })
                    }
                    className="text-xs border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white cursor-pointer h-8"
                  >
                    <Pencil className="mr-1.5 size-3.5 text-emerald-400" />
                    Sửa tên giáo án
                  </Button>
                </div>
              </div>

              {/* DETAILED DAILY SCHEDULE WITH EDITING CONTROLS */}
              <div className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl flex flex-col gap-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.08] pb-3">
                  <div className="flex items-center gap-2">
                    <Calendar className="size-4 text-emerald-400" />
                    <h3 className="font-semibold text-white text-xs sm:text-sm">
                      {editablePlan.planName}
                    </h3>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                      <Clock className="size-3 text-emerald-400" />
                      {editablePlan.durationWeeks} tuần • {editablePlan.schedule.length} buổi/tuần
                    </span>
                  </div>
                </div>

                {/* Day tabs */}
                <div className="flex gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:pb-0 scrollbar-none snap-x">
                  {editablePlan.schedule.map((day, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveDayIndex(idx)}
                      className={cn(
                        "px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer shrink-0 snap-start flex items-center gap-1.5",
                        activeDayIndex === idx
                          ? "bg-emerald-500 text-zinc-950 font-semibold shadow-xs"
                          : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.08]"
                      )}
                    >
                      <span>{day.dayTitle.split(":")[0] || `Buổi ${idx + 1}`}</span>
                      <span
                        className={cn(
                          "px-1.5 py-0.2 rounded-full text-[10px] font-mono",
                          activeDayIndex === idx
                            ? "bg-zinc-950/20 text-zinc-950 font-bold"
                            : "bg-white/[0.08] text-zinc-400"
                        )}
                      >
                        {day.exercises.length}
                      </span>
                    </button>
                  ))}
                </div>

                {/* Current Active Day Details */}
                {editablePlan.schedule[activeDayIndex] && (
                  <div className="flex flex-col gap-3.5">
                    {/* Day Title Bar & Edit Title */}
                    <div className="flex items-center justify-between bg-[#090d14] p-3 rounded-lg border border-white/[0.06]">
                      <div className="flex items-center gap-2">
                        <div className="text-xs font-semibold text-emerald-400 flex items-center gap-1.5">
                          <Dumbbell className="size-3.5" />
                          {editablePlan.schedule[activeDayIndex].dayTitle}
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setEditDayTitleModal({
                              isOpen: true,
                              dayIndex: activeDayIndex,
                              dayTitle:
                                editablePlan.schedule[activeDayIndex].dayTitle,
                            })
                          }
                          className="p-1 rounded text-zinc-500 hover:text-zinc-200 transition cursor-pointer"
                          title="Đổi tiêu đề buổi tập"
                        >
                          <Pencil className="size-3" />
                        </button>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          type="button"
                          size="sm"
                          variant="outline"
                          onClick={() => openExercisePicker("add", activeDayIndex)}
                          className="h-7 text-[11px] border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 cursor-pointer"
                        >
                          <Plus className="size-3 mr-1" />
                          Thêm bài tập
                        </Button>
                      </div>
                    </div>

                    {/* Exercises list */}
                    <div className="space-y-3.5">
                      {editablePlan.schedule[activeDayIndex].exercises.map(
                        (ex, eIdx) => (
                          <div
                            key={ex.exerciseId + "-" + eIdx}
                            className={cn(
                              "rounded-xl bg-[#090d14] border overflow-hidden transition-all",
                              ex.isCustomAdded
                                ? "border-amber-500/30 hover:border-amber-500/50"
                                : ex.isReplaced
                                ? "border-cyan-500/30 hover:border-cyan-500/50"
                                : ex.isCustomized
                                ? "border-emerald-500/30 hover:border-emerald-500/50"
                                : "border-white/[0.08] hover:border-white/[0.14]"
                            )}
                          >
                            {/* Exercise Header */}
                            <div className="p-3.5 bg-[#111622]/70 border-b border-white/[0.06] flex flex-col md:flex-row md:items-center justify-between gap-3">
                              <div className="flex items-start sm:items-center gap-3 min-w-0">
                                <span className="flex items-center justify-center size-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold text-xs shrink-0 mt-0.5 sm:mt-0 font-mono">
                                  {String(eIdx + 1).padStart(2, "0")}
                                </span>
                                <div>
                                  <div className="flex items-center gap-2 flex-wrap">
                                    <h4 className="font-bold text-xs sm:text-sm text-white">
                                      {ex.exerciseName}
                                    </h4>
                                    <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                                      {ex.muscleGroup}
                                    </span>

                                    {/* Badges indicating modification state */}
                                    {ex.isReplaced ? (
                                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20 flex items-center gap-1">
                                        <RefreshCw className="size-2.5" />
                                        HLV đã đổi bài
                                      </span>
                                    ) : ex.isCustomAdded ? (
                                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center gap-1">
                                        <Plus className="size-2.5" />
                                        HLV thêm mới
                                      </span>
                                    ) : ex.isCustomized ? (
                                      <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
                                        <Pencil className="size-2.5" />
                                        HLV đã sửa
                                      </span>
                                    ) : (
                                      <span className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-white/[0.05] text-zinc-400 border border-white/[0.08] flex items-center gap-1">
                                        <Sparkles className="size-2.5 text-emerald-400" />
                                        Gợi ý AI
                                      </span>
                                    )}
                                  </div>

                                  {ex.isReplaced && ex.originalExerciseName && (
                                    <p className="text-[10px] text-zinc-400 mt-0.5">
                                      Thay thế cho: <span className="line-through text-zinc-500">{ex.originalExerciseName}</span>
                                    </p>
                                  )}

                                  <div className="flex items-center gap-2.5 mt-1 text-[11px] text-zinc-400 flex-wrap">
                                    <span className="flex items-center gap-1">
                                      <Clock className="size-3 text-zinc-500" />
                                      Nghỉ: <strong className="text-zinc-300 font-medium">{ex.restSeconds || 60}s</strong>
                                    </span>
                                    <span>•</span>
                                    <span>
                                      Tổng: <strong className="text-emerald-400 font-medium">{ex.targetSets} hiệp</strong>
                                    </span>
                                    <span>•</span>
                                    <span>
                                      Lần lặp: <strong className="text-zinc-200 font-medium">{ex.targetReps} reps</strong>
                                    </span>
                                    {ex.targetWeightKg !== undefined && (
                                      <>
                                        <span>•</span>
                                        <span>
                                          Mức tạ: <strong className="text-amber-400 font-bold">{ex.targetWeightKg > 0 ? `${ex.targetWeightKg} kg` : "Bodyweight"}</strong>
                                        </span>
                                      </>
                                    )}
                                  </div>
                                </div>
                              </div>

                              {/* Action buttons toolbar: Swap, Edit, Move, Delete */}
                              <div className="flex items-center gap-1.5 flex-wrap self-end md:self-center shrink-0">
                                {/* Video button */}
                                {ex.videoUrl && (
                                  <button
                                    type="button"
                                    onClick={() => setSelectedExerciseForVideo(ex)}
                                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition cursor-pointer"
                                    title="Xem video kỹ thuật chuẩn"
                                  >
                                    <Play className="size-3 fill-emerald-400 text-emerald-400 shrink-0" />
                                    <span className="hidden sm:inline">Video</span>
                                  </button>
                                )}

                                {/* Swap Exercise Button */}
                                <button
                                  type="button"
                                  onClick={() =>
                                    openExercisePicker("replace", activeDayIndex, eIdx)
                                  }
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-blue-500/10 text-blue-300 border border-blue-500/20 hover:bg-blue-500/20 transition cursor-pointer"
                                  title="Đổi sang bài tập khác từ thư viện"
                                >
                                  <RefreshCw className="size-3 text-blue-400 shrink-0" />
                                  <span>Đổi bài</span>
                                </button>

                                {/* Edit Parameters Button */}
                                <button
                                  type="button"
                                  onClick={() => openEditExerciseModal(activeDayIndex, eIdx)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-[11px] font-medium bg-white/[0.06] text-zinc-200 border border-white/[0.1] hover:bg-white/[0.12] transition cursor-pointer"
                                  title="Chỉnh sửa số hiệp, lần lặp, mức tạ, thời gian nghỉ"
                                >
                                  <Pencil className="size-3 text-emerald-400 shrink-0" />
                                  <span>Sửa thông số</span>
                                </button>

                                {/* Reorder buttons */}
                                <div className="flex items-center bg-[#090d14] rounded-lg border border-white/[0.08] p-0.5">
                                  <button
                                    type="button"
                                    disabled={eIdx === 0}
                                    onClick={() => handleMoveExercise(activeDayIndex, eIdx, -1)}
                                    className="p-1 rounded text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    title="Chuyển lên trên"
                                  >
                                    <ArrowUp className="size-3" />
                                  </button>
                                  <button
                                    type="button"
                                    disabled={
                                      eIdx ===
                                      editablePlan.schedule[activeDayIndex].exercises.length - 1
                                    }
                                    onClick={() => handleMoveExercise(activeDayIndex, eIdx, 1)}
                                    className="p-1 rounded text-zinc-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                                    title="Chuyển xuống dưới"
                                  >
                                    <ArrowDown className="size-3" />
                                  </button>
                                </div>

                                {/* Delete Exercise Button */}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteExercise(activeDayIndex, eIdx)}
                                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition cursor-pointer border border-rose-500/20"
                                  title="Xóa bài tập này khỏi buổi"
                                >
                                  <Trash2 className="size-3" />
                                </button>
                              </div>
                            </div>

                            {/* Desktop Table View of Sets */}
                            <div className="hidden sm:block overflow-x-auto scrollbar-thin">
                              <table className="w-full min-w-[620px] text-left text-xs table-auto">
                                <thead>
                                  <tr className="bg-[#0b101b] text-zinc-400 uppercase text-[10px] font-semibold tracking-wider border-b border-white/[0.04]">
                                    <th className="py-2.5 px-3.5 w-16 text-center whitespace-nowrap">Hiệp</th>
                                    <th className="py-2.5 px-3.5 w-28 whitespace-nowrap">Phân loại</th>
                                    <th className="py-2.5 px-3.5 w-32 text-center whitespace-nowrap">Số reps</th>
                                    <th className="py-2.5 px-3.5 w-36 text-center whitespace-nowrap">Mức tạ (kg)</th>
                                    <th className="py-2.5 px-3.5 min-w-[220px] whitespace-nowrap">Mục tiêu &amp; Hướng dẫn hiệp</th>
                                  </tr>
                                </thead>
                                <tbody className="divide-y divide-white/[0.04]">
                                  {ex.setDetails && ex.setDetails.length > 0 ? (
                                    ex.setDetails.map((s, sIdx) => {
                                      const isWarmup =
                                        s.note?.toLowerCase().includes("khởi động") ||
                                        s.note?.toLowerCase().includes("warmup") ||
                                        (sIdx === 0 && ex.setDetails!.length > 2);
                                      const isMain =
                                        s.note?.toLowerCase().includes("chính") ||
                                        s.note?.toLowerCase().includes("main") ||
                                        s.note?.toLowerCase().includes("nặng") ||
                                        sIdx === ex.setDetails!.length - 1;
                                      return (
                                        <tr
                                          key={sIdx}
                                          className="hover:bg-white/[0.02] transition-colors"
                                        >
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] font-semibold text-zinc-200 font-mono">
                                              {s.setNumber}
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 whitespace-nowrap">
                                            {isWarmup ? (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                                                Khởi động
                                              </span>
                                            ) : isMain ? (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                                Hiệp chính
                                              </span>
                                            ) : (
                                              <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                                                Tăng tải
                                              </span>
                                            )}
                                          </td>
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="text-zinc-100 font-semibold text-xs tabular-nums font-mono">
                                              {s.reps}
                                            </span>
                                            <span className="text-zinc-500 text-[10px] ml-1">
                                              reps
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                            <span className="text-amber-400 font-bold text-xs tabular-nums font-mono">
                                              {s.weightKg > 0 ? `${s.weightKg} kg` : "Bodyweight"}
                                            </span>
                                          </td>
                                          <td className="py-2.5 px-3.5 text-zinc-300 text-[11px] leading-relaxed">
                                            {getEnrichedSetNote(s.note, isWarmup, isMain)}
                                          </td>
                                        </tr>
                                      );
                                    })
                                  ) : (
                                    <tr className="hover:bg-white/[0.02]">
                                      <td className="py-2.5 px-3.5 text-center whitespace-nowrap">
                                        <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] text-[11px] font-semibold text-zinc-200 font-mono">
                                          {ex.targetSets}
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3.5 whitespace-nowrap">
                                        <span className="inline-flex items-center px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                          Tiêu chuẩn
                                        </span>
                                      </td>
                                      <td className="py-2.5 px-3.5 text-center font-semibold text-zinc-100 text-xs whitespace-nowrap font-mono">
                                        {ex.targetReps}
                                      </td>
                                      <td className="py-2.5 px-3.5 text-center text-amber-400 font-bold text-xs whitespace-nowrap font-mono">
                                        {ex.targetWeightKg
                                          ? `${ex.targetWeightKg} kg`
                                          : "Bodyweight"}
                                      </td>
                                      <td className="py-2.5 px-3.5 text-zinc-300 text-[11px] leading-relaxed">
                                        {ex.notes || "Kiểm soát nhịp thở, siết chặt cơ đích khi co ngắn"}
                                      </td>
                                    </tr>
                                  )}
                                </tbody>
                              </table>
                            </div>

                            {/* Mobile View */}
                            <div className="block sm:hidden divide-y divide-white/[0.04] p-3 space-y-2.5">
                              {ex.setDetails && ex.setDetails.length > 0 ? (
                                ex.setDetails.map((s, sIdx) => {
                                  const isWarmup =
                                    s.note?.toLowerCase().includes("khởi động") ||
                                    s.note?.toLowerCase().includes("warmup") ||
                                    (sIdx === 0 && ex.setDetails!.length > 2);
                                  const isMain =
                                    s.note?.toLowerCase().includes("chính") ||
                                    s.note?.toLowerCase().includes("main") ||
                                    s.note?.toLowerCase().includes("nặng") ||
                                    sIdx === ex.setDetails!.length - 1;
                                  return (
                                    <div
                                      key={sIdx}
                                      className="pt-2.5 first:pt-0 flex flex-col gap-1.5"
                                    >
                                      <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2">
                                          <span className="inline-flex items-center justify-center size-5 rounded bg-white/[0.05] border border-white/[0.08] text-[11px] font-semibold text-zinc-200 font-mono">
                                            {s.setNumber}
                                          </span>
                                          {isWarmup ? (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                                              Khởi động
                                            </span>
                                          ) : isMain ? (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                                              Hiệp chính
                                            </span>
                                          ) : (
                                            <span className="inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                                              Tăng tải
                                            </span>
                                          )}
                                        </div>
                                        <div className="flex items-center gap-2 font-semibold text-xs tabular-nums font-mono">
                                          <span className="text-zinc-100">{s.reps} reps</span>
                                          <span className="text-zinc-600">×</span>
                                          <span className="text-amber-400 font-bold">
                                            {s.weightKg > 0 ? `${s.weightKg} kg` : "Bodyweight"}
                                          </span>
                                        </div>
                                      </div>
                                      <p className="text-[11px] text-zinc-400 pl-7 leading-relaxed">
                                        {getEnrichedSetNote(s.note, isWarmup, isMain)}
                                      </p>
                                    </div>
                                  );
                                })
                              ) : (
                                <div className="flex items-center justify-between text-xs py-1">
                                  <span className="text-zinc-300">
                                    {ex.targetSets} hiệp × {ex.targetReps}
                                  </span>
                                  <span className="text-amber-400 font-bold font-mono">
                                    {ex.targetWeightKg ? `${ex.targetWeightKg} kg` : "Bodyweight"}
                                  </span>
                                </div>
                              )}
                            </div>

                            {ex.notes && (
                              <div className="px-3.5 py-2 bg-[#0c121e] border-t border-white/[0.04] flex items-center gap-2 text-[11px] text-zinc-400">
                                <Info className="size-3 text-emerald-400 shrink-0" />
                                <span>
                                  <strong className="text-zinc-300">Dặn dò của HLV:</strong> {ex.notes}
                                </span>
                              </div>
                            )}
                          </div>
                        )
                      )}
                    </div>

                    {/* Button to add exercise to this day */}
                    <button
                      type="button"
                      onClick={() => openExercisePicker("add", activeDayIndex)}
                      className="w-full py-3.5 px-4 rounded-xl border border-dashed border-white/[0.12] bg-[#090d14]/60 hover:bg-[#090d14] hover:border-emerald-500/40 text-zinc-400 hover:text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2 transition cursor-pointer"
                    >
                      <Plus className="size-4" />
                      <span>Thêm bài tập bổ trợ vào {editablePlan.schedule[activeDayIndex].dayTitle.split(":")[0]}</span>
                    </button>
                  </div>
                )}

                {/* Bottom Save & Activate Actions */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-3 border-t border-white/[0.08] mt-2">
                  <div className="flex items-center gap-2 order-2 sm:order-1 flex-wrap">
                    <Button
                      variant="outline"
                      onClick={handleGeneratePlan}
                      disabled={loading}
                      className="flex-1 sm:flex-none text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0"
                    >
                      <RotateCcw className="mr-1.5 size-3.5 shrink-0" />
                      Tạo lại gợi ý mới
                    </Button>

                    <Button
                      variant="outline"
                      onClick={() => handleSavePlan(false)}
                      disabled={saving}
                      className="flex-1 sm:flex-none text-xs border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0"
                    >
                      <Save className="mr-1.5 size-3.5 shrink-0" />
                      Lưu bản nháp (Draft)
                    </Button>
                  </div>

                  <Button
                    onClick={() => handleSavePlan(true)}
                    disabled={saving}
                    className="order-1 sm:order-2 w-full sm:w-auto bg-emerald-500 hover:bg-emerald-400 font-semibold text-zinc-950 text-xs shadow-xs rounded-lg cursor-pointer h-10 sm:h-9 whitespace-nowrap shrink-0 px-4 active:scale-[0.98]"
                  >
                    <CheckCircle2 className="mr-1.5 size-4 shrink-0" />
                    <span>Lưu &amp; Kích hoạt cho học viên</span>
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>
      </div>

      {/* 1. MODAL: EXERCISE PICKER / SWAP DIALOG */}
      {pickerModal && pickerModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setPickerModal(null)}
          />

          <div className="relative w-full max-w-2xl rounded-2xl bg-[#111622] border border-white/[0.1] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[88vh] my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20">
              <div className="space-y-0.5">
                <div className="flex items-center gap-2">
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Kho bài tập OmniGym
                  </span>
                  <span className="text-zinc-400 text-xs font-mono">
                    ({filteredLibraryExercises.length} bài tập)
                  </span>
                </div>
                <h3 className="text-base font-bold text-white tracking-tight">
                  {pickerModal.mode === "replace"
                    ? "Chọn bài tập thay thế phù hợp"
                    : "Thêm bài tập mới vào giáo án"}
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setPickerModal(null)}
                className="p-1.5 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search & Filter Bar */}
            <div className="p-4 border-b border-white/[0.06] bg-[#0c1018] space-y-3">
              <div className="relative">
                <Search className="absolute left-3 top-2.5 size-4 text-zinc-500" />
                <Input
                  value={pickerSearch}
                  onChange={(e) => setPickerSearch(e.target.value)}
                  placeholder="Tìm theo tên bài tập, nhóm cơ, dụng cụ (vd: Bench Press, Vai, Dumbbell...)"
                  className="pl-9 bg-[#111622] border-white/[0.08] text-xs h-9 text-white placeholder:text-zinc-500 rounded-lg"
                />
                {pickerSearch && (
                  <button
                    type="button"
                    onClick={() => setPickerSearch("")}
                    className="absolute right-2.5 top-2.5 text-zinc-400 hover:text-white"
                  >
                    <X className="size-4" />
                  </button>
                )}
              </div>

              {/* Muscle Group Filter Pills */}
              <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-none text-[11px]">
                {[
                  { id: "ALL", label: "Tất cả" },
                  { id: "ngực", label: "Ngực" },
                  { id: "lưng", label: "Lưng / Xô" },
                  { id: "đùi", label: "Chân / Đùi" },
                  { id: "vai", label: "Vai" },
                  { id: "tay", label: "Tay" },
                  { id: "bụng", label: "Bụng / Core" },
                  { id: "tim", label: "Cardio" },
                ].map((cat) => (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setPickerCategory(cat.id)}
                    className={cn(
                      "px-2.5 py-1 rounded-md whitespace-nowrap transition cursor-pointer font-medium",
                      pickerCategory === cat.id
                        ? "bg-emerald-500 text-zinc-950 font-bold"
                        : "bg-[#111622] text-zinc-400 hover:text-white border border-white/[0.06]"
                    )}
                  >
                    {cat.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Exercise List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-2.5 max-h-[50vh]">
              {loadingLibrary ? (
                <div className="py-12 flex flex-col items-center justify-center text-zinc-400 gap-2">
                  <Loader2 className="size-6 animate-spin text-emerald-400" />
                  <span className="text-xs">Đang tải danh mục bài tập...</span>
                </div>
              ) : filteredLibraryExercises.length === 0 ? (
                <div className="py-12 text-center text-zinc-500 text-xs">
                  Không tìm thấy bài tập nào phù hợp. Hãy thử đổi từ khóa tìm kiếm.
                </div>
              ) : (
                filteredLibraryExercises.map((ex) => (
                  <div
                    key={ex.id}
                    className="p-3 rounded-xl bg-[#090d14] border border-white/[0.06] hover:border-white/[0.14] flex items-center justify-between gap-3 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-bold text-white truncate">
                          {ex.name}
                        </span>
                        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          {ex.muscle_group}
                        </span>
                        {ex.equipment && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-white/[0.04] text-zinc-400 border border-white/[0.06]">
                            {ex.equipment}
                          </span>
                        )}
                        {ex.isCustom && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
                            Bài của tôi
                          </span>
                        )}
                      </div>
                      {ex.instruction && (
                        <p className="text-[11px] text-zinc-400 mt-1 line-clamp-1">
                          {ex.instruction}
                        </p>
                      )}
                    </div>

                    <Button
                      type="button"
                      size="sm"
                      onClick={() => handleSelectFromLibrary(ex)}
                      className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold shrink-0 cursor-pointer h-8"
                    >
                      <Check className="size-3.5 mr-1" />
                      {pickerModal.mode === "replace" ? "Chọn thay thế" : "Thêm bài"}
                    </Button>
                  </div>
                ))
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-white/[0.08] bg-[#0c1018] flex items-center justify-end">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setPickerModal(null)}
                className="text-xs border-white/[0.08] bg-[#111622] text-zinc-300"
              >
                Đóng
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 2. MODAL: EDIT EXERCISE PARAMETERS & SETS */}
      {editExerciseModal && editExerciseModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setEditExerciseModal(null)}
          />

          <div className="relative w-full max-w-4xl rounded-2xl bg-[#111622] border border-white/[0.1] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[92vh] my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20">
              <div>
                <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Hiệu chỉnh thủ công bởi Huấn luyện viên
                </span>
                <h3 className="text-base font-bold text-white tracking-tight mt-0.5 flex items-center gap-2">
                  <span>
                    {
                      editablePlan?.schedule[editExerciseModal.dayIndex].exercises[
                        editExerciseModal.exerciseIndex
                      ].exerciseName
                    }
                  </span>
                  <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-white/[0.05] text-zinc-300 border border-white/[0.08]">
                    {
                      editablePlan?.schedule[editExerciseModal.dayIndex].exercises[
                        editExerciseModal.exerciseIndex
                      ].muscleGroup
                    }
                  </span>
                </h3>
              </div>

              <button
                type="button"
                onClick={() => setEditExerciseModal(null)}
                className="p-1.5 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-400 hover:text-white transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-5 space-y-4">
              {/* General inputs */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-[#090d14] p-3.5 rounded-xl border border-white/[0.06]">
                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Số hiệp (Sets)
                  </label>
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    value={editExerciseModal.form.targetSets}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setEditExerciseModal((prev) => {
                        if (!prev) return null;
                        const currentSets = [...prev.form.setDetails];
                        // Adjust setDetails count
                        if (val > currentSets.length) {
                          for (let i = currentSets.length; i < val; i++) {
                            currentSets.push({
                              setNumber: i + 1,
                              reps: prev.form.targetReps || "10",
                              weightKg: prev.form.targetWeightKg || 0,
                              note: "Hiệp chính",
                            });
                          }
                        } else if (val < currentSets.length && val >= 1) {
                          currentSets.splice(val);
                        }
                        return {
                          ...prev,
                          form: {
                            ...prev.form,
                            targetSets: val,
                            setDetails: currentSets,
                          },
                        };
                      });
                    }}
                    className="h-9 bg-[#111622] border-white/[0.08] text-xs font-mono text-center font-bold text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Số lần lặp (Reps)
                  </label>
                  <Input
                    type="text"
                    value={editExerciseModal.form.targetReps}
                    onChange={(e) =>
                      setEditExerciseModal((prev) =>
                        prev
                          ? {
                              ...prev,
                              form: {
                                ...prev.form,
                                targetReps: e.target.value,
                              },
                            }
                          : null
                      )
                    }
                    placeholder="VD: 10-12 hoặc 8"
                    className="h-9 bg-[#111622] border-white/[0.08] text-xs font-mono text-center font-bold text-white"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Mức tạ đề xuất (kg)
                  </label>
                  <Input
                    type="number"
                    min={0}
                    step={2.5}
                    value={editExerciseModal.form.targetWeightKg}
                    onChange={(e) =>
                      setEditExerciseModal((prev) =>
                        prev
                          ? {
                              ...prev,
                              form: {
                                ...prev.form,
                                targetWeightKg: Number(e.target.value),
                              },
                            }
                          : null
                      )
                    }
                    placeholder="0 = Bodyweight"
                    className="h-9 bg-[#111622] border-white/[0.08] text-xs font-mono text-center font-bold text-amber-400"
                  />
                </div>

                <div>
                  <label className="text-[11px] font-semibold text-zinc-400 block mb-1">
                    Nghỉ giữa hiệp (giây)
                  </label>
                  <Input
                    type="number"
                    min={15}
                    max={300}
                    step={15}
                    value={editExerciseModal.form.restSeconds}
                    onChange={(e) =>
                      setEditExerciseModal((prev) =>
                        prev
                          ? {
                              ...prev,
                              form: {
                                ...prev.form,
                                restSeconds: Number(e.target.value),
                              },
                            }
                          : null
                      )
                    }
                    className="h-9 bg-[#111622] border-white/[0.08] text-xs font-mono text-center font-bold text-zinc-200"
                  />
                </div>
              </div>

              {/* Quick Rest presets */}
              <div className="flex items-center gap-2 text-xs">
                <span className="text-[11px] text-zinc-400">Nghỉ nhanh:</span>
                {[30, 45, 60, 90, 120].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() =>
                      setEditExerciseModal((prev) =>
                        prev
                          ? {
                              ...prev,
                              form: { ...prev.form, restSeconds: s },
                            }
                          : null
                      )
                    }
                    className={cn(
                      "px-2 py-0.5 rounded text-[11px] font-mono transition cursor-pointer",
                      editExerciseModal.form.restSeconds === s
                        ? "bg-emerald-500 text-zinc-950 font-bold"
                        : "bg-[#090d14] text-zinc-400 hover:text-white border border-white/[0.06]"
                    )}
                  >
                    {s}s
                  </button>
                ))}
              </div>

              {/* Set-by-Set detail table */}
              <div className="space-y-2.5 pt-2 border-t border-white/[0.08]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Layers className="size-3.5 text-emerald-400" />
                    Chi tiết từng hiệp (Tăng tải Progressive Overload)
                  </span>

                  <div className="flex items-center gap-2 flex-wrap">
                    {/* Sync weight button */}
                    <button
                      type="button"
                      onClick={() => {
                        setEditExerciseModal((prev) => {
                          if (!prev) return null;
                          const targetWeight = prev.form.targetWeightKg || 0;
                          const sets = prev.form.setDetails.map((s) => ({
                            ...s,
                            weightKg: targetWeight,
                          }));
                          return {
                            ...prev,
                            form: { ...prev.form, setDetails: sets },
                          };
                        });
                      }}
                      className="px-2 py-1 rounded text-[11px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 hover:bg-amber-500/20 transition cursor-pointer"
                      title="Gán mức tạ đề xuất ở trên cho tất cả các hiệp"
                    >
                      Đồng bộ tạ ({editExerciseModal.form.targetWeightKg || 0}kg)
                    </button>

                    {/* Auto-Pyramid Weight Distribution */}
                    <button
                      type="button"
                      onClick={() => {
                        setEditExerciseModal((prev) => {
                          if (!prev) return null;
                          const base = prev.form.targetWeightKg || 30;
                          const count = prev.form.setDetails.length;
                          const sets = prev.form.setDetails.map((s, idx) => {
                            let ratio = 1;
                            let roleNote = "Hiệp chính";
                            if (count === 1) {
                              ratio = 1;
                            } else if (idx === 0) {
                              ratio = 0.55;
                              roleNote = "Khởi động làm quen biên độ";
                            } else if (idx === 1 && count > 2) {
                              ratio = 0.75;
                              roleNote = "Tăng tải làm nóng khớp";
                            } else if (idx === count - 1) {
                              ratio = 1.0;
                              roleNote = "Hiệp nặng nhất (Top Working Set)";
                            } else {
                              ratio = 0.85 + (idx / count) * 0.1;
                              roleNote = `Hiệp tải trọng chính ${idx}`;
                            }
                            const computedWeight = Math.round((base * ratio) / 2.5) * 2.5;
                            return {
                              ...s,
                              weightKg: computedWeight,
                              note: roleNote,
                            };
                          });
                          return {
                            ...prev,
                            form: { ...prev.form, setDetails: sets },
                          };
                        });
                      }}
                      className="px-2 py-1 rounded text-[11px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition cursor-pointer"
                      title="Tự động tính tạ khởi động và tăng tải theo tỷ lệ phần trăm"
                    >
                      Tự động tính Pyramid
                    </button>

                    {/* Add Set Button */}
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => {
                        setEditExerciseModal((prev) => {
                          if (!prev) return null;
                          const sets = [...prev.form.setDetails];
                          sets.push({
                            setNumber: sets.length + 1,
                            reps: prev.form.targetReps || "10",
                            weightKg: prev.form.targetWeightKg || 0,
                            note: "Hiệp chính",
                          });
                          return {
                            ...prev,
                            form: {
                              ...prev.form,
                              targetSets: sets.length,
                              setDetails: sets,
                            },
                          };
                        });
                      }}
                      className="h-7 text-[11px] border-white/[0.08] bg-[#090d14] text-emerald-400 hover:bg-white/[0.06] cursor-pointer"
                    >
                      <Plus className="size-3 mr-1" />
                      Thêm 1 hiệp
                    </Button>
                  </div>
                </div>

                {/* Structured Table for Sets */}
                <div className="rounded-xl border border-white/[0.08] bg-[#090d14] overflow-hidden">
                  <div className="overflow-x-auto scrollbar-thin">
                    <table className="w-full text-xs text-left min-w-[640px]">
                      <thead>
                        <tr className="border-b border-white/[0.08] bg-white/[0.02] text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                          <th className="py-2.5 px-3 text-center w-14">Hiệp</th>
                          <th className="py-2.5 px-3 text-center w-28">Số reps</th>
                          <th className="py-2.5 px-3 text-center w-32">Mức tạ (kg)</th>
                          <th className="py-2.5 px-3 min-w-[280px]">Mục tiêu &amp; Dặn dò hiệp</th>
                          <th className="py-2.5 px-3 text-center w-14">Xóa</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.04]">
                        {editExerciseModal.form.setDetails.map((set, sIdx) => (
                          <tr
                            key={sIdx}
                            className="hover:bg-white/[0.02] transition-colors"
                          >
                            <td className="py-2.5 px-3 text-center">
                              <span className="inline-flex size-6 items-center justify-center rounded-md bg-[#111622] border border-white/[0.08] text-xs font-mono font-bold text-zinc-300">
                                {set.setNumber}
                              </span>
                            </td>

                            <td className="py-2.5 px-3 text-center">
                              <Input
                                value={set.reps}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setEditExerciseModal((prev) => {
                                    if (!prev) return null;
                                    const sets = [...prev.form.setDetails];
                                    sets[sIdx] = { ...sets[sIdx], reps: val };
                                    return {
                                      ...prev,
                                      form: { ...prev.form, setDetails: sets },
                                    };
                                  });
                                }}
                                className="h-8 w-20 mx-auto text-xs font-mono font-bold text-center bg-[#111622] border-white/[0.08] text-white focus:border-emerald-500/50"
                                placeholder="10"
                              />
                            </td>

                            <td className="py-2.5 px-3 text-center">
                              <Input
                                type="number"
                                step={2.5}
                                min={0}
                                value={set.weightKg}
                                onChange={(e) => {
                                  const val = Number(e.target.value);
                                  setEditExerciseModal((prev) => {
                                    if (!prev) return null;
                                    const sets = [...prev.form.setDetails];
                                    sets[sIdx] = { ...sets[sIdx], weightKg: val };
                                    return {
                                      ...prev,
                                      form: { ...prev.form, setDetails: sets },
                                    };
                                  });
                                }}
                                className="h-8 w-24 mx-auto text-xs font-mono font-bold text-center bg-[#111622] border-white/[0.08] text-amber-400 focus:border-amber-500/50"
                                placeholder="0"
                              />
                            </td>

                            <td className="py-2.5 px-3">
                              <div className="flex items-center gap-1.5">
                                <Input
                                  placeholder="VD: Khởi động khớp, Tăng tải, Hiệp chính siết cơ..."
                                  value={set.note || ""}
                                  onChange={(e) => {
                                    const val = e.target.value;
                                    setEditExerciseModal((prev) => {
                                      if (!prev) return null;
                                      const sets = [...prev.form.setDetails];
                                      sets[sIdx] = { ...sets[sIdx], note: val };
                                      return {
                                        ...prev,
                                        form: { ...prev.form, setDetails: sets },
                                      };
                                    });
                                  }}
                                  className="h-8 text-xs bg-[#111622] border-white/[0.08] text-zinc-200 focus:border-emerald-500/50 flex-1 min-w-[120px]"
                                />

                                {/* Quick Role Tags */}
                                <div className="hidden md:flex items-center gap-1 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditExerciseModal((prev) => {
                                        if (!prev) return null;
                                        const sets = [...prev.form.setDetails];
                                        sets[sIdx] = {
                                          ...sets[sIdx],
                                          note: "Khởi động làm quen biên độ khớp",
                                        };
                                        return {
                                          ...prev,
                                          form: { ...prev.form, setDetails: sets },
                                        };
                                      });
                                    }}
                                    className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 hover:bg-blue-500/20 transition cursor-pointer"
                                  >
                                    Khởi động
                                  </button>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setEditExerciseModal((prev) => {
                                        if (!prev) return null;
                                        const sets = [...prev.form.setDetails];
                                        sets[sIdx] = {
                                          ...sets[sIdx],
                                          note: "Hiệp chính - Tập trung siết cơ",
                                        };
                                        return {
                                          ...prev,
                                          form: { ...prev.form, setDetails: sets },
                                        };
                                      });
                                    }}
                                    className="px-1.5 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500/20 transition cursor-pointer"
                                  >
                                    Hiệp chính
                                  </button>
                                </div>
                              </div>
                            </td>

                            <td className="py-2.5 px-3 text-center">
                              {editExerciseModal.form.setDetails.length > 1 ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditExerciseModal((prev) => {
                                      if (!prev) return null;
                                      const sets = prev.form.setDetails.filter(
                                        (_, idx) => idx !== sIdx
                                      );
                                      const renumbered = sets.map((item, idx) => ({
                                        ...item,
                                        setNumber: idx + 1,
                                      }));
                                      return {
                                        ...prev,
                                        form: {
                                          ...prev.form,
                                          targetSets: renumbered.length,
                                          setDetails: renumbered,
                                        },
                                      };
                                    });
                                  }}
                                  className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/10 transition cursor-pointer inline-flex items-center justify-center"
                                  title="Xóa hiệp này"
                                >
                                  <Trash2 className="size-4" />
                                </button>
                              ) : (
                                <span className="text-zinc-600 text-xs">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>

              {/* Trainer notes */}
              <div>
                <label className="text-[11px] font-semibold text-zinc-300 block mb-1">
                  Dặn dò riêng của Huấn luyện viên cho bài tập này
                </label>
                <Textarea
                  rows={2}
                  value={editExerciseModal.form.notes}
                  onChange={(e) =>
                    setEditExerciseModal((prev) =>
                      prev
                        ? {
                            ...prev,
                            form: { ...prev.form, notes: e.target.value },
                          }
                        : null
                    )
                  }
                  placeholder="VD: Hạ tạ chậm trong 3 giây, đẩy nổ 1 giây, giữ vai không nhô về trước..."
                  className="bg-[#090d14] border-white/[0.08] text-xs text-zinc-200 rounded-lg"
                />
              </div>
            </div>

            {/* Modal Footer */}
            <div className="px-5 py-3 border-t border-white/[0.08] bg-[#0c1018] flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditExerciseModal(null)}
                className="text-xs border-white/[0.08] bg-[#111622] text-zinc-300"
              >
                Hủy bỏ
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={handleSaveExerciseParameters}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold cursor-pointer active:scale-[0.98]"
              >
                Lưu thay đổi bài tập
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 3. MODAL: EDIT PLAN GENERAL INFO */}
      {editPlanModal && editPlanModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setEditPlanModal(null)}
          />

          <div className="relative w-full max-w-md rounded-2xl bg-[#111622] border border-white/[0.1] shadow-2xl overflow-hidden z-10 flex flex-col my-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#111622]">
              <h3 className="text-sm font-bold text-white tracking-tight">
                Chỉnh sửa thông tin giáo án
              </h3>
              <button
                type="button"
                onClick={() => setEditPlanModal(null)}
                className="p-1 rounded text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3.5">
              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  Tên giáo án
                </label>
                <Input
                  value={editPlanModal.planName}
                  onChange={(e) =>
                    setEditPlanModal((prev) =>
                      prev ? { ...prev, planName: e.target.value } : null
                    )
                  }
                  className="bg-[#090d14] border-white/[0.08] text-xs text-white"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  Mục tiêu rèn luyện
                </label>
                <select
                  value={editPlanModal.goal}
                  onChange={(e) =>
                    setEditPlanModal((prev) =>
                      prev ? { ...prev, goal: e.target.value } : null
                    )
                  }
                  className="w-full rounded-lg border border-white/[0.08] bg-[#090d14] px-2.5 py-2 text-xs text-white"
                >
                  <option value="FAT_LOSS">Giảm mỡ &amp; Săn chắc (Fat Loss)</option>
                  <option value="MUSCLE_GAIN">Tăng cơ &amp; Phì đại cơ bắp (Hypertrophy)</option>
                  <option value="STRENGTH">Sức mạnh tối đa (Strength)</option>
                  <option value="GENERAL_FITNESS">Thể lực &amp; Sức bền toàn diện</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-semibold text-zinc-300 block mb-1">
                  Thời lượng giáo án (tuần)
                </label>
                <Input
                  type="number"
                  min={1}
                  max={16}
                  value={editPlanModal.durationWeeks}
                  onChange={(e) =>
                    setEditPlanModal((prev) =>
                      prev
                        ? { ...prev, durationWeeks: Number(e.target.value) }
                        : null
                    )
                  }
                  className="bg-[#090d14] border-white/[0.08] text-xs font-mono text-white"
                />
              </div>
            </div>

            <div className="px-5 py-3 border-t border-white/[0.08] bg-[#0c1018] flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditPlanModal(null)}
                className="text-xs border-white/[0.08] bg-[#111622] text-zinc-300"
              >
                Hủy
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  if (!editablePlan || !editPlanModal) return;
                  setEditablePlan({
                    ...editablePlan,
                    planName: editPlanModal.planName.trim() || editablePlan.planName,
                    goal: editPlanModal.goal,
                    durationWeeks: Number(editPlanModal.durationWeeks) || 4,
                  });
                  setEditPlanModal(null);
                  toast.success("Đã cập nhật thông tin tổng quan giáo án.");
                }}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold"
              >
                Lưu thông tin
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 4. MODAL: EDIT DAY TITLE */}
      {editDayTitleModal && editDayTitleModal.isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6 overflow-y-auto overscroll-contain">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setEditDayTitleModal(null)}
          />

          <div className="relative w-full max-w-md rounded-2xl bg-[#111622] border border-white/[0.1] shadow-2xl overflow-hidden z-10 flex flex-col my-auto">
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.08] bg-[#111622]">
              <h3 className="text-sm font-bold text-white tracking-tight">
                Đổi tiêu đề buổi tập
              </h3>
              <button
                type="button"
                onClick={() => setEditDayTitleModal(null)}
                className="p-1 rounded text-zinc-400 hover:text-white"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-3">
              <label className="text-xs font-semibold text-zinc-300 block">
                Tiêu đề buổi tập
              </label>
              <Input
                value={editDayTitleModal.dayTitle}
                onChange={(e) =>
                  setEditDayTitleModal((prev) =>
                    prev ? { ...prev, dayTitle: e.target.value } : null
                  )
                }
                placeholder="VD: Thứ 2: Thân trên - Ngực & Tay sau"
                className="bg-[#090d14] border-white/[0.08] text-xs text-white"
              />
            </div>

            <div className="px-5 py-3 border-t border-white/[0.08] bg-[#0c1018] flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setEditDayTitleModal(null)}
                className="text-xs border-white/[0.08] bg-[#111622] text-zinc-300"
              >
                Hủy
              </Button>
              <Button
                type="button"
                size="sm"
                onClick={() => {
                  if (!editablePlan || !editDayTitleModal) return;
                  const targetSchedule = [...editablePlan.schedule];
                  targetSchedule[editDayTitleModal.dayIndex] = {
                    ...targetSchedule[editDayTitleModal.dayIndex],
                    dayTitle:
                      editDayTitleModal.dayTitle.trim() ||
                      targetSchedule[editDayTitleModal.dayIndex].dayTitle,
                  };
                  setEditablePlan({
                    ...editablePlan,
                    schedule: targetSchedule,
                  });
                  setEditDayTitleModal(null);
                  toast.success("Đã đổi tiêu đề buổi tập.");
                }}
                className="bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold"
              >
                Lưu
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* 5. VIDEO DEMO MODAL */}
      {selectedExerciseForVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2.5 sm:p-6 overflow-y-auto overscroll-contain">
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity overscroll-contain"
            onClick={() => setSelectedExerciseForVideo(null)}
          />

          <div className="relative w-full max-w-3xl rounded-xl bg-[#111622] border border-white/[0.08] shadow-2xl overflow-hidden z-10 flex flex-col max-h-[92vh] sm:max-h-[90vh] my-auto overscroll-contain">
            <div className="flex items-center justify-between px-4 py-3 sm:px-6 sm:py-4 border-b border-white/[0.08] bg-[#111622] sticky top-0 z-20">
              <div className="space-y-1 pr-3">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-[#090d14] text-zinc-300 border border-white/[0.08]">
                    <Flame className="w-3 h-3 text-orange-400" />
                    {selectedExerciseForVideo.muscleGroup}
                  </span>
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] sm:text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Video className="w-3 h-3 text-emerald-400" />
                    Thị phạm OmniGym
                  </span>
                </div>
                <h2 className="text-sm sm:text-lg font-bold text-white tracking-tight">
                  {selectedExerciseForVideo.exerciseName}
                </h2>
              </div>

              <button
                type="button"
                onClick={() => setSelectedExerciseForVideo(null)}
                className="p-2 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-400 hover:text-white transition flex-shrink-0 cursor-pointer min-h-[36px] min-w-[36px] flex items-center justify-center"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4 sm:space-y-6 overscroll-contain">
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold text-zinc-400 flex items-center gap-1.5">
                    <span>Thị phạm chuyển động chuẩn</span>
                  </h4>
                  {selectedExerciseForVideo.videoUrl && (
                    <a
                      href={selectedExerciseForVideo.videoUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400 hover:text-emerald-300 hover:underline"
                    >
                      Mở liên kết video <ExternalLink className="size-3" />
                    </a>
                  )}
                </div>
                <ExerciseVideoPlayer
                  videoUrl={selectedExerciseForVideo.videoUrl}
                  exerciseName={selectedExerciseForVideo.exerciseName}
                />
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 sm:gap-3 p-3 sm:p-3.5 rounded-lg bg-[#090d14] border border-white/[0.08] text-xs tabular-nums">
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Nhóm cơ</span>
                  <span className="font-semibold text-white mt-0.5 block text-xs">
                    {selectedExerciseForVideo.muscleGroup}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Khối lượng tập</span>
                  <span className="font-semibold text-emerald-400 mt-0.5 block text-xs">
                    {selectedExerciseForVideo.targetSets} hiệp × {selectedExerciseForVideo.targetReps}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Mức tạ đề xuất</span>
                  <span className="font-semibold text-amber-400 mt-0.5 block text-xs font-mono">
                    {selectedExerciseForVideo.targetWeightKg ? `${selectedExerciseForVideo.targetWeightKg} kg` : "Bodyweight"}
                  </span>
                </div>
                <div>
                  <span className="text-zinc-500 font-medium block text-[10px] sm:text-[11px]">Nghỉ giữa hiệp</span>
                  <span className="font-semibold text-zinc-300 mt-0.5 block text-xs font-mono">
                    {selectedExerciseForVideo.restSeconds || 60} giây
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </OPage>
  );
}

export const TrainerAiPlan = TrainerCustomerAiPlan;
