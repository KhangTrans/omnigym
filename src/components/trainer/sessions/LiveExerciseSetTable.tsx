"use client";

import React from "react";
import { Clock } from "lucide-react";
import { toast } from "@/lib/toast";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import { LiveExerciseItem, SetRow } from "./live-session-types";

interface LiveExerciseSetTableProps {
  exercise: LiveExerciseItem | null;
  sets: SetRow[];
  onUpdateSet: (index: number, patch: Partial<SetRow>) => void;
}

export function LiveExerciseSetTable({
  exercise,
  sets,
  onUpdateSet,
}: LiveExerciseSetTableProps) {
  if (!exercise) {
    return (
      <div className="py-12 text-center text-xs text-zinc-400">
        Chọn một bài tập từ danh sách bên trái để theo dõi chi tiết.
      </div>
    );
  }

  return (
    <>
      {exercise.instruction && (
        <div className="mb-4 rounded-xl border border-white/[0.06] bg-[#090d14] p-3 text-xs text-zinc-300">
          <span className="font-semibold text-emerald-400">Lưu ý kỹ thuật: </span>
          {exercise.instruction}
        </div>
      )}

      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[500px] text-xs">
          <thead>
            <tr className="text-left text-zinc-400 border-b border-white/[0.08]">
              <th className="p-2.5 font-bold">Hiệp</th>
              <th className="p-2.5 font-bold">Số lần (Reps)</th>
              <th className="p-2.5 font-bold">Mức tạ (kg)</th>
              <th className="p-2.5 font-bold">RPE (1–10)</th>
              <th className="p-2.5 font-bold text-center">Hoàn thành</th>
            </tr>
          </thead>
          <tbody>
            {sets.map((row, j) => (
              <tr
                key={j}
                className={cn(
                  "border-t border-white/[0.06] transition-colors",
                  row.done ? "bg-emerald-500/[0.07]" : "hover:bg-white/[0.02]"
                )}
              >
                <td className="p-2.5 font-bold text-white">{j + 1}</td>
                <td className="p-2.5">
                  <Input
                    type="number"
                    min={1}
                    max={100}
                    className="w-20 h-8 text-xs bg-[#090d14] border-white/10 text-white"
                    value={row.reps}
                    onChange={(e) =>
                      onUpdateSet(j, {
                        reps: Math.max(1, Number(e.target.value) || 0),
                      })
                    }
                  />
                </td>
                <td className="p-2.5">
                  <Input
                    type="number"
                    step="2.5"
                    min={0}
                    className="w-24 h-8 text-xs bg-[#090d14] border-white/10 text-white"
                    value={row.weight}
                    onChange={(e) =>
                      onUpdateSet(j, {
                        weight: Math.max(0, Number(e.target.value) || 0),
                      })
                    }
                  />
                </td>
                <td className="p-2.5">
                  <Input
                    type="number"
                    min={1}
                    max={10}
                    className="w-20 h-8 text-xs bg-[#090d14] border-white/10 text-white"
                    value={row.rpe}
                    onChange={(e) =>
                      onUpdateSet(j, {
                        rpe: Math.min(10, Math.max(1, Number(e.target.value) || 1)),
                      })
                    }
                  />
                </td>
                <td className="p-2.5 text-center">
                  <Checkbox
                    checked={row.done}
                    onCheckedChange={(checked) => {
                      const isChecked = !!checked;
                      onUpdateSet(j, { done: isChecked });
                      if (isChecked) {
                        toast.success(
                          `Đã hoàn thành hiệp ${j + 1} — nghỉ ngơi ${exercise.restSeconds}s`
                        );
                      }
                    }}
                    className="size-4.5 border-white/20 data-[state=checked]:bg-emerald-500 data-[state=checked]:text-zinc-950 cursor-pointer"
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <p className="mt-4 text-[11px] text-zinc-400">
        Thang đo RPE (1-10): Đánh giá mức độ cảm nhận nỗ lực khi thực hiện hiệp tập. Điểm 10 đại diện cho nỗ lực tối đa.
      </p>
    </>
  );
}
