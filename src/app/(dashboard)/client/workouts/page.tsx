import React from "react";

export default function ClientWorkoutsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Giáo án của bạn</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Xem lộ trình tập luyện và bắt đầu buổi tập</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">Lộ trình hôm nay: Lower Body Focus</h2>
        
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-50">1. Barbell Back Squat</p>
              <p className="text-sm text-zinc-500">4 Sets x 8 Reps | Nghỉ: 90s</p>
            </div>
            <span className="px-3 py-1 bg-zinc-200 dark:bg-zinc-700 text-xs rounded-full">Chưa bắt đầu</span>
          </div>

          <div className="flex justify-between items-center p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-50">2. Romanian Deadlift</p>
              <p className="text-sm text-zinc-500">3 Sets x 10 Reps | Nghỉ: 60s</p>
            </div>
            <span className="px-3 py-1 bg-zinc-200 dark:bg-zinc-700 text-xs rounded-full">Chưa bắt đầu</span>
          </div>

          <div className="flex justify-between items-center p-4 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
            <div>
              <p className="font-medium text-zinc-900 dark:text-zinc-50">3. Leg Press</p>
              <p className="text-sm text-zinc-500">3 Sets x 12 Reps | Nghỉ: 60s</p>
            </div>
            <span className="px-3 py-1 bg-zinc-200 dark:bg-zinc-700 text-xs rounded-full">Chưa bắt đầu</span>
          </div>
        </div>

        <button className="w-full mt-6 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 py-3 rounded-lg font-medium transition-colors">
          Bắt đầu tập luyện (Workout Player)
        </button>
      </div>
    </div>
  );
}
