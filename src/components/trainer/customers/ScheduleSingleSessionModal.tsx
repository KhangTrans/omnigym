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
  AlertCircle,
  Loader2,
  FolderOpen,
  Sparkles,
  Layers,
  UserCheck,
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
import type { CustomerAvailabilitySlot, WorkoutSessionItem } from "./TrainerCustomerTrainingTab";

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
  isAiGenerated?: boolean;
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

export interface SelectedExerciseConfig {
  exerciseId: string;
  exerciseName: string;
  muscleGroup: string;
  sets: number;
  reps: string;
  weightKg?: number;
  restSeconds: number;
  setDetails?: SetDetailItem[];
}


export interface StandardSlot {
  slotNumber: number;
  name: string;
  startTime: string;
  endTime: string;
  period: "morning" | "afternoon" | "evening";
  periodLabel: string;
}

export const STANDARD_SLOTS: StandardSlot[] = [
  { slotNumber: 1, name: "Slot 1", startTime: "05:00", endTime: "06:30", period: "morning", periodLabel: "Buổi Sáng" },
  { slotNumber: 2, name: "Slot 2", startTime: "07:00", endTime: "08:30", period: "morning", periodLabel: "Buổi Sáng" },
  { slotNumber: 3, name: "Slot 3", startTime: "09:00", endTime: "10:30", period: "morning", periodLabel: "Buổi Sáng" },
  { slotNumber: 4, name: "Slot 4", startTime: "11:00", endTime: "12:30", period: "afternoon", periodLabel: "Trưa & Chiều" },
  { slotNumber: 5, name: "Slot 5", startTime: "13:00", endTime: "14:30", period: "afternoon", periodLabel: "Trưa & Chiều" },
  { slotNumber: 6, name: "Slot 6", startTime: "15:00", endTime: "16:30", period: "afternoon", periodLabel: "Trưa & Chiều" },
  { slotNumber: 7, name: "Slot 7", startTime: "17:00", endTime: "18:30", period: "evening", periodLabel: "Buổi Tối" },
  { slotNumber: 8, name: "Slot 8", startTime: "19:00", endTime: "20:30", period: "evening", periodLabel: "Buổi Tối" },
];

interface ScheduleSingleSessionModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  customerName?: string;
  selectedDate: string; // YYYY-MM-DD
  availabilities?: CustomerAvailabilitySlot[];
  existingSessions?: WorkoutSessionItem[];
  onSuccess?: () => void;
}

