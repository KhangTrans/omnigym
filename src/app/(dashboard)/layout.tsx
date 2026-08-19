import React from "react";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-zinc-50 dark:bg-zinc-950 font-sans">
      {/* Temporary Sidebar Navigation */}
      <aside className="w-64 border-r border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 hidden md:flex flex-col">
        <div className="h-16 flex items-center px-6 border-b border-zinc-200 dark:border-zinc-800 font-bold text-lg text-zinc-900 dark:text-zinc-50">
          🏋️‍♂️ OmniGym
        </div>
        <nav className="flex-1 p-4 space-y-1">
          <div className="px-3 py-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Học viên (Client)
          </div>
          <a href="/client/dashboard" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Trang chủ
          </a>
          <a href="/client/workouts" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Giáo án & Tập luyện
          </a>
          <a href="/client/body-tracker" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Body Tracker
          </a>
          <a href="/client/membership" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Gói tập & Check-in
          </a>
          <a href="/client/ai-chat" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            AI Assistant
          </a>

          <div className="pt-4 px-3 py-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Huấn luyện viên (PT)
          </div>
          <a href="/trainer/dashboard" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Trang chủ PT
          </a>
          <a href="/trainer/schedule" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Lịch dạy
          </a>
          <a href="/trainer/clients" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Quản lý Học viên
          </a>
          <a href="/trainer/workout-builder" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Thiết kế Giáo án
          </a>

          <div className="pt-4 px-3 py-2 text-xs font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            Quản trị viên (Admin)
          </div>
          <a href="/admin/dashboard" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Trang quản trị
          </a>
          <a href="/admin/users" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Duyệt PT & User
          </a>
          <a href="/admin/billing" className="block px-3 py-2 text-sm font-medium rounded-md text-zinc-700 hover:text-zinc-900 hover:bg-zinc-100 dark:text-zinc-300 dark:hover:text-zinc-100 dark:hover:bg-zinc-800">
            Doanh thu & Hoa hồng
          </a>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col">
        <header className="h-16 border-b border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 flex items-center justify-between px-6">
          <div className="text-zinc-600 dark:text-zinc-400 text-sm">Chào mừng quay trở lại!</div>
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium text-zinc-700 dark:text-zinc-300">User Profile</span>
          </div>
        </header>
        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
