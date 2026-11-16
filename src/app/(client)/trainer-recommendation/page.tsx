"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Sparkles,
  Flame,
  Dumbbell,
  Zap,
  HeartPulse,
  ShieldPlus,
  Loader2,
  AlertCircle,
  RotateCcw,
  Clock,
  ArrowLeft,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { formatCurrency } from "@/lib/format";
import {
  FitnessGoalCode,
  RecommendedTrainerItem,
  RecommendTrainerResponse,
} from "@/components/customer/trainers/recommendation/types";
import {
  GOAL_OPTIONS,
  BUDGET_PRESETS,
} from "@/components/customer/trainers/recommendation/recommendation-utils";
import { TrainerRecommendationResultCard } from "@/components/customer/trainers/recommendation/TrainerRecommendationResultCard";

export default function TrainerRecommendationPage() {
  const [selectedGoals, setSelectedGoals] = useState<FitnessGoalCode[]>([
    "FAT_LOSS",
  ]);
  const [maxBudget, setMaxBudget] = useState<number>(350000);

  const [loading, setLoading] = useState<boolean>(false);
  const [results, setResults] = useState<RecommendedTrainerItem[] | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const toggleGoal = (code: FitnessGoalCode) => {
    setSelectedGoals((prev) =>
      prev.includes(code)
        ? prev.length > 1
          ? prev.filter((c) => c !== code)
          : prev
        : [...prev, code]
    );
  };

  const renderGoalIcon = (iconName: string) => {
    switch (iconName) {
      case "Flame":
        return <Flame className="h-4 w-4" />;
      case "Dumbbell":
        return <Dumbbell className="h-4 w-4" />;
      case "Zap":
        return <Zap className="h-4 w-4" />;
      case "HeartPulse":
        return <HeartPulse className="h-4 w-4" />;
      case "ShieldPlus":
      default:
        return <ShieldPlus className="h-4 w-4" />;
    }
  };

  const handleFindTrainers = async () => {
    if (maxBudget < 10000) {
      setErrorMsg("Vui lòng nhập mức ngân sách tối thiểu từ 10.000 VNĐ.");
      return;
    }
    setLoading(true);
    setErrorMsg(null);

    try {
      const res = await api.post<RecommendTrainerResponse>(
        "/api/trainers/recommendations",
        {
          goals: selectedGoals,
          maxBudgetPerSession: Number(maxBudget),
        }
      );

      const items = res?.data || [];
      setResults(items);
    } catch (err: any) {
      const message =
        err?.response?.data?.message ||
        err?.message ||
        "Có lỗi xảy ra khi tìm kiếm Huấn luyện viên phù hợp.";
      setErrorMsg(message);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setResults(null);
    setErrorMsg(null);
  };

  return (
    <div
      className={cn(
        "space-y-6 animate-fade-in text-zinc-300 mx-auto pb-16 transition-all duration-300",
        results === null ? "max-w-3xl" : "max-w-7xl"
      )}
    >
      {/* 1. Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#1f232b] pb-6">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 text-xs font-semibold mb-2">
            <Sparkles className="h-3.5 w-3.5" />
            <span>AI Matching System</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Gợi ý Huấn Luyện Viên Phù Hợp
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Hệ thống phân tích mục tiêu thể hình, ngân sách và lịch rảnh cố định của bạn để đề xuất Top 3 Huấn luyện viên cá nhân tối ưu nhất.
          </p>
        </div>

        <Link
          href="/trainers"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#12151b] hover:bg-[#171b22] border border-[#1f232b] text-zinc-300 text-xs font-medium transition shrink-0"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Tất cả HLV</span>
        </Link>
      </div>

      {/* Thông báo lỗi nếu có */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose-500/30 bg-rose-500/10 p-4 text-xs text-rose-300">
          <AlertCircle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
          <div className="flex-1">
            <span className="font-semibold block mb-0.5">Không thể hoàn tất đề xuất:</span>
            <span>{errorMsg}</span>
          </div>
        </div>
      )}

      {/* 2. Form Wizard khi chưa tìm kiếm */}
      {results === null ? (
        <div className="rounded-2xl border border-zinc-800 bg-zinc-950/80 p-5 sm:p-7 shadow-xl space-y-6">
          {/* Bước 1: Mục tiêu rèn luyện */}
          <div>
            <label className="block text-xs font-semibold uppercase tracking-wider text-zinc-300 mb-2.5">
              1. Mục tiêu rèn luyện thể hình chính (Có thể chọn nhiều mục tiêu)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {GOAL_OPTIONS.map((g) => {
                const isSelected = selectedGoals.includes(g.code);
                return (
                  <button
                    key={g.code}
                    type="button"
                    onClick={() => toggleGoal(g.code)}
                    className={cn(
                      "flex items-start gap-3 rounded-xl border p-3.5 text-left transition-all cursor-pointer",
                      isSelected
                        ? "border-emerald-500 bg-emerald-500/10 text-white shadow-md shadow-emerald-500/10"
                        : "border-zinc-800/80 bg-zinc-900/40 text-zinc-400 hover:border-zinc-700 hover:bg-zinc-900/60"
                    )}
                  >
                    <div
                      className={cn(
                        "mt-0.5 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg",
                        isSelected
                          ? "bg-emerald-500 text-zinc-950"
                          : "bg-zinc-800 text-zinc-400"
                      )}
                    >
                      {renderGoalIcon(g.iconName)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-bold leading-snug">
                        {g.label}
                      </div>
                      <div className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                        {g.desc}
                      </div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Bước 2: Ngân sách trần */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                2. Ngân sách tối đa cho mỗi buổi tập kèm 1-1
              </label>
              <span className="text-sm font-bold text-emerald-400">
                {formatCurrency(maxBudget)} / buổi
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-2.5">
              {BUDGET_PRESETS.map((preset) => (
                <button
                  key={preset.value}
                  type="button"
                  onClick={() => setMaxBudget(preset.value)}
                  className={cn(
                    "rounded-xl border py-2.5 px-3 text-xs font-semibold transition cursor-pointer text-center",
                    maxBudget === preset.value
                      ? "border-emerald-500 bg-emerald-500 text-zinc-950 font-bold shadow-md shadow-emerald-500/20"
                      : "border-zinc-800 bg-zinc-900/50 text-zinc-300 hover:border-zinc-700"
                  )}
                >
                  {preset.label}
                </button>
              ))}
            </div>

            {/* Ô tự nhập số tiền tùy ý */}
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-xs text-zinc-500">
                Hoặc tự nhập:
              </div>
              <input
                type="number"
                min={10000}
                step={10000}
                value={maxBudget > 0 ? maxBudget : ""}
                onChange={(e) => {
                  const val = e.target.value ? Number(e.target.value) : 0;
                  setMaxBudget(val);
                }}
                placeholder="Nhập mức ngân sách khác (VD: 400000)"
                className="w-full rounded-xl border border-zinc-800 bg-zinc-900/60 pl-28 pr-14 py-2.5 text-xs text-white placeholder:text-zinc-600 focus:border-emerald-500 focus:outline-none transition"
              />
              <div className="absolute inset-y-0 right-0 pr-3.5 flex items-center pointer-events-none text-xs font-semibold text-zinc-400">
                VNĐ
              </div>
            </div>
          </div>

          {/* Ghi chú an toàn */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 text-xs text-zinc-400 leading-relaxed flex items-start gap-2.5">
            <Clock className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
            <span>
              <strong className="text-zinc-200">Bảo vệ lịch rảnh:</strong> Hệ thống sẽ tự động quét các khung giờ rảnh bạn đã cài đặt trong trang cá nhân và lịch dạy của HLV để đảm bảo cả hai bên có ít nhất 3 khung giờ trống trùng khớp trong tuần.
            </span>
          </div>

          {/* Nút tìm kiếm */}
          <button
            type="button"
            onClick={handleFindTrainers}
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 px-5 text-sm font-bold text-zinc-950 transition hover:bg-emerald-400 cursor-pointer disabled:opacity-50 shadow-lg shadow-emerald-500/20"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Đang phân tích và đối chiếu lịch HLV...</span>
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" />
                <span>Tìm Huấn Luyện Viên Phù Hợp</span>
              </>
            )}
          </button>
        </div>
      ) : (
        /* 3. Danh sách kết quả Top 3 */
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pb-2 border-b border-zinc-800/80">
            <div>
              <h3 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
                <span>Top {results.length} Huấn Luyện Viên Phù Hợp Nhất</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-semibold">
                  Tối ưu lịch tập 1-kèm-1
                </span>
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Được xếp hạng dựa trên độ tương thích lịch rảnh, chất lượng đánh giá và mức giá tối ưu
              </p>
            </div>
            <button
              type="button"
              onClick={handleReset}
              className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl border border-zinc-700 bg-zinc-800 text-xs font-semibold text-zinc-200 hover:text-white hover:bg-zinc-700 transition cursor-pointer shrink-0"
            >
              <RotateCcw className="h-3.5 w-3.5 text-emerald-400" />
              <span>Thay đổi tiêu chí</span>
            </button>
          </div>

          {results.length === 0 ? (
            <div className="rounded-2xl border border-zinc-800/80 bg-zinc-900/40 p-10 text-center max-w-xl mx-auto">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-zinc-800 text-zinc-400 mb-3.5">
                <AlertCircle className="h-7 w-7" />
              </div>
              <h4 className="text-base font-bold text-white mb-1.5">
                Chưa tìm thấy Huấn luyện viên phù hợp
              </h4>
              <p className="text-xs text-zinc-400 max-w-md mx-auto mb-5 leading-relaxed">
                Các HLV chuyên môn này có thể đã kín lịch vào các khung giờ bạn rảnh, hoặc ngân sách chưa tương thích với các gói tập hiện hành.
              </p>
              <button
                type="button"
                onClick={handleReset}
                className="rounded-xl bg-emerald-500 px-5 py-2.5 text-xs font-bold text-zinc-950 hover:bg-emerald-400 transition cursor-pointer shadow-md shadow-emerald-500/10"
              >
                Điều chỉnh ngân sách hoặc tiêu chí
              </button>
            </div>
          ) : (
            /* Hiển thị ngang 3 thẻ, nếu 1 hoặc 2 thẻ thì căn giữa cân đối */
            <div className="flex flex-wrap justify-center gap-5 sm:gap-6 items-stretch">
              {results.map((candidate, idx) => (
                <div
                  key={candidate.trainerId}
                  className="w-full sm:w-[340px] md:w-[350px] lg:w-[360px] xl:w-[380px] flex shrink-0"
                >
                  <TrainerRecommendationResultCard
                    candidate={candidate}
                    rank={idx + 1}
                  />
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
