import React from "react";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Admin Control Center</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Giám sát hoạt động kinh doanh, nhân sự phòng tập</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Doanh thu tháng này</h3>
          <p className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">142,500,000đ</p>
          <p className="text-sm text-green-600 mt-1">▲ 12% so với tháng trước</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Tổng Học viên</h3>
          <p className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">324 Thành viên</p>
          <p className="text-sm text-zinc-550 mt-1">42 đăng ký mới trong tuần</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Tổng PT Hoạt động</h3>
          <p className="text-2xl font-bold mt-2 text-zinc-900 dark:text-zinc-50">16 PT</p>
          <p className="text-sm text-zinc-550 mt-1">2 hồ sơ mới đang chờ duyệt</p>
        </div>
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h3 className="font-semibold text-zinc-700 dark:text-zinc-300">Dự báo rời bỏ (Churn)</h3>
          <p className="text-2xl font-bold mt-2 text-red-600">5 Học viên</p>
          <p className="text-sm text-zinc-550 mt-1">Gợi ý PT chăm sóc khẩn cấp</p>
        </div>
      </div>
    </div>
  );
}
