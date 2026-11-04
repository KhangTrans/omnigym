"use client";

import React, { useState, useEffect, useMemo } from "react";
import {
  Activity,
  Calendar,
  HelpCircle,
  Scale,
  Sparkles,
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
import { Input } from "@/components/ui/input";
import { api } from "@/lib/api-client";
import { toast } from "@/lib/toast";

interface RecordBodyMetricModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customerId: string;
  customerName: string;
  initialHeight?: number | null;
  onSuccess?: () => void;
}

export function RecordBodyMetricModal({
  open,
  onOpenChange,
  customerId,
  customerName,
  initialHeight,
  onSuccess,
}: RecordBodyMetricModalProps) {
  // Format today's date YYYY-MM-DD
  const todayStr = useMemo(() => {
    const d = new Date();
    const pad = (n: number) => String(n).padStart(2, "0");
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  }, []);

  const [recordedDate, setRecordedDate] = useState(todayStr);
  const [heightCm, setHeightCm] = useState<string>("");
  const [weightKg, setWeightKg] = useState<string>("");
  const [bodyFatPercentage, setBodyFatPercentage] = useState<string>("");
  const [muscleMassKg, setMuscleMassKg] = useState<string>("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Prepopulate initial height if available
  useEffect(() => {
    if (open) {
      setRecordedDate(todayStr);
      if (initialHeight && initialHeight > 0) {
        setHeightCm(String(initialHeight));
      } else {
        setHeightCm("");
      }
      setWeightKg("");
      setBodyFatPercentage("");
      setMuscleMassKg("");
    }
  }, [open, initialHeight, todayStr]);

  // Live BMI calculation
  const bmiInfo = useMemo(() => {
    const h = parseFloat(heightCm);
    const w = parseFloat(weightKg);
    if (!h || !w || h <= 0 || w <= 0) return null;

    const heightM = h / 100;
    const bmiVal = Math.round((w / (heightM * heightM)) * 10) / 10;
    if (isNaN(bmiVal) || !isFinite(bmiVal)) return null;

    let category = "Normal";
    let colorClass = "text-emerald-400 bg-emerald-950/40 border-emerald-500/30";
    if (bmiVal < 18.5) {
      category = "Underweight";
      colorClass = "text-amber-400 bg-amber-950/40 border-amber-500/30";
    } else if (bmiVal >= 25 && bmiVal < 30) {
      category = "Overweight";
      colorClass = "text-amber-400 bg-amber-950/40 border-amber-500/30";
    } else if (bmiVal >= 30) {
      category = "Obese";
      colorClass = "text-rose-400 bg-rose-950/40 border-rose-500/30";
    }

    return { value: bmiVal, category, colorClass };
  }, [heightCm, weightKg]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const h = parseFloat(heightCm);
    const w = parseFloat(weightKg);

    if (isNaN(h) || h < 50 || h > 250) {
      toast.error("Please enter a valid height between 50 cm and 250 cm.");
      return;
    }

    if (isNaN(w) || w < 20 || w > 300) {
      toast.error("Please enter a valid weight between 20 kg and 300 kg.");
      return;
    }

    const payload: {
      heightCm: number;
      weightKg: number;
      bodyFatPercentage?: number;
      muscleMassKg?: number;
      recordedDate?: string;
    } = {
      heightCm: h,
      weightKg: w,
      recordedDate: recordedDate || undefined,
    };

    if (bodyFatPercentage.trim()) {
      const bf = parseFloat(bodyFatPercentage);
      if (isNaN(bf) || bf < 3 || bf > 60) {
        toast.error("Body fat percentage must be between 3% and 60%.");
        return;
      }
      payload.bodyFatPercentage = bf;
    }

    if (muscleMassKg.trim()) {
      const mm = parseFloat(muscleMassKg);
      if (isNaN(mm) || mm < 10 || mm > 150) {
        toast.error("Muscle mass must be between 10 kg and 150 kg.");
        return;
      }
      payload.muscleMassKg = mm;
    }

    try {
      setIsSubmitting(true);
      await api.post(`/api/trainers/me/customers/${customerId}/metrics`, payload);

      toast.success("InBody body metrics recorded successfully!");
      onOpenChange(false);
      onSuccess?.();
    } catch (err: any) {
      const msg =
        err?.data?.message ||
        err?.message ||
        "An error occurred while saving body metrics.";
      toast.error(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg bg-zinc-900 border-zinc-800 text-zinc-100">
        <DialogHeader>
          <DialogTitle className="text-emerald-400 flex items-center gap-2 text-base sm:text-lg">
            <Activity className="size-5" />
            Record Body Metrics — {customerName}
          </DialogTitle>
          <DialogDescription className="text-zinc-400 text-xs">
            Enter physical measurements and InBody test results for progress tracking and periodized coaching.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-2">
          {/* Measurement Date */}
          <div>
            <label className="block text-xs font-medium text-zinc-300 mb-1 flex items-center gap-1.5">
              <Calendar className="size-3.5 text-zinc-400" />
              Measurement Date
            </label>
            <Input
              type="date"
              max={todayStr}
              value={recordedDate}
              onChange={(e) => setRecordedDate(e.target.value)}
              className="bg-zinc-800/80 border-zinc-700 text-xs text-zinc-100"
              required
            />
          </div>

          {/* Height & Weight */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Height (cm) <span className="text-emerald-400">*</span>
              </label>
              <Input
                type="number"
                step="0.1"
                min="50"
                max="250"
                placeholder="e.g. 175.0"
                value={heightCm}
                onChange={(e) => setHeightCm(e.target.value)}
                className="bg-zinc-800/80 border-zinc-700 text-xs text-zinc-100"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1">
                Weight (kg) <span className="text-emerald-400">*</span>
              </label>
              <Input
                type="number"
                step="0.1"
                min="20"
                max="300"
                placeholder="e.g. 72.5"
                value={weightKg}
                onChange={(e) => setWeightKg(e.target.value)}
                className="bg-zinc-800/80 border-zinc-700 text-xs text-zinc-100"
                required
              />
            </div>
          </div>

          {/* InBody: Body Fat % & Muscle Mass */}
          <div className="rounded-xl border border-zinc-800/80 bg-zinc-950/40 p-3.5 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-zinc-200 flex items-center gap-1.5">
                <Scale className="size-3.5 text-emerald-400" />
                InBody Body Composition (Optional)
              </span>
              <span className="text-[11px] text-zinc-500">From InBody test sheet</span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Body Fat (%)
                </label>
                <Input
                  type="number"
                  step="0.1"
                  min="3"
                  max="60"
                  placeholder="e.g. 18.5"
                  value={bodyFatPercentage}
                  onChange={(e) => setBodyFatPercentage(e.target.value)}
                  className="bg-zinc-900 border-zinc-700 text-xs text-zinc-100"
                />
              </div>
              <div>
                <label className="block text-[11px] font-medium text-zinc-400 mb-1">
                  Muscle Mass (kg)
                </label>
                <Input
                  type="number"
                  step="0.1"
                  min="10"
                  max="150"
                  placeholder="e.g. 33.0"
                  value={muscleMassKg}
                  onChange={(e) => setMuscleMassKg(e.target.value)}
                  className="bg-zinc-900 border-zinc-700 text-xs text-zinc-100"
                />
              </div>
            </div>
          </div>

          {/* Live BMI Preview Card */}
          {bmiInfo ? (
            <div
              className={`p-3 rounded-xl border flex items-center justify-between text-xs transition-all ${bmiInfo.colorClass}`}
            >
              <div className="flex items-center gap-2">
                <span>
                  Calculated BMI: <strong>{bmiInfo.value}</strong> ({bmiInfo.category})
                </span>
              </div>
              <span className="text-[10px] uppercase font-semibold tracking-wider opacity-80">
                Auto-computed
              </span>
            </div>
          ) : (
            <div className="p-2.5 rounded-lg bg-zinc-800/40 border border-zinc-800 text-[11px] text-zinc-500 flex items-center gap-2">
              <HelpCircle className="size-3.5 shrink-0" />
              <span>BMI will be automatically computed once height and weight are provided.</span>
            </div>
          )}

          <DialogFooter className="gap-2 sm:gap-0 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
              className="border-zinc-700 text-zinc-300"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting}
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
            >
              {isSubmitting ? "Saving..." : "Save Metrics"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