export function ScheduleSingleSessionModal({
  open,
  onOpenChange,
  customerId,
  customerName,
  selectedDate,
  availabilities = [],
  existingSessions = [],
  onSuccess,
}: ScheduleSingleSessionModalProps) {
  // Chế độ chọn nội dung: "template" (dùng giáo án có sẵn) | "custom" (tự chọn bài tập trực tiếp)
  const [workoutMode, setWorkoutMode] = useState<"template" | "custom">("template");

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

  // State bài tập tự soạn riêng cho ca này
  const [customWorkoutTitle, setCustomWorkoutTitle] = useState("Ngực và tay sau");
  const [selectedExercises, setSelectedExercises] = useState<SelectedExerciseConfig[]>([]);

  // State lịch ca dạy khác và ngày nghỉ của HLV
  const [trainerBusySessions, setTrainerBusySessions] = useState<any[]>([]);
  const [trainerHasDayOff, setTrainerHasDayOff] = useState<boolean>(false);

  // Form chung: Giờ tập & ghi chú
  const [slotNumber, setSlotNumber] = useState<number>(1);
  const [startTime, setStartTime] = useState<string>("07:00");
  const [endTime, setEndTime] = useState<string>("08:30");
  const [sessionNotes, setSessionNotes] = useState<string>("");
  const [submitting, setSubmitting] = useState(false);

  // Xác định Thứ trong tuần
  const getDayOfWeek = (dateStr: string): number => {
    if (!dateStr) return 2;
    const [y, m, d] = dateStr.split("-").map(Number);
    const date = new Date(y, m - 1, d);
    const jsDay = date.getDay();
    return jsDay === 0 ? 8 : jsDay + 1;
  };

  const dayOfWeekNumber = getDayOfWeek(selectedDate);
  const dayNameMap: Record<number, string> = {
    2: "Thứ Hai",
    3: "Thứ Ba",
    4: "Thứ Tư",
    5: "Thứ Năm",
    6: "Thứ Sáu",
    7: "Thứ Bảy",
    8: "Chủ Nhật",
  };

  // Khung giờ rảnh của học viên trong ngày này
  const matchingAvailabilities = availabilities.filter(
    (slot) => slot.dayOfWeek === dayOfWeekNumber
  );

  // 1. Tải danh sách giáo án có sẵn từ kho HLV & Thư viện chung
  useEffect(() => {
    if (!open) return;

    async function fetchPlans() {
      try {
        setLoadingPlans(true);
        const res = await authFetch(getApiUrl("/workout-plans/my-plans?limit=100&isAiGenerated=false"));
        if (res.ok) {
          const json = await res.json();
          // Hỗ trợ cả 2 định dạng trả về: json.data là mảng hoặc json.data.items
          const planList: PlanOption[] = Array.isArray(json?.data)
            ? json.data
            : json?.data?.items || [];
          // Loại bỏ triệt để các giáo án tạo từ AI
          const nonAiPlans = planList.filter((p) => !p.isAiGenerated);
          setPlans(nonAiPlans);
          if (nonAiPlans.length > 0 && !selectedPlanId) {
            setSelectedPlanId(nonAiPlans[0].id);
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải danh sách giáo án:", err);
      } finally {
        setLoadingPlans(false);
      }
    }

    fetchPlans();
  }, [open]);

  // 2. Tải danh sách bài tập từ thư viện (72 bài tập phòng gym + bài tập riêng HLV)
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

  // 3. Tải lịch làm việc và ngày nghỉ của HLV trong ngày được chọn để chặn trùng ca dạy học viên khác
  useEffect(() => {
    if (!open || !selectedDate) return;

    async function fetchTrainerSchedule() {
      try {
        const res = await authFetch(
          getApiUrl(`/trainers/me/schedules?startDate=${selectedDate}&endDate=${selectedDate}`)
        );
        if (res.ok) {
          const json = await res.json();
          const sessList = json?.data?.sessions || [];
          // Lọc các ca dạy học viên KHÁC trong ngày
          const otherClientSessions = sessList.filter(
            (s: any) =>
              s.status !== "CANCELLED" &&
              s.customer?.id &&
              s.customer?.id !== customerId
          );
          setTrainerBusySessions(otherClientSessions);

          // Kiểm tra ngày nghỉ của HLV
          const dayOffs = json?.data?.dayOffs || [];
          const hasOff = dayOffs.some((d: any) => {
            if (d.status !== "APPROVED") return false;
            if (d.offDate) {
              const offDStr = new Date(d.offDate).toISOString().split("T")[0];
              return offDStr === selectedDate;
            }
            if (d.dayOfWeek != null) {
              return d.dayOfWeek === dayOfWeekNumber;
            }
            return false;
          });
          setTrainerHasDayOff(hasOff);
        }
      } catch (err) {
        console.error("Lỗi khi tải lịch làm việc của HLV:", err);
      }
    }

    fetchTrainerSchedule();
  }, [open, selectedDate, customerId, dayOfWeekNumber]);

  // 1. Tính toán trạng thái của từng Slot trong 8 slot cố định
  // - Rule 1: Học viên ĐÃ SETUP lịch rảnh trong ngày -> Chỉ slot rảnh mới được chọn (isAvailable), slot khác bị khóa cứng (isLockedBusy)
  // - Rule 2: Học viên CHƯA SETUP lịch rảnh trong ngày -> Mở cả 8 slot tự do (isOpen)
  // - Rule 3: Khóa slot đã có ca tập được xếp trước đó trong ngày (isBooked)
  // - Rule 4: VĐV tập 2 ca/ngày: slot 1 đã book thì bị khóa, slot 2 rảnh vẫn mở
  const slotStatuses = useMemo(() => {
    const hasConfiguredAvailability = matchingAvailabilities.length > 0;

    return STANDARD_SLOTS.map((slot) => {
      // Kiểm tra đã có ca tập trong ngày chưa (status khác CANCELLED)
      const bookedSession = (existingSessions || []).find((s) => {
        if (s.status === "CANCELLED") return false;
        // 1. Kiểm tra khớp slotNumber nếu có
        if (s.slotNumber && s.slotNumber === slot.slotNumber) {
          return true;
        }
        // 2. Kiểm tra từ sessionNotes "[Slot 2 | ..."
        if (s.sessionNotes && s.sessionNotes.includes(`[Slot ${slot.slotNumber} `)) {
          return true;
        }
        // 3. Kiểm tra theo khoảng giờ
        const sStart = (s.startTime || "").slice(0, 5);
        const sEnd = (s.endTime || "").slice(0, 5);
        if (!sStart || !sEnd) return false;
        return (
          sStart === slot.startTime ||
          (sStart < slot.endTime && sEnd > slot.startTime)
        );
      });
      const isBooked = !!bookedSession;

      // Kiểm tra HLV bận dạy học viên khác trong slot này
      const trainerBusySess = (trainerBusySessions || []).find((s: any) => {
        const sStart = new Date(s.startTime).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        const sEnd = new Date(s.endTime).toLocaleTimeString("en-GB", {
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        });
        return sStart < slot.endTime && sEnd > slot.startTime;
      });
      const isTrainerBusy = !!trainerBusySess;
      const isTrainerDayOff = trainerHasDayOff;
      const hasTrainerConflict = isTrainerBusy || isTrainerDayOff;

      // Kiểm tra quy tắc 12 tiếng báo trước (Advance Booking Policy)
      let isUnder12hNotice = false;
      if (selectedDate) {
        const [sy, sm, sd] = selectedDate.split("-").map(Number);
        const [sh, smin] = slot.startTime.split(":").map(Number);
        const slotStartDateTime = new Date(sy, sm - 1, sd, sh, smin, 0, 0);
        if (slotStartDateTime.getTime() - Date.now() < 12 * 60 * 60 * 1000) {
          isUnder12hNotice = true;
        }
      }

      let isAvailable = false;
      let isLockedBusy = false;
      let isOpen = false;

      if (!isBooked && !isUnder12hNotice) {
        if (hasConfiguredAvailability) {
          const matched = matchingAvailabilities.some((a) => {
            const aStart = (a.startTime || "").slice(0, 5);
            const aEnd = (a.endTime || "").slice(0, 5);
            return aStart <= slot.startTime && aEnd >= slot.endTime;
          });
          if (matched) {
            isAvailable = true;
          } else {
            isLockedBusy = true; // Rule 1: Khóa slot bận của học viên
          }
        } else {
          // Rule 2: Chưa setup lịch rảnh -> mở tự do
          isOpen = true;
        }
      }

      const isSelectable =
        !isBooked &&
        !isUnder12hNotice &&
        !hasTrainerConflict &&
        (isAvailable || isOpen);

      return {
        ...slot,
        isBooked,
        bookedSession,
        isUnder12hNotice,
        isTrainerBusy,
        trainerBusySess,
        isTrainerDayOff,
        isAvailable,
        isLockedBusy,
        isOpen,
        isSelectable,
      };
    });
  }, [matchingAvailabilities, existingSessions, selectedDate, trainerBusySessions, trainerHasDayOff]);

  // Tự động chọn slot đầu tiên hợp lệ (chưa bị book và học viên rảnh)
  useEffect(() => {
    if (!open) return;
    const currentValid = slotStatuses.find(
      (s) => s.slotNumber === slotNumber && s.isSelectable
    );
    if (!currentValid) {
      const firstSelectable = slotStatuses.find((s) => s.isSelectable);
      if (firstSelectable) {
        setSlotNumber(firstSelectable.slotNumber);
        setStartTime(firstSelectable.startTime);
        setEndTime(firstSelectable.endTime);
      }
    }
  }, [open, selectedDate, slotStatuses]);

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

  // Lọc bài tập theo từ khóa và nguồn (Của phòng gym vs Của riêng HLV)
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

  // Thêm 1 bài tập vào danh sách tự soạn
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

  // Xóa 1 bài tập khỏi danh sách tự soạn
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

  // Kiểm tra ngày trong quá khứ
  const todayStr = useMemo(() => new Date().toISOString().split("T")[0], []);
  const isPastDate = selectedDate ? selectedDate < todayStr : false;

  // Xử lý gửi form lên lịch ca tập
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedDate) {
      toast.error("Vui lòng chọn ngày tập.");
      return;
    }

    if (isPastDate) {
      toast.error("Không thể lên lịch ca tập cho ngày đã qua trong quá khứ.");
      return;
    }

    const currentSlotStatus = slotStatuses.find((s) => s.slotNumber === slotNumber);
    if (!currentSlotStatus || !currentSlotStatus.isSelectable) {
      if (currentSlotStatus?.isTrainerBusy) {
        toast.error("Bạn đã có ca dạy với học viên khác trong khung giờ này. Vui lòng chọn slot khác.");
      } else if (currentSlotStatus?.isTrainerDayOff) {
        toast.error("Khung giờ này rơi vào ngày nghỉ phép của bạn. Vui lòng chọn ngày hoặc slot khác.");
      } else if (currentSlotStatus?.isUnder12hNotice) {
        toast.error("Ca tập phải được lên lịch trước giờ bắt đầu tối thiểu 12 tiếng để học viên kịp sắp xếp.");
      } else {
        toast.error("Khung giờ slot này không khả dụng (đã có ca tập hoặc học viên bận). Vui lòng chọn slot khác.");
      }
      return;
    }

    if (!startTime || !endTime) {
      toast.error("Vui lòng nhập đầy đủ giờ bắt đầu và kết thúc.");
      return;
    }

    if (startTime >= endTime) {
      toast.error("Giờ kết thúc phải sau giờ bắt đầu.");
      return;
    }

    try {
      setSubmitting(true);

      const payload: any = {
        customerId,
        date: selectedDate,
        slotNumber: Number(slotNumber) || 1,
        startTime,
        endTime,
        sessionNotes: sessionNotes.trim() || undefined,
      };

      if (workoutMode === "template") {
        payload.planId = selectedPlanId || undefined;
      } else {
        // Tự soạn bài tập cho ca này
        payload.workoutTitle =
          customWorkoutTitle.trim() || `Buổi tập ngày ${formatDate(selectedDate)}`;
        if (selectedExercises.length > 0) {
          payload.customExercises = selectedExercises.map((ex) => ({
            exerciseId: ex.exerciseId,
            sets: ex.setDetails?.length || Number(ex.sets) || 3,
            reps: String(ex.setDetails?.[0]?.reps || ex.reps || "10-12"),
            weightKg:
              ex.setDetails?.[0]?.weight !== undefined
                ? Number(ex.setDetails[0].weight)
                : ex.weightKg != null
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
        getApiUrl("/workout-plans/schedule-single-session"),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json?.message || "Không thể lên lịch cho buổi tập này."
        );
      }

      toast.success(
        json?.message || "Đã lên lịch buổi tập thành công!"
      );
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi lên lịch buổi tập.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl bg-[#111622] border border-white/[0.08] text-zinc-100 p-6 rounded-xl shadow-2xl max-h-[92vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <CalendarIcon className="w-4 h-4" />
            <span>Lên lịch buổi tập</span>
          </div>
          <DialogTitle className="text-lg font-bold text-white">
            Thêm ca tập cho {customerName || "học viên"}
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Chọn khung giờ rảnh và gắn giáo án có sẵn hoặc tự soạn nhanh các bài tập cho riêng ca tập này.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {/* Thông tin ngày tập & Slot rảnh học viên */}
          <div className="p-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-blue-500/15 border border-blue-500/30 flex items-center justify-center text-blue-400">
                <CalendarIcon className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-semibold text-white">
                  {dayNameMap[dayOfWeekNumber] || "Ngày"}, {formatDate(selectedDate)}
                </p>
                <p className="text-[11px] text-zinc-400 font-mono">
                  {selectedDate}
                </p>
              </div>
            </div>
            <span className="text-[11px] font-bold px-2 py-0.5 rounded bg-zinc-800 text-zinc-300 border border-zinc-700 w-fit">
              {matchingAvailabilities.length > 0
                ? `${matchingAvailabilities.length} khung giờ rảnh`
                : "Không có giờ rảnh cố định"}
            </span>
          </div>

          {/* Cảnh báo ngày trong quá khứ */}
          {isPastDate && (
            <div className="p-3 bg-red-950/40 border border-red-500/40 rounded-xl flex items-center gap-2.5 text-xs text-red-300">
              <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
              <span>
                Ngày được chọn là ngày trong quá khứ ({formatDate(selectedDate)}). Hệ thống không cho phép lên lịch ca tập cho ngày đã qua.
              </span>
            </div>
          )}

          {/* =========================================================================
              KHU VỰC 8 KHUNG GIỜ SLOT CỐ ĐỊNH CHUẨN OMNIGYM (90 PHÚT/CA, NGHỈ 30 PHÚT)
             ========================================================================= */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-blue-400" />
                <span>Chọn 1 trong 8 khung giờ slot chuẩn của phòng gym:</span>
              </label>
            </div>

            {/* Render 3 buổi: Sáng, Trưa & Chiều, Tối */}
            <div className="space-y-2.5">
              {[
                { period: "morning", label: "Buổi Sáng (05:00 - 10:30)", slots: slotStatuses.filter((s) => s.period === "morning") },
                { period: "afternoon", label: "Trưa & Chiều (11:00 - 16:30)", slots: slotStatuses.filter((s) => s.period === "afternoon") },
                { period: "evening", label: "Buổi Tối (17:00 - 20:30)", slots: slotStatuses.filter((s) => s.period === "evening") },
              ].map((group) => (
                <div key={group.period} className="space-y-1.5">
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block">
                    {group.label}
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                    {group.slots.map((slot) => {
                      const isSelected = slotNumber === slot.slotNumber;

                      // Trường hợp: HLV bận dạy học viên khác
                      if (slot.isTrainerBusy) {
                        return (
                          <div
                            key={slot.slotNumber}
                            className="p-2.5 rounded-xl border border-rose-900/40 bg-rose-950/20 text-left opacity-75 flex flex-col justify-between min-h-[64px] cursor-not-allowed"
                            title={`Bạn đã có ca dạy học viên khác (${slot.trainerBusySess?.customer?.fullName || "Khách hàng khác"}) trong khung giờ này`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs text-rose-400/90">{slot.name}</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 border border-rose-500/30 shrink-0">
                                HLV trùng ca dạy
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] mt-1 gap-1">
                              <span className="truncate max-w-[130px] text-zinc-400 text-[10px]">
                                {slot.trainerBusySess?.customer?.fullName
                                  ? `Dạy: ${slot.trainerBusySess.customer.fullName}`
                                  : "Đã có ca dạy khác"}
                              </span>
                              <span className="font-mono text-[10px] text-zinc-500 shrink-0">
                                {slot.startTime} - {slot.endTime}
                              </span>
                            </div>
                          </div>
                        );
                      }

                      // Trường hợp: HLV nghỉ phép
                      if (slot.isTrainerDayOff) {
                        return (
                          <div
                            key={slot.slotNumber}
                            className="p-2.5 rounded-xl border border-zinc-900 bg-zinc-950/40 text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[64px]"
                            title="Ngày này là ngày nghỉ phép của bạn"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-zinc-500">{slot.name}</span>
                              <span className="text-[10px] font-semibold text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded border border-amber-500/20">
                                HLV nghỉ phép
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 mt-1">
                              <span>{slot.startTime} - {slot.endTime}</span>
                              <span className="text-[10px]">90p</span>
                            </div>
                          </div>
                        );
                      }

                      // Trường hợp 1: Slot đã có ca tập được xếp trước đó trong ngày (isBooked)
                      if (slot.isBooked) {
                        return (
                          <div
                            key={slot.slotNumber}
                            className="p-2.5 rounded-xl border border-amber-600/30 bg-amber-950/20 text-left opacity-85 flex flex-col justify-between min-h-[64px] cursor-not-allowed"
                            title={`Ca tập đã lên lịch: ${slot.bookedSession?.planName || "Buổi tập cá nhân"}`}
                          >
                            <div className="flex items-center justify-between gap-1">
                              <span className="font-bold text-xs text-amber-400/90">{slot.name}</span>
                              <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-amber-500/20 text-amber-300 border border-amber-500/30 shrink-0">
                                Đã có ca tập
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] mt-1 gap-1">
                              <span className="truncate max-w-[130px] text-zinc-300 font-semibold text-[10px]">
                                {slot.bookedSession?.planName || "Buổi tập cá nhân"}
                              </span>
                              <span className="font-mono text-[10px] text-zinc-400 shrink-0">
                                {slot.startTime} - {slot.endTime}
                              </span>
                            </div>
                          </div>
                        );
                      }

                      // Trường hợp 2: Slot cách giờ tập dưới 12 tiếng (Chặn đặt gấp)
                      if (slot.isUnder12hNotice) {
                        return (
                          <div
                            key={slot.slotNumber}
                            className="p-2.5 rounded-xl border border-zinc-900 bg-zinc-950/40 text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[64px]"
                            title="Ca tập phải được lên lịch trước tối thiểu 12 tiếng"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-zinc-500">{slot.name}</span>
                              <span className="text-[10px] font-semibold text-rose-400 bg-rose-500/10 px-1.5 py-0.5 rounded border border-rose-500/20">
                                Cần đặt trước 12h
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 mt-1">
                              <span>{slot.startTime} - {slot.endTime}</span>
                              <span className="text-[10px]">90p</span>
                            </div>
                          </div>
                        );
                      }

                      // Trường hợp 3: Học viên đã setup lịch rảnh nhưng KHÔNG rảnh slot này (isLockedBusy)
                      if (slot.isLockedBusy) {
                        return (
                          <div
                            key={slot.slotNumber}
                            className="p-2.5 rounded-xl border border-zinc-900 bg-zinc-950/40 text-left opacity-40 cursor-not-allowed flex flex-col justify-between min-h-[64px]"
                            title="Học viên đã cài đặt lịch rảnh và bận trong ca này"
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-zinc-500">{slot.name}</span>
                              <span className="text-[10px] text-zinc-500">Học viên bận</span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-600 mt-1">
                              <span>{slot.startTime} - {slot.endTime}</span>
                              <span className="text-[10px]">90p</span>
                            </div>
                          </div>
                        );
                      }

                      // Trường hợp 3: Slot rảnh (isAvailable) - Nằm trong giờ rảnh học viên
                      if (slot.isAvailable) {
                        return (
                          <button
                            key={slot.slotNumber}
                            type="button"
                            onClick={() => {
                              setSlotNumber(slot.slotNumber);
                              setStartTime(slot.startTime);
                              setEndTime(slot.endTime);
                            }}
                            className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[64px] ${
                              isSelected
                                ? "bg-emerald-500/20 border-emerald-500 text-white ring-2 ring-emerald-500 shadow-md shadow-emerald-500/10"
                                : "bg-emerald-950/20 border-emerald-500/35 text-zinc-200 hover:border-emerald-400 hover:bg-emerald-950/30"
                            }`}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-bold text-xs text-emerald-400">{slot.name}</span>
                              <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5" /> Rảnh
                              </span>
                            </div>
                            <div className="flex items-center justify-between text-[11px] font-mono text-zinc-200 mt-1">
                              <span>{slot.startTime} - {slot.endTime}</span>
                              <span className="text-[10px] text-emerald-400 font-semibold">90p</span>
                            </div>
                          </button>
                        );
                      }

                      // Trường hợp 4: Slot tự do (isOpen) - Khi học viên chưa setup lịch rảnh
                      return (
                        <button
                          key={slot.slotNumber}
                          type="button"
                          onClick={() => {
                            setSlotNumber(slot.slotNumber);
                            setStartTime(slot.startTime);
                            setEndTime(slot.endTime);
                          }}
                          className={`p-2.5 rounded-xl border text-left transition-all flex flex-col justify-between min-h-[64px] ${
                            isSelected
                              ? "bg-blue-600/25 border-blue-500 text-white ring-2 ring-blue-500 shadow-md shadow-blue-500/10"
                              : "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-800/80"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-xs text-zinc-200">{slot.name}</span>
                            <span className="text-[10px] text-zinc-400 bg-zinc-800 px-1.5 py-0.5 rounded">Tự do</span>
                          </div>
                          <div className="flex items-center justify-between text-[11px] font-mono text-zinc-400 mt-1">
                            <span>{slot.startTime} - {slot.endTime}</span>
                            <span className="text-[10px] text-zinc-500">90p</span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* =========================================================================
              KHU VỰC CHỌN NỘI DUNG TẬP LUYỆN (EVERFIT STYLE THEO ẢNH 11)
             ========================================================================= */}
          <div className="space-y-3 pt-2 border-t border-zinc-800">
            {/* Header Tabs: Dùng Plan có sẵn VS Tự soạn bài tập */}
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                <Dumbbell className="w-3.5 h-3.5 text-blue-400" />
                <span>Nội dung bài tập cho ca này:</span>
              </label>

              <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-xs font-semibold">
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
                  <span>Giáo án có sẵn</span>
                </button>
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
              </div>
            </div>

            {/* TAB 1: CHỌN GIÁO ÁN CÓ SẴN (THEO PHONG CÁCH ẢNH 11) */}
            {workoutMode === "template" && (
              <div className="space-y-2.5">
                {/* Search Bar */}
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

                {/* Danh sách thẻ Card giáo án (Everfit style) */}
                <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                  {/* Card tùy chọn Buổi tập tự do */}
                  <div
                    onClick={() => setSelectedPlanId("")}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between ${
                      selectedPlanId === ""
                        ? "bg-blue-500/15 border-blue-500/60 ring-1 ring-blue-500/30 text-white"
                        : "bg-zinc-900/60 border-zinc-800 text-zinc-300 hover:bg-zinc-900 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-zinc-800 flex items-center justify-center text-zinc-400">
                        <Sparkles className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="font-bold text-xs">
                          Buổi tập tự do (Tập luyện linh hoạt)
                        </p>
                        <p className="text-[11px] text-zinc-400">
                          Không gán theo giáo án có sẵn, HLV tự hướng dẫn học viên trực tiếp tại quầy.
                        </p>
                      </div>
                    </div>
                    {selectedPlanId === "" && (
                      <CheckCircle2 className="w-4 h-4 text-blue-400" />
                    )}
                  </div>

                  {loadingPlans && (
                    <div className="py-6 text-center text-zinc-500 text-xs flex items-center justify-center gap-2">
                      <Loader2 className="w-4 h-4 animate-spin text-blue-400" />
                      <span>Đang tải danh sách giáo án...</span>
                    </div>
                  )}

                  {!loadingPlans && filteredPlans.length === 0 && (
                    <div className="py-6 text-center text-zinc-500 text-xs">
                      Không tìm thấy giáo án nào phù hợp. Bạn có thể chuyển sang tab{" "}
                      <span className="text-blue-400 font-semibold cursor-pointer" onClick={() => setWorkoutMode("custom")}>
                        "Soạn bài tập riêng"
                      </span>{" "}
                      để chọn bài tập trực tiếp.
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

            {/* TAB 2: SOẠN BÀI TẬP RIÊNG CHO CA NÀY (TRỰC TIẾP TỪ THƯ VIỆN EXERCISES) */}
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
                    placeholder="VD: Ngực và tay sau"
                    className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                  />
                </div>

                {/* Danh sách bài tập đã chọn (1 bài nhiều set theo format tạo plan) */}
                {selectedExercises.length > 0 && (
                  <div className="space-y-2.5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-emerald-400">
                        Bài tập đã chọn ({selectedExercises.length}):
                      </span>
                      <span className="text-[11px] text-zinc-400 font-normal">
                        Mỗi bài tập có thể thiết lập nhiều hiệp riêng biệt
                      </span>
                    </div>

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
                  </div>
                )}

                {/* Kho bài tập để chọn thêm */}
                <div className="space-y-2 pt-2 border-t border-zinc-800">
                  <div className="flex items-center justify-between gap-2">
                    {/* Bộ lọc: Tất cả | Của phòng | Của tôi */}
                    <div className="flex items-center bg-zinc-900 border border-zinc-800 rounded-lg p-0.5 text-[11px]">
                      <button
                        type="button"
                        onClick={() => setExerciseFilter("all")}
                        className={`px-2 py-0.5 rounded ${
                          exerciseFilter === "all"
                            ? "bg-zinc-800 text-white font-bold"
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
                            ? "bg-zinc-800 text-white font-bold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Của phòng gym
                      </button>
                      <button
                        type="button"
                        onClick={() => setExerciseFilter("mine")}
                        className={`px-2 py-0.5 rounded ${
                          exerciseFilter === "mine"
                            ? "bg-zinc-800 text-white font-bold"
                            : "text-zinc-400 hover:text-white"
                        }`}
                      >
                        Của tôi
                      </button>
                    </div>
                  </div>

                  {/* Search box bài tập */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 absolute left-3 top-3 text-zinc-500" />
                    <input
                      type="text"
                      value={exerciseSearch}
                      onChange={(e) => setExerciseSearch(e.target.value)}
                      placeholder="Tìm bài tập theo tên (vd: Bench Press, Squat) hoặc nhóm cơ..."
                      className="w-full pl-9 pr-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  {/* Danh sách bài tập */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-48 overflow-y-auto pr-1">
                    {loadingExercises && (
                      <div className="col-span-2 py-4 text-center text-xs text-zinc-500">
                        <Loader2 className="w-4 h-4 animate-spin inline-block mr-1 text-blue-400" />
                        Đang tải danh mục bài tập...
                      </div>
                    )}
                    {filteredExercises.slice(0, 30).map((ex) => {
                      const isAdded = selectedExercises.some(
                        (item) => item.exerciseId === ex.id
                      );
                      return (
                        <div
                          key={ex.id}
                          className="p-2 bg-zinc-900/70 border border-zinc-800 rounded-xl flex items-center justify-between text-xs hover:border-zinc-700 transition-colors"
                        >
                          <div className="min-w-0 pr-2">
                            <p className="font-semibold text-white truncate text-xs">
                              {ex.name}
                            </p>
                            <div className="flex items-center gap-1.5 text-[10px] text-zinc-400">
                              <span className="text-blue-400">{ex.muscle_group}</span>
                              {ex.equipment && <span>· {ex.equipment}</span>}
                              {ex.isCustom && (
                                <span className="px-1 rounded bg-purple-500/20 text-purple-300 border border-purple-500/30">
                                  Bài riêng
                                </span>
                              )}
                            </div>
                          </div>

                          <Button
                            type="button"
                            size="sm"
                            disabled={isAdded}
                            onClick={() => handleAddExercise(ex)}
                            className={`h-7 px-2.5 text-[11px] font-bold rounded-lg shrink-0 ${
                              isAdded
                                ? "bg-zinc-800 text-zinc-500"
                                : "bg-blue-600 hover:bg-blue-500 text-white"
                            }`}
                          >
                            {isAdded ? "Đã chọn" : "+ Thêm"}
                          </Button>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Ghi chú buổi tập */}
          <div className="space-y-1.5 pt-2 border-t border-zinc-800">
            <label className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
              <span>Ghi chú buổi tập (Dặn dò, yêu cầu thể lực):</span>
            </label>
            <textarea
              value={sessionNotes}
              onChange={(e) => setSessionNotes(e.target.value)}
              rows={2}
              placeholder="VD: Tập trung kỹ thuật squat, khởi động kỹ khớp gối..."
              className="w-full px-3 py-2 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {/* Chú thích Business Rules */}
          <div className="p-2.5 bg-blue-950/20 border border-blue-900/40 rounded-xl flex items-start gap-2 text-[11px] text-zinc-300">
            <AlertCircle className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
            <p className="leading-relaxed">
              Ca tập phải được lên lịch trước tối thiểu 12 tiếng để học viên kịp sắp xếp. Hệ thống tự động kiểm tra đảm bảo ca tập không vượt quá số buổi của gói PT và không trùng với ca dạy khác hoặc ngày nghỉ đã duyệt của bạn.
            </p>
          </div>

          <DialogFooter className="pt-2 flex items-center justify-end gap-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={submitting}
              className="border-zinc-700 bg-zinc-800 text-zinc-300 hover:bg-zinc-700 hover:text-white text-xs h-9"
            >
              Hủy bỏ
            </Button>
            <Button
              type="submit"
              disabled={submitting || isPastDate}
              className={`text-white font-bold text-xs h-9 px-4 flex items-center gap-1.5 shadow-lg ${
                isPastDate
                  ? "bg-zinc-800 text-zinc-500 cursor-not-allowed shadow-none"
                  : "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20"
              }`}
            >
              {submitting ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Đang lên lịch...</span>
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Xác nhận lên lịch</span>
                </>
              )}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
