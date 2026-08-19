import React from "react";

export default function TrainerClientsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Danh sách Học viên</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Theo dõi thông số hình thể và tiến trình tập luyện của học viên bạn phụ trách</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850">
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Tên học viên</th>
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Buổi đã tập</th>
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Cân nặng hiện tại</th>
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Mục tiêu</th>
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
              <td className="p-4 font-medium text-zinc-900 dark:text-zinc-50">Trần Văn B</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">6 / 24 buổi</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">78 kg</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">Giảm cân, Tăng cơ</td>
              <td className="p-4">
                <button className="text-sm font-semibold text-zinc-900 hover:text-zinc-700 dark:text-zinc-100 dark:hover:text-zinc-300">Xem hồ sơ</button>
              </td>
            </tr>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 hover:bg-zinc-50/50 dark:hover:bg-zinc-800/30">
              <td className="p-4 font-medium text-zinc-900 dark:text-zinc-50">Lê Thị C</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">12 / 12 buổi</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">54 kg</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">Duy trì vóc dáng</td>
              <td className="p-4">
                <button className="text-sm font-semibold text-zinc-900 hover:text-zinc-700 dark:text-zinc-100 dark:hover:text-zinc-300">Xem hồ sơ</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
