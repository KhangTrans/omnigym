import React from "react";

export default function TrainerDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">PT Workspace</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Không gian quản lý lịch dạy và giáo án học viên</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Tổng số học viên phụ trách</h3>
          <p className="text-3xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">8 Học viên</p>
          <p className="text-sm text-zinc-500 mt-1">4 học viên đang có lịch học hôm nay</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Ca dạy hôm nay</h3>
          <p className="text-3xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">3 Buổi</p>
          <p className="text-sm text-zinc-500 mt-1">Buổi tiếp theo lúc: 15:30</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Buổi dạy đã hoàn tất (Tháng này)</h3>
          <p className="text-3xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">42 Buổi</p>
          <p className="text-sm text-zinc-500 mt-1">Đã cập nhật trạng thái trừ buổi</p>
        </div>
      </div>
    </div>
  );
}
