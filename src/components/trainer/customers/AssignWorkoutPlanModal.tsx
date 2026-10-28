"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Sparkles,
  Calendar,
  Clock,
  Dumbbell,
  CheckCircle2,
  AlertCircle,
  Loader2,
  ChevronRight,
  Info,
  ArrowRight,
  Bot,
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
import { STANDARD_SLOTS } from "./ScheduleSingleSessionModal";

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
  isAiGenerated?: boolean;
}

interface RecommendedSlot {
  slotNumber: number;
  startTime: string;
  endTime: string;
  note?: string;
}

interface PreviewSession {
  weekNumber: number;
  dayOfWeek: number;
  dayLabel: string;
  date: string;
  sessionTitle: string;
  recommendedSlot: RecommendedSlot | null;
  exercisesCount: number;
}

interface DayScheduleOption {
  dayOfWeek: number;
  dayLabel: string;
  exercisesCount: number;
  exerciseNames: string[];
  hasCustomerAvailability?: boolean;
  availableSlots: Array<{
    slotNumber: number;
    startTime: string;
    endTime: string;
    isCustomerAvailable: boolean;
    hasTrainerConflict: boolean;
    isTrainerBusy?: boolean;
    isBooked?: boolean;
    conflictReason?: string;
    conflictType?: "TRAINER_SESSION" | "TRAINER_DAY_OFF" | "CUSTOMER_BUSY" | "CUSTOMER_SESSION" | "NONE";
  }>;
  recommendedSlot: {
    slotNumber: number;
    startTime: string;
    endTime: string;
  } | null;
}

interface PreviewData {
  planId: string;
  planName: string;
  customerId?: string;
  customer?: {
    id: string;
    fullName: string;
    customerCode: string;
  };
  startDate: string;
  totalPlannedSessions?: number;
  totalSchedulableSessions?: number;
  totalExpectedSessions?: number;
  ptPackageRemainingSessions?: number;
  ptPackage?: {
    cpkgId?: string;
    packageName?: string;
    remainingSessions: number;
    totalSessions: number;
    scheduledSessions?: number;
    bookableSessions?: number;
  };
  availablePackages?: Array<{
    cpkgId: string;
    packageName: string;
    trainerTier: string;
    remainingSessions: number;
    totalSessions: number;
    scheduledSessions?: number;
    bookableSessions?: number;
    startDate: string;
    endDate: string;
    isCurrentSelected: boolean;
  }>;
  isWithinPackageQuota?: boolean;
  isQuotaExceeded?: boolean;
  daySchedules?: DayScheduleOption[];
  projectedSessions?: Array<{
    sessionNumber: number;
    date: string;
    dayOfWeek: number;
    dayLabel: string;
    slotNumber: number;
    startTime: string;
    endTime: string;
    sessionTitle: string;
  }>;
  sessions?: PreviewSession[];
  activePlanInfo?: {
    planId: string;
    planName: string;
    futureScheduledSessionsCount: number;
  } | null;
  warnings?: string[];
}

interface AssignWorkoutPlanModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  customerName?: string;
  preSelectedCpkgId?: string;
  packageInfo?: {
    packageName: string;
    remainingSessions: number;
  };
  onSuccess?: () => void;
}

