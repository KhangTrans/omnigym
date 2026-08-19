import React from "react";

export default function TrainerSchedulePage() {
  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Lịch dạy PT</h1>
          <p className="text-zinc-500 dark:text-zinc-400">PT chủ động quản lý và xếp ca tập cho học viên</p>
        </div>
        <button className="px-4 py-2 bg-zinc-900 text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 rounded-lg font-medium">
          + Xếp lịch tập mới
        </button>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">Lịch hôm nay (Thứ Tư, 19/08)</h2>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <div className="flex gap-4 items-center">
              <span className="font-bold text-lg text-zinc-900 dark:text-zinc-50">08:00 - 09:30</span>
              <div>
                <p className="font-semibold text-zinc-900 dark:text-zinc-50">Học viên: Trần Văn B</p>
                <p className="text-xs text-zinc-500">Giáo án: Upper Body Focus | Phòng 1</p>
              </div>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1 bg-green-100 hover:bg-green-200 text-green-800 text-xs font-semibold rounded">Hoàn thành</button>
              <button className="px-3 py-1 bg-red-100 hover:bg-red-200 text-red-800 text-xs font-semibold rounded">Học viên vắng</button>
            </div>
          </div>

          <div className="flex justify-between items-center p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <div className="flex gap-4 items-center">
              <span className="font-bold text-lg text-zinc-900 dark:text-zinc-50">15:30 - 17:00</span>
              <div>
                <p className="font-semibold text-zinc-900 dark:text-zinc-50">Học viên: Lê Thị C</p>
                <p className="text-xs text-zinc-500">Giáo án: Cardio & Core | Phòng 2</p>
              </div>
            </div>
            <span className="px-3 py-1 bg-zinc-100 dark:bg-zinc-800 text-zinc-650 dark:text-zinc-350 text-xs font-semibold rounded">Chờ dạy</span>
          </div>
        </div>
      </div>
    </div>
  );
}
