import React from "react";

export default function TrainerWorkoutBuilderPage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Thiết kế Giáo án</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Xây dựng lộ trình tập luyện cá nhân hóa cho từng học viên</p>
        </div>
        <button className="px-4 py-2 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 rounded-lg font-medium">
          Tạo giáo án mới
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Sidebar lists of template exercise */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm md:col-span-1">
          <h3 className="font-semibold mb-4 text-zinc-900 dark:text-zinc-50">Thư viện bài tập</h3>
          <div className="space-y-2">
            <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700 cursor-pointer hover:bg-zinc-100">
              <p className="font-medium text-sm text-zinc-900 dark:text-zinc-50">Squat (Đùi trước)</p>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700 cursor-pointer hover:bg-zinc-100">
              <p className="font-medium text-sm text-zinc-900 dark:text-zinc-50">Bench Press (Ngực)</p>
            </div>
            <div className="p-3 bg-zinc-50 dark:bg-zinc-800 rounded border border-zinc-200 dark:border-zinc-700 cursor-pointer hover:bg-zinc-100">
              <p className="font-medium text-sm text-zinc-900 dark:text-zinc-50">Deadlift (Lưng đùi sau)</p>
            </div>
          </div>
        </div>

        {/* Builder zone */}
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm md:col-span-2 space-y-4">
          <h3 className="font-semibold text-zinc-900 dark:text-zinc-50">Cơ cấu bài tập giáo án nháp</h3>
          <div className="border border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg p-12 text-center text-zinc-550 dark:text-zinc-450">
            Kéo thả bài tập từ thư viện hoặc click chọn bài tập để thêm vào giáo án.
          </div>
        </div>
      </div>
    </div>
  );
}
