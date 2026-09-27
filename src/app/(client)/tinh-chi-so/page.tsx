"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Activity,
  Flame,
  Zap,
  TrendingDown,
  TrendingUp,
  Minus,
  CheckCircle2,
  AlertCircle,
  ArrowRight,
  UserCheck,
  Sparkles,
  Loader2,
  HeartPulse,
  Utensils,
  Dumbbell,
  BookmarkCheck,
} from "lucide-react";
import { useAuth } from "../../AuthProvider";

type ActivityLevelType =
  | "sedentary"
  | "lightly_active"
  | "moderately_active"
  | "very_active"
  | "extra_active";

interface FitnessResponse {
  bmi: number;
  bmiCategory: string;
  bmiCategoryKey: "underweight" | "normal" | "overweight" | "obese";
  bmr: number;
  tdee: number;
  activityMultiplier: number;
  caloriesTarget: {
    maintain: number;
    weightLoss: number;
    muscleGain: number;
  };
  macronutrients: {
    proteinGrams: number;
    carbGrams: number;
    fatGrams: number;
    ratio: string;
  };
  advice: {
    nutrition: string;
    workout: string;
    summary: string;
  };
  savedToProfile: boolean;
  metricId?: string;
  message: string;
}

export default function CalculateFitnessPage() {
  const { isSignedIn, getAccessToken } = useAuth();

  // Đọc trước cache từ phiên hoạt động để giao diện hiển thị tức thì (0ms), không bị khựng load
  const getCachedMetrics = () => {
    if (typeof window !== "undefined") {
      try {
        const raw = localStorage.getItem("omnigym_body_metrics");
        if (raw) return JSON.parse(raw);
      } catch {}
    }
    return null;
  };

  const initialMetrics = getCachedMetrics();

  // Form State - Nạp tức thì từ cache nếu có, hoặc để trống cho khách vãng lai
  const [gender, setGender] = useState<"male" | "female">(
    initialMetrics?.gender === "FEMALE" ? "female" : "male"
  );
  const [age, setAge] = useState<string>(
    initialMetrics?.age ? String(initialMetrics.age) : ""
  );
  const [heightCm, setHeightCm] = useState<string>(
    initialMetrics?.height ? String(initialMetrics.height) : ""
  );
  const [weightKg, setWeightKg] = useState<string>(
    initialMetrics?.weight ? String(initialMetrics.weight) : ""
  );
  const [activityLevel, setActivityLevel] =
    useState<ActivityLevelType>("moderately_active");
  const [autoSaveToProfile, setAutoSaveToProfile] = useState<boolean>(true);

  // Request & Response State
  const [isCalculating, setIsCalculating] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [hasSaved, setHasSaved] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);
  const [result, setResult] = useState<FitnessResponse | null>(null);

  // Tự động tải số liệu hiện tại của chính tài khoản đang đăng nhập
  useEffect(() => {
    async function loadUserProfile() {
      if (!isSignedIn) return;
      const token = getAccessToken();
      if (!token) return;

      try {
        const res = await fetch("/api/auth/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          const p = data.profile;
          if (p) {
            // Giới tính
            if (p.gender === "FEMALE") {
              setGender("female");
            } else if (p.gender === "MALE") {
              setGender("male");
            }

            // Tính tuổi từ ngày sinh (dob)
            let ageVal = "";
            if (p.dob) {
              const birthYear = new Date(p.dob).getFullYear();
              const currentYear = new Date().getFullYear();
              ageVal = String(Math.max(10, currentYear - birthYear));
              setAge(ageVal);
            }

            // Chiều cao và cân nặng từ hồ sơ gần nhất
            let hVal = "";
            let wVal = "";
            if (p.latestBodyMetric) {
              if (p.latestBodyMetric.heightCm) {
                hVal = String(p.latestBodyMetric.heightCm);
                setHeightCm(hVal);
              }
              if (p.latestBodyMetric.weightKg) {
                wVal = String(p.latestBodyMetric.weightKg);
                setWeightKg(wVal);
              }
            }

            try {
              localStorage.setItem(
                "omnigym_body_metrics",
                JSON.stringify({
                  gender: p.gender,
                  age: ageVal,
                  height: hVal,
                  weight: wVal,
                })
              );
            } catch {}
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải thông tin hồ sơ cho trang tính chỉ số:", err);
      }
    }

    loadUserProfile();
  }, [isSignedIn, getAccessToken]);

  // Danh mục mức độ vận động
  const activityOptions = [
    {
      value: "sedentary",
      title: "Ít hoặc không vận động",
      desc: "Làm việc bàn giấy, ít đi lại hàng ngày",
      multiplier: "1.2",
    },
    {
      value: "lightly_active",
      title: "Vận động nhẹ",
      desc: "Tập luyện thể dục nhẹ nhàng 1 - 3 ngày/tuần",
      multiplier: "1.375",
    },
    {
      value: "moderately_active",
      title: "Vận động vừa phải",
      desc: "Tập luyện thể thao đều đặn 3 - 5 ngày/tuần",
      multiplier: "1.55",
    },
    {
      value: "very_active",
      title: "Vận động nhiều",
      desc: "Tập luyện cường độ cao 6 - 7 ngày/tuần",
      multiplier: "1.725",
    },
    {
      value: "extra_active",
      title: "Cường độ rất cao",
      desc: "Vận động viên hoặc tập nặng 2 buổi/ngày",
      multiplier: "1.9",
    },
  ];

  // Xử lý gửi biểu mẫu tính toán
  const handleCalculate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError(null);

    const numAge = Number(String(age).trim());
    const numHeight = Number(String(heightCm).replace(",", ".").trim());
    const numWeight = Number(String(weightKg).replace(",", ".").trim());

    // Kiểm tra tính hợp lệ của dữ liệu đầu vào
    if (!age || isNaN(numAge) || numAge < 10 || numAge > 120) {
      setFormError("Vui lòng nhập độ tuổi hợp lệ trong khoảng từ 10 đến 120 tuổi.");
      return;
    }
    if (!heightCm || isNaN(numHeight) || numHeight < 50 || numHeight > 250) {
      setFormError("Vui lòng nhập chiều cao hợp lệ trong khoảng từ 50 đến 250 cm.");
      return;
    }
    if (!weightKg || isNaN(numWeight) || numWeight < 20 || numWeight > 300) {
      setFormError("Vui lòng nhập cân nặng hợp lệ trong khoảng từ 20 đến 300 kg.");
      return;
    }

    setIsCalculating(true);
    setHasSaved(false);

    const shouldSave = isSignedIn && autoSaveToProfile;
    let token = shouldSave ? getAccessToken() : undefined;

    // Làm mới token trước nếu cần
    if (shouldSave) {
      const storedRefreshToken = localStorage.getItem("omnigym_refresh_token");
      if (storedRefreshToken) {
        try {
          const refreshRes = await fetch("/api/auth/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken: storedRefreshToken }),
          });
          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            if (refreshData.accessToken) {
              token = refreshData.accessToken;
              localStorage.setItem("omnigym_token", refreshData.accessToken);
              if (refreshData.refreshToken) {
                localStorage.setItem(
                  "omnigym_refresh_token",
                  refreshData.refreshToken
                );
              }
            }
          }
        } catch {
          // Bỏ qua lỗi refresh và tiếp tục thử
        }
      }
    }

    try {
      const response = await fetch("/api/fitness/calculate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          gender,
          age: numAge,
          heightCm: numHeight,
          weightKg: numWeight,
          activityLevel,
          saveToProfile: shouldSave,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Không thể thực hiện tính toán. Vui lòng thử lại.");
      }

      setResult(data);
      if (data.savedToProfile) {
        setHasSaved(true);
        setSuccessToast("Đã tính toán và tự động cập nhật số đo mới vào hồ sơ cá nhân!");
        setTimeout(() => setSuccessToast(null), 4000);
      }

      // Cuộn mượt xuống vùng hiển thị kết quả trên thiết bị di động
      setTimeout(() => {
        const resultSection = document.getElementById("ket-qua-tinh-toan");
        if (resultSection) {
          resultSection.scrollIntoView({ behavior: "smooth" });
        }
      }, 100);
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error
          ? err.message
          : "Đã xảy ra lỗi trong quá trình tính toán.";
      setFormError(errorMsg);
    } finally {
      setIsCalculating(false);
    }
  };

  // Xử lý lưu kết quả vào hồ sơ cá nhân của Hội viên
  const handleSaveToProfile = async () => {
    if (!isSignedIn) return;
    if (hasSaved) return;

    setIsSaving(true);
    setFormError(null);

    try {
      let token = getAccessToken();

      // Kiểm tra và thử làm mới Token nếu có refreshToken để tránh token hết hạn sau 10 phút
      const storedRefreshToken = localStorage.getItem("omnigym_refresh_token");
      if (storedRefreshToken) {
        try {
          const refreshRes = await fetch("/api/auth/refresh", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ refreshToken: storedRefreshToken }),
          });
          if (refreshRes.ok) {
            const refreshData = await refreshRes.json();
            if (refreshData.accessToken) {
              token = refreshData.accessToken;
              localStorage.setItem("omnigym_token", refreshData.accessToken);
              if (refreshData.refreshToken) {
                localStorage.setItem(
                  "omnigym_refresh_token",
                  refreshData.refreshToken
                );
              }
            }
          }
        } catch {
          // Bỏ qua lỗi refresh và tiếp tục thử với token hiện tại
        }
      }

      const numAge = Number(age);
      const numHeight = Number(heightCm);
      const numWeight = Number(weightKg);

      const response = await fetch("/api/fitness/calculate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          gender,
          age: numAge,
          heightCm: numHeight,
          weightKg: numWeight,
          activityLevel,
          saveToProfile: true,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "Lưu hồ sơ không thành công.");
      }

      setResult(data);
      if (data.savedToProfile) {
        setHasSaved(true);
        setSuccessToast("Đã lưu các chỉ số thể trạng vào hồ sơ cá nhân thành công!");
        setTimeout(() => setSuccessToast(null), 4000);
      } else {
        setFormError(data.message || "Không thể lưu hồ sơ lúc này.");
      }
    } catch (err: unknown) {
      const errorMsg =
        err instanceof Error ? err.message : "Lỗi kết nối khi lưu hồ sơ.";
      setFormError(errorMsg);
    } finally {
      setIsSaving(false);
    }
  };

  // Vị trí con trỏ phần trăm trên thước đo BMI (từ 12 đến 36)
  const getBmiPositionPercent = (bmiVal: number) => {
    const minVal = 14;
    const maxVal = 36;
    const clamped = Math.max(minVal, Math.min(maxVal, bmiVal));
    return ((clamped - minVal) / (maxVal - minVal)) * 100;
  };

  // Màu sắc nhãn BMI
  const getBmiCategoryBadge = (categoryKey: string) => {
    switch (categoryKey) {
      case "underweight":
        return {
          bg: "bg-sky-500/10 text-sky-400 border-sky-500/30",
          dot: "bg-sky-400",
          barColor: "text-sky-400",
        };
      case "normal":
        return {
          bg: "bg-emerald-500/10 text-emerald-400 border-emerald-500/30",
          dot: "bg-emerald-400",
          barColor: "text-emerald-400",
        };
      case "overweight":
        return {
          bg: "bg-amber-500/10 text-amber-400 border-amber-500/30",
          dot: "bg-amber-400",
          barColor: "text-amber-400",
        };
      case "obese":
        return {
          bg: "bg-rose-500/10 text-rose-400 border-rose-500/30",
          dot: "bg-rose-400",
          barColor: "text-rose-400",
        };
      default:
        return {
          bg: "bg-zinc-800 text-zinc-300 border-zinc-700",
          dot: "bg-zinc-400",
          barColor: "text-zinc-400",
        };
    }
  };

  return (
    <div className="space-y-8 pb-16 max-w-7xl mx-auto">
      {/* Toast thông báo lưu thành công */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 bg-emerald-500 text-zinc-950 font-bold px-5 py-3.5 rounded-2xl shadow-2xl shadow-emerald-500/30 border border-emerald-400 animate-slide-up">
          <BookmarkCheck className="w-5 h-5 shrink-0" />
          <span className="text-sm">{successToast}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0c101d] via-[#090d18] to-[#060913] border border-[#17223b]/85 p-6 md:p-10">
        <div className="absolute top-0 right-0 -mt-12 -mr-12 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold tracking-wide uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              Công Cụ Kiểm Tra Chỉ Số Cơ Thể
            </div>
            <h1 className="text-2xl md:text-4xl font-black text-white tracking-tight">
              Tính Toán Chỉ Số Thể Lực & Dinh Dưỡng
            </h1>
            <p className="text-sm md:text-base text-zinc-400 leading-relaxed">
              Xác định tức thì chỉ số khối cơ thể (BMI), năng lượng trao đổi chất cơ bản (BMR) và tổng năng lượng tiêu hao mỗi ngày (TDEE) theo phương trình Mifflin-St Jeor chuẩn quốc tế.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 shrink-0">
            <Link
              href="/huan-luyen-vien"
              className="px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
            >
              <Dumbbell className="w-4 h-4" />
              Tư vấn cùng Huấn luyện viên
            </Link>
          </div>
        </div>
      </div>

      {/* Grid: Form Nhập Liệu (Trái) & Kết Quả Tính Toán (Phải) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Form nhập liệu */}
        <div className="lg:col-span-5 bg-[#0c101d] border border-[#17223b]/85 rounded-3xl p-6 md:p-8 space-y-6 shadow-xl">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-800/80">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <HeartPulse className="w-5 h-5" />
              </div>
              <div>
                <h2 className="text-base font-bold text-white">Thông Số Cơ Thể</h2>
                <p className="text-xs text-zinc-400">
                  {isSignedIn
                    ? "Đồng bộ từ hồ sơ của bạn"
                    : "Nhập số chỉ số cơ thể để tính toán"}
                </p>
              </div>
            </div>
            {isSignedIn && (
              <label className="flex items-center gap-1.5 cursor-pointer select-none text-[11px] text-zinc-400 hover:text-emerald-400 bg-[#070b13] px-2.5 py-1.5 rounded-lg border border-zinc-800 transition shrink-0">
                <input
                  type="checkbox"
                  checked={autoSaveToProfile}
                  onChange={(e) => setAutoSaveToProfile(e.target.checked)}
                  className="w-3.5 h-3.5 accent-emerald-500 rounded"
                />
                <span className="hidden sm:inline">Tự động cập nhật hồ sơ</span>
                <span className="sm:hidden">Lưu hồ sơ</span>
              </label>
            )}
          </div>

          <form onSubmit={handleCalculate} className="space-y-5">
            {/* Giới tính */}
            <div className="space-y-2">
              <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
                Giới Tính
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setGender("male")}
                  className={`py-3 px-4 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                    gender === "male"
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/10"
                      : "bg-[#070b13] border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  <span className="text-base">👨</span>
                  <span>Nam </span>
                </button>
                <button
                  type="button"
                  onClick={() => setGender("female")}
                  className={`py-3 px-4 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-2 ${
                    gender === "female"
                      ? "bg-emerald-500/15 border-emerald-500 text-emerald-400 shadow-md shadow-emerald-500/10"
                      : "bg-[#070b13] border-zinc-800 text-zinc-400 hover:border-zinc-700"
                  }`}
                >
                  <span className="text-base">👩</span>
                  <span>Nữ</span>
                </button>
              </div>
            </div>

            {/* Độ tuổi, Chiều cao, Cân nặng */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* Tuổi */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Tuổi
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min={10}
                    max={120}
                    value={age}
                    onChange={(e) => setAge(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#070b13] border border-zinc-800 focus:border-emerald-500/60 rounded-xl text-sm font-semibold text-white focus:outline-none transition"
                    placeholder="VD: 25"
                    required
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-zinc-500 font-medium">

                  </span>
                </div>
              </div>

              {/* Chiều cao */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Chiều Cao (cm)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min={50}
                    max={250}
                    value={heightCm}
                    onChange={(e) => setHeightCm(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#070b13] border border-zinc-800 focus:border-emerald-500/60 rounded-xl text-sm font-semibold text-white focus:outline-none transition"
                    placeholder="VD: 170"
                    required
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-zinc-500 font-medium">

                  </span>
                </div>
              </div>

              {/* Cân nặng */}
              <div className="space-y-1.5">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Cân Nặng (kg)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    step="any"
                    min={20}
                    max={300}
                    value={weightKg}
                    onChange={(e) => setWeightKg(e.target.value)}
                    className="w-full px-4 py-2.5 bg-[#070b13] border border-zinc-800 focus:border-emerald-500/60 rounded-xl text-sm font-semibold text-white focus:outline-none transition"
                    placeholder="VD: 65"
                    required
                  />
                  <span className="absolute right-3 top-2.5 text-xs text-zinc-500 font-medium">

                  </span>
                </div>
              </div>
            </div>

            {/* Mức độ vận động */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="block text-xs font-bold text-zinc-400 uppercase tracking-wider">
                  Mức Độ Vận Động Hàng Ngày
                </label>
                <span className="text-[11px] text-emerald-400 font-semibold">
                  Hệ số TDEE
                </span>
              </div>
              <div className="space-y-2">
                {activityOptions.map((opt) => (
                  <label
                    key={opt.value}
                    onClick={() =>
                      setActivityLevel(opt.value as ActivityLevelType)
                    }
                    className={`block p-3 rounded-xl border cursor-pointer transition text-left ${
                      activityLevel === opt.value
                        ? "bg-emerald-500/10 border-emerald-500/60 shadow-sm"
                        : "bg-[#070b13] border-zinc-800/80 hover:border-zinc-700"
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2.5">
                        <div
                          className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                            activityLevel === opt.value
                              ? "border-emerald-400 bg-emerald-400"
                              : "border-zinc-600 bg-transparent"
                          }`}
                        >
                          {activityLevel === opt.value && (
                            <div className="w-1.5 h-1.5 bg-zinc-950 rounded-full" />
                          )}
                        </div>
                        <div>
                          <p
                            className={`text-xs font-bold ${
                              activityLevel === opt.value
                                ? "text-white"
                                : "text-zinc-300"
                            }`}
                          >
                            {opt.title}
                          </p>
                          <p className="text-[11px] text-zinc-400">{opt.desc}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400/90 ml-2">
                        x{opt.multiplier}
                      </span>
                    </div>
                  </label>
                ))}
              </div>
            </div>

            {/* Thông báo lỗi nếu có */}
            {formError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{formError}</span>
              </div>
            )}

            {/* Nút Tính Toán */}
            <button
              type="submit"
              disabled={isCalculating}
              className="w-full py-3.5 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 active:scale-[0.99] text-zinc-950 font-black text-sm transition shadow-lg shadow-emerald-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              {isCalculating ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang tính toán chỉ số khoa học...</span>
                </>
              ) : (
                <>
                  <Zap className="w-4 h-4" />
                  <span>
                    {isSignedIn && autoSaveToProfile
                      ? "Tính Toán & Cập Nhật Hồ Sơ"
                      : "Tính Toán Chỉ Số Thể Lực"}
                  </span>
                </>
              )}
            </button>
          </form>
        </div>

        {/* Khối Hiển Thị Kết Quả */}
        <div id="ket-qua-tinh-toan" className="lg:col-span-7 space-y-6">
          {result ? (
            <div className="space-y-6 animate-fade-in">
              {/* Thẻ Điểm Số Chính: BMI, BMR, TDEE */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* BMI Card */}
                <div className="bg-[#0c101d] border border-[#17223b]/85 rounded-2xl p-5 space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                      Chỉ Số BMI
                    </span>
                    <span
                      className={`text-[11px] font-bold px-2 py-0.5 rounded-full border ${
                        getBmiCategoryBadge(result.bmiCategoryKey).bg
                      }`}
                    >
                      {result.bmiCategory}
                    </span>
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-white">
                      {result.bmi}
                    </span>
                    <span className="text-xs text-zinc-500">kg/m²</span>
                  </div>
                  <p className="text-[11px] text-zinc-400 line-clamp-2">
                    {result.advice.summary}
                  </p>
                </div>

                {/* BMR Card */}
                <div className="bg-[#0c101d] border border-[#17223b]/85 rounded-2xl p-5 space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                      Chỉ Số BMR
                    </span>
                    <Flame className="w-4 h-4 text-amber-400" />
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-amber-400">
                      {result.bmr.toLocaleString()}
                    </span>
                    <span className="text-xs text-zinc-500">kcal/ngày</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Năng lượng trao đổi chất cơ bản khi nghỉ ngơi
                  </p>
                </div>

                {/* TDEE Card */}
                <div className="bg-[#0c101d] border border-[#17223b]/85 rounded-2xl p-5 space-y-2 relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                      Chỉ Số TDEE
                    </span>
                    <Zap className="w-4 h-4 text-emerald-400" />
                  </div>
                  <div className="flex items-baseline gap-1.5">
                    <span className="text-3xl font-black text-emerald-400">
                      {result.tdee.toLocaleString()}
                    </span>
                    <span className="text-xs text-zinc-500">kcal/ngày</span>
                  </div>
                  <p className="text-[11px] text-zinc-400">
                    Tổng calo tiêu hao hàng ngày (x{result.activityMultiplier})
                  </p>
                </div>
              </div>

              {/* Thước Đo Trực Quan BMI */}
              <div className="bg-[#0c101d] border border-[#17223b]/85 rounded-3xl p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase text-zinc-300 tracking-wider">
                    Thang Đo Chỉ Số Khối Cơ Thể (BMI Gauge)
                  </h3>
                  <span className="text-xs font-bold text-zinc-400">
                    Vị trí hiện tại:{" "}
                    <strong className="text-white">{result.bmi}</strong>
                  </span>
                </div>

                {/* Thanh vạch màu */}
                <div className="space-y-2">
                  <div className="relative pt-6 pb-2">
                    {/* Con trỏ định vị */}
                    <div
                      className="absolute top-0 transform -translate-x-1/2 flex flex-col items-center transition-all duration-500"
                      style={{
                        left: `${getBmiPositionPercent(result.bmi)}%`,
                      }}
                    >
                      <span className="px-2 py-0.5 rounded bg-white text-zinc-950 font-black text-[10px] shadow-lg">
                        {result.bmi}
                      </span>
                      <div className="w-0 h-0 border-l-[4px] border-l-transparent border-r-[4px] border-r-transparent border-t-[5px] border-t-white mt-0.5" />
                    </div>

                    {/* Vạch màu 4 ngưỡng */}
                    <div className="h-3 rounded-full flex overflow-hidden w-full bg-zinc-800">
                      <div
                        className="bg-sky-400 h-full transition-all"
                        style={{ width: "20.45%" }}
                        title="Gầy (< 18.5)"
                      />
                      <div
                        className="bg-emerald-500 h-full transition-all"
                        style={{ width: "29.1%" }}
                        title="Bình thường (18.5 - 24.9)"
                      />
                      <div
                        className="bg-amber-400 h-full transition-all"
                        style={{ width: "22.7%" }}
                        title="Thừa cân (25.0 - 29.9)"
                      />
                      <div
                        className="bg-rose-500 h-full transition-all"
                        style={{ width: "27.75%" }}
                        title="Béo phì (≥ 30.0)"
                      />
                    </div>
                  </div>

                  {/* Nhãn chú giải 4 ngưỡng */}
                  <div className="grid grid-cols-4 text-center text-[10px] font-bold">
                    <div className="text-sky-400">
                      Gầy
                      <span className="block text-[9px] text-zinc-500 font-normal">
                        &lt; 18.5
                      </span>
                    </div>
                    <div className="text-emerald-400">
                      Bình Thường
                      <span className="block text-[9px] text-zinc-500 font-normal">
                        18.5 - 24.9
                      </span>
                    </div>
                    <div className="text-amber-400">
                      Thừa Cân
                      <span className="block text-[9px] text-zinc-500 font-normal">
                        25.0 - 29.9
                      </span>
                    </div>
                    <div className="text-rose-400">
                      Béo Phì
                      <span className="block text-[9px] text-zinc-500 font-normal">
                        ≥ 30.0
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mục Tiêu Calo Theo Kế Hoạch */}
              <div className="bg-[#0c101d] border border-[#17223b]/85 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Utensils className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-black uppercase text-zinc-300 tracking-wider">
                    Mục Tiêu Dinh Dưỡng Calo Hàng Ngày
                  </h3>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Giữ cân */}
                  <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-1.5">
                    <div className="flex items-center justify-between text-zinc-400 text-xs">
                      <span className="font-bold">Duy trì cân nặng</span>
                      <Minus className="w-3.5 h-3.5 text-zinc-400" />
                    </div>
                    <div className="text-xl font-black text-white">
                      {result.caloriesTarget.maintain.toLocaleString()}{" "}
                      <span className="text-xs text-zinc-500 font-normal">
                        kcal
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Cân bằng năng lượng nạp và tiêu hao
                    </p>
                  </div>

                  {/* Giảm mỡ */}
                  <div className="p-4 rounded-2xl bg-[#070b13] border border-amber-500/20 space-y-1.5">
                    <div className="flex items-center justify-between text-amber-400 text-xs">
                      <span className="font-bold">Giảm mỡ an toàn</span>
                      <TrendingDown className="w-3.5 h-3.5 text-amber-400" />
                    </div>
                    <div className="text-xl font-black text-amber-400">
                      {result.caloriesTarget.weightLoss.toLocaleString()}{" "}
                      <span className="text-xs text-zinc-500 font-normal">
                        kcal
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Thâm hụt 500 kcal/ngày để giảm mỡ
                    </p>
                  </div>

                  {/* Tăng cơ */}
                  <div className="p-4 rounded-2xl bg-[#070b13] border border-emerald-500/20 space-y-1.5">
                    <div className="flex items-center justify-between text-emerald-400 text-xs">
                      <span className="font-bold">Tăng cơ nạc</span>
                      <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />
                    </div>
                    <div className="text-xl font-black text-emerald-400">
                      {result.caloriesTarget.muscleGain.toLocaleString()}{" "}
                      <span className="text-xs text-zinc-500 font-normal">
                        kcal
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-500">
                      Thặng dư 300 kcal/ngày để phát triển cơ
                    </p>
                  </div>
                </div>

                {/* Tỷ lệ Macronutrients */}
                <div className="pt-3 border-t border-zinc-800/80 space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-bold text-zinc-400">
                      Phân bổ Macros đề xuất ({result.macronutrients.ratio})
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/60">
                      <span className="block text-[10px] text-zinc-400 font-bold uppercase">
                        Chất đạm (Protein)
                      </span>
                      <span className="text-sm font-black text-white">
                        {result.macronutrients.proteinGrams}g
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/60">
                      <span className="block text-[10px] text-zinc-400 font-bold uppercase">
                        Tinh bột (Carbs)
                      </span>
                      <span className="text-sm font-black text-white">
                        {result.macronutrients.carbGrams}g
                      </span>
                    </div>
                    <div className="p-2.5 rounded-xl bg-zinc-900/60 border border-zinc-800/60">
                      <span className="block text-[10px] text-zinc-400 font-bold uppercase">
                        Chất béo tốt (Fat)
                      </span>
                      <span className="text-sm font-black text-white">
                        {result.macronutrients.fatGrams}g
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Lời Khuyên Chuyên Gia */}
              <div className="bg-[#0c101d] border border-[#17223b]/85 rounded-3xl p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  <h3 className="text-xs font-black uppercase text-zinc-300 tracking-wider">
                    Lời Khuyên Chuyên Môn Tùy Chỉnh
                  </h3>
                </div>

                <div className="space-y-4">
                  {/* Dinh dưỡng */}
                  <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800/80 space-y-1.5">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                      <Utensils className="w-3.5 h-3.5" />
                      <span>Chiến Lược Dinh Dưỡng</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {result.advice.nutrition}
                    </p>
                  </div>

                  {/* Luyện tập */}
                  <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800/80 space-y-1.5">
                    <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                      <Dumbbell className="w-3.5 h-3.5" />
                      <span>Khuyến Nghị Tập Luyện</span>
                    </div>
                    <p className="text-xs text-zinc-300 leading-relaxed">
                      {result.advice.workout}
                    </p>
                  </div>
                </div>
              </div>

              {/* Phân Quyền Hiển Thị (Guest CTA vs Customer Save) */}
              {!isSignedIn ? (
                /* Khách vãng lai (Guest): Thẻ CTA mời đăng ký tài khoản */
                <div className="p-6 rounded-3xl bg-gradient-to-r from-emerald-950/40 via-[#0c101d] to-[#070b13] border border-emerald-500/30 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-white">
                        Lưu Lại Tiến Trình Thể Trạng Vào Hồ Sơ Cá Nhân
                      </h4>
                      <p className="text-xs text-zinc-400 leading-relaxed">
                        Đăng ký tài khoản Hội viên OmniGym để tự động lưu lại các chỉ số sinh trắc học, theo dõi biểu đồ thay đổi vóc dáng định kỳ và nhận lộ trình tập luyện cá nhân hóa từ Huấn luyện viên chuyên nghiệp.
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3 pt-2">
                    <Link
                      href="/register"
                      className="px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20"
                    >
                      <span>Đăng ký tài khoản miễn phí</span>
                      <ArrowRight className="w-4 h-4" />
                    </Link>
                    <Link
                      href="/login"
                      className="px-5 py-2.5 rounded-xl border border-zinc-800 bg-[#070b13] hover:bg-zinc-800 text-zinc-300 font-semibold text-xs transition flex items-center justify-center gap-2"
                    >
                      <span>Đã có tài khoản? Đăng nhập</span>
                    </Link>
                  </div>
                </div>
              ) : (
                /* Hội viên đã đăng nhập (Customer): Nút bấm Lưu vào hồ sơ */
                <div className="p-6 rounded-3xl bg-[#0c101d] border border-emerald-500/30 flex flex-col sm:flex-row items-center justify-between gap-4">
                  <div className="space-y-1 text-center sm:text-left">
                    <h4 className="text-sm font-bold text-white flex items-center justify-center sm:justify-start gap-2">
                      <BookmarkCheck className="w-4 h-4 text-emerald-400" />
                      Lưu Vào Hồ Sơ Thể Trạng Cá Nhân
                    </h4>
                    <p className="text-xs text-zinc-400">
                      Ghi nhận kết quả này vào lịch sử cơ thể để theo dõi tiến trình và làm dữ liệu cho HLV của bạn.
                    </p>
                  </div>

                  <button
                    onClick={handleSaveToProfile}
                    disabled={isSaving || hasSaved}
                    className={`px-6 py-3 rounded-xl font-bold text-xs transition flex items-center justify-center gap-2 shrink-0 cursor-pointer ${
                      hasSaved
                        ? "bg-zinc-800 text-emerald-400 border border-emerald-500/30 cursor-default"
                        : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-lg shadow-emerald-500/20 active:scale-95"
                    }`}
                  >
                    {isSaving ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : hasSaved ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Đã lưu vào hồ sơ</span>
                      </>
                    ) : (
                      <>
                        <BookmarkCheck className="w-4 h-4" />
                        <span>Lưu vào hồ sơ</span>
                      </>
                    )}
                  </button>
                </div>
              )}
            </div>
          ) : (
            /* Trạng thái ban đầu khi chưa bấm tính */
            <div className="bg-[#0c101d] border border-[#17223b]/85 rounded-3xl p-8 md:p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mx-auto">
                <Activity className="w-8 h-8" />
              </div>
              <div className="space-y-2 max-w-md mx-auto">
                <h3 className="text-lg font-bold text-white">
                  Sẵn Sàng Đo Lường Thể Trạng
                </h3>
                <p className="text-xs text-zinc-400 leading-relaxed">
                  Nhập giới tính, tuổi, chiều cao, cân nặng và mức độ vận động ở biểu mẫu bên cạnh, sau đó nhấn nút <strong>&ldquo;Tính Toán Chỉ Số Thể Lực&rdquo;</strong> để nhận ngay phân tích chi tiết.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-lg mx-auto pt-4 text-left">
                <div className="p-3 rounded-xl bg-[#070b13] border border-zinc-800/80">
                  <p className="text-[11px] font-bold text-emerald-400">BMI Chuẩn Hóa</p>
                  <p className="text-[10px] text-zinc-500">Đánh giá gầy, cân đối hay thừa cân</p>
                </div>
                <div className="p-3 rounded-xl bg-[#070b13] border border-zinc-800/80">
                  <p className="text-[11px] font-bold text-amber-400">BMR Sinh Học</p>
                  <p className="text-[10px] text-zinc-500">Năng lượng tiêu thụ khi nghỉ ngơi</p>
                </div>
                <div className="p-3 rounded-xl bg-[#070b13] border border-zinc-800/80">
                  <p className="text-[11px] font-bold text-sky-400">TDEE Năng Động</p>
                  <p className="text-[10px] text-zinc-500">Tổng calo cần nạp mỗi ngày</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
