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

const COMMON_DIGESTIVE_OPTIONS = [
  { id: "No digestive conditions", label: "No digestive conditions (Normal)" },
  { id: "Acid Reflux / GERD", label: "Stomach ache / Acid reflux (GERD)" },
  { id: "Irritable Bowel Syndrome (IBS)", label: "Irritable Bowel Syndrome (IBS)" },
  { id: "Colitis / Poor Digestion", label: "Colitis / Poor digestion" },
  { id: "Chronic Bloating / Indigestion", label: "Chronic bloating / Indigestion" },
  { id: "Other", label: "Other condition" },
];

export default function MedicalHistoryStep({
  data,
  onChange,
}: MedicalHistoryStepProps) {
  const handleToggleDigestive = (optionId: string) => {
    let current = Array.isArray(data.digestiveConditions) ? [...data.digestiveConditions] : [];
    if (optionId === "No digestive conditions") {
      updateField("digestiveConditions", ["No digestive conditions"]);
      return;
    }

    current = current.filter((id) => id !== "No digestive conditions");
    if (current.includes(optionId)) {
      current = current.filter((id) => id !== optionId);
    } else {
      current.push(optionId);
    }

    if (current.length === 0) {
      current = ["No digestive conditions"];
    }
    updateField("digestiveConditions", current);
  };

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
      {/* Header guidance */}
      <div className="rounded-xl border border-blue-500/20 bg-blue-500/10 p-4 text-blue-200">
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-blue-400" />
          <div className="text-sm leading-relaxed">
            <span className="font-semibold text-blue-300">
              Important note for your safety:
            </span>{" "}
            Health information helps personal trainers and our system assess your physical baseline,
            customize training plans appropriately, and proactively filter out potentially unsafe exercises.
          </div>
        </div>
      </div>

      {/* 1. Cardiovascular history */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm transition hover:border-white/20">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-rose-400">
              <HeartPulse className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">
                1. Cardiovascular & Circulatory History
              </h3>
              <p className="text-xs text-zinc-400">
                Have you been diagnosed with heart conditions, angina, arrhythmia, or have a family history of heart disease?
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => updateField("hasCardiovascularIssues", false)}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
              !data.hasCardiovascularIssues
                ? "border-emerald-400 bg-white/[0.05] text-white"
                : "border-white/[0.08] bg-[#090d14] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
            }`}
          >
{!data.hasCardiovascularIssues && <CheckCircle2 className="h-4 w-4 text-emerald-400" />} No history
          </button>
          <button
            type="button"
            onClick={() => updateField("hasCardiovascularIssues", true)}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
              data.hasCardiovascularIssues
                ? "border-rose-500 bg-rose-500/10 text-rose-300"
                : "border-white/[0.08] bg-[#090d14] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
            }`}
          >
{data.hasCardiovascularIssues && <AlertTriangle className="h-4 w-4 text-rose-400" />} Has heart condition history
          </button>
        </div>
      </div>

      {/* 2. Respiratory & Asthma */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm transition hover:border-white/20">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-cyan-400">
              <Activity className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">
                2. Respiratory & Asthma
              </h3>
              <p className="text-xs text-zinc-400">
                Do you have a history of asthma, shortness of breath during exertion, or chronic respiratory conditions?
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-3 pt-2">
          <button
            type="button"
            onClick={() => updateField("hasAsthmaOrRespiratory", false)}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
              !data.hasAsthmaOrRespiratory
                ? "border-emerald-400 bg-white/[0.05] text-white"
                : "border-white/[0.08] bg-[#090d14] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
            }`}
          >
{!data.hasAsthmaOrRespiratory && <CheckCircle2 className="h-4 w-4 text-emerald-400" />} No respiratory issues
          </button>
          <button
            type="button"
            onClick={() => updateField("hasAsthmaOrRespiratory", true)}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
              data.hasAsthmaOrRespiratory
                ? "border-amber-500 bg-amber-500/10 text-amber-300"
                : "border-white/[0.08] bg-[#090d14] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
            }`}
          >
{data.hasAsthmaOrRespiratory && <AlertTriangle className="h-4 w-4 text-amber-400" />} Has asthma / shortness of breath
          </button>
        </div>
      </div>

      {/* 3. Blood Pressure */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm transition hover:border-white/20">
        <div className="mb-3 flex items-center gap-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-indigo-400">
            <Stethoscope className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-sm font-semibold text-zinc-100">
              3. Blood Pressure Status
            </h3>
            <p className="text-xs text-zinc-400">
              Select your typical blood pressure reading
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {(
            [
              {
                id: "NORMAL",
                label: "Normal",
                desc: "Around 110-120/70-80 mmHg",
                color: "emerald",
              },
              {
                id: "HIGH",
                label: "High Blood Pressure",
                desc: "Above 140/90 mmHg or taking medication",
                color: "rose",
              },
              {
                id: "LOW",
                label: "Low Blood Pressure",
                desc: "Below 90/60 mmHg, prone to dizziness on sudden position change",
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
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition cursor-pointer ${
                  isSelected
                    ? "border-emerald-400 bg-white/[0.05]"
                    : "border-white/[0.08] bg-[#090d14] hover:border-white/20"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span
                    className={`text-sm font-semibold ${
                      isSelected
                        ? "text-emerald-300"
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

      {/* 4. Bone & Joint / Spinal Injuries */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm transition hover:border-white/20">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-amber-400">
              <ShieldAlert className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100">
                4. Joint & Spinal Injury History
              </h3>
              <p className="text-xs text-zinc-400">
                Have you ever suffered injuries to your back, spine, shoulders, knees, or ankles?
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
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
              !data.hasSpineOrJointInjuries
                ? "border-emerald-400 bg-white/[0.05] text-white"
                : "border-white/[0.08] bg-[#090d14] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
            }`}
          >
{!data.hasSpineOrJointInjuries && <CheckCircle2 className="h-4 w-4 text-emerald-400" />} Healthy joints & spine
          </button>
          <button
            type="button"
            onClick={() => updateField("hasSpineOrJointInjuries", true)}
            className={`flex items-center justify-center gap-2 rounded-xl border py-2.5 text-xs font-semibold transition cursor-pointer ${
              data.hasSpineOrJointInjuries
                ? "border-amber-500 bg-amber-500/10 text-amber-300"
                : "border-white/[0.08] bg-[#090d14] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
            }`}
          >
{data.hasSpineOrJointInjuries && <AlertTriangle className="h-4 w-4 text-amber-400" />} Has injury history
          </button>
        </div>

        {/* Injury details if yes */}
        {data.hasSpineOrJointInjuries && (
          <div className="mt-4 space-y-3 rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <label className="block text-xs font-medium text-amber-300">
              Injury details or specific painful areas to note: <span className="text-rose-400">*</span>
            </label>
            <textarea
              id="injuryDetailsInput"
              rows={3}
              value={data.injuryDetails || ""}
              onChange={(e) => updateField("injuryDetails", e.target.value)}
              placeholder="e.g. Lower back pain at L4-L5 when sitting for long periods, right knee ACL tear in 2023..."
              className="w-full rounded-xl border border-amber-500/30 bg-[#090d14] px-3.5 py-2.5 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-amber-400"
            />

            {/* Severe injury flag */}
            <div className="mt-3 flex items-start gap-3 rounded-xl border border-rose-500/30 bg-rose-950/20 p-3">
              <input
                id="severeInjuryFlag"
                type="checkbox"
                checked={data.hasSevereInjury}
                onChange={(e) =>
                  updateField("hasSevereInjury", e.target.checked)
                }
                className="mt-1 h-4 w-4 rounded border-zinc-700 bg-[#090d14] text-rose-500 focus:ring-rose-500 focus:ring-offset-0"
              />
              <label
                htmlFor="severeInjuryFlag"
                className="cursor-pointer text-xs leading-relaxed text-zinc-200"
              >
                <span className="font-semibold text-rose-400">
                  Severe Injury / Disc Herniation Warning:
                </span>{" "}
                Check this if you have severe injuries or orthopedic surgeries requiring strict avoidance of spinal axial loading (heavy squats, deadlifts).
              </label>
            </div>
          </div>
        )}
      </div>
      {/* 5. Digestive & Gastrointestinal Conditions */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] p-5 shadow-sm transition hover:border-white/20">
        <div className="mb-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/[0.04] border border-white/[0.08] text-amber-400">
              <Stethoscope className="h-4 w-4" />
            </div>
            <div>
              <h3 className="text-sm font-semibold text-zinc-100 flex items-center gap-1.5">
                5. Gastrointestinal & Digestive Conditions
                <span className="text-rose-400 text-xs">*</span>
              </h3>
              <p className="text-xs text-zinc-400">
                Select any digestive issues (Required - helps tailor meal timing and avoid discomfort)
              </p>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-2">
          {COMMON_DIGESTIVE_OPTIONS.map((item) => {
            const isSelected = data.digestiveConditions?.includes(item.id);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleToggleDigestive(item.id)}
                className={`flex items-center justify-between rounded-xl border p-3 text-left transition cursor-pointer text-xs font-medium ${
                  isSelected
                    ? item.id === "No digestive conditions"
                      ? "border-emerald-400 bg-white/[0.05] text-white"
                      : "border-amber-500 bg-amber-500/10 text-amber-200"
                    : "border-white/[0.08] bg-[#090d14] text-zinc-400 hover:border-white/20 hover:text-zinc-200"
                }`}
              >
                <span>{item.label}</span>
                {isSelected && (
                  <CheckCircle2
                    className={`h-4 w-4 shrink-0 ${
                      item.id === "No digestive conditions"
                        ? "text-emerald-400"
                        : "text-amber-400"
                    }`}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Additional input for digestive conditions */}
        <div className="mt-3.5 space-y-1.5">
          <label className="block text-[11px] font-medium text-zinc-300">
            Additional notes or specify other digestive symptoms:
          </label>
          <input
            type="text"
            value={data.digestiveDetails || ""}
            onChange={(e) => updateField("digestiveDetails", e.target.value)}
            placeholder="e.g. Mild bloating after meals, past history of stomach ulcers..."
            className="w-full rounded-xl border border-white/[0.08] bg-[#090d14] px-3.5 py-2 text-xs text-zinc-100 placeholder-zinc-500 outline-none transition focus:border-amber-400"
          />
        </div>
      </div>
    </div>
  );
}
