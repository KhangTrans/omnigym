import React from "react";

export default function ClientBodyTrackerPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Body Tracker</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Theo dõi cân nặng, tỷ lệ mỡ và hình ảnh vóc dáng định kỳ</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm">
          <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">Nhập chỉ số cơ thể mới</h2>
          <form className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Cân nặng (kg)</label>
              <input type="number" step="0.1" className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Tỷ lệ mỡ - Body Fat (%)</label>
              <input type="number" step="0.1" className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-transparent" />
            </div>
            <div>
              <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Tỷ lệ cơ - Muscle Mass (%)</label>
              <input type="number" step="0.1" className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md bg-transparent" />
            </div>
            <button type="submit" className="w-full bg-zinc-900 hover:bg-zinc-800 text-white dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 py-2 rounded-md font-medium">
              Cập nhật chỉ số
            </button>
          </form>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col justify-between">
          <div>
            <h2 className="text-xl font-semibold mb-2 text-zinc-900 dark:text-zinc-50">Hình ảnh vóc dáng (Progress Photos)</h2>
            <p className="text-sm text-zinc-500 mb-4">Tải ảnh chụp định kỳ để so sánh sự thay đổi theo thời gian.</p>
          </div>
          <div className="border-2 border-dashed border-zinc-300 dark:border-zinc-700 rounded-lg p-8 text-center flex flex-col items-center justify-center cursor-pointer hover:bg-zinc-50 dark:hover:bg-zinc-800/50">
            <span className="text-3xl mb-2">📸</span>
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">Tải ảnh lên (Trước/Sau/Bên cạnh)</span>
            <span className="text-xs text-zinc-400 mt-1">Định dạng JPG, PNG tối đa 5MB</span>
          </div>
        </div>
      </div>
    </div>
  );
}