export function AssignWorkoutPlanModal({
  open,
  onOpenChange,
  customerId,
  customerName,
  preSelectedCpkgId,
  packageInfo,
  onSuccess,
}: AssignWorkoutPlanModalProps) {
  const [plans, setPlans] = useState<PlanOption[]>([]);
  const [loadingPlans, setLoadingPlans] = useState(false);
  const [selectedPlanId, setSelectedPlanId] = useState<string>("");
  const [selectedCpkgId, setSelectedCpkgId] = useState<string>(preSelectedCpkgId || "");

  // Đồng bộ preSelectedCpkgId khi mở modal
  useEffect(() => {
    if (preSelectedCpkgId) {
      setSelectedCpkgId(preSelectedCpkgId);
    }
  }, [preSelectedCpkgId, open]);

  // Ngày bắt đầu áp dụng (Mặc định Thứ Hai tuần kế tiếp hoặc hôm nay)
  const [startDate, setStartDate] = useState<string>(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });

  // State xem trước (Preview)
  const [loadingPreview, setLoadingPreview] = useState(false);
  const [previewData, setPreviewData] = useState<PreviewData | null>(null);

  // Lịch cấu hình từng ngày trong tuần: { [dayOfWeek]: { slotNumber, startTime, endTime } }
  const [scheduleConfig, setScheduleConfig] = useState<
    Record<
      number,
      { slotNumber: number; startTime: string; endTime: string }
    >
  >({});

  const [submitting, setSubmitting] = useState(false);
  const [showOverrideConfirm, setShowOverrideConfirm] = useState(false);

  // 1. Tải danh sách giáo án AI của học viên
  useEffect(() => {
    if (!open || !customerId) return;

    async function fetchAiPlans() {
      try {
        setLoadingPlans(true);
        // Chỉ tải các giáo án AI được tạo riêng cho học viên này (cus_id = customerId)
        const historyRes = await authFetch(
          getApiUrl(`/trainers/customers/${customerId}/ai-plans`)
        );

        let customerPlans: PlanOption[] = [];

        if (historyRes.ok) {
          const histData = await historyRes.json();
          const items = Array.isArray(histData) ? histData : histData?.data || [];
          customerPlans = items.map((p: any) => {
            const distinctDays = new Set(
              (p.workout_plan_details || []).map((d: any) => d.day_of_week)
            );
            return {
              id: p.id,
              planName: p.plan_name || p.planName,
              goal: p.goal,
              durationWeeks: p.durationWeeks || 4,
              daysPerWeek: distinctDays.size || 3,
              isAiGenerated: true,
            };
          });
        }

        setPlans(customerPlans);
        if (customerPlans.length > 0) {
          setSelectedPlanId(customerPlans[0].id);
        } else {
          setSelectedPlanId("");
        }
      } catch (err) {
        console.error("Lỗi khi tải danh sách giáo án AI:", err);
      } finally {
        setLoadingPlans(false);
      }
    }

    fetchAiPlans();
  }, [open, customerId]);

  // 2. Khi chọn giáo án AI hoặc đổi ngày bắt đầu -> Tự động gọi API Preview khớp lịch rảnh
  useEffect(() => {
    if (!open || !selectedPlanId || !customerId || !startDate) {
      setPreviewData(null);
      return;
    }

    async function fetchPreview() {
      try {
        setLoadingPreview(true);
        const cpkgParam = selectedCpkgId ? `&cpkgId=${selectedCpkgId}` : "";
        const url = getApiUrl(
          `/workout-plans/${selectedPlanId}/schedule-preview?customerId=${customerId}&startDate=${startDate}${cpkgParam}`
        );
        const res = await authFetch(url);
        if (res.ok) {
          const json = await res.json();
          const rawData = json?.data !== undefined ? json.data : json;
          if (rawData) {
            const data: PreviewData = rawData;
            setPreviewData(data);
            if (data.ptPackage?.cpkgId && !selectedCpkgId) {
              setSelectedCpkgId(data.ptPackage.cpkgId);
            }

            // Tự động khởi tạo cấu hình ca tập cho TẤT CẢ các thứ trong giáo án
            const newConfig: Record<
              number,
              { slotNumber: number; startTime: string; endTime: string }
            > = {};

            if (data.daySchedules && data.daySchedules.length > 0) {
              data.daySchedules.forEach((ds) => {
                const hasAvail = Boolean(
                  ds.hasCustomerAvailability ||
                  ds.availableSlots?.some((a) => a.isCustomerAvailable)
                );

                const recSlot = ds.availableSlots?.find(
                  (a) => a.slotNumber === ds.recommendedSlot?.slotNumber
                );
                const isRecValid =
                  ds.recommendedSlot &&
                  !recSlot?.isBooked &&
                  !recSlot?.hasTrainerConflict &&
                  !recSlot?.isTrainerBusy &&
                  (!hasAvail || recSlot?.isCustomerAvailable);

                const chosenSlot =
                  (isRecValid ? ds.recommendedSlot : null) ||
                  ds.availableSlots?.find(
                    (a) =>
                      (!hasAvail || a.isCustomerAvailable) &&
                      !a.isBooked &&
                      !a.hasTrainerConflict &&
                      !a.isTrainerBusy
                  ) ||
                  ds.availableSlots?.find(
                    (a) => !a.isBooked && !a.hasTrainerConflict && !a.isTrainerBusy
                  ) ||
                  ds.availableSlots?.find((a) => !a.isBooked) ||
                  ds.availableSlots?.[0];

                if (chosenSlot) {
                  newConfig[ds.dayOfWeek] = {
                    slotNumber: chosenSlot.slotNumber || 1,
                    startTime: chosenSlot.startTime,
                    endTime: chosenSlot.endTime,
                  };
                }
              });
            } else {
              const sessionList = data.projectedSessions || data.sessions || [];
              sessionList.forEach((s: any) => {
                const rec = s.recommendedSlot || {
                  slotNumber: s.slotNumber || 2,
                  startTime: s.startTime || "07:00",
                  endTime: s.endTime || "08:30",
                };
                if (!newConfig[s.dayOfWeek]) {
                  newConfig[s.dayOfWeek] = {
                    slotNumber: rec.slotNumber || 2,
                    startTime: rec.startTime,
                    endTime: rec.endTime,
                  };
                }
              });
            }

            setScheduleConfig(newConfig);
          }
        }
      } catch (err) {
        console.error("Lỗi xem trước lịch AI:", err);
      } finally {
        setLoadingPreview(false);
      }
    }

    fetchPreview();
  }, [open, selectedPlanId, customerId, startDate, selectedCpkgId]);

  // 3. Xử lý gửi API gán giáo án AI
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!selectedPlanId) {
      toast.error("Vui lòng chọn một giáo án gợi ý AI.");
      return;
    }

    if (!startDate) {
      toast.error("Vui lòng chọn ngày bắt đầu áp dụng.");
      return;
    }

    const todayStr = new Date().toISOString().split("T")[0];
    if (startDate < todayStr) {
      toast.error("Ngày bắt đầu lộ trình không thể ở trong quá khứ.");
      return;
    }

    // Kiểm tra chặn chọn slot đã có ca tập hoặc học viên bận
    if (previewData?.daySchedules) {
      for (const ds of previewData.daySchedules) {
        const selected = scheduleConfig[ds.dayOfWeek];
        if (selected) {
          const slotAvail = ds.availableSlots?.find(
            (a) => a.slotNumber === selected.slotNumber
          );
          if (slotAvail?.isTrainerBusy) {
            toast.error(
              `Khung giờ [Slot ${selected.slotNumber}: ${selected.startTime} - ${selected.endTime}] vào ${ds.dayLabel} bị trùng ca dạy của bạn với học viên khác. Vui lòng chọn khung giờ khác.`
            );
            return;
          }
          if (slotAvail?.hasTrainerConflict) {
            toast.error(
              `Khung giờ [Slot ${selected.slotNumber}: ${selected.startTime} - ${selected.endTime}] vào ${ds.dayLabel} trùng vào ngày nghỉ phép của bạn. Vui lòng chọn khung giờ khác.`
            );
            return;
          }
          if (slotAvail?.isBooked) {
            toast.error(
              `Khung giờ [Slot ${selected.slotNumber}: ${selected.startTime} - ${selected.endTime}] vào ${ds.dayLabel} đã có ca tập được xếp trước đó. Vui lòng chọn slot khác.`
            );
            return;
          }
          const hasCustomerAvail = Boolean(
            ds.hasCustomerAvailability ||
            ds.availableSlots?.some((a) => a.isCustomerAvailable)
          );
          if (hasCustomerAvail && !slotAvail?.isCustomerAvailable) {
            toast.error(
              `Khung giờ [Slot ${selected.slotNumber}: ${selected.startTime} - ${selected.endTime}] vào ${ds.dayLabel} không nằm trong lịch rảnh của học viên. Vui lòng chỉ chọn các ca rảnh.`
            );
            return;
          }
        }
      }
    }

    // Nếu học viên đang có giáo án cũ với các ca tập chưa diễn ra -> Bật Popup xác nhận ghi đè
    if (previewData?.activePlanInfo && previewData.activePlanInfo.futureScheduledSessionsCount > 0) {
      setShowOverrideConfirm(true);
      return;
    }

    // Nếu không có giáo án cũ -> Kích hoạt trực tiếp
    await executeAssignment();
  };

  // Hàm thực thi gán lộ trình và lên lịch
  const executeAssignment = async () => {
    try {
      setSubmitting(true);
      setShowOverrideConfirm(false);

      // Chuyển scheduleConfig thành mảng sessionSchedules
      const sessionSchedules = Object.entries(scheduleConfig).map(
        ([dayStr, config]) => ({
          dayOfWeek: Number(dayStr),
          slotNumber: config.slotNumber,
          startTime: config.startTime,
          endTime: config.endTime,
        })
      );

      const payload = {
        customerId,
        startDate,
        cpkgId: selectedCpkgId || undefined,
        sessionSchedules,
        replaceOldPlan: true,
      };

      const res = await authFetch(
        getApiUrl(`/workout-plans/${selectedPlanId}/assign-and-schedule`),
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );

      const json = await res.json();

      if (!res.ok) {
        throw new Error(
          json?.message || "Không thể gán giáo án AI cho học viên này."
        );
      }

      toast.success(
        json?.message ||
          "Đã kích hoạt giáo án AI và lên lịch tự động cho học viên thành công!"
      );
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi gán giáo án AI.");
    } finally {
      setSubmitting(false);
    }
  };

  const selectedPlan = plans.find((p) => p.id === selectedPlanId);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl w-full bg-[#111622] border border-white/[0.08] text-zinc-100 p-5 sm:p-6 rounded-xl shadow-2xl max-h-[92vh] overflow-y-auto overflow-x-hidden">
        <DialogHeader>
          <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider mb-1">
            <span>Gợi ý giáo án AI & Lên lịch lộ trình</span>
          </div>
          <DialogTitle className="text-lg font-bold text-white flex items-center gap-2">
            <span>Gán giáo án AI cho {customerName || "học viên"}</span>
          </DialogTitle>
          <DialogDescription className="text-xs text-zinc-400">
            Hệ thống tự động đối chiếu các ngày tập trong lộ trình AI với khung giờ rảnh hàng tuần của học viên để tự động phủ kín lịch tập tối ưu nhất.
          </DialogDescription>
        </DialogHeader>

        {loadingPlans ? (
          <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-400">
            <Loader2 className="w-6 h-6 animate-spin text-blue-500" />
            <span className="text-xs">Đang tải danh sách giáo án AI...</span>
          </div>
        ) : plans.length === 0 ? (
          /* TRƯỜNG HỢP HỌC VIÊN CHƯA CÓ GIÁO ÁN AI NÀO */
          <div className="py-8 px-4 text-center space-y-4 bg-zinc-900/50 border border-zinc-800 rounded-2xl my-2">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/10 border border-blue-500/20 text-blue-400 flex items-center justify-center mx-auto">
              <Bot className="w-6 h-6" />
            </div>
            <div className="max-w-md mx-auto space-y-1">
              <h4 className="text-sm font-bold text-white">
                Chưa có giáo án gợi ý AI nào cho học viên này
              </h4>
              <p className="text-xs text-zinc-400">
                Hãy sử dụng Trợ lý AI để tự động phân tích chỉ số thể hình (InBody), mục tiêu và tiền sử tập luyện để sinh một lộ trình rèn luyện cá nhân hóa.
              </p>
            </div>
            <div className="pt-2">
              <Link
                href={`/trainer/customers/${customerId}/ai-plan`}
                onClick={() => onOpenChange(false)}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-sm transition-colors"
              >
                <Sparkles className="w-4 h-4 text-white" />
                <span>Mở Trợ lý AI để tạo giáo án ngay</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 pt-2 w-full min-w-0">
            {/* Bước 1: Chọn giáo án AI */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-zinc-300 flex items-center justify-between">
                <span className="flex items-center gap-1.5">
                  <span>1. Chọn giáo án do AI đề xuất:</span>
                </span>
                <span className="text-[11px] font-semibold text-blue-400 bg-blue-500/10 border border-blue-500/20 px-2 py-0.5 rounded">
                  {plans.length} lộ trình AI
                </span>
              </label>

              <div className="space-y-2">
                {plans.map((p) => {
                  const isSelected = selectedPlanId === p.id;
                  return (
                    <div
                      key={p.id}
                      onClick={() => setSelectedPlanId(p.id)}
                      className={`p-3 rounded-xl border text-left cursor-pointer transition-all flex items-center justify-between gap-3 ${
                        isSelected
                          ? "bg-blue-600/15 border-blue-500 text-white ring-1 ring-blue-500/50 shadow-sm"
                          : "bg-zinc-900/70 border-zinc-800 text-zinc-300 hover:border-zinc-700 hover:bg-zinc-850"
                      }`}
                    >
                      <div className="flex items-center gap-2.5 min-w-0 flex-1">
                        <div
                          className={`w-8 h-8 rounded-lg flex items-center justify-center font-black text-xs shrink-0 ${
                            isSelected
                              ? "bg-blue-600 text-white"
                              : "bg-zinc-800 text-blue-400 border border-zinc-700"
                          }`}
                        >
                          AI
                        </div>
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-bold text-white truncate">
                              {p.planName}
                            </span>
                            <span className="text-[10px] font-semibold px-1.5 py-0.5 rounded bg-blue-500/20 text-blue-300 border border-blue-500/30 shrink-0">
                              Lộ trình
                            </span>
                          </div>
                          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">
                            {p.durationWeeks} tuần · {p.daysPerWeek} buổi/tuần · Mục tiêu: {p.goal}
                          </p>
                        </div>
                      </div>

                      {isSelected && (
                        <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Bước 2: Ngày bắt đầu & Thông tin lộ trình */}
            <div className="space-y-2.5 pt-1">
              {/* Danh sách các gói PT nếu có nhiều gói (full width, chống tràn) */}
              {previewData?.availablePackages && previewData.availablePackages.length > 1 ? (
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-300">
                    Chọn gói PT áp dụng cho lộ trình:
                  </label>
                  <div className="space-y-2">
                    {previewData.availablePackages.map((pkg) => {
                      const isSel = (selectedCpkgId || previewData.ptPackage?.cpkgId) === pkg.cpkgId;
                      return (
                        <div
                          key={pkg.cpkgId}
                          onClick={() => setSelectedCpkgId(pkg.cpkgId)}
                          className={`p-2.5 px-3 rounded-xl border text-xs cursor-pointer transition-all flex items-center justify-between gap-3 ${
                            isSel
                              ? "bg-blue-600/15 border-blue-500 text-white ring-1 ring-blue-500 shadow-sm"
                              : "bg-zinc-900/80 border-zinc-800 text-zinc-300 hover:border-zinc-700"
                          }`}
                        >
                          <div className="flex items-center gap-2 min-w-0 flex-1">
                            <span className="font-bold text-white text-xs truncate">
                              {pkg.packageName}
                            </span>
                            <span className="text-[10px] px-1.5 py-0.5 rounded bg-zinc-800 text-amber-300 border border-zinc-700 font-semibold shrink-0">
                              {pkg.trainerTier}
                            </span>
                          </div>
                          <div className="flex items-center gap-3 shrink-0 text-[11px]">
                            <span className="text-zinc-400">Hạn: {pkg.endDate}</span>
                            <span className="font-bold text-emerald-400">
                              Còn {pkg.bookableSessions ?? pkg.remainingSessions}/{pkg.totalSessions} buổi khả dụng
                              {(pkg.scheduledSessions ?? 0) > 0 && (
                                <span className="text-zinc-400 font-normal ml-1">
                                  (đã lên lịch {pkg.scheduledSessions})
                                </span>
                              )}
                            </span>
                            {isSel && (
                              <CheckCircle2 className="w-4 h-4 text-blue-400 shrink-0" />
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (packageInfo || previewData?.ptPackage) ? (
                <div className="px-3 py-2 bg-blue-950/20 border border-blue-900/40 rounded-xl flex items-center justify-between text-xs">
                  <span className="text-zinc-400">
                    Áp dụng cho gói:{" "}
                    <strong className="text-white">
                      {packageInfo?.packageName || previewData?.ptPackage?.packageName}
                    </strong>
                  </span>
                  <span className="font-bold text-emerald-400">
                    Còn {packageInfo?.remainingSessions ?? previewData?.ptPackage?.remainingSessions ?? 0} buổi
                  </span>
                </div>
              ) : null}



              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="block text-xs font-semibold text-zinc-300">
                    2. Ngày bắt đầu áp dụng lộ trình:
                  </label>
                  <input
                    type="date"
                    min={new Date().toISOString().split("T")[0]}
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    required
                    className="w-full h-10 px-3 bg-zinc-900 border border-zinc-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500 font-mono"
                  />
                </div>

                <div className="space-y-1.5">
                  <span className="block text-xs font-semibold text-zinc-400">
                    Thời lượng dự kiến:
                  </span>
                  <div className="w-full h-10 px-3 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center">
                    <span className="text-xs font-bold text-blue-400 truncate">
                      {selectedPlan
                        ? `${selectedPlan.durationWeeks} tuần · ${selectedPlan.daysPerWeek} buổi/tuần (${selectedPlan.durationWeeks * selectedPlan.daysPerWeek} ca)`
                        : "Chưa chọn giáo án"}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Bước 3: Xem trước khớp lịch rảnh bán tự động */}
            <div className="space-y-2 pt-2 border-t border-zinc-800">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-zinc-200 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-emerald-400" />
                  <span>3. Tự động khớp slot rảnh cho các ngày tập trong tuần:</span>
                </label>
                {loadingPreview && (
                  <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin text-blue-400" /> Đang khớp slot rảnh...
                  </span>
                )}
              </div>

              {/* Danh sách các ngày tập trong tuần cần cấu hình slot */}
              {previewData && (
                <div className="space-y-2">
                  {(previewData.daySchedules || []).map((ds) => {
                    const dow = ds.dayOfWeek;
                    const currentCfg = scheduleConfig[dow] || {
                      slotNumber: ds.recommendedSlot?.slotNumber || 2,
                      startTime: ds.recommendedSlot?.startTime || "07:00",
                      endTime: ds.recommendedSlot?.endTime || "08:30",
                    };

                    return (
                      <div
                        key={dow}
                        className="p-2.5 bg-zinc-900/80 border border-zinc-800 rounded-xl flex items-center justify-between gap-3"
                      >
                        {/* Nhãn thứ & Số lượng bài tập */}
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <span className="px-2 py-0.5 min-w-[50px] text-center rounded-lg bg-blue-500/15 border border-blue-500/30 text-blue-400 font-bold text-xs shrink-0 whitespace-nowrap">
                            {ds.dayLabel}
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-white truncate">
                              {ds.exercisesCount > 0
                                ? `${ds.exercisesCount} bài tập`
                                : selectedPlan?.planName}
                              {ds.exerciseNames.length > 0 && (
                                <span className="text-zinc-400 font-normal ml-1 text-[11px]">
                                  ({ds.exerciseNames.slice(0, 2).join(", ")}{ds.exerciseNames.length > 2 ? "..." : ""})
                                </span>
                              )}
                            </p>
                          </div>
                        </div>

                        {/* Chọn 1 trong 8 slot chuẩn (gọn gàng, vừa vặn không tràn) */}
                        <div className="shrink-0">
                          <select
                            value={currentCfg.slotNumber}
                            onChange={(e) => {
                              const sNum = Number(e.target.value);
                              const matched = STANDARD_SLOTS.find(
                                (s) => s.slotNumber === sNum
                              );
                              if (matched) {
                                setScheduleConfig((prev) => ({
                                  ...prev,
                                  [dow]: {
                                    slotNumber: matched.slotNumber,
                                    startTime: matched.startTime,
                                    endTime: matched.endTime,
                                  },
                                }));
                              }
                            }}
                            className="w-[195px] sm:w-[215px] px-2 py-1.5 bg-zinc-950 border border-zinc-700 rounded-lg text-xs text-white focus:border-blue-500 cursor-pointer"
                          >
                            {STANDARD_SLOTS.map((sl) => {
                              const slotAvail = ds.availableSlots?.find(
                                (a) => a.slotNumber === sl.slotNumber
                              );
                              const isTrainerBusy = slotAvail?.isTrainerBusy;
                              const hasTrainerConflict = slotAvail?.hasTrainerConflict;
                              const isBooked = slotAvail?.isBooked;
                              const hasCustomerAvail = Boolean(
                                ds.hasCustomerAvailability ||
                                ds.availableSlots?.some((a) => a.isCustomerAvailable)
                              );
                              const isCustomerFree = slotAvail?.isCustomerAvailable;
                              const isLockedBusy = hasCustomerAvail && !isCustomerFree;
                              const isDisabled = Boolean(hasTrainerConflict || isBooked || isLockedBusy);

                              let statusLabel = "";
                              if (isTrainerBusy) {
                                statusLabel = " · HLV trùng ca dạy";
                              } else if (hasTrainerConflict) {
                                statusLabel = " · HLV nghỉ phép";
                              } else if (isBooked) {
                                statusLabel = " · Học viên có ca khác";
                              } else if (isLockedBusy) {
                                statusLabel = " · Học viên bận";
                              } else if (isCustomerFree) {
                                statusLabel = " · Rảnh";
                              }

                              return (
                                <option
                                  key={sl.slotNumber}
                                  value={sl.slotNumber}
                                  disabled={isDisabled}
                                  className={
                                    isDisabled
                                      ? "text-zinc-600 bg-zinc-900 cursor-not-allowed"
                                      : isCustomerFree
                                      ? "text-emerald-300 font-semibold"
                                      : ""
                                  }
                                >
                                  {sl.name} ({sl.startTime} - {sl.endTime}){statusLabel}
                                </option>
                              );
                            })}
                          </select>
                        </div>
                      </div>
                    );
                  })}

                  {/* Tóm tắt hạn mức gói PT & Quy tắc 12 tiếng */}
                  <div className="space-y-2">
                    <div className="p-3 bg-zinc-900/90 border border-zinc-800 rounded-xl flex items-center justify-between text-xs">
                      <div>
                        <span className="text-zinc-400">Tổng ca tập sẽ lên lịch: </span>
                        <span className="font-bold text-white">
                          {previewData.totalSchedulableSessions ?? previewData.totalPlannedSessions ?? (selectedPlan ? selectedPlan.durationWeeks * selectedPlan.daysPerWeek : 0)} buổi ({selectedPlan?.durationWeeks} tuần)
                        </span>
                      </div>
                      <div>
                        <span className="text-zinc-400">Số buổi khả dụng của gói: </span>
                        <span
                          className={`font-bold ${
                            (previewData.ptPackage?.bookableSessions ?? previewData.ptPackage?.remainingSessions ?? 0) > 0
                              ? "text-emerald-400"
                              : "text-amber-400"
                          }`}
                        >
                          {previewData.ptPackage?.bookableSessions ?? previewData.ptPackage?.remainingSessions ?? 0} buổi
                          {(previewData.ptPackage?.scheduledSessions ?? 0) > 0 && (
                            <span className="text-zinc-400 font-normal ml-1">
                              (đã lên lịch {previewData.ptPackage?.scheduledSessions})
                            </span>
                          )}
                        </span>
                      </div>
                    </div>

                    <div className="p-2.5 bg-blue-950/20 border border-blue-900/40 rounded-xl text-[11px] text-zinc-300">
                      ℹ️ <strong>Quy định báo trước:</strong> Ca tập phải cách thời điểm hiện tại tối thiểu 12 tiếng. Các ca tập quá sát giờ (dưới 12 tiếng) sẽ tự động được dời sang buổi tiếp theo để học viên kịp sắp xếp.
                    </div>
                  </div>
                </div>
              )}
            </div>

            <DialogFooter className="pt-3 border-t border-zinc-800 flex items-center justify-end gap-2">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => onOpenChange(false)}
                className="text-xs bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-300"
              >
                Hủy bỏ
              </Button>
              <Button
                type="submit"
                size="sm"
                disabled={submitting || !selectedPlanId}
                className="text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-sm"
              >
                {submitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                    Đang kích hoạt...
                  </>
                ) : (
                  <>
                    {/* <Sparkles className="w-3.5 h-3.5 mr-1.5 text-white" /> */}
                    Kích hoạt & Lên lịch lộ trình
                  </>
                )}
              </Button>
            </DialogFooter>
          </form>
        )}
        {/* MODAL XÁC NHẬN GHI ĐÈ GIÁO ÁN CŨ */}
        {showOverrideConfirm && previewData?.activePlanInfo && (
          <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in-0 duration-200">
            <div className="bg-[#111622] border border-white/[0.08] rounded-xl max-w-md w-full p-5 shadow-2xl space-y-4 text-zinc-100">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-400 flex items-center justify-center shrink-0">
                  <AlertCircle className="w-5 h-5" />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-base font-bold text-white">
                    Xác nhận thay thế giáo án
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Học viên hiện đang theo một lộ trình tập luyện khác
                  </p>
                </div>
              </div>

              <div className="p-3.5 bg-zinc-900/90 border border-zinc-800 rounded-xl text-xs space-y-2">
                <p className="text-zinc-300 leading-relaxed">
                  Học viên đang theo giáo án <strong className="text-white">&quot;{previewData.activePlanInfo.planName}&quot;</strong> với <strong className="text-amber-400">{previewData.activePlanInfo.futureScheduledSessionsCount} ca tập chưa diễn ra</strong>.
                </p>
                <p className="text-zinc-400 text-[11px] leading-relaxed">
                  Việc kích hoạt lộ trình mới sẽ tự động lưu trữ giáo án cũ và hủy các ca tập này để xếp lịch cho giáo án mới theo quy định BR-047 và BR-109.
                </p>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  disabled={submitting}
                  onClick={() => setShowOverrideConfirm(false)}
                  className="text-xs bg-zinc-900 border-zinc-700 hover:bg-zinc-800 text-zinc-300"
                >
                  Hủy bỏ
                </Button>
                <Button
                  type="button"
                  size="sm"
                  disabled={submitting}
                  onClick={executeAssignment}
                  className="text-xs font-bold bg-blue-600 hover:bg-blue-500 text-white shadow-sm"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
                      Đang ghi đè...
                    </>
                  ) : (
                    "Đồng ý ghi đè"
                  )}
                </Button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
