"use client";

import React from "react";
import {
  Activity,
  Moon,
  Utensils,
  Coffee,
  CheckCircle2,
} from "lucide-react";
import { LifestyleHabitsData, ActivityLevelType } from "../types";

interface LifestyleHabitsStepProps {
  data: LifestyleHabitsData;
  onChange: (data: LifestyleHabitsData) => void;
}

const ACTIVITY_LEVELS: {
  id: ActivityLevelType;
  title: string;
  subtitle: string;
  desc: string;
}[] = [
  {
    id: "SEDENTARY",
    title: "Ít vận động",
    subtitle: "Sedentary",
    desc: "Công việc bàn giấy, ngồi máy tính cả ngày, hầu như không tập thể thao.",
  },
  {
    id: "LIGHT",
    title: "Vận động nhẹ",
    subtitle: "Light Activity",
    desc: "Đi bộ nhẹ nhàng, làm việc nhà hoặc tập luyện nhẹ 1-2 buổi/tuần.",
  },
  {
    id: "MODERATE",
    title: "Vận động vừa phải",
    subtitle: "Moderate Activity",
    desc: "Tập luyện thể thao đều đặn 3-5 buổi/tuần hoặc công việc cần đi lại nhiều.",
  },
  {
    id: "VERY_ACTIVE",
    title: "Rất năng động",
    subtitle: "Very Active",
    desc: "Lao động thể lực nặng hoặc tập luyện thể thao cường độ cao 6-7 buổi/tuần.",
  },
];

export default function LifestyleHabitsStep({
  data,
  onChange,
}: LifestyleHabitsStepProps) {
  const updateField = <K extends keyof LifestyleHabitsData>(
    field: K,
    value: LifestyleHabitsData[K]
  ) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  const sleepEvaluation = React.useMemo(() => {
    const hours = data.sleepHoursPerNight;
    if (hours < 6) {
      return {
        text: "Thiếu ngủ, dễ mệt mỏi và giảm khả năng hồi phục cơ",
        color: "text-rose-400",
      };
    }
    if (hours <= 6.5) {
      return {
        text: "Mức tối thiểu, nên ngủ thêm khoảng 30 - 60 phút để hồi phục tốt hơn",
        color: "text-amber-400",
      };
    }
    if (hours <= 9) {
      return {
        text: "Khung giờ vàng tối ưu cho hồi phục cơ bắp và năng lượng",
        color: "text-emerald-400",
      };
    }
    return {
      text: "Thời lượng ngủ dài, thích hợp sau những ngày vận động cường độ cao",
      color: "text-sky-400",
    };
  }, [data.sleepHoursPerNight]);

  return (
    <div className="space-y-6">
      {/* 1. Mức độ vận động thể chất thường ngày */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-indigo-400" />
          <h3 className="text-base font-semibold text-zinc-100">
            1. Mức độ hoạt động thể chất thường ngày
          </h3>
        </div>
        <p className="text-xs text-zinc-400">
          Chọn mức độ phản ánh sát nhất thói quen sinh hoạt và tính chất công việc hiện tại:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pt-1">
          {ACTIVITY_LEVELS.map((level) => {
            const isSelected = data.activityLevel === level.id;
            return (
              <button
                key={level.id}
                type="button"
                onClick={() => updateField("activityLevel", level.id)}
                className={`relative flex items-start gap-3 rounded-xl border p-4 text-left transition ${
                  isSelected
                    ? "border-emerald-400 bg-white/[0.05]"
                    : "border-white/[0.08] bg-[#090d14] hover:border-white/20"
                }`}
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-zinc-100">
                      {level.title}
                    </span>
                    {isSelected && (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
                    )}
                  </div>
                  <span className="block text-xs font-medium text-emerald-400/80">
                    {level.subtitle}
                  </span>
                  <p className="mt-1 text-xs text-zinc-400">{level.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Giấc ngủ hàng đêm */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-indigo-400">
            <Moon className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              2. Thời lượng giấc ngủ mỗi đêm
            </h3>
            <p className="text-xs text-zinc-400">
              Giấc ngủ đóng vai trò quyết định trong việc hồi phục cơ bắp và cân bằng hormone
            </p>
          </div>
        </div>

        <div className="pt-2">
          <div className="flex items-center justify-between text-xs text-zinc-400 mb-2">
            <span>Dưới 5 giờ (Thiếu ngủ)</span>
            <span className="text-sm font-semibold text-indigo-300 tabular-nums">
              {data.sleepHoursPerNight} giờ / đêm
            </span>
            <span>Trên 9 giờ</span>
          </div>

          <input
            type="range"
            min={4}
            max={12}
            step={0.5}
            value={data.sleepHoursPerNight}
            onChange={(e) =>
              updateField("sleepHoursPerNight", Number(e.target.value))
            }
            className="w-full accent-emerald-500 cursor-pointer"
          />

          <div className="mt-3 flex items-center justify-between rounded-xl bg-[#090d14] border border-white/[0.08] px-4 py-2 text-xs">
            <span className="text-zinc-400">Đánh giá chất lượng phục hồi:</span>
            <span className={`font-semibold ${sleepEvaluation.color}`}>
              {sleepEvaluation.text}
            </span>
          </div>
        </div>
      </div>

      {/* 3. Thói quen dinh dưỡng & thói quen sinh hoạt */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-emerald-400">
            <Utensils className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              3. Chế độ ăn uống & Thói quen sử dụng chất kích thích
            </h3>
            <p className="text-xs text-zinc-400">
              Chia sẻ về thói quen ăn uống (ăn chay, keto, ít ăn sáng) hoặc đồ uống như cà phê, rượu bia...
            </p>
          </div>
        </div>

        <div className="space-y-2 pt-1">
          <textarea
            rows={3}
            value={data.dietaryHabit || ""}
            onChange={(e) => updateField("dietaryHabit", e.target.value)}
            placeholder="Ví dụ: Thường xuyên uống 2 ly cà phê mỗi sáng, ăn đủ 3 bữa nhưng ít ăn rau xanh, thỉnh thoảng uống bia vào cuối tuần..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#090d14] px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-white/25"
          />
          <div className="flex items-center gap-2 text-xs text-zinc-400">
            <Coffee className="h-3.5 w-3.5 text-zinc-500" />
            <span>Thông tin này giúp huấn luyện viên đưa ra lời khuyên dinh dưỡng sát thực tế nhất.</span>
          </div>
        </div>
      </div>
    </div>
  );
}
