"use client";

import React, { useState, useEffect } from "react";
import useSWR, { mutate } from "swr";
import {
  Apple,
  Flame,
  Droplets,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  FileText,
  History,
  ShieldCheck,
  ChevronDown,
  ChevronUp,
  Send,
  Loader2,
  HeartPulse,
  AlertTriangle,
  Activity,
  Target,
  Wallet,
  Zap,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useId } from "../useId";
import { findCustomer } from "@/lib/mock/trainer";
import { cn } from "@/lib/utils";

interface MealItem {
  id: string;
  name: string;
  items: string;
  calories?: number;
  notes?: string;
}

const DEFAULT_MEAL_NAMES = [
  "Bữa sáng",
  "Bữa trưa",
  "Bữa phụ trước tập",
  "Bữa tối",
  "Bữa phụ sau tập",
];

export function TrainerNutritionPlan() {
  const customerId = useId();

  // 1. Lấy thông tin học viên từ API hoặc Mock Fallback
  const isUuid =
    customerId &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      customerId
    );

  const { data: customerApiResponse } = useSWR(
    isUuid ? `/api/trainers/me/customers/${customerId}` : null,
    { revalidateOnFocus: false }
  );

  const mockCustomer = findCustomer(customerId);
  const customerName =
    customerApiResponse?.profile?.fullName || mockCustomer?.name || "Học viên";

  // Thông tin khảo sát sức khỏe & thể trạng học viên
  const profile = customerApiResponse?.profile;
  const metrics = customerApiResponse?.metrics;
  const assessment = profile?.assessment;
  const healthSurvey = profile?.healthSurvey;

  const goalMap: Record<string, string> = {
    "Fat Loss": "Giảm mỡ & Thon gọn (Fat Loss)",
    "Muscle Hypertrophy": "Tăng cơ & Cải thiện vóc dáng (Muscle Hypertrophy)",
    "Strength": "Phát triển sức mạnh (Strength)",
    "Endurance": "Sức bền & Tim mạch (Endurance)",
    "Rehabilitation": "Phục hồi & Cải thiện tư thế (Rehabilitation)",
  };
  const rawGoal =
    healthSurvey?.fitnessGoal ||
    assessment?.fitnessGoals?.primaryGoal ||
    profile?.goal;
  const displayGoal = rawGoal
    ? goalMap[rawGoal] || rawGoal
    : "Giảm mỡ & Thon gọn (Fat Loss)";
  const displayInjuries =
    profile?.injuries ||
    (healthSurvey?.medicalConditions?.length > 0
      ? healthSurvey.medicalConditions.join(", ")
      : "Sức khỏe tốt, không có chấn thương");
  const displayDiet =
    healthSurvey?.dietaryPreference ||
    assessment?.lifestyleHabits?.dietaryHabit ||
    "Ăn uống bình thường";
  const allergiesList = healthSurvey?.allergies || [];
  const allergiesOther = healthSurvey?.allergiesOther;
  const hasAllergies = allergiesList.length > 0 || !!allergiesOther;
  const currentWeight = metrics?.weight;
  const currentHeight = assessment?.bodyMetrics?.heightCm;

  // 2. Lấy Kế hoạch dinh dưỡng đang hoạt động (ACTIVE) của học viên
  const activePlanUrl = isUuid
    ? `/api/nutrition-plans/customer/${customerId}/active`
    : null;
  const { data: activePlanRes } = useSWR(
    activePlanUrl,
    { revalidateOnFocus: false }
  );
  const activePlan = activePlanRes?.data;

  // 3. Lấy Lịch sử các kế hoạch dinh dưỡng của học viên (bao gồm ARCHIVED)
  const historyUrl = isUuid
    ? `/api/nutrition-plans/customer/${customerId}/history`
    : null;
  const { data: historyRes } = useSWR(historyUrl, { revalidateOnFocus: false });
  const planHistory = historyRes?.data || [];

  // 4. Form state (khởi tạo gọn gàng, tập trung vào Calo mục tiêu và Thực đơn)
  const [planName, setPlanName] = useState("");
  const [dailyCalories, setDailyCalories] = useState<number | "">("");
  const [waterLiters, setWaterLiters] = useState<number | string>("");
  const [meals, setMeals] = useState<MealItem[]>([]);
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [expandedHistoryId, setExpandedHistoryId] = useState<string | null>(null);
  const loadedPlanIdRef = React.useRef<string | null>(null);

  // Chỉ nạp dữ liệu khi học viên đã có kế hoạch active thực tế từ cơ sở dữ liệu
  useEffect(() => {
    if (activePlan && activePlan.id !== loadedPlanIdRef.current) {
      loadedPlanIdRef.current = activePlan.id;
      setPlanName(`${activePlan.planName} (Bản cập nhật)`);
      setDailyCalories(activePlan.dailyCalories);
      if (activePlan.waterLiters) {
        setWaterLiters(Number(activePlan.waterLiters));
      }
      if (activePlan.notes) {
        setNotes(activePlan.notes);
      }
      if (Array.isArray(activePlan.meals) && activePlan.meals.length > 0) {
        setMeals(
          activePlan.meals.map((m: any, idx: number) => ({
            id: `m-${idx}-${Date.now()}`,
            name: m.name || `Bữa ${idx + 1}`,
            items: m.items || "",
            calories: m.calories || undefined,
            notes: m.notes || "",
          }))
        );
      }
    }
  }, [activePlan]);

  const kcalNumber = typeof dailyCalories === "number" ? dailyCalories : 0;

  // Tính tổng Calo thực tế từ các bữa ăn trong ngày
  const totalMealsCalories = meals.reduce(
    (sum, m) =>
      sum +
      (typeof m.calories === "number" && !isNaN(m.calories) ? m.calories : 0),
    0
  );

  // Thêm bữa ăn mới (tên gợi ý thông minh, có thể đổi tùy ý)
  const handleAddMeal = () => {
    const nextIndex = meals.length + 1;
    const newMeal: MealItem = {
      id: `meal-${Date.now()}`,
      name: DEFAULT_MEAL_NAMES[meals.length] || `Bữa ${nextIndex}`,
      items: "",
      calories: undefined,
      notes: "",
    };
    setMeals((prev) => [...prev, newMeal]);
  };

  // Xóa bữa ăn
  const handleRemoveMeal = (id: string) => {
    setMeals(meals.filter((m) => m.id !== id));
  };

  // Cập nhật thông tin bữa ăn
  const handleUpdateMeal = (
    id: string,
    field: keyof MealItem,
    value: string | number
  ) => {
    setMeals(
      meals.map((m) => (m.id === id ? { ...m, [field]: value } : m))
    );
  };

  // Xử lý Lưu & Kích hoạt kế hoạch dinh dưỡng
  const handleSubmit = async () => {
    if (!planName.trim()) {
      return toast.error("Vui lòng nhập tên kế hoạch thực đơn.");
    }

    if (
      dailyCalories === "" ||
      Number(dailyCalories) < 800 ||
      Number(dailyCalories) > 6000
    ) {
      return toast.error("Vui lòng nhập Calo mục tiêu mỗi ngày (từ 800 đến 6000 kcal).");
    }

    if (meals.length === 0) {
      return toast.error("Vui lòng bấm 'Thêm bữa ăn' để tạo ít nhất một bữa ăn trong ngày.");
    }

    const emptyMeal = meals.find((m) => !m.name.trim() || !m.items.trim());
    if (emptyMeal) {
      return toast.error("Vui lòng nhập đầy đủ tên bữa và thực phẩm cho tất cả các bữa ăn.");
    }

    setIsSubmitting(true);
    try {
      const payload = {
        customerId,
        planName: planName.trim(),
        dailyCalories: Number(dailyCalories),
        waterLiters: waterLiters !== "" ? Number(waterLiters) : 2.5,
        meals: meals.map((m) => ({
          name: m.name.trim(),
          items: m.items.trim(),
          calories: m.calories ? Number(m.calories) : undefined,
          notes: m.notes ? m.notes.trim() : undefined,
        })),
        notes: notes.trim(),
        status: "ACTIVE",
      };

      const res = await fetch("/api/nutrition-plans", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Không thể lưu kế hoạch dinh dưỡng.");
      }

      toast.success(
        "Đã lưu và kích hoạt thực đơn cho học viên thành công! (Thực đơn cũ đã tự động chuyển sang lưu trữ)"
      );

      // Làm mới dữ liệu SWR
      if (activePlanUrl) mutate(activePlanUrl);
      if (historyUrl) mutate(historyUrl);
    } catch (err: any) {
      toast.error(err.message || "Có lỗi xảy ra khi lưu kế hoạch.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <OPage
      area="trainer"
      title="Thiết lập Kế hoạch Dinh dưỡng"
      parent={{
        label: customerName,
        to: `/trainer/customers/${customerId}`,
      }}
    >
      <div className="space-y-6">
        {/* Banner cảnh báo quy tắc BR-047 */}
        <div className="rounded-xl border border-emerald-500/30 bg-emerald-950/20 p-4 shadow-sm">
          <div className="flex items-start gap-3">
            <ShieldCheck className="size-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1 text-xs">
              <p className="font-semibold text-emerald-300">
                Lưu ý kích hoạt thực đơn
              </p>
              <p className="text-zinc-300 leading-relaxed">
                Khi Huấn luyện viên bấm <strong>"Kích hoạt thực đơn cho học viên"</strong>,
                kế hoạch dinh dưỡng đang hoạt động trước đó của học viên này sẽ tự
                động được chuyển sang trạng thái <strong>Lưu trữ (Archived)</strong> nhằm
                bảo toàn lịch sử theo dõi dinh dưỡng.
              </p>
            </div>
          </div>
        </div>

        {/* Khung hiển thị Kế hoạch Dinh dưỡng đang kích hoạt (nếu có) */}
        {activePlan && (
          <Panel
            title="Thực đơn đang kích hoạt của học viên"
            className="border-emerald-500/20 bg-zinc-900/60"
          >
            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-zinc-800 pb-3">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="size-2 rounded-full bg-emerald-400 animate-pulse" />
                    <h3 className="font-bold text-white text-base">
                      {activePlan.planName}
                    </h3>
                    <span className="rounded-full bg-emerald-500/10 border border-emerald-500/30 px-2 py-0.5 text-[10px] font-semibold text-emerald-400">
                      ĐANG ÁP DỤNG
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 mt-0.5">
                    Huấn luyện viên: {activePlan.trainer?.fullName} • Cập nhật:{" "}
                    {new Date(activePlan.updatedAt).toLocaleDateString("vi-VN")}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="text-right">
                    <span className="text-xs text-zinc-400">Tổng năng lượng</span>
                    <p className="text-lg font-black text-amber-400 font-mono">
                      {activePlan.dailyCalories}{" "}
                      <span className="text-xs font-normal text-zinc-400">kcal/ngày</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Tóm tắt thông tin thực đơn đang áp dụng */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <div className="rounded-lg bg-amber-500/10 p-2 border border-amber-500/20">
                  <p className="font-bold text-amber-400 text-sm font-mono">
                    {activePlan.dailyCalories} kcal
                  </p>
                  <p className="text-[10px] text-zinc-400 font-semibold uppercase">
                    Mục tiêu Calo/ngày
                  </p>
                </div>
                <div className="rounded-lg bg-blue-500/10 p-2 border border-blue-500/20">
                  <p className="font-bold text-blue-400 text-sm font-mono">
                    {activePlan.waterLiters ? Number(activePlan.waterLiters) : 2.5} Lít
                  </p>
                  <p className="text-[10px] text-zinc-400 font-semibold uppercase">
                    Nước uống khuyến nghị
                  </p>
                </div>
                <div className="rounded-lg bg-emerald-500/10 p-2 border border-emerald-500/20">
                  <p className="font-bold text-emerald-400 text-sm font-mono">
                    {Array.isArray(activePlan.meals) ? activePlan.meals.length : 0} bữa
                  </p>
                  <p className="text-[10px] text-zinc-400 font-semibold uppercase">
                    Số bữa trong thực đơn
                  </p>
                </div>
              </div>
            </div>
          </Panel>
        )}

        {/* Khung Khảo sát Sức khỏe & Thói quen Dinh dưỡng của Học viên */}
        <Panel
          title={
            <div className="flex items-center gap-2">
              <HeartPulse className="size-4 text-rose-400" />
              <span>Hồ sơ Thể trạng & Khảo sát Sức khỏe của Học viên</span>
            </div>
          }
          className="border-rose-500/20 bg-zinc-900/60"
        >
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-xs">
            {/* Mục tiêu rèn luyện */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <Target className="size-3 text-emerald-400" />
                <span>Mục tiêu thể hình</span>
              </div>
              <p className="font-bold text-emerald-300 text-sm">
                {displayGoal}
              </p>
              {profile?.age && (
                <p className="text-[11px] text-zinc-400">
                  {profile.age} tuổi • {profile.gender}
                </p>
              )}
            </div>

            {/* Chỉ số thể trạng */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <Activity className="size-3 text-cyan-400" />
                <span>Thể trạng hiện tại</span>
              </div>
              <p className="font-bold text-cyan-300 text-sm">
                {currentWeight ? `${currentWeight} kg` : "Chưa cập nhật cân nặng"}
              </p>
              <p className="text-[11px] text-zinc-400">
                {currentHeight ? `Cao ${currentHeight} cm` : "Chưa đo chiều cao"}
                {metrics?.bodyFat ? ` • Mỡ: ${metrics.bodyFat}%` : ""}
              </p>
            </div>

            {/* Cường độ vận động thể chất & Thể thao (TDEE) */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <Zap className="size-3 text-rose-400" />
                <span>Vận động & Thể thao (TDEE)</span>
              </div>
              <p className="font-bold text-rose-300 text-sm">
                {healthSurvey?.activityLevel || "Vận động vừa (Tập 3-5 buổi/tuần)"}
              </p>
              <p className="text-[11px] text-zinc-400">
                Dùng tính toán tổng mức tiêu hao năng lượng mỗi ngày
              </p>
            </div>

            {/* Ngân sách ăn uống dự kiến */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <Wallet className="size-3 text-amber-400" />
                <span>Ngân sách ăn uống</span>
              </div>
              <p className="font-bold text-amber-300 text-sm">
                {healthSurvey?.dailyBudget || "100.000–150.000 VNĐ"}
              </p>
              <p className="text-[11px] text-zinc-400">
                Cân đối nguyên liệu phù hợp khả năng chi tiêu mỗi ngày
              </p>
            </div>

            {/* Trường phái ăn uống & Lối sống */}
            <div className="rounded-xl bg-zinc-800/60 p-3 border border-zinc-800 space-y-1">
              <div className="flex items-center gap-1.5 text-zinc-400 font-semibold uppercase text-[10px]">
                <Apple className="size-3 text-amber-400" />
                <span>Thói quen dinh dưỡng</span>
              </div>
              <p className="font-bold text-amber-300 text-sm">
                {displayDiet}
              </p>
              <p className="text-[11px] text-zinc-400">
                {healthSurvey?.mealsPerDay ? `${healthSurvey.mealsPerDay} bữa/ngày` : "Thường ăn 3 bữa"}
                {healthSurvey?.waterIntake ? ` • Nước: ${healthSurvey.waterIntake}` : ""}
              </p>
            </div>

            {/* Cảnh báo Dị ứng & Bệnh lý */}
            <div
              className={cn(
                "rounded-xl p-3 border space-y-1",
                hasAllergies || (displayInjuries && !displayInjuries.toLowerCase().includes("không có"))
                  ? "bg-rose-950/20 border-rose-500/30"
                  : "bg-zinc-800/60 border-zinc-800"
              )}
            >
              <div className="flex items-center gap-1.5 font-semibold uppercase text-[10px] text-rose-400">
                <AlertTriangle className="size-3 text-rose-400" />
                <span>Dị ứng & Tiền sử bệnh</span>
              </div>
              <p
                className={cn(
                  "font-bold text-xs",
                  hasAllergies ? "text-amber-300" : "text-zinc-300"
                )}
              >
                {hasAllergies
                  ? `Dị ứng: ${[...allergiesList, allergiesOther].filter(Boolean).join(", ")}`
                  : "Không dị ứng thực phẩm"}
              </p>
              <p className="text-[10px] text-zinc-400 line-clamp-1" title={displayInjuries}>
                Bệnh lý: {displayInjuries}
              </p>
            </div>
          </div>
        </Panel>

        {/* Biểu mẫu thiết lập kế hoạch dinh dưỡng mới */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSubmit();
          }}
          className="grid gap-6 lg:grid-cols-3"
        >
          {/* Cột 1: Thông số vĩ mô & Mục tiêu Calo / Nước uống */}
          <div className="space-y-6">
            <Panel title="Mục tiêu dinh dưỡng">
              <div className="space-y-4">
                <Field label="Tên kế hoạch thực đơn">
                  <Input
                    type="text"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    placeholder="VD: Thực đơn tăng cơ giảm mỡ giai đoạn 1"
                    className="font-medium"
                    required
                  />
                </Field>

                <Field label="Calo mục tiêu mỗi ngày (kcal)">
                  <div className="relative">
                    <Input
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      value={dailyCalories}
                      onFocus={(e) => e.target.select()}
                      onKeyDown={(e) => {
                        if (
                          !/[\d]/.test(e.key) &&
                          ![
                            "Backspace",
                            "Delete",
                            "Tab",
                            "ArrowLeft",
                            "ArrowRight",
                            "Enter",
                          ].includes(e.key) &&
                          !e.ctrlKey &&
                          !e.metaKey
                        ) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const digits = e.target.value.replace(/\D/g, "");
                        setDailyCalories(digits === "" ? "" : Number(digits));
                      }}
                      placeholder="VD: 2000"
                      className="font-mono pr-12 font-bold text-amber-300"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-zinc-400 font-mono">
                      kcal
                    </span>
                  </div>
                  {totalMealsCalories > 0 && (
                    <p className="text-[11px] text-zinc-400 mt-1 flex items-center justify-between">
                      <span>Calo thực tế từ các bữa ăn:</span>
                      <span className="font-bold text-amber-400 font-mono">
                        {totalMealsCalories} kcal
                      </span>
                    </p>
                  )}
                </Field>

                <Field label="Nước uống khuyến nghị (lít/ngày)">
                  <div className="relative">
                    <Input
                      type="text"
                      inputMode="decimal"
                      value={waterLiters}
                      onFocus={(e) => e.target.select()}
                      onKeyDown={(e) => {
                        if (
                          !/[\d.]/.test(e.key) &&
                          ![
                            "Backspace",
                            "Delete",
                            "Tab",
                            "ArrowLeft",
                            "ArrowRight",
                            "Enter",
                          ].includes(e.key) &&
                          !e.ctrlKey &&
                          !e.metaKey
                        ) {
                          e.preventDefault();
                        }
                      }}
                      onChange={(e) => {
                        const clean = e.target.value.replace(/[^\d.]/g, "");
                        setWaterLiters(clean === "" ? "" : clean);
                      }}
                      placeholder="2.5"
                      className="font-mono pr-12 text-blue-300 font-semibold"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-zinc-400 font-mono">
                      Lít
                    </span>
                  </div>
                </Field>
              </div>
            </Panel>
          </div>

          {/* Cột 2 & 3: Chi tiết các bữa ăn và Dặn dò */}
          <div className="lg:col-span-2 space-y-6">
            <Panel
              title={
                <div className="flex items-center gap-2">
                  <Apple className="size-4 text-emerald-400" />
                  <span>Thực đơn chi tiết các bữa trong ngày</span>
                </div>
              }
              action={
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={handleAddMeal}
                  className="gap-1.5 text-xs border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/10 cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  <span>Thêm bữa ăn</span>
                </Button>
              }
            >
              <div className="space-y-4">
                {/* Thanh đối chiếu Tổng Calo thực đơn với Mục tiêu đề ra (luôn hiển thị trực quan) */}
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-zinc-800 bg-zinc-900/90 p-3.5 shadow-sm">
                  <div className="flex items-center gap-3">
                    <div className="flex size-9 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400 shrink-0">
                      <Flame className="size-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs text-zinc-400">
                          Tổng Calo các bữa ăn:
                        </span>
                        <span className="text-sm font-black text-amber-400 font-mono">
                          {totalMealsCalories} kcal
                        </span>
                        {kcalNumber > 0 ? (
                          <span className="text-xs text-zinc-500 font-mono">
                            / {kcalNumber} kcal mục tiêu
                          </span>
                        ) : (
                          <span className="text-xs text-zinc-500 italic">
                            (Chưa nhập Calo mục tiêu ở cột trái)
                          </span>
                        )}
                      </div>
                      {kcalNumber > 0 ? (
                        <div className="flex items-center gap-1.5 mt-0.5">
                          {totalMealsCalories === 0 ? (
                            <span className="text-[11px] text-zinc-400">
                              Chưa có bữa ăn nào • Nhấn &quot;+ Thêm bữa ăn&quot; ở góc trên bên phải để bắt đầu
                            </span>
                          ) : totalMealsCalories === kcalNumber ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-emerald-400">
                              <CheckCircle2 className="size-3" />
                              Khớp 100% với mục tiêu Calo hàng ngày
                            </span>
                          ) : totalMealsCalories < kcalNumber ? (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-cyan-400">
                              Còn thiếu {kcalNumber - totalMealsCalories} kcal để đạt mục tiêu
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 text-[11px] font-medium text-amber-400">
                              Vượt {totalMealsCalories - kcalNumber} kcal so với mục tiêu
                            </span>
                          )}
                        </div>
                      ) : (
                        <p className="text-[11px] text-zinc-500 mt-0.5">
                          Nhập &quot;Calo mục tiêu mỗi ngày&quot; ở cột trái để hệ thống tự động đối chiếu
                        </p>
                      )}
                    </div>
                  </div>

                  {kcalNumber > 0 && (
                    <div className="flex items-center gap-3 min-w-[140px] justify-end">
                      <div className="text-right">
                        <span className="text-xs font-bold font-mono text-zinc-300">
                          {Math.round((totalMealsCalories / kcalNumber) * 100)}%
                        </span>
                        <div className="w-24 h-1.5 rounded-full bg-zinc-800 overflow-hidden mt-1">
                          <div
                            className={`h-full transition-all duration-300 ${
                              totalMealsCalories > kcalNumber
                                ? "bg-amber-500"
                                : totalMealsCalories >= kcalNumber * 0.9
                                ? "bg-emerald-500"
                                : "bg-cyan-500"
                            }`}
                            style={{
                              width: `${Math.min(
                                100,
                                Math.round((totalMealsCalories / kcalNumber) * 100)
                              )}%`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {meals.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-zinc-800 bg-zinc-900/30 p-8 text-center space-y-2">
                    <div className="mx-auto flex size-12 items-center justify-center rounded-full bg-emerald-500/10 text-emerald-400">
                      <Apple className="size-6" />
                    </div>
                    <div className="space-y-1">
                      <p className="font-semibold text-zinc-200 text-sm">
                        Chưa có bữa ăn nào trong thực đơn
                      </p>
                      <p className="text-xs text-zinc-400">
                        Nhấn nút <strong>&quot;+ Thêm bữa ăn&quot;</strong> ở góc trên bên phải để bắt đầu thiết lập khẩu phần ăn cho học viên.
                      </p>
                    </div>
                  </div>
                ) : (
                  meals.map((meal, idx) => (
                    <div
                      key={meal.id}
                      className="rounded-xl border border-zinc-800 bg-zinc-900/60 p-4 space-y-3 transition hover:border-zinc-700"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-zinc-800 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex size-6 items-center justify-center rounded-full bg-zinc-800 text-[11px] font-bold text-zinc-300">
                            {idx + 1}
                          </span>
                          <input
                            type="text"
                            value={meal.name}
                            onChange={(e) =>
                              handleUpdateMeal(meal.id, "name", e.target.value)
                            }
                            className="font-bold text-zinc-100 bg-transparent text-sm border-b border-transparent hover:border-zinc-700 focus:border-emerald-500 focus:outline-none px-1"
                            placeholder="Tên bữa ăn (VD: Bữa sáng, Bữa trước tập...)"
                          />
                        </div>
                        <div className="flex items-center gap-2">
                          <div className="flex items-center gap-1.5 rounded-md bg-zinc-800/80 px-2 py-1 text-xs">
                            <Flame className="size-3 text-amber-400 shrink-0" />
                            <input
                              type="text"
                              inputMode="numeric"
                              pattern="[0-9]*"
                              value={meal.calories ?? ""}
                              onFocus={(e) => e.target.select()}
                              onKeyDown={(e) => {
                                if (
                                  !/[\d]/.test(e.key) &&
                                  ![
                                    "Backspace",
                                    "Delete",
                                    "Tab",
                                    "ArrowLeft",
                                    "ArrowRight",
                                    "Enter",
                                  ].includes(e.key) &&
                                  !e.ctrlKey &&
                                  !e.metaKey
                                ) {
                                  e.preventDefault();
                                }
                              }}
                              onChange={(e) => {
                                const clean = e.target.value.replace(/\D/g, "");
                                handleUpdateMeal(
                                  meal.id,
                                  "calories",
                                  clean === "" ? "" : Number(clean)
                                );
                              }}
                              placeholder="Calo"
                              className="bg-transparent text-amber-300 font-mono text-xs w-12 text-right focus:outline-none"
                            />
                            <span className="text-[10px] text-zinc-400">kcal</span>
                          </div>
                          <button
                            type="button"
                            onClick={() => handleRemoveMeal(meal.id)}
                            className="p-1 rounded-md text-zinc-500 hover:text-red-400 hover:bg-red-500/10 transition"
                            title="Xóa bữa ăn này"
                          >
                            <Trash2 className="size-4" />
                          </button>
                        </div>
                      </div>

                      <Field label="Thực phẩm & Định lượng (Khẩu phần)">
                        <Textarea
                          rows={2}
                          value={meal.items}
                          onChange={(e) =>
                            handleUpdateMeal(meal.id, "items", e.target.value)
                          }
                          placeholder="VD: Cơm gạo lứt 150g, ức gà 150g, rau củ luộc..."
                          className="text-xs font-medium"
                          required
                        />
                      </Field>

                      <Field label="Ghi chú chế biến / Lưu ý riêng">
                        <Input
                          type="text"
                          value={meal.notes || ""}
                          onChange={(e) =>
                            handleUpdateMeal(meal.id, "notes", e.target.value)
                          }
                          placeholder="VD: Hạn chế nêm muối, ăn chậm nhai kỹ..."
                          className="text-xs"
                        />
                      </Field>
                    </div>
                  ))
                )}
              </div>

              {/* Chỉ hiển thị phần Dặn dò và Nút Lưu khi đã có ít nhất 1 bữa ăn trong thực đơn */}
              {meals.length > 0 && (
                <>
                  <div className="pt-4 border-t border-zinc-800">
                    <Field label="Lời khuyên & Dặn dò chung của Huấn luyện viên">
                      <Textarea
                        rows={3}
                        value={notes}
                        onChange={(e) => setNotes(e.target.value)}
                        placeholder="Nhập ghi chú, lời khuyên sinh hoạt, bổ sung vi chất, kiêng cữ thức uống có cồn, đồ chiên rán..."
                        className="text-xs"
                      />
                    </Field>
                  </div>

                  <div className="mt-6 flex items-center justify-end pt-3 border-t border-zinc-800">
                    <Button
                      type="submit"
                      disabled={isSubmitting}
                      className="gap-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs px-5 py-2.5 h-auto shadow-md"
                    >
                      {isSubmitting ? (
                        <>
                          <Loader2 className="size-4 animate-spin" />
                          <span>Đang lưu thực đơn...</span>
                        </>
                      ) : (
                        <>
                          <Send className="size-4" />
                          <span>Lưu và kích hoạt thực đơn cho học viên</span>
                        </>
                      )}
                    </Button>
                  </div>
                </>
              )}
            </Panel>

            {/* Lịch sử các kế hoạch dinh dưỡng cũ (ARCHIVED) */}
            {planHistory.length > 0 && (
              <Panel
                title={
                  <div className="flex items-center gap-2">
                    <History className="size-4 text-cyan-400" />
                    <span>Lịch sử Kế hoạch Dinh dưỡng ({planHistory.length})</span>
                  </div>
                }
              >
                <div className="space-y-3">
                  {planHistory.map((hist: any) => {
                    const isExpanded = expandedHistoryId === hist.id;
                    const isCurrent = hist.status === "ACTIVE";

                    return (
                      <div
                        key={hist.id}
                        className={cn(
                          "rounded-xl border p-3 text-xs transition",
                          isCurrent
                            ? "border-emerald-500/30 bg-emerald-500/5"
                            : "border-zinc-800 bg-zinc-900/40"
                        )}
                      >
                        <div
                          className="flex items-center justify-between cursor-pointer"
                          onClick={() =>
                            setExpandedHistoryId(isExpanded ? null : hist.id)
                          }
                        >
                          <div className="flex items-center gap-2">
                            <span
                              className={cn(
                                "size-2 rounded-full",
                                isCurrent ? "bg-emerald-400" : "bg-zinc-600"
                              )}
                            />
                            <span className="font-bold text-zinc-100">
                              {hist.planName}
                            </span>
                            <span
                              className={cn(
                                "rounded px-1.5 py-0.5 text-[9px] font-semibold border",
                                isCurrent
                                  ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                                  : "bg-zinc-800 text-zinc-400 border-zinc-700"
                              )}
                            >
                              {isCurrent ? "Đang áp dụng" : "Đã lưu trữ (Archived)"}
                            </span>
                          </div>
                          <div className="flex items-center gap-3">
                            <span className="font-mono text-zinc-400">
                              {hist.dailyCalories} kcal •{" "}
                              {Array.isArray(hist.meals) ? hist.meals.length : 0} bữa ăn
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="size-4 text-zinc-400" />
                            ) : (
                              <ChevronDown className="size-4 text-zinc-400" />
                            )}
                          </div>
                        </div>

                        {isExpanded && (
                          <div className="mt-3 pt-3 border-t border-zinc-800/80 space-y-2 text-zinc-300">
                            <p className="text-[11px] text-zinc-400">
                              Thiết lập bởi: {hist.trainer?.fullName} vào ngày{" "}
                              {new Date(hist.createdAt).toLocaleString("vi-VN")}
                            </p>
                            {Array.isArray(hist.meals) && hist.meals.length > 0 && (
                              <div className="space-y-1.5 pt-1">
                                <span className="font-semibold text-zinc-200">
                                  Các bữa ăn:
                                </span>
                                <ul className="list-disc pl-4 space-y-1 text-zinc-400">
                                  {hist.meals.map((m: any, idx: number) => (
                                    <li key={idx}>
                                      <strong className="text-zinc-200">
                                        {m.name}:
                                      </strong>{" "}
                                      {m.items}
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                            {hist.notes && (
                              <p className="italic text-zinc-400 pt-1">
                                Dặn dò: &quot;{hist.notes}&quot;
                              </p>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </Panel>
            )}
          </div>
        </form>
      </div>
    </OPage>
  );
}
