"use client";

import React, { useState } from "react";
import { Eye, EyeOff, Trash2, AlertCircle } from "lucide-react";
import { SessionItem } from "../types";

interface SecurityTabProps {
  currentPassword: string;
  setCurrentPassword: (v: string) => void;
  newPassword: string;
  setNewPassword: (v: string) => void;
  confirmPassword: string;
  setConfirmPassword: (v: string) => void;
  isChangingPassword: boolean;
  passwordError: string;
  onSavePassword: (e: React.FormEvent) => Promise<void>;
  isTwoFactorEnabled: boolean;
  onToggle2FA: (val: boolean) => void;
  isGoogleLinked: boolean;
  setIsGoogleLinked: (v: boolean) => void;
  isAppleLinked: boolean;
  setIsAppleLinked: (v: boolean) => void;
  userEmail: string;
  sessions: SessionItem[];
  onRemoteLogout: (id: string) => void;
  onToast: (msg: string) => void;
}

export default function SecurityTab({
  currentPassword,
  setCurrentPassword,
  newPassword,
  setNewPassword,
  confirmPassword,
  setConfirmPassword,
  isChangingPassword,
  passwordError,
  onSavePassword,
  isTwoFactorEnabled,
  onToggle2FA,
  isGoogleLinked,
  setIsGoogleLinked,
  isAppleLinked,
  setIsAppleLinked,
  userEmail,
  sessions,
  onRemoteLogout,
  onToast,
}: SecurityTabProps) {
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const getPasswordStrength = () => {
    if (!newPassword)
      return { percent: 0, text: "Trống", color: "bg-zinc-800" };
    if (newPassword.length < 6)
      return { percent: 25, text: "Yếu", color: "bg-red-500" };
    if (newPassword.length < 10)
      return { percent: 65, text: "Trung bình", color: "bg-yellow-500" };
    return { percent: 100, text: "Mạnh", color: "bg-emerald-500" };
  };

  const passwordStrength = getPasswordStrength();

  return (
    <div className="space-y-6">
      {/* Thay đổi mật khẩu */}
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-6 space-y-5 shadow-md">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">
            Thay Đổi Mật Khẩu
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Cập nhật định kỳ mật khẩu để nâng cao tính bảo mật
          </p>
        </div>

        <form onSubmit={onSavePassword} className="space-y-4">
          {passwordError && (
            <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{passwordError}</span>
            </div>
          )}

          <div className="space-y-1.5">
            <label className="block text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
              Mật khẩu hiện tại
            </label>
            <div className="relative">
              <input
                type={showCurrentPassword ? "text" : "password"}
                required
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-4 pr-11 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-lg text-xs text-white focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 focus:outline-none cursor-pointer p-0.5"
                title={showCurrentPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showCurrentPassword ? (
                  <EyeOff className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
              Mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showNewPassword ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-4 pr-11 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-lg text-xs text-white focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 focus:outline-none cursor-pointer p-0.5"
                title={showNewPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showNewPassword ? (
                  <EyeOff className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            {newPassword && (
              <div className="space-y-1 pt-1.5">
                <div className="flex justify-between items-center text-[10px] font-medium">
                  <span className="text-zinc-400">Độ mạnh mật khẩu:</span>
                  <span
                    className={
                      passwordStrength.percent === 25
                        ? "text-red-400"
                        : passwordStrength.percent === 65
                          ? "text-yellow-400"
                          : "text-emerald-400"
                    }
                  >
                    {passwordStrength.text}
                  </span>
                </div>
                <div className="h-1.5 w-full bg-white/[0.08] rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                    style={{ width: `${passwordStrength.percent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="block text-[10px] font-medium text-zinc-400 uppercase tracking-wider">
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full pl-4 pr-11 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-lg text-xs text-white focus:outline-none transition-colors"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 focus:outline-none cursor-pointer p-0.5"
                title={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
              >
                {showConfirmPassword ? (
                  <EyeOff className="w-4 h-4 text-emerald-400" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>
          </div>

          <div className="flex justify-end pt-3 border-t border-white/[0.08]">
            <button
              type="submit"
              disabled={isChangingPassword}
              className="px-5 py-2.5 bg-zinc-100 hover:bg-white disabled:opacity-50 text-zinc-950 font-semibold text-xs rounded-lg shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              {isChangingPassword && (
                <span className="w-3.5 h-3.5 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
              )}
              <span>{isChangingPassword ? "Đang cập nhật..." : "Cập nhật mật khẩu"}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Xác thực 2 lớp & Liên kết MXH */}
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-6 space-y-6 shadow-md">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
                Xác thực 2 lớp (2FA)
              </h3>
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-medium tracking-wider uppercase border ${
                  isTwoFactorEnabled
                    ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                    : "bg-white/[0.05] border-white/[0.08] text-zinc-400"
                }`}
              >
                {isTwoFactorEnabled ? "Đang Bật" : "Đang Tắt"}
              </span>
            </div>
            <p className="text-xs text-zinc-400 mt-1">
              Bảo vệ tối đa tài khoản của bạn thông qua mã OTP Authenticator App.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none">
            <input
              type="checkbox"
              checked={isTwoFactorEnabled}
              onChange={(e) => onToggle2FA(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-white/[0.08] rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="border-t border-white/[0.08]" />

        <div className="space-y-4">
          <h4 className="text-xs font-semibold text-white uppercase tracking-wider">
            Liên Kết Tài Khoản Mạng Xã Hội
          </h4>
          <div className="space-y-3">
            <div className="flex items-center justify-between p-3.5 bg-[#090d14] border border-white/[0.08] rounded-lg gap-3">
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
                  <path
                    fill="#EA4335"
                    d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.745 1.058 14.974 0 12 0 7.354 0 3.307 2.69 1.266 6.609l4 3.156z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M16.04 15.343c1.15-.99 1.87-2.483 1.87-4.434 0-.485-.05-1.002-.146-1.465H12v3.381h3.354a2.9 2.9 0 0 1-1.258 1.963l3.944 3.093c2.302-2.123 3.633-5.253 3.633-8.868 0-.825-.075-1.634-.208-2.424H12v2.424h5.683a4.896 4.896 0 0 1-2.122 3.204l3.944 3.093a7.896 7.896 0 0 0 2.535-5.322l-4-3.156z"
                    transform="scale(-1, 1) translate(-24, 0)"
                  />
                  <path
                    fill="#4285F4"
                    d="M23.792 12.273c0-.825-.075-1.634-.208-2.424H12v4.624h6.617a5.674 5.674 0 0 1-2.454 3.738v3.093h3.944c2.302-2.123 3.685-5.253 3.685-9.031z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.958-1.077 7.944-2.923l-3.944-3.093c-1.096.734-2.502 1.182-4 1.182-3.085 0-5.702-2.086-6.633-4.909l-4 3.156A11.968 11.968 0 0 0 12 24z"
                  />
                </svg>
                <div className="text-left">
                  <p className="text-xs font-semibold text-white">Google Account</p>
                  <p className="text-[10px] text-zinc-400">
                    Đã liên kết với {userEmail}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsGoogleLinked(!isGoogleLinked);
                  onToast(
                    isGoogleLinked
                      ? "Đã hủy liên kết Google."
                      : "Đã liên kết Google.",
                  );
                }}
                className={`px-3 py-1.5 text-[10px] font-medium rounded-lg border transition-colors cursor-pointer shrink-0 ${
                  isGoogleLinked
                    ? "border-white/[0.08] hover:bg-red-500/10 text-red-400 hover:border-red-500/20"
                    : "border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
                }`}
              >
                {isGoogleLinked ? "Hủy liên kết" : "Liên kết ngay"}
              </button>
            </div>

            <div className="flex items-center justify-between p-3.5 bg-[#090d14] border border-white/[0.08] rounded-lg gap-3">
              <div className="flex items-center gap-3">
                <svg className="w-4 h-4 fill-white shrink-0" viewBox="0 0 24 24">
                  <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-.96.04-2.13.64-2.82 1.45-.6.7-1.13 1.84-.99 2.94.99.08 2.16-.52 2.82-1.33z" />
                </svg>
                <div className="text-left">
                  <p className="text-xs font-semibold text-white">Apple ID</p>
                  <p className="text-[10px] text-zinc-400">
                    {isAppleLinked ? "Đã liên kết" : "Chưa liên kết"}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAppleLinked(!isAppleLinked);
                  onToast(
                    isAppleLinked
                      ? "Đã hủy liên kết Apple ID."
                      : "Đã liên kết Apple ID.",
                  );
                }}
                className={`px-3 py-1.5 text-[10px] font-medium rounded-lg border transition-colors cursor-pointer shrink-0 ${
                  isAppleLinked
                    ? "border-white/[0.08] hover:bg-red-500/10 text-red-400 hover:border-red-500/20"
                    : "border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
                }`}
              >
                {isAppleLinked ? "Hủy liên kết" : "Liên kết ngay"}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Lịch Sử Đăng Nhập & Thiết Bị */}
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-6 space-y-4 shadow-md overflow-hidden">
        <div>
          <h3 className="text-sm font-semibold text-white uppercase tracking-wider">
            Lịch Sử Đăng Nhập & Thiết Bị
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Các phiên đăng nhập đang hoạt động sử dụng tài khoản của bạn
          </p>
        </div>

        <div className="overflow-x-auto w-full border border-white/[0.08] rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#090d14]">
                <th className="p-3 sm:p-4 font-medium text-zinc-400 uppercase tracking-wider">
                  Thiết bị / Trình duyệt
                </th>
                <th className="p-3 sm:p-4 font-medium text-zinc-400 uppercase tracking-wider">
                  Địa chỉ IP
                </th>
                <th className="p-3 sm:p-4 font-medium text-zinc-400 uppercase tracking-wider">
                  Vị trí
                </th>
                <th className="p-3 sm:p-4 font-medium text-zinc-400 uppercase tracking-wider">
                  Hoạt động cuối
                </th>
                <th className="p-3 sm:p-4 font-medium text-zinc-400 uppercase tracking-wider text-right">
                  Hành động
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {sessions.map((s) => (
                <tr
                  key={s.id}
                  className="hover:bg-white/[0.03] transition-colors"
                >
                  <td className="p-3 sm:p-4 font-medium text-white flex items-center gap-2">
                    {s.icon}
                    <span>{s.device}</span>
                    {s.isCurrent && (
                      <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-medium rounded-full uppercase">
                        Hiện tại
                      </span>
                    )}
                  </td>
                  <td className="p-3 sm:p-4 text-zinc-300 tabular-nums">{s.ip}</td>
                  <td className="p-3 sm:p-4 text-zinc-300">{s.location}</td>
                  <td className="p-3 sm:p-4 text-zinc-400">{s.lastActive}</td>
                  <td className="p-3 sm:p-4 text-right">
                    {s.isCurrent ? (
                      <span className="text-zinc-500 text-[10px] font-normal italic">
                        Không thể xóa
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onRemoteLogout(s.id)}
                        className="p-1.5 hover:bg-red-500/10 text-zinc-400 hover:text-red-400 rounded-lg transition-colors cursor-pointer"
                        title="Đăng xuất thiết bị này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
