"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import useSWR from "swr";
import { api } from "@/lib/api-client";
import {
  Utensils,
  Wallet,
  Activity,
  Apple,
  AlertTriangle,
  Droplets,
  HeartPulse,
  CheckCircle2,
  Clock,
  Sparkles,
  Save,
  Loader2,
  Edit3,
  Flame,
  History,
  ChevronDown,
  ChevronUp,
  FileText,
  Hourglass,
  ArrowRight,
  ShieldCheck,
  UserCheck,
  Users,
  Dumbbell,
  Crown,
  Target,
} from "lucide-react";
import { toast } from "@/lib/toast";

const DEFAULT_DIETARY_PREFERENCES = [
  { id: "Bình thường", title: "Bình thường", desc: "Cơm canh gia đình, không kiêng khem đặc biệt", icon: "🍚" },
  { id: "Eat Clean", title: "Eat Clean", desc: "Thực phẩm tươi sống, luộc/hấp, hạn chế gia vị dầu mỡ", icon: "🥗" },
  { id: "Ăn chay", title: "Ăn chay / Thuần chay", desc: "Không ăn thịt động vật, tập trung đạm thực vật", icon: "🥦" },
  { id: "Low-Carb / Keto", title: "Low-Carb / Keto", desc: "Hạn chế tối đa tinh bột, tăng chất béo tốt", icon: "🥑" },
  { id: "High-Protein", title: "High-Protein (Giàu đạm)", desc: "Tập trung nhiều thịt cá trứng kích thích cơ bắp", icon: "🥩" },
  { id: "Khác", title: "Chế độ khác", desc: "Tự nhập chế độ ăn riêng biệt hoặc quy chuẩn gia đình của bạn", icon: "✍️" },
];

const COMMON_ALLERGIES = [
  { id: "Hải sản", label: "🦐 Hải sản (Tôm, Cua, Mực...)" },
  { id: "Sữa bò (Lactose)", label: "🥛 Sữa bò (Lactose)" },
  { id: "Đậu phộng / Các loại hạt", label: "🥜 Đậu phộng / Các loại hạt" },
  { id: "Trứng gà", label: "🥚 Trứng gà" },
  { id: "Gluten / Bột mì", label: "🌾 Gluten / Bột mì" },
  { id: "Đậu nành", label: "🫘 Đậu nành" },
];

const DEFAULT_BUDGET_OPTIONS = [
  { id: "Dưới 100.000 VNĐ", label: "Dưới 100.000 VNĐ", desc: "Tiết kiệm, ưu tiên tự nấu ăn, các món đạm bình dân (trứng, ức gà, đậu hũ)" },
  { id: "100.000–150.000 VNĐ", label: "100.000–150.000 VNĐ", desc: "Mức phổ biến, cân đối đa dạng thịt nạc, cá, sữa tươi, rau xanh và hoa quả" },
  { id: "150.000–200.000 VNĐ", label: "150.000–200.000 VNĐ", desc: "Thoải mái, bổ sung thêm thịt bò tươi, hải sản, dầu olive và các loại hạt" },
  { id: "Trên 200.000 VNĐ", label: "Trên 200.000 VNĐ", desc: "Cao cấp, linh hoạt chọn cá hồi, bò nhập khẩu và thực phẩm bổ sung dinh dưỡng" },
  { id: "Khác", label: "Mức khác", desc: "Tự nhập mức chi tiêu hoặc ghi chú ăn uống riêng" },
];

const DEFAULT_ACTIVITY_OPTIONS = [
  { id: "Ít vận động", label: "Ít vận động (Dân văn phòng / Ngồi nhiều)", desc: "Công việc chủ yếu ngồi máy tính, làm việc tại chỗ, ít đi lại và hầu như không chơi thể thao" },
  { id: "Vận động nhẹ", label: "Vận động nhẹ (Đi lại nhẹ / Tập 1-2 buổi)", desc: "Thường xuyên đi lại, làm việc nhà, hoặc có tập thể dục nhẹ 1–2 buổi/tuần" },
  { id: "Vận động vừa", label: "Vận động vừa (Tập 3-5 buổi / Chơi thể thao)", desc: "Tập gym đều đặn hoặc chơi thể thao (đá bóng, chạy bộ, bơi lội, cầu lông...) 3–5 buổi/tuần" },
  { id: "Vận động nặng", label: "Vận động nặng (Lao động tay chân / 6-7 buổi)", desc: "Lao động thể lực nặng hoặc tập luyện thể thao cường độ rất cao hàng ngày" },
];

const DEFAULT_MEALS_OPTIONS = [
  { val: 2, label: "2 bữa / ngày", desc: "Thường nhịn ăn sáng hoặc nhịn ăn gián đoạn (IF)" },
  { val: 3, label: "3 bữa / ngày", desc: "Sáng, trưa, tối theo thói quen tiêu chuẩn" },
  { val: 4, label: "4 - 5 bữa / ngày", desc: "Chia nhỏ bữa, có bữa phụ trước/sau tập" },
];

const DEFAULT_WATER_OPTIONS = [
  { id: "Dưới 1.5L", label: "Dưới 1.5 Lít", desc: "Ít có thói quen uống nước trong ngày" },
  { id: "1.5 - 2.5L", label: "1.5 - 2.5 Lít", desc: "Mức tiêu chuẩn khuyến nghị" },
  { id: "Trên 2.5L", label: "Trên 2.5 Lít", desc: "Thói quen uống nhiều nước hàng ngày" },
  { id: "Khác", label: "Mức khác", desc: "Tự nhập lượng nước hoặc thức uống quen thuộc riêng" },
];

const COMMON_DIGESTIVE_CONDITIONS = [
  { id: "Đau dạ dày / Trào ngược", label: "Đau dạ dày / Trào ngược axit" },
  { id: "Đại tràng / Tiêu hóa kém", label: "Hội chứng ruột kích thích / Tiêu hóa kém" },
  { id: "Huyết áp cao", label: "Huyết áp cao (Cần giảm ăn mặn)" },
  { id: "Tiểu đường / Tiền tiểu đường", label: "Tiểu đường (Hạn chế đường & tinh bột nhanh)" },
  { id: "Gout / Axit uric cao", label: "Gout (Hạn chế thịt đỏ, hải sản)" },
];

const SWR_CONFIG = {
  revalidateOnFocus: false,
  revalidateOnReconnect: false,
  shouldRetryOnError: false,
  dedupingInterval: 30000,
};

const fetcher = async (url: string) => {
  try {
    const res = await api.get(url);
    return res;
  } catch (error) {
    return null;
  }
};

