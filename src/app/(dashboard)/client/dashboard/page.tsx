import React from "react";

export default function ClientDashboardPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Học Viên Dashboard</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Theo dõi tiến độ, lịch tập và bài tập của bạn</p>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Lịch tập tiếp theo</h3>
          <p className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">Thứ Năm, 18:00</p>
          <p className="text-sm text-zinc-500 mt-1">Huấn luyện viên: Nguyễn Văn A</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Gói tập hoạt động</h3>
          <p className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">PT 1-1 (24 buổi)</p>
          <p className="text-sm text-zinc-500 mt-1">Còn lại: 18 buổi</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Cân nặng gần nhất</h3>
          <p className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">72.5 kg</p>
          <p className="text-sm text-zinc-500 mt-1">Mục tiêu: 70 kg</p>
        </div>
      </div>
    </div>
  );
}
