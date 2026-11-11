"use client";

import React, { useState, useEffect } from "react";
import {
  Clock,
  Play,
  Pause,
  RotateCcw,
  Plus,
  BellRing,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

interface RestTimerWidgetProps {
  targetSeconds: number;
  exerciseName?: string;
  setNumber?: number;
  triggerTimestamp?: number;
  onDismissAlert?: () => void;
}

export function RestTimerWidget({
  targetSeconds,
  exerciseName,
  setNumber,
  triggerTimestamp,
  onDismissAlert,
}: RestTimerWidgetProps) {
  const [timeLeft, setTimeLeft] = useState<number>(targetSeconds || 60);
  const [totalDuration, setTotalDuration] = useState<number>(targetSeconds || 60);
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [isAlertVisible, setIsAlertVisible] = useState<boolean>(false);
  const [customSecondsInput, setCustomSecondsInput] = useState<string>("");

  // Whenever a new set completes, reset timer to targetSeconds and start running
  useEffect(() => {
    if (triggerTimestamp) {
      const initial = targetSeconds > 0 ? targetSeconds : 60;
      setTimeLeft(initial);
      setTotalDuration(initial);
      setIsRunning(true);
      setIsAlertVisible(false);
    }
  }, [triggerTimestamp, targetSeconds]);

  // Countdown interval
  useEffect(() => {
    if (!isRunning || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          setIsRunning(false);
          setIsAlertVisible(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [isRunning, timeLeft]);

  // Format time mm:ss
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const formattedTime = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;

  // Extension handlers
  const handleAddSeconds = (extra: number) => {
    if (extra <= 0) return;
    setTimeLeft((prev) => prev + extra);
    setTotalDuration((prev) => prev + extra);
    setIsAlertVisible(false);
    setIsRunning(true);
  };

  const handleCustomAdd = (e: React.FormEvent) => {
    e.preventDefault();
    const val = parseInt(customSecondsInput, 10);
    if (!isNaN(val) && val > 0 && val <= 600) {
      handleAddSeconds(val);
      setCustomSecondsInput("");
    }
  };

  const handleReset = () => {
    const initial = targetSeconds > 0 ? targetSeconds : 60;
    setTimeLeft(initial);
    setTotalDuration(initial);
    setIsRunning(false);
    setIsAlertVisible(false);
  };

  const progressPercent =
    totalDuration > 0
      ? Math.min(100, Math.max(0, ((totalDuration - timeLeft) / totalDuration) * 100))
      : 0;

  return (
    <div className="space-y-3">
      {/* Visual Alert Banner when timer reaches 00:00 */}
      {isAlertVisible && (
        <div className="relative flex items-center justify-between rounded-xl border border-emerald-400/50 bg-emerald-500/20 px-4 py-3 shadow-lg shadow-emerald-950/40 text-emerald-300 animate-pulse">
          <div className="flex items-center gap-2.5">
            <span className="flex size-7 items-center justify-center rounded-full bg-emerald-400 text-zinc-950 font-black">
              <BellRing className="size-4 animate-bounce" />
            </span>
            <div>
              <p className="text-sm font-black tracking-tight text-white">
                Rest time is up! Ready for the next set!
              </p>
              <p className="text-xs text-emerald-300/80">
                {exerciseName ? `Continue with ${exerciseName}` : "Time to start your next set."}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              setIsAlertVisible(false);
              onDismissAlert?.();
            }}
            className="rounded-lg p-1 text-emerald-300 hover:bg-emerald-500/30 hover:text-white transition-colors"
            title="Dismiss notification"
          >
            <X className="size-4" />
          </button>
        </div>
      )}

      {/* Main Rest Timer Card */}
      <div className="rounded-xl border border-white/[0.08] bg-[#0c1424] p-4">
        <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
          <div className="flex items-center gap-2">
            <span className="flex size-6 items-center justify-center rounded-full bg-emerald-500/15 text-emerald-400">
              <Clock className="size-3.5" />
            </span>
            <div>
              <span className="text-xs font-bold text-white uppercase tracking-wider">
                Rest Interval Timer
              </span>
              {setNumber !== undefined && (
                <span className="ml-2 text-[11px] text-zinc-400">
                  (After Set {setNumber})
                </span>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={() => setIsRunning(!isRunning)}
              className="h-7 text-xs border-white/10 hover:bg-white/[0.06] text-zinc-200 gap-1 px-2.5"
            >
              {isRunning ? (
                <>
                  <Pause className="size-3 text-amber-400" />
                  <span>Pause</span>
                </>
              ) : (
                <>
                  <Play className="size-3 text-emerald-400 fill-current" />
                  <span>Resume</span>
                </>
              )}
            </Button>

            <Button
              type="button"
              size="sm"
              variant="ghost"
              onClick={handleReset}
              className="h-7 text-xs text-zinc-400 hover:text-white px-2"
              title="Reset Timer"
            >
              <RotateCcw className="size-3" />
            </Button>
          </div>
        </div>

        {/* Big Countdown Numbers & Progress Bar */}
        <div className="flex items-baseline justify-between mb-2">
          <div className="flex items-baseline gap-2">
            <span
              className={cn(
                "font-mono text-3xl sm:text-4xl font-black tracking-tight",
                timeLeft === 0
                  ? "text-emerald-400"
                  : isRunning
                  ? "text-white"
                  : "text-amber-400"
              )}
            >
              {formattedTime}
            </span>
            <span className="text-xs font-medium text-zinc-400">
              {timeLeft === 0
                ? "Completed"
                : isRunning
                ? "Resting..."
                : "Paused"}
            </span>
          </div>

          <span className="text-[11px] text-zinc-400">
            Target: {totalDuration}s
          </span>
        </div>

        {/* Progress bar */}
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/[0.06] mb-3">
          <div
            className={cn(
              "h-full transition-all duration-300",
              timeLeft === 0
                ? "bg-emerald-400"
                : isRunning
                ? "bg-emerald-500"
                : "bg-amber-400"
            )}
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        {/* Extension Chips and Custom Extension Input */}
        <div className="flex flex-wrap items-center gap-2 pt-1 border-t border-white/[0.06]">
          <span className="text-[11px] font-semibold text-zinc-400">
            Extend rest:
          </span>

          <button
            type="button"
            onClick={() => handleAddSeconds(30)}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
          >
            <Plus className="size-3" />
            30s
          </button>

          <button
            type="button"
            onClick={() => handleAddSeconds(60)}
            className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-300 hover:bg-emerald-500/20 transition-colors cursor-pointer"
          >
            <Plus className="size-3" />
            60s
          </button>

          <form onSubmit={handleCustomAdd} className="flex items-center gap-1 ml-auto">
            <Input
              type="number"
              min={5}
              max={600}
              step={5}
              placeholder="+ Sec"
              value={customSecondsInput}
              onChange={(e) => setCustomSecondsInput(e.target.value)}
              className="h-7 w-20 text-xs bg-[#090d14] border-white/10 text-white placeholder:text-zinc-600 [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
            />
            <Button
              type="submit"
              size="sm"
              variant="outline"
              className="h-7 px-2 text-xs border-white/10 hover:bg-white/[0.06] text-zinc-200"
              disabled={!customSecondsInput}
            >
              Add
            </Button>
          </form>
        </div>
      </div>
    </div>
  );
}