export default function DietSurveyPage() {
  // 1. Tra cứu các gói tập của học viên để kiểm tra điều kiện ĐÃ BOOK PT CHƯA
  const { data: packagesRes, isLoading: isLoadingPackages } = useSWR(
    "/api/payments/my-purchased-packages",
    fetcher,
    SWR_CONFIG
  );

  // 2. Tra cứu khảo sát thể trạng ban đầu để lấy Mục tiêu luyện tập hiện tại của học viên
  const { data: assessmentRes } = useSWR(
    "/api/customers/me/assessment",
    fetcher,
    SWR_CONFIG
  );

  // 3. Tra cứu khảo sát dinh dưỡng hiện tại của học viên
  const {
    data: surveyRes,
    isLoading: isLoadingSurvey,
    mutate: mutateSurvey,
  } = useSWR("/api/health-surveys/my-survey", fetcher, SWR_CONFIG);

  // 4. Tra cứu giáo án dinh dưỡng đang kích hoạt (UC-39)
  const {
    data: activePlanData,
    isLoading: isLoadingPlan,
    mutate: mutatePlan,
  } = useSWR("/api/nutrition-plans/my-active-plan", fetcher, SWR_CONFIG);
  const activePlan =
    activePlanData?.data !== undefined ? activePlanData.data : activePlanData;

  // 5. Tra cứu lịch sử các giáo án dinh dưỡng cũ
  const [showHistory, setShowHistory] = useState(false);
  const { data: planHistoryData } = useSWR(
    showHistory ? "/api/nutrition-plans/my-history" : null,
    fetcher,
    SWR_CONFIG
  );
  const planHistory = Array.isArray(planHistoryData?.data)
    ? planHistoryData.data
    : Array.isArray(planHistoryData)
    ? planHistoryData
    : [];

  // Lấy Mục tiêu luyện tập có sẵn của học viên (khớp 100% với Mục tiêu luyện tập trong hồ sơ cá nhân)
  const rawFitnessGoal =
    assessmentRes?.data?.assessment?.fitnessGoals?.primaryGoal ||
    surveyRes?.data?.fitnessGoal;

  const trainingGoalMap: Record<string, string> = {
    "Fat Loss": "Giảm mỡ & Thon gọn (Fat Loss)",
    "Muscle Hypertrophy": "Tăng cơ & Cải thiện vóc dáng (Muscle Hypertrophy)",
    "Strength": "Phát triển sức mạnh (Strength)",
    "Endurance": "Sức bền & Tim mạch (Endurance)",
    "Rehabilitation": "Phục hồi & Cải thiện tư thế (Rehabilitation)",
  };

  const getDisplayGoal = (goal?: string) => {
    if (!goal) return "Giảm mỡ & Thon gọn (Fat Loss)";
    if (trainingGoalMap[goal]) return trainingGoalMap[goal];
    for (const [key, label] of Object.entries(trainingGoalMap)) {
      if (
        goal.toLowerCase().includes(key.toLowerCase()) ||
        label.toLowerCase().includes(goal.toLowerCase())
      ) {
        return label;
      }
    }
    return goal;
  };

  const currentTrainingGoal = getDisplayGoal(rawFitnessGoal);

  // Parse danh sách gói tập đã mua
  const purchasedPackages = Array.isArray(packagesRes?.data?.packages)
    ? packagesRes.data.packages
    : Array.isArray(packagesRes?.data)
    ? packagesRes.data
    : Array.isArray(packagesRes)
    ? packagesRes
    : [];

  // Tìm gói PT đang ACTIVE
  const activePtPackage = purchasedPackages.find(
    (p: any) =>
      (p.packageType === "PT" ||
        p.packages?.type === "PT" ||
        p.trainer ||
        p.trainers) &&
      p.status === "ACTIVE"
  );

  // Điều kiện: Học viên đã book PT khi có gói PT ACTIVE hoặc đã có giáo án do PT lên
  const hasBookedPT = Boolean(activePtPackage || activePlan);

  // Tên Huấn luyện viên phụ trách đồng hành (nếu có)
  const assignedTrainerName =
    activePlan?.trainer?.account?.fullName ||
    activePtPackage?.trainer?.fullName ||
    activePtPackage?.trainers?.fullName ||
    null;

  // Xác định học viên đã có khảo sát dinh dưỡng chưa
  const hasSurvey = Boolean(surveyRes?.data);

  // Chế độ chỉnh sửa khảo sát (khi đã có khảo sát nhưng muốn cập nhật lại)
  const [isEditingSurvey, setIsEditingSurvey] = useState(false);

  // States của Form Khảo sát (Đã bỏ Mục tiêu dinh dưỡng vì bám theo Mục tiêu luyện tập)
  const [selectedDiet, setSelectedDiet] = useState("Bình thường");
  const [customDiet, setCustomDiet] = useState("");

  const [allergies, setAllergies] = useState<string[]>([]);
  const [customAllergies, setCustomAllergies] = useState("");

    const [selectedBudget, setSelectedBudget] = useState("100.000–150.000 VNĐ");
  const [customBudget, setCustomBudget] = useState("");

  const [selectedActivity, setSelectedActivity] = useState("Vận động vừa");
  const [customSports, setCustomSports] = useState("");
  const [selectedMeals, setSelectedMeals] = useState<number>(3);
  const [customMealsNote, setCustomMealsNote] = useState("");

  const [selectedWater, setSelectedWater] = useState("1.5 - 2.5L");
  const [customWaterNote, setCustomWaterNote] = useState("");

  const [conditions, setConditions] = useState<string[]>([]);
  const [customConditions, setCustomConditions] = useState("");

  const [generalNotes, setGeneralNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [lastUpdated, setLastUpdated] = useState<string | null>(null);

  const hasLoadedSurveyRef = useRef(false);

  // Nạp dữ liệu khảo sát cũ nếu đã làm trước đó (chỉ nạp 1 lần ban đầu để tránh re-render loop)
  useEffect(() => {
    if (surveyRes?.data && !hasLoadedSurveyRef.current) {
      hasLoadedSurveyRef.current = true;
      const d = surveyRes.data;
      if (d.dietaryPreference) {
        const found = DEFAULT_DIETARY_PREFERENCES.find(
          (p) => p.id === d.dietaryPreference && p.id !== "Khác"
        );
        if (found) {
          setSelectedDiet(d.dietaryPreference);
          setCustomDiet("");
        } else {
          setSelectedDiet("Khác");
          setCustomDiet(d.dietaryPreference);
        }
      }

      if (Array.isArray(d.allergies)) setAllergies(d.allergies);
      if (d.allergiesOther) setCustomAllergies(d.allergiesOther);

      if (d.mealsPerDay) setSelectedMeals(d.mealsPerDay);

      if (d.waterIntake) {
        // Tách sạch chuỗi nước uống nếu bị lưu lồng trước đó
        const rawWater = d.waterIntake;
        const found = DEFAULT_WATER_OPTIONS.find(
          (w) => w.id === rawWater && w.id !== "Khác"
        );
        if (found) {
          setSelectedWater(rawWater);
          setCustomWaterNote("");
        } else {
          // Kiểm tra xem có chứa prefix quen thuộc không
          const matchedPref = DEFAULT_WATER_OPTIONS.find(
            (w) => w.id !== "Khác" && rawWater.startsWith(w.id)
          );
          if (matchedPref) {
            setSelectedWater(matchedPref.id);
            const extra = rawWater.replace(matchedPref.id, "").replace(/^[()\s]+|[()\s]+$/g, "").trim();
            setCustomWaterNote(extra);
          } else {
            setSelectedWater("Khác");
            setCustomWaterNote(rawWater.replace(/^[()\s]+|[()\s]+$/g, "").trim());
          }
        }
      }

      if (Array.isArray(d.medicalConditions)) {
        const knownIds = COMMON_DIGESTIVE_CONDITIONS.map((c) => c.id);
        const checked = d.medicalConditions.filter((c: string) => knownIds.includes(c));
        const others = Array.from(
          new Set(d.medicalConditions.filter((c: string) => !knownIds.includes(c)))
        );
        setConditions(checked);
        if (others.length > 0) {
          setCustomConditions(others.join(", "));
        }
      }

      if (d.medicalNotes) setGeneralNotes(d.medicalNotes);

      if (d.dailyBudget) {
        const found = DEFAULT_BUDGET_OPTIONS.find(
          (b) => b.id === d.dailyBudget && b.id !== "Khác"
        );
        if (found) {
          setSelectedBudget(d.dailyBudget);
          setCustomBudget("");
        } else {
          setSelectedBudget("Khác");
          setCustomBudget(d.dailyBudget);
        }
      }

      if (d.activityLevel) {
        const found = DEFAULT_ACTIVITY_OPTIONS.find((a) => d.activityLevel.startsWith(a.id));
        if (found) {
          setSelectedActivity(found.id);
          const extra = d.activityLevel.replace(found.id, "").replace(/^[()\s]+|[()\s]+$/g, "").trim();
          if (extra) setCustomSports(extra);
        } else {
          setSelectedActivity("Vận động vừa");
          setCustomSports(d.activityLevel);
        }
      }
      if (d.updatedAt) setLastUpdated(d.updatedAt);
    }
  }, [surveyRes]);

  const toggleAllergy = (id: string) => {
    setAllergies((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleCondition = (id: string) => {
    setConditions((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      // 1. Chế độ ăn: Nếu chọn ô mẫu thì lấy tên ô, nếu chọn Khác/nhập tự do thì lấy đúng nội dung tự nhập
      const finalDiet =
        selectedDiet === "Khác"
          ? customDiet.trim() || "Chế độ ăn riêng"
          : selectedDiet;

      // 2. Nước uống: Nếu chọn ô mẫu thì lấy đúng ô đó, không bị nối lồng chuỗi
      const finalWater =
        selectedWater === "Khác"
          ? customWaterNote.trim() || "1.5 - 2.5L"
          : selectedWater;

      // 3. Ngân sách: Nếu chọn ô mẫu thì lấy đúng ô đó, nếu Khác thì lấy nội dung nhập
      const finalBudget =
        selectedBudget === "Khác"
          ? customBudget.trim() || "100.000–150.000 VNĐ"
          : selectedBudget;

      // 4. Vận động: Mức vận động cơ sở + môn thể thao chơi thêm (nếu có)
      const finalActivity = customSports.trim()
        ? `${selectedActivity} (${customSports.trim()})`
        : selectedActivity;

      // 5. Bệnh lý: Khử trùng lặp tuyệt đối
      const customCondList = customConditions
        .split(/[,•\n]/)
        .map((s) => s.trim())
        .filter(Boolean);
      const combinedConditions = Array.from(new Set([...conditions, ...customCondList]));

      const combinedNotes = [
        customMealsNote.trim()
          ? `Thói quen bữa ăn: ${customMealsNote.trim()}`
          : null,
        generalNotes.trim() ? generalNotes.trim() : null,
      ]
        .filter(Boolean)
        .join(" • ");

      // fitnessGoal tự động đồng bộ theo Mục tiêu luyện tập hiện tại của học viên
      const payload = {
        fitnessGoal: currentTrainingGoal,
        dietaryPreference: finalDiet,
        allergies,
        allergiesOther: customAllergies.trim() || undefined,
        mealsPerDay: selectedMeals,
        waterIntake: finalWater,
        medicalConditions: combinedConditions,
        medicalNotes: combinedNotes || undefined,
        dailyBudget: finalBudget || undefined,
        activityLevel: finalActivity || undefined,
      };

      await api.post("/api/health-surveys", payload);

      setLastUpdated(new Date().toISOString());
      hasLoadedSurveyRef.current = false;
      await mutateSurvey();
      await mutatePlan();
      setIsEditingSurvey(false);

      toast.success(
        hasBookedPT
          ? "Đã lưu khảo sát dinh dưỡng thành công! Huấn luyện viên đã nhận được thông tin để thiết lập giáo án cho bạn."
          : "Đã lưu khảo sát dinh dưỡng thành công! Vui lòng đăng ký gói PT để Huấn luyện viên lấy dữ liệu này lên giáo án cho bạn."
      );
    } catch (err: any) {
      toast.error(err.message || "Có lỗi xảy ra khi lưu khảo sát.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Tính tổng calo từ các bữa ăn trong activePlan
  const activeMeals = Array.isArray(activePlan?.meals) ? activePlan.meals : [];
  const totalMealsCalories = activeMeals.reduce(
    (sum: number, m: any) => sum + (Number(m.calories) || 0),
    0
  );
  const targetCalories = Number(activePlan?.dailyCalories) || 0;
  const caloProgress =
    targetCalories > 0
      ? Math.min(Math.round((totalMealsCalories / targetCalories) * 100), 100)
      : 0;

  // Chỉ hiển thị màn hình tải ban đầu (khi hoàn toàn chưa có dữ liệu đầu tiên)
  const isInitialLoading =
    (isLoadingPackages && packagesRes === undefined) ||
    (isLoadingSurvey && surveyRes === undefined) ||
    (isLoadingPlan && activePlanData === undefined);

  if (isInitialLoading) {
    return (
      <div className="min-h-screen bg-[#090d14] flex flex-col items-center justify-center p-6 text-zinc-100">
        <Loader2 className="size-10 animate-spin text-emerald-400 mb-3" />
        <p className="text-xs text-zinc-400">Đang kiểm tra thông tin gói tập & hồ sơ dinh dưỡng...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#090d14] py-8 sm:py-12 text-zinc-100">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Breadcrumb */}
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/" className="hover:text-zinc-200 transition-colors">
            Trang chủ
          </Link>
          <span>/</span>
          <Link href="/profile" className="hover:text-zinc-200 transition-colors">
            Hội viên
          </Link>
          <span>/</span>
          <span className="text-zinc-200 font-medium">Giáo án dinh dưỡng</span>
        </div>

        {/* ========================================================================= */}
        {/* BƯỚC 1: HỌC VIÊN CHƯA THỰC HIỆN KHẢO SÁT (HOẶC ĐANG CHỦ ĐỘNG CHỈNH SỬA)    */}
        {/* ========================================================================= */}
        {(!hasSurvey || isEditingSurvey) && (
          <div className="space-y-6">
            {/* Header Banner Khảo sát dinh dưỡng */}
            <div className="rounded-2xl border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-zinc-900/60 to-zinc-900/80 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
                    <ShieldCheck className="size-3.5" />
                    <span>KHẢO SÁT THÓI QUEN ĂN UỐNG & DINH DƯỠNG</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {hasSurvey
                      ? "Cập nhật Hồ sơ Khảo sát Dinh dưỡng"
                      : "Phiếu Khảo sát Thói quen Ăn uống & Tiêu hóa"}
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
                    {hasBookedPT
                      ? `Bạn đã có gói tập cùng Huấn luyện viên${assignedTrainerName ? ` (${assignedTrainerName})` : ""}. Huấn luyện viên sẽ dựa vào mục tiêu luyện tập hiện tại kết hợp cùng thói quen ăn uống, dị ứng dưới đây để lên giáo án dinh dưỡng chuẩn xác nhất!`
                      : "Khảo sát thói quen ăn uống giúp Huấn luyện viên nắm rõ sở thích, món dị ứng và tiền sử tiêu hóa. Sau khi hoàn tất, bạn có thể đăng ký gói PT để Huấn luyện viên trực tiếp lên giáo án dinh dưỡng phù hợp với mục tiêu luyện tập!"}
                  </p>
                </div>

                {hasSurvey && isEditingSurvey && (
                  <button
                    type="button"
                    onClick={() => setIsEditingSurvey(false)}
                    className="rounded-xl border border-zinc-700 bg-zinc-800/80 px-3.5 py-2 text-xs font-semibold text-zinc-300 hover:text-white transition cursor-pointer"
                  >
                    Hủy chỉnh sửa
                  </button>
                )}
              </div>
            </div>

            {/* Thẻ hiển thị Mục tiêu luyện tập hiện tại của học viên */}
            <div className="rounded-2xl border border-indigo-500/30 bg-gradient-to-r from-indigo-950/30 via-[#111622] to-[#111622] p-5 shadow-sm">
              <div className="flex items-center gap-3.5">
                <div className="flex size-10 items-center justify-center rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Target className="size-5" />
                </div>
                <div>
                  <span className="text-[11px] text-zinc-400 block font-medium">
                    Mục tiêu luyện tập hiện tại của bạn:
                  </span>
                  <span className="text-sm sm:text-base font-bold text-white flex items-center gap-2">
                    {currentTrainingGoal}
                    <CheckCircle2 className="size-4 text-emerald-400" />
                  </span>
                </div>
              </div>
            </div>

            {/* Form khảo sát ăn uống */}
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* 1. Trường phái / Chế độ ăn uống ưa thích */}
              <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    <Apple className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      1. Chế độ ăn uống hoặc trường phái bạn mong muốn áp dụng
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Chọn phong cách ăn uống phù hợp với nếp sinh hoạt và gia đình bạn
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 pt-1">
                  {DEFAULT_DIETARY_PREFERENCES.map((p) => {
                    const isSelected = selectedDiet === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => {
                          setSelectedDiet(p.id);
                          if (p.id !== "Khác") {
                            setCustomDiet("");
                          }
                        }}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                            : "border-zinc-800 bg-[#090d14] text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center gap-2">
                          <span className="text-base">{p.icon}</span>
                          <span className="font-semibold text-xs text-white">
                            {p.title}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-1 leading-snug">
                          {p.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    {selectedDiet === "Khác"
                      ? "✍️ Nhập chi tiết chế độ ăn riêng của bạn (đang áp dụng):"
                      : "Nhập chế độ ăn riêng biệt hoặc quy chuẩn gia đình nếu có (gõ vào sẽ tự động chọn 'Chế độ khác'):"}
                  </label>
                  <input
                    type="text"
                    value={customDiet}
                    onChange={(e) => {
                      setCustomDiet(e.target.value);
                      setSelectedDiet("Khác");
                    }}
                    placeholder="Ví dụ: Ăn chay kỳ vào ngày rằm & mùng một, không ăn thịt bò vì tín ngưỡng..."
                    className={`w-full rounded-xl border bg-[#090d14] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none transition ${
                      selectedDiet === "Khác"
                        ? "border-emerald-500 ring-1 ring-emerald-500/30"
                        : "border-zinc-800 focus:border-emerald-500"
                    }`}
                  />
                </div>
              </div>

              {/* 2. Dị ứng thực phẩm & Thực phẩm kiêng kỵ */}
              <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <AlertTriangle className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      2. Thực phẩm bị dị ứng hoặc không thể dung nạp
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Cực kỳ quan trọng: PT sẽ loại bỏ hoàn toàn các thực phẩm này khỏi giáo án
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 pt-1">
                  {COMMON_ALLERGIES.map((a) => {
                    const isChecked = allergies.includes(a.id);
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => toggleAllergy(a.id)}
                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                          isChecked
                            ? "border-rose-500/60 bg-rose-500/10 text-rose-300 font-semibold"
                            : "border-zinc-800 bg-[#090d14] text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        <span className="text-xs">{a.label}</span>
                        {isChecked && (
                          <CheckCircle2 className="size-4 text-rose-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Nhập thêm thực phẩm gây dị ứng hoặc món ăn kiêng kỵ khác:
                  </label>
                  <input
                    type="text"
                    value={customAllergies}
                    onChange={(e) => setCustomAllergies(e.target.value)}
                    placeholder="Ví dụ: Dị ứng dứa (thơm), không uống được sữa đậu nành, dị ứng hạt điều..."
                    className="w-full rounded-xl border border-zinc-800 bg-[#090d14] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-rose-500/60 transition"
                  />
                </div>
              </div>

              {/* 3. Thói quen số bữa ăn trong ngày */}
              <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-indigo-500/10 text-indigo-400 border border-indigo-500/20">
                    <Clock className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      3. Thói quen số bữa ăn trong ngày
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Để PT chia nhỏ bữa ăn hợp lý theo giờ giấc sinh hoạt và công việc của bạn
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                  {DEFAULT_MEALS_OPTIONS.map((m) => {
                    const isSelected = selectedMeals === m.val;
                    return (
                      <button
                        key={m.val}
                        type="button"
                        onClick={() => setSelectedMeals(m.val)}
                        className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                          isSelected
                            ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                            : "border-zinc-800 bg-[#090d14] text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-white">
                            {m.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="size-4 text-emerald-400" />
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1">{m.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Ghi chú thêm về giờ giấc ăn uống đặc thù:
                  </label>
                  <input
                    type="text"
                    value={customMealsNote}
                    onChange={(e) => setCustomMealsNote(e.target.value)}
                    placeholder="Ví dụ: Ăn trưa muộn lúc 13h30, hay ăn nhẹ trước khi tập gym lúc 17h..."
                    className="w-full rounded-xl border border-zinc-800 bg-[#090d14] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              {/* 4. Ngân sách ăn uống dự kiến mỗi ngày */}
              <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                    <Wallet className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      4. Ngân sách ăn uống dự kiến mỗi ngày của bạn
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Để Huấn luyện viên lựa chọn các loại thực phẩm phù hợp với khả năng chi tiêu thực tế của bạn
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {DEFAULT_BUDGET_OPTIONS.map((b) => {
                    const isSelected = selectedBudget === b.id;
                    return (
                      <button
                        key={b.id}
                        type="button"
                        onClick={() => {
                          setSelectedBudget(b.id);
                          if (b.id !== "Khác") {
                            setCustomBudget("");
                          }
                        }}
                        className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                          isSelected
                            ? "border-amber-500 bg-amber-500/10 text-amber-300"
                            : "border-zinc-800 bg-[#090d14] text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-white">
                            {b.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="size-4 text-amber-400" />
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1">{b.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    {selectedBudget === "Khác"
                      ? "✍️ Nhập mức ngân sách chi tiêu mong muốn của bạn:"
                      : "Ghi chú thêm về ngân sách hoặc mức chi tiêu mong muốn khác (gõ vào sẽ tự động chọn 'Mức khác'):"}
                  </label>
                  <input
                    type="text"
                    value={customBudget}
                    onChange={(e) => {
                      setCustomBudget(e.target.value);
                      setSelectedBudget("Khác");
                    }}
                    placeholder="Ví dụ: Khoảng 120k/ngày, tự nấu bữa tối, bữa trưa ăn cơm văn phòng 40k..."
                    className={`w-full rounded-xl border bg-[#090d14] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none transition ${
                      selectedBudget === "Khác"
                        ? "border-amber-500 ring-1 ring-amber-500/30"
                        : "border-zinc-800 focus:border-amber-500"
                    }`}
                  />
                </div>
              </div>

              {/* 5. Cường độ vận động thể chất thường ngày / Hoạt động thể thao */}
              <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <Activity className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      5. Cường độ vận động & Hoạt động thể thao hàng ngày
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Giúp Huấn luyện viên tính toán chính xác lượng Calo tiêu hao mỗi ngày (TDEE) để lên thực đơn tăng cơ / giảm mỡ hiệu quả
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {DEFAULT_ACTIVITY_OPTIONS.map((a) => {
                    const isSelected = selectedActivity === a.id;
                    return (
                      <button
                        key={a.id}
                        type="button"
                        onClick={() => setSelectedActivity(a.id)}
                        className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                          isSelected
                            ? "border-rose-500 bg-rose-500/10 text-rose-300"
                            : "border-zinc-800 bg-[#090d14] text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-white">
                            {a.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="size-4 text-rose-400" />
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1">{a.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Chi tiết các môn thể thao chơi thêm hoặc công việc thể chất:
                  </label>
                  <input
                    type="text"
                    value={customSports}
                    onChange={(e) => setCustomSports(e.target.value)}
                    placeholder="Ví dụ: Đá bóng sân 7 tối thứ 3 và thứ 6, bơi lội sáng chủ nhật 45 phút, chạy bộ 3km..."
                    className="w-full rounded-xl border border-zinc-800 bg-[#090d14] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-rose-500 transition"
                  />
                </div>
              </div>

              {/* 6. Lượng nước uống trung bình */}
              <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-sky-500/10 text-sky-400 border border-sky-500/20">
                    <Droplets className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      6. Lượng nước uống trung bình mỗi ngày
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Nước lọc đóng vai trò thiết yếu cho việc trao đổi chất và phục hồi cơ bắp
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3 pt-1">
                  {DEFAULT_WATER_OPTIONS.map((w) => {
                    const isSelected = selectedWater === w.id;
                    return (
                      <button
                        key={w.id}
                        type="button"
                        onClick={() => {
                          setSelectedWater(w.id);
                          if (w.id !== "Khác") {
                            setCustomWaterNote("");
                          }
                        }}
                        className={`p-3.5 rounded-xl border text-left transition cursor-pointer ${
                          isSelected
                            ? "border-sky-500 bg-sky-500/10 text-sky-300"
                            : "border-zinc-800 bg-[#090d14] text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-xs text-white">
                            {w.label}
                          </span>
                          {isSelected && (
                            <CheckCircle2 className="size-4 text-sky-400" />
                          )}
                        </div>
                        <p className="text-[11px] text-zinc-400 mt-1">{w.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    {selectedWater === "Khác"
                      ? "✍️ Nhập thói quen lượng nước hoặc thức uống riêng của bạn:"
                      : "Ghi chú thêm về thói quen nước uống (gõ vào sẽ tự động chọn 'Mức khác'):"}
                  </label>
                  <input
                    type="text"
                    value={customWaterNote}
                    onChange={(e) => {
                      setCustomWaterNote(e.target.value);
                      setSelectedWater("Khác");
                    }}
                    placeholder="Ví dụ: Uống khoảng 3L nước lọc kết hợp 1 ly trà xanh không đường mỗi sáng..."
                    className={`w-full rounded-xl border bg-[#090d14] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none transition ${
                      selectedWater === "Khác"
                        ? "border-sky-500 ring-1 ring-sky-500/30"
                        : "border-zinc-800 focus:border-sky-500"
                    }`}
                  />
                </div>
              </div>

              {/* 7. Bệnh lý tiêu hóa & Lưu ý sức khỏe */}
              <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex items-center gap-3 border-b border-zinc-800 pb-3">
                  <div className="flex size-9 items-center justify-center rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20">
                    <HeartPulse className="size-4" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-white">
                      7. Bệnh lý tiêu hóa & Lưu ý sức khỏe cần HLV chú ý
                    </h2>
                    <p className="text-xs text-zinc-400">
                      Thông tin hỗ trợ PT chọn lọc gia vị, cách chế biến an toàn tuyệt đối
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  {COMMON_DIGESTIVE_CONDITIONS.map((c) => {
                    const isChecked = conditions.includes(c.id);
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => toggleCondition(c.id)}
                        className={`p-3 rounded-xl border text-left transition flex items-center justify-between cursor-pointer ${
                          isChecked
                            ? "border-purple-500/60 bg-purple-500/10 text-purple-300 font-semibold"
                            : "border-zinc-800 bg-[#090d14] text-zinc-300 hover:border-zinc-700"
                        }`}
                      >
                        <span className="text-xs">{c.label}</span>
                        {isChecked && (
                          <CheckCircle2 className="size-4 text-purple-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                    Nhập bệnh lý hoặc lưu ý tiêu hóa khác nếu có:
                  </label>
                  <input
                    type="text"
                    value={customConditions}
                    onChange={(e) => setCustomConditions(e.target.value)}
                    placeholder="Ví dụ: Thường xuyên bị đầy hơi khi uống sữa chua, đau bao tử nhẹ khi ăn ớt cay..."
                    className="w-full rounded-xl border border-zinc-800 bg-[#090d14] px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-purple-500 transition"
                  />
                </div>
              </div>

              {/* 8. Dặn dò và ghi chú tự do cho PT */}
              <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5 sm:p-6 shadow-sm space-y-3">
                <label className="block text-sm font-bold text-white">
                  8. Dặn dò & Thói quen đặc biệt khác muốn nhắn gửi Huấn luyện viên
                </label>
                <textarea
                  rows={3}
                  value={generalNotes}
                  onChange={(e) => setGeneralNotes(e.target.value)}
                  placeholder="Ví dụ: Mình thường uống 1 ly cà phê đen không đường lúc 8h sáng, không thích ăn cá béo, cuối tuần hay có tiệc sinh hoạt gia đình..."
                  className="w-full rounded-xl border border-zinc-800 bg-[#090d14] p-3.5 text-xs text-white placeholder-zinc-500 outline-none focus:border-emerald-500 transition"
                />
              </div>

              {/* Nút Submit */}
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 transition disabled:opacity-50 cursor-pointer shadow-lg shadow-emerald-950/40"
                >
                  {isSubmitting ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      <span>Đang lưu khảo sát...</span>
                    </>
                  ) : (
                    <>
                      <Save className="size-4" />
                      <span>Lưu thông tin khảo sát dinh dưỡng</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}

        {/* ========================================================================= */}
        {/* BƯỚC 2: ĐÃ KHẢO SÁT XONG NHƯNG CHƯA BOOK PT                              */}
        {/* HIỆN THÔNG BÁO: HÃY BOOK PT ĐỂ CÓ GIÁO ÁN DINH DƯỠNG                     */}
        {/* ========================================================================= */}
        {hasSurvey && !isEditingSurvey && !hasBookedPT && (
          <div className="rounded-2xl border border-amber-500/30 bg-[#111622] p-8 sm:p-12 text-center space-y-6">
            <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
              <Crown className="size-8" />
            </div>

            <div className="space-y-2 max-w-lg mx-auto">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
                <CheckCircle2 className="size-3.5" />
                <span>ĐÃ HOÀN TẤT KHẢO SÁT DINH DƯỠNG</span>
              </div>
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                Hãy đăng ký Huấn luyện viên (PT) để có Giáo án Dinh dưỡng
              </h2>
              <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Hệ thống đã lưu trữ phiếu khảo sát dinh dưỡng của bạn. Để Huấn luyện viên lấy các dữ liệu này, phân tích thể trạng và trực tiếp thiết lập giáo án dinh dưỡng riêng phù hợp nhất cho bạn, vui lòng đăng ký gói tập cùng PT!
              </p>
            </div>

            {/* Tóm tắt hồ sơ khảo sát đã lưu */}
            {surveyRes?.data && (
              <div className="max-w-2xl mx-auto rounded-xl border border-zinc-800 bg-[#090d14] p-5 text-left space-y-3">
                <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
                  <span className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
                    <FileText className="size-3.5 text-emerald-400" />
                    Dữ liệu khảo sát dinh dưỡng của bạn đã sẵn sàng
                  </span>
                  {lastUpdated && (
                    <span className="text-[11px] text-zinc-500 font-mono">
                      {new Date(lastUpdated).toLocaleDateString("vi-VN")}
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div>
                    <span className="text-zinc-500">Mục tiêu luyện tập: </span>
                    <span className="font-semibold text-emerald-400">
                      {currentTrainingGoal}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Chế độ ăn: </span>
                    <span className="font-medium text-zinc-200">
                      {surveyRes.data.dietaryPreference || "Bình thường"}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Số bữa ăn: </span>
                    <span className="font-medium text-zinc-200">
                      {surveyRes.data.mealsPerDay || 3} bữa / ngày
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Nước uống: </span>
                    <span className="font-medium text-zinc-200">
                      {surveyRes.data.waterIntake || "1.5 - 2.5L"}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Ngân sách mỗi ngày: </span>
                    <span className="font-medium text-amber-300">
                      {surveyRes.data.dailyBudget || "100.000–150.000 VNĐ"}
                    </span>
                  </div>
                  <div>
                    <span className="text-zinc-500">Vận động & Thể thao: </span>
                    <span className="font-medium text-rose-300">
                      {surveyRes.data.activityLevel || "Vận động vừa (Tập 3-5 buổi/tuần)"}
                    </span>
                  </div>
                  {Array.isArray(surveyRes.data.allergies) &&
                    surveyRes.data.allergies.length > 0 && (
                      <div className="sm:col-span-2">
                        <span className="text-zinc-500">Dị ứng: </span>
                        <span className="font-medium text-rose-400">
                          {surveyRes.data.allergies.join(", ")}
                          {surveyRes.data.allergiesOther &&
                            ` (${surveyRes.data.allergiesOther})`}
                        </span>
                      </div>
                    )}
                </div>
              </div>
            )}

            {/* Nút xem HLV & Nút chỉnh sửa khảo sát */}
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/huan-luyen-vien"
                className="inline-flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 transition shadow-lg shadow-emerald-950/40"
              >
                <Users className="size-4" />
                <span>Xem danh sách Huấn luyện viên</span>
                <ArrowRight className="size-3.5" />
              </Link>
              <button
                type="button"
                onClick={() => setIsEditingSurvey(true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-800 bg-[#090d14] px-4 py-3 text-xs font-medium text-zinc-400 hover:text-zinc-200 transition cursor-pointer"
              >
                <Edit3 className="size-3.5" />
                <span>Chỉnh sửa lại khảo sát</span>
              </button>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* BƯỚC 3: ĐÃ KHẢO SÁT + ĐÃ BOOK PT -> NHƯNG PT CHƯA KÍCH HOẠT GIÁO ÁN       */}
        {/* HIỆN THÔNG BÁO: ĐANG CHỜ PT ĐỂ LÊN GIÁO ÁN DINH DƯỠNG                     */}
        {/* ========================================================================= */}
        {hasSurvey && !isEditingSurvey && hasBookedPT && !activePlan && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-amber-500/30 bg-[#111622] p-8 sm:p-12 text-center space-y-5">
              <div className="mx-auto flex size-16 items-center justify-center rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                <Hourglass className="size-8 animate-pulse" />
              </div>

              <div className="space-y-2 max-w-lg mx-auto">
                <div className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/10 border border-amber-500/30 px-3 py-1 text-xs font-semibold text-amber-400">
                  <Clock className="size-3.5" />
                  <span>ĐANG CHỜ HUẤN LUYỆN VIÊN</span>
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  Đang chờ Huấn luyện viên{" "}
                  {assignedTrainerName ? (
                    <span className="text-emerald-400 font-extrabold underline decoration-emerald-500/40 underline-offset-4">
                      {assignedTrainerName}
                    </span>
                  ) : (
                    "phụ trách"
                  )}{" "}
                  lên Giáo án Dinh dưỡng
                </h2>
                <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  Huấn luyện viên đã nhận khảo sát và đang lên giáo án dinh dưỡng bám sát mục tiêu <strong className="text-emerald-400">{currentTrainingGoal}</strong> của bạn.
                </p>
                <p className="text-xs text-emerald-400 font-medium">
                  Thực đơn sẽ tự động hiển thị tại đây ngay khi Huấn luyện viên kích hoạt!
                </p>
              </div>

              {/* Tóm tắt khảo sát học viên đã gửi */}
              {surveyRes?.data && (
                <div className="max-w-2xl mx-auto rounded-xl border border-zinc-800 bg-[#090d14] p-5 text-left space-y-3">
                  <div className="flex items-center justify-between border-b border-zinc-800/80 pb-2">
                    <span className="text-xs font-semibold text-zinc-300 flex items-center gap-2">
                      <FileText className="size-3.5 text-emerald-400" />
                      Tóm tắt hồ sơ dinh dưỡng của bạn đã gửi đến PT
                    </span>
                    {lastUpdated && (
                      <span className="text-[11px] text-zinc-500 font-mono">
                        {new Date(lastUpdated).toLocaleDateString("vi-VN")}
                      </span>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    <div>
                      <span className="text-zinc-500">Mục tiêu luyện tập: </span>
                      <span className="font-semibold text-emerald-400">
                        {currentTrainingGoal}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Chế độ ăn: </span>
                      <span className="font-medium text-zinc-200">
                        {surveyRes.data.dietaryPreference || "Bình thường"}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Số bữa ăn: </span>
                      <span className="font-medium text-zinc-200">
                        {surveyRes.data.mealsPerDay || 3} bữa / ngày
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Nước uống: </span>
                      <span className="font-medium text-zinc-200">
                        {surveyRes.data.waterIntake || "1.5 - 2.5L"}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Ngân sách mỗi ngày: </span>
                      <span className="font-medium text-amber-300">
                        {surveyRes.data.dailyBudget || "100.000–150.000 VNĐ"}
                      </span>
                    </div>
                    <div>
                      <span className="text-zinc-500">Vận động & Thể thao: </span>
                      <span className="font-medium text-rose-300">
                        {surveyRes.data.activityLevel || "Vận động vừa (Tập 3-5 buổi/tuần)"}
                      </span>
                    </div>
                    {Array.isArray(surveyRes.data.allergies) &&
                      surveyRes.data.allergies.length > 0 && (
                        <div className="sm:col-span-2">
                          <span className="text-zinc-500">Dị ứng: </span>
                          <span className="font-medium text-rose-400">
                            {surveyRes.data.allergies.join(", ")}
                            {surveyRes.data.allergiesOther &&
                              ` (${surveyRes.data.allergiesOther})`}
                          </span>
                        </div>
                      )}
                    {Array.isArray(surveyRes.data.medicalConditions) &&
                      surveyRes.data.medicalConditions.length > 0 && (
                        <div className="sm:col-span-2">
                          <span className="text-zinc-500">Lưu ý sức khỏe: </span>
                          <span className="font-medium text-purple-400">
                            {surveyRes.data.medicalConditions.join(", ")}
                          </span>
                        </div>
                      )}
                  </div>
                </div>
              )}

              {/* Nút bấm chỉnh sửa lại khảo sát */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => setIsEditingSurvey(true)}
                  className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/80 px-4 py-2.5 text-xs font-semibold text-zinc-200 hover:text-white hover:border-zinc-600 transition cursor-pointer"
                >
                  <Edit3 className="size-4" />
                  <span>Chỉnh sửa / Cập nhật lại phiếu khảo sát dinh dưỡng</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* BƯỚC 4: ĐÃ KHẢO SÁT + ĐÃ BOOK PT + PT ĐÃ KÍCH HOẠT GIÁO ÁN ACTIVE          */}
        {/* HIỂN THỊ ĐẦY ĐỦ GIÁO ÁN DINH DƯỠNG (UC-39)                                */}
        {/* ========================================================================= */}
        {hasSurvey && !isEditingSurvey && hasBookedPT && activePlan && (
          <div className="space-y-6">
            {/* Header Banner Giáo án */}
            <div className="rounded-2xl border border-emerald-500/20 bg-gradient-to-r from-emerald-950/40 via-zinc-900/60 to-zinc-900/80 p-6 sm:p-8 shadow-sm">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div className="space-y-2">
                  <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/10 border border-emerald-500/30 px-3 py-1 text-xs font-semibold text-emerald-400">
                    <Utensils className="size-3.5" />
                    <span>GIÁO ÁN DINH DƯỠNG CÁ NHÂN HÓA</span>
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                    {activePlan.planName}
                  </h1>
                  <p className="text-xs sm:text-sm text-zinc-300 max-w-2xl leading-relaxed">
                    Giáo án dinh dưỡng do Huấn luyện viên {assignedTrainerName || "phụ trách"} thiết lập bám sát mục tiêu luyện tập ({currentTrainingGoal}) và khảo sát thói quen ăn uống của bạn.
                  </p>
                </div>

                <div className="flex flex-col items-end gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 px-3 py-1 text-xs font-bold text-emerald-300">
                    <CheckCircle2 className="size-3.5" />
                    ĐANG ÁP DỤNG
                  </span>
                  <button
                    type="button"
                    onClick={() => setIsEditingSurvey(true)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-[11px] font-semibold text-zinc-300 hover:text-white transition cursor-pointer"
                  >
                    <Edit3 className="size-3" />
                    <span>Cập nhật khảo sát ăn uống</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Thẻ Kế hoạch Thực đơn Đang kích hoạt */}
            <div className="rounded-2xl border border-emerald-500/30 bg-[#111622] p-6 shadow-sm space-y-6">
              {/* Header thực đơn */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-zinc-800 pb-5">
                <div className="space-y-1">
                  <div className="text-xs text-zinc-400">
                    HLV phụ trách:{" "}
                    <strong className="text-zinc-200">
                      {assignedTrainerName || "Huấn luyện viên phụ trách"}
                    </strong>
                  </div>
                  <div className="text-xs text-zinc-400">
                    Mục tiêu bám sát:{" "}
                    <strong className="text-emerald-400">
                      {currentTrainingGoal}
                    </strong>
                  </div>
                  <div className="text-xs text-zinc-400">
                    Cập nhật lần cuối:{" "}
                    <strong className="text-zinc-200 font-mono">
                      {activePlan.updatedAt
                        ? new Date(activePlan.updatedAt).toLocaleDateString("vi-VN")
                        : new Date(activePlan.createdAt).toLocaleDateString("vi-VN")}
                    </strong>
                  </div>
                </div>
              </div>

              {/* 3 Thẻ KPI tóm tắt */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="rounded-xl border border-zinc-800 bg-[#090d14] p-4 flex items-center gap-3.5">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400">
                    <Flame className="size-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-400 block">Năng lượng mục tiêu</span>
                    <span className="text-base font-bold text-white font-mono">
                      {Number(activePlan.dailyCalories).toLocaleString()}{" "}
                      <span className="text-xs font-normal text-zinc-400">kcal/ngày</span>
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-[#090d14] p-4 flex items-center gap-3.5">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-sky-500/10 border border-sky-500/20 text-sky-400">
                    <Droplets className="size-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-400 block">Lượng nước uống</span>
                    <span className="text-base font-bold text-white font-mono">
                      {activePlan.waterLiters ?? 2.5}{" "}
                      <span className="text-xs font-normal text-zinc-400">Lít/ngày</span>
                    </span>
                  </div>
                </div>

                <div className="rounded-xl border border-zinc-800 bg-[#090d14] p-4 flex items-center gap-3.5">
                  <div className="flex size-10 items-center justify-center rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400">
                    <Utensils className="size-5" />
                  </div>
                  <div>
                    <span className="text-[11px] text-zinc-400 block">Số bữa ăn quy định</span>
                    <span className="text-base font-bold text-white font-mono">
                      {activeMeals.length}{" "}
                      <span className="text-xs font-normal text-zinc-400">bữa/ngày</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* Thanh đối chiếu Calo các bữa ăn */}
              <div className="rounded-xl border border-zinc-800/80 bg-[#090d14]/60 p-4 space-y-2">
                <div className="flex items-center justify-between text-xs">
                  <span className="text-zinc-400">Cộng dồn các bữa ăn:</span>
                  <span className="font-semibold text-emerald-400 font-mono">
                    {totalMealsCalories.toLocaleString()} / {targetCalories.toLocaleString()} kcal ({caloProgress}%)
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 transition-all duration-500 rounded-full"
                    style={{ width: `${Math.min(caloProgress, 100)}%` }}
                  />
                </div>
              </div>

              {/* Chi tiết danh sách bữa ăn */}
              <div className="space-y-3 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-zinc-400 flex items-center gap-2">
                  <Clock className="size-3.5 text-emerald-400" />
                  Chi tiết thực đơn từng bữa ăn trong ngày
                </h3>

                <div className="grid grid-cols-1 gap-3">
                  {activeMeals.map((meal: any, idx: number) => (
                    <div
                      key={idx}
                      className="rounded-xl border border-zinc-800 bg-[#090d14] p-4.5 space-y-2 hover:border-zinc-700 transition"
                    >
                      <div className="flex items-center justify-between border-b border-zinc-800/60 pb-2.5">
                        <div className="flex items-center gap-2">
                          <span className="flex size-5 items-center justify-center rounded-full bg-emerald-500/20 text-[10px] font-bold text-emerald-400">
                            {idx + 1}
                          </span>
                          <span className="font-semibold text-sm text-white">
                            {meal.name}
                          </span>
                        </div>
                        <span className="rounded-md bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 text-xs font-bold text-amber-400 font-mono">
                          {Number(meal.calories) || 0} kcal
                        </span>
                      </div>

                      <div className="space-y-1.5 text-xs">
                        <div>
                          <span className="text-zinc-400 font-medium">Món ăn & Khẩu phần: </span>
                          <span className="text-zinc-200">{meal.items || "Theo hướng dẫn PT"}</span>
                        </div>
                        {meal.notes && (
                          <div className="text-zinc-400 bg-zinc-900/50 p-2 rounded-lg border border-zinc-800/50 text-[11px]">
                            <span className="font-medium text-amber-300">Lưu ý chế biến: </span>
                            {meal.notes}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Lời dặn dò của Huấn luyện viên */}
              {activePlan.notes && (
                <div className="rounded-xl border border-indigo-500/30 bg-indigo-950/20 p-4.5 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-indigo-300">
                    <FileText className="size-4" />
                    <span>Lời khuyên & Dặn dò từ Huấn luyện viên:</span>
                  </div>
                  <p className="text-xs text-zinc-300 leading-relaxed italic whitespace-pre-line">
                    "{activePlan.notes}"
                  </p>
                </div>
              )}
            </div>

            {/* Khối Lịch sử Thực đơn cũ (BR-047) */}
            <div className="rounded-2xl border border-zinc-800 bg-[#111622] p-5">
              <button
                type="button"
                onClick={() => setShowHistory(!showHistory)}
                className="flex w-full items-center justify-between text-xs font-semibold text-zinc-300 hover:text-white transition cursor-pointer"
              >
                <div className="flex items-center gap-2">
                  <History className="size-4 text-zinc-400" />
                  <span>Tra cứu Lịch sử các giáo án dinh dưỡng cũ (Archived Plans)</span>
                </div>
                {showHistory ? (
                  <ChevronUp className="size-4 text-zinc-400" />
                ) : (
                  <ChevronDown className="size-4 text-zinc-400" />
                )}
              </button>

              {showHistory && (
                <div className="mt-4 pt-4 border-t border-zinc-800 space-y-3">
                  {planHistory.length === 0 ? (
                    <p className="text-xs text-zinc-500 italic">
                      Chưa có giáo án cũ nào trong lịch sử lưu trữ.
                    </p>
                  ) : (
                    planHistory.map((item: any) => (
                      <div
                        key={item.id}
                        className="rounded-xl border border-zinc-800 bg-[#090d14] p-3.5 flex items-center justify-between text-xs"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-zinc-200">
                              {item.planName}
                            </span>
                            <span className="rounded bg-zinc-800 px-1.5 py-0.5 text-[10px] text-zinc-400 uppercase">
                              {item.status}
                            </span>
                          </div>
                          <span className="text-[11px] text-zinc-500">
                            Ngày tạo: {new Date(item.createdAt).toLocaleDateString("vi-VN")}
                          </span>
                        </div>
                        <span className="font-mono text-zinc-300 font-semibold">
                          {Number(item.dailyCalories).toLocaleString()} kcal
                        </span>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
