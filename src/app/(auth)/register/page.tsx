import React from "react";

export default function RegisterPage() {
  return (
    <div className="flex flex-col items-center">
      <h2 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-50">
        Đăng ký tài khoản OmniGym
      </h2>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        Tạo tài khoản học viên mới để bắt đầu tập luyện
      </p>
      {/* Form register placeholder */}
      <form className="mt-8 space-y-4 w-full">
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Họ và tên</label>
          <input
            type="text"
            required
            className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm bg-transparent"
            placeholder="Nguyễn Văn A"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Email</label>
          <input
            type="email"
            required
            className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm bg-transparent"
            placeholder="email@example.com"
          />
        </div>
        <div>
          <label className="block text-sm font-medium text-zinc-700 dark:text-zinc-300">Mật khẩu</label>
          <input
            type="password"
            required
            className="mt-1 block w-full px-3 py-2 border border-zinc-300 dark:border-zinc-700 rounded-md shadow-sm bg-transparent"
            placeholder="••••••••"
          />
        </div>
        <button
          type="submit"
          className="w-full py-2 px-4 border border-transparent text-sm font-medium rounded-md text-white bg-zinc-900 hover:bg-zinc-800 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Đăng ký
        </button>
      </form>
    </div>
  );
}
