"use client";

import React from "react";
import { Briefcase, Check, ChevronDown } from "lucide-react";
import {
  parseSpecializationCodes,
  serializeSpecializationCodes,
  TRAINER_SPECIALIZATION_OPTIONS,
} from "@/lib/trainer-specializations";

export type TrainerTier = "JUNIOR" | "SENIOR" | "MASTER";

interface ProfessionalSectionProps {
  specialization: string;
  setSpecialization: (val: string) => void;
  trainerTier: TrainerTier;
  setTrainerTier: (val: TrainerTier) => void;
  bio: string;
  setBio: (val: string) => void;
}

export function ProfessionalSection({
  specialization,
  setSpecialization,
  trainerTier,
  setTrainerTier,
  bio,
  setBio,
}: ProfessionalSectionProps) {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
      <div className="flex-1 flex flex-col">
        <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
          <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div>
            <h3 className="text-base sm:text-lg font-bold text-white">
              3. Specialization & Trainer Tier
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">
              Select your professional tier and introduce your coaching strengths
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Training Specializations (Select all that apply)
            </label>
            <div className="grid grid-cols-1 gap-2">
              {TRAINER_SPECIALIZATION_OPTIONS.map((option) => {
                const selected = parseSpecializationCodes(specialization).includes(option.value);
                return (
                  <button
                    key={option.value}
                    type="button"
                    onClick={() => {
                      const current = parseSpecializationCodes(specialization);
                      const next = selected
                        ? current.filter((code) => code !== option.value)
                        : [...current, option.value];
                      setSpecialization(serializeSpecializationCodes(next));
                    }}
                    className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                      selected
                        ? "border-emerald-500 bg-emerald-500/10 text-white"
                        : "border-zinc-700/60 bg-zinc-950/60 text-zinc-400 hover:border-zinc-600"
                    }`}
                    aria-pressed={selected}
                  >
                    <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                      selected
                        ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                        : "border-zinc-600"
                    }`}>
                      {selected && <Check className="h-3.5 w-3.5" />}
                    </span>
                    {option.label}
                  </button>
                );
              })}
            </div>
            <p className="mt-1.5 text-[11px] text-zinc-500">
              Select at least one specialization to be eligible for trainer recommendations.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Trainer Tier
            </label>
            <div className="relative">
              <select
                value={trainerTier}
                onChange={(e) => setTrainerTier(e.target.value as TrainerTier)}
                className="w-full appearance-none px-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 focus:outline-none focus:border-emerald-500 transition cursor-pointer pr-10"
              >
                <option value="JUNIOR" className="bg-zinc-900 text-zinc-100 py-2">
                  Junior (under 2 years)
                </option>
                <option value="SENIOR" className="bg-zinc-900 text-zinc-100 py-2">
                  Senior (2-5 years)
                </option>
                <option value="MASTER" className="bg-zinc-900 text-zinc-100 py-2">
                  Master (over 5 years)
                </option>
              </select>
              <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-zinc-400">
                <ChevronDown className="w-4 h-4" />
              </div>
            </div>
          </div>
        </div>

        <div className="flex-1 flex flex-col mb-4">
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Biography / Coaching Philosophy
          </label>
          <textarea
            rows={5}
            value={bio}
            onChange={(e) => setBio(e.target.value)}
            placeholder="Share your coaching philosophy, personal athletic achievements, and client success goals..."
            className="w-full flex-1 min-h-[140px] px-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition resize-none"
          />
        </div>
      </div>

      <div className="p-3 sm:p-3.5 rounded-xl bg-zinc-950/50 border border-zinc-800 text-xs text-zinc-400 flex items-start gap-2.5 mt-auto">
        <span className="text-emerald-400 font-bold shrink-0">💡</span>
        <span className="leading-relaxed">
          Trainer tier determines your package rates on OmniGym and compensation scale once approved.
        </span>
      </div>
    </div>
  );
}