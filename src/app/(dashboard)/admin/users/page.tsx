import React from "react";

export default function AdminUsersPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Duyệt Hồ sơ & Quản lý User</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Phê duyệt hồ sơ PT ứng tuyển và quản lý trạng thái tài khoản</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">Hồ sơ PT đang chờ duyệt (2)</h2>
        <div className="space-y-4">
          <div className="flex justify-between items-center p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-50">Huấn luyện viên: Phạm Hoàng D</p>
              <p className="text-sm text-zinc-500">Kinh nghiệm: 3 năm | Chứng chỉ: NASM-CPT, Fitness Nutrition Specialist</p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 text-sm font-medium rounded-lg">Phê duyệt</button>
              <button className="px-4 py-2 bg-transparent border border-zinc-300 hover:bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:hover:bg-zinc-800 dark:text-zinc-300 text-sm font-medium rounded-lg">Từ chối</button>
            </div>
          </div>

          <div className="flex justify-between items-center p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <div>
              <p className="font-semibold text-zinc-900 dark:text-zinc-50">Huấn luyện viên: Trần Thị E</p>
              <p className="text-sm text-zinc-500">Kinh nghiệm: 5 năm | Chứng chỉ: Yoga Alliance RYT-200</p>
            </div>
            <div className="flex gap-2">
              <button className="px-4 py-2 bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 text-sm font-medium rounded-lg">Phê duyệt</button>
              <button className="px-4 py-2 bg-transparent border border-zinc-300 hover:bg-zinc-100 text-zinc-700 dark:border-zinc-700 dark:hover:bg-zinc-800 dark:text-zinc-300 text-sm font-medium rounded-lg">Từ chối</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
