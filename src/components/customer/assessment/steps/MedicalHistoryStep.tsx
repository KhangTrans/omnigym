"use client";

import React from "react";
import {
  HeartPulse,
  Activity,
  ShieldAlert,
  AlertTriangle,
  Stethoscope,
  Info,
  CheckCircle2,
} from "lucide-react";
import { MedicalHistoryData, BloodPressureType } from "../types";

interface MedicalHistoryStepProps {
  data: MedicalHistoryData;
  onChange: (data: MedicalHistoryData) => void;
}

export default function MedicalHistoryStep({
  data,
  onChange,
}: MedicalHistoryStepProps) {
  const updateField = <K extends keyof MedicalHistoryData>(
    field: K,
    value: MedicalHistoryData[K]
  ) => {
    onChange({
      ...data,
      [field]: value,
    });
  };

  return (
    <div className="space-y-6">
      {/* Header hướng dẫn */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4 text-blue-200">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
          <div className="text-sm leading-relaxed">
            <span className="font-semibold text-blue-300">
              Lưu ý quan trọng vì sự an toàn của bạn:
            </span>{" "}
            Thông tin sức khỏe giúp huấn luyện viên và hệ thống nắm bắt tình trạng
            thể chất hiện tại, từ đó thiết kế giáo án phù hợp và chủ động loại bỏ
            các bài tập có thể gây nguy hiểm cho bạn.
          </div>
        </div>
      </div>

      {/* 1. Tiền sử tim mạch */}
      <div className="rounded-xl border border-[#1a2438] bg-[#0c1424] p-5 shadow-sm transition hover:border-[#273754]">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-rose-500/10 text-rose-400">
              <HeartPulse className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-100">
                1. Tiền sử tim mạch & tuần hoàn
              </h3>
              <p className="text-xs text-zinc-400">
                Bạn có từng được chẩn đoán bệnh tim, đau thắt ngực, rối loạn nhịp
                tim hoặc gia đình có tiền sử tim mạch?
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => updateField("hasCardiovascularIssues", false)}
            className={`flex items-center justify-center gap-2 rounded-lg border py-3 text-sm font-medium transition ${
              !data.hasCardiovascularIssues
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                : "border-[#1a2438] bg-[#121c32] text-zinc-300 hover:border-zinc-700"
            }`}
          >
            {!data.hasCardiovascularIssues && (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            )}
            Không có tiền sử
          </button>
          <button
            type="button"
            onClick={() => updateField("hasCardiovascularIssues", true)}
            className={`flex items-center justify-center gap-2 rounded-lg border py-3 text-sm font-medium transition ${
              data.hasCardiovascularIssues
                ? "border-rose-500 bg-rose-500/15 text-rose-300"
                : "border-[#1a2438] bg-[#121c32] text-zinc-300 hover:border-zinc-700"
            }`}
          >
            {data.hasCardiovascularIssues && (
              <AlertTriangle className="h-4 w-4 text-rose-400" />
            )}
            Có tiền sử bệnh tim
          </button>
        </div>
      </div>

      {/* 2. Tiền sử hô hấp & hen suyễn */}
      <div className="rounded-xl border border-[#1a2438] bg-[#0c1424] p-5 shadow-sm transition hover:border-[#273754]">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-cyan-500/10 text-cyan-400">
              <Activity className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-100">
                2. Hô hấp & Hen suyễn
              </h3>
              <p className="text-xs text-zinc-400">
                Bạn có tiền sử hen suyễn, khó thở khi gắng sức hoặc các vấn đề hô hấp mãn tính?
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => updateField("hasAsthmaOrRespiratory", false)}
            className={`flex items-center justify-center gap-2 rounded-lg border py-3 text-sm font-medium transition ${
              !data.hasAsthmaOrRespiratory
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                : "border-[#1a2438] bg-[#121c32] text-zinc-300 hover:border-zinc-700"
            }`}
          >
            {!data.hasAsthmaOrRespiratory && (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            )}
            Không có vấn đề hô hấp
          </button>
          <button
            type="button"
            onClick={() => updateField("hasAsthmaOrRespiratory", true)}
            className={`flex items-center justify-center gap-2 rounded-lg border py-3 text-sm font-medium transition ${
              data.hasAsthmaOrRespiratory
                ? "border-amber-500 bg-amber-500/15 text-amber-300"
                : "border-[#1a2438] bg-[#121c32] text-zinc-300 hover:border-zinc-700"
            }`}
          >
            {data.hasAsthmaOrRespiratory && (
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            )}
            Có hen suyễn / khó thở
          </button>
        </div>
      </div>

      {/* 3. Chỉ số huyết áp */}
      <div className="rounded-xl border border-[#1a2438] bg-[#0c1424] p-5 shadow-sm transition hover:border-[#273754]">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-indigo-500/10 text-indigo-400">
            <Stethoscope className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-zinc-100">
              3. Tình trạng huyết áp thường ngày
            </h3>
            <p className="text-xs text-zinc-400">
              Chọn mức huyết áp phổ biến khi đo định kỳ của bạn
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {(
            [
              {
                id: "NORMAL",
                label: "Bình thường",
                desc: "Khoảng 110-120/70-80 mmHg",
                color: "emerald",
              },
              {
                id: "HIGH",
                label: "Huyết áp cao",
                desc: "Trên 140/90 mmHg hoặc đang uống thuốc",
                color: "rose",
              },
              {
                id: "LOW",
                label: "Huyết áp thấp",
                desc: "Dưới 90/60 mmHg, dễ hoa mắt khi đổi tư thế",
                color: "amber",
              },
            ] as const
          ).map((item) => {
            const isSelected = data.bloodPressure === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() =>
                  updateField("bloodPressure", item.id as BloodPressureType)
                }
                className={`flex flex-col items-start rounded-lg border p-4 text-left transition ${
                  isSelected
                    ? item.color === "emerald"
                      ? "border-emerald-500 bg-emerald-500/10"
                      : item.color === "rose"
                      ? "border-rose-500 bg-rose-500/10"
                      : "border-amber-500 bg-amber-500/10"
                    : "border-[#1a2438] bg-[#121c32] hover:border-zinc-700"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`text-sm font-semibold ${
                      isSelected
                        ? item.color === "emerald"
                          ? "text-emerald-300"
                          : item.color === "rose"
                          ? "text-rose-300"
                          : "text-amber-300"
                        : "text-zinc-200"
                    }`}
                  >
                    {item.label}
                  </span>
                  {isSelected && (
                    <CheckCircle2
                      className={`h-4 w-4 ${
                        item.color === "emerald"
                          ? "text-emerald-400"
                          : item.color === "rose"
                          ? "text-rose-400"
                          : "text-amber-400"
                      }`}
                    />
                  )}
                </div>
                <span className="mt-1 text-xs text-zinc-400">{item.desc}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Chấn thương xương khớp & Cột sống */}
      <div className="rounded-xl border border-[#1a2438] bg-[#0c1424] p-5 shadow-sm transition hover:border-[#273754]">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-amber-500/10 text-amber-400">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-zinc-100">
                4. Tiền sử chấn thương xương khớp & Cột sống
              </h3>
              <p className="text-xs text-zinc-400">
                Bạn có từng bị chấn thương ở lưng, cột sống, vai, đầu gối, cổ chân?
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => {
              onChange({
                ...data,
                hasSpineOrJointInjuries: false,
                injuryDetails: "",
                hasSevereInjury: false,
              });
            }}
            className={`flex items-center justify-center gap-2 rounded-lg border py-3 text-sm font-medium transition ${
              !data.hasSpineOrJointInjuries
                ? "border-emerald-500 bg-emerald-500/10 text-emerald-300"
                : "border-[#1a2438] bg-[#121c32] text-zinc-300 hover:border-zinc-700"
            }`}
          >
            {!data.hasSpineOrJointInjuries && (
              <CheckCircle2 className="h-4 w-4 text-emerald-400" />
            )}
            Xương khớp khỏe mạnh
          </button>
          <button
            type="button"
            onClick={() => updateField("hasSpineOrJointInjuries", true)}
            className={`flex items-center justify-center gap-2 rounded-lg border py-3 text-sm font-medium transition ${
              data.hasSpineOrJointInjuries
                ? "border-amber-500 bg-amber-500/15 text-amber-300"
                : "border-[#1a2438] bg-[#121c32] text-zinc-300 hover:border-zinc-700"
            }`}
          >
            {data.hasSpineOrJointInjuries && (
              <AlertTriangle className="h-4 w-4 text-amber-400" />
            )}
            Có tiền sử chấn thương
          </button>
        </div>

        {/* Khối nhập chi tiết chấn thương nếu chọn Có */}
        {data.hasSpineOrJointInjuries && (
          <div className="mt-4 space-y-3 rounded-lg border border-amber-500/20 bg-amber-500/5 p-4">
            <label className="block text-xs font-medium text-amber-300">
              Chi tiết chấn thương hoặc các vị trí đau nhức cần lưu ý: <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="injuryDetailsInput"
              rows={3}
              value={data.injuryDetails || ""}
              onChange={(e) => updateField("injuryDetails", e.target.value)}
              placeholder="Ví dụ: Đau mỏi thắt lưng L4-L5 khi ngồi lâu, khớp gối phải từng đứt dây chằng chéo trước năm 2023..."
              className="w-full rounded-lg border border-amber-500/40 bg-[#121c32] px-3 py-2 text-sm text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-amber-400 focus:ring-1 focus:ring-amber-400"
            />

            {/* Cờ cảnh báo chấn thương nặng */}
            <div className="mt-3 flex items-start gap-3 rounded-lg border border-rose-500/30 bg-rose-950/20 p-3">
              <input
                id="severeInjuryFlag"
                type="checkbox"
                checked={data.hasSevereInjury}
                onChange={(e) =>
                  updateField("hasSevereInjury", e.target.checked)
                }
                className="mt-1 h-4 w-4 rounded border-zinc-700 bg-[#121c32] text-rose-500 focus:ring-rose-500 focus:ring-offset-0"
              />
              <label
                htmlFor="severeInjuryFlag"
                className="cursor-pointer text-xs leading-relaxed text-zinc-200"
              >
                <span className="font-semibold text-rose-400">
                  Cảnh báo chấn thương nặng / Thoát vị đĩa đệm:
                </span>{" "}
                Tích chọn nếu bạn có chấn thương nghiêm trọng hoặc từng phẫu thuật
                xương khớp cần hạn chế tối đa các bài tập dồn lực trực tiếp lên
                cột sống (Squat tạ nặng, Deadlift).
              </label>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
