"use client";

import React from "react";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle2,
  Check,
  Camera,
  UploadCloud,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

interface PersonalInfoSectionProps {
  fullName: string;
  setFullName: (val: string) => void;
  email: string;
  setEmail: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  password: string;
  setPassword: (val: string) => void;
  showPassword: boolean;
  setShowPassword: (val: boolean) => void;
  avatarUrl: string;
  isUploadingAvatar: boolean;
  avatarInputRef: React.RefObject<HTMLInputElement | null>;
  onAvatarFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  isEmailVerified: boolean;
  setIsEmailVerified: (val: boolean) => void;
  isOtpSent: boolean;
  setIsOtpSent: (val: boolean) => void;
  otp: string[];
  setOtp: (val: string[]) => void;
  otpLoading: boolean;
  resendCooldown: number;
  onSendOtp: () => void;
  onVerifyOtp: () => void;
  onOtpChange: (index: number, val: string) => void;
  onKeyDown: (index: number, e: React.KeyboardEvent<HTMLInputElement>) => void;
  onPaste: (e: React.ClipboardEvent<HTMLInputElement>) => void;
  loading: boolean;
}

export function PersonalInfoSection({
  fullName,
  setFullName,
  email,
  setEmail,
  phone,
  setPhone,
  password,
  setPassword,
  showPassword,
  setShowPassword,
  avatarUrl,
  isUploadingAvatar,
  avatarInputRef,
  onAvatarFile,
  isEmailVerified,
  setIsEmailVerified,
  isOtpSent,
  setIsOtpSent,
  otp,
  setOtp,
  otpLoading,
  resendCooldown,
  onSendOtp,
  onVerifyOtp,
  onOtpChange,
  onKeyDown,
  onPaste,
  loading,
}: PersonalInfoSectionProps) {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">

      <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
        <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
          <User className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white">
            1. Thông tin cá nhân & Tài khoản
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Thông tin dùng để định danh và đăng nhập sau khi hồ sơ được duyệt
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-5">
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Họ và tên đầy đủ <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Nguyễn Văn Huấn"
              className="w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-zinc-300">
              Địa chỉ Email <span className="text-red-400">*</span>
            </label>
            {isEmailVerified && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> Đã xác thực OTP
              </span>
            )}
          </div>

          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
              <input
                type="email"
                required
                value={email}
                disabled={isEmailVerified || loading}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (isOtpSent || isEmailVerified) {
                    setIsOtpSent(false);
                    setIsEmailVerified(false);
                    setOtp(["", "", "", "", "", ""]);
                  }
                }}
                placeholder="huan.nguyen@example.com"
                className={`w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none transition ${
                  isEmailVerified
                    ? "border-emerald-500/50 bg-emerald-950/20 text-emerald-200"
                    : "border-zinc-700/60 focus:border-emerald-500"
                }`}
              />
            </div>

            {!isEmailVerified ? (
              <button
                type="button"
                onClick={onSendOtp}
                disabled={otpLoading || (isOtpSent && resendCooldown > 0)}
                className="px-4 py-2.5 shrink-0 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:cursor-not-allowed"
              >
                {otpLoading && !isOtpSent ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Đang gửi...</span>
                  </>
                ) : isOtpSent ? (
                  <span>
                    Gửi lại {resendCooldown > 0 ? `(${resendCooldown}s)` : ""}
                  </span>
                ) : (
                  <span>Nhận mã OTP</span>
                )}
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsEmailVerified(false);
                  setIsOtpSent(false);
                  setOtp(["", "", "", "", "", ""]);
                }}
                className="px-3.5 py-2.5 shrink-0 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-xl transition cursor-pointer"
              >
                Đổi email
              </button>
            )}
          </div>

          <span className="text-[11px] text-zinc-500 mt-1 block">
            Email nhận thông báo kết quả xét duyệt và dùng để đăng nhập vào hệ
            thống
          </span>

          {/* Khối nhập mã OTP 6 số */}
          {isOtpSent && !isEmailVerified && (
            <div className="mt-3 p-3.5 sm:p-4 rounded-xl bg-[#0c101d] border border-emerald-500/30 space-y-3 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Xác thực OTP</span>
                </div>
                <span className="text-[11px] text-zinc-400">
                  Đã gửi mã 6 chữ số tới{" "}
                  <span className="text-emerald-400 font-medium">{email}</span>
                </span>
              </div>

              <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                <div className="flex gap-1.5 sm:gap-2">
                  {otp.map((digit, idx) => (
                    <input
                      key={idx}
                      id={`trainer-otp-${idx}`}
                      type="text"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => onOtpChange(idx, e.target.value)}
                      onKeyDown={(e) => onKeyDown(idx, e)}
                      onPaste={onPaste}
                      className="w-10 h-12 sm:w-11 sm:h-13 bg-zinc-900 border border-zinc-750 focus:border-emerald-500 rounded-xl text-center text-lg sm:text-xl font-bold text-white focus:outline-none transition-all"
                      disabled={otpLoading}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onVerifyOtp}
                  disabled={otpLoading || otp.join("").length !== 6}
                  className="px-4 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  {otpLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  Xác Thực & Hoàn Tất
                </button>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-zinc-800">
                <span className="text-zinc-500 text-[11px]">
                  Chưa nhận được mã?{" "}
                  {resendCooldown > 0 ? (
                    <span className="text-zinc-400">
                      Gửi lại sau {resendCooldown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={onSendOtp}
                      disabled={otpLoading}
                      className="text-emerald-400 hover:underline font-bold cursor-pointer"
                    >
                      Gửi lại ngay
                    </button>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Số điện thoại liên lạc <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0987654321"
              className="w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Mật khẩu khởi tạo <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Tối thiểu 6 ký tự"
              className="w-full pl-10 pr-10 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3.5 top-3.5 sm:top-3 text-zinc-500 hover:text-zinc-300 cursor-pointer"
            >
              {showPassword ? (
                <EyeOff className="w-4 h-4" />
              ) : (
                <Eye className="w-4 h-4" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Ảnh chân dung gương mặt */}
      <div className="pt-4 border-t border-zinc-800/80">
        <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
          Ảnh chân dung / Gương mặt ứng viên <span className="text-red-400">*</span>
        </label>

        <input
          type="file"
          ref={avatarInputRef}
          accept="image/*"
          className="hidden"
          onChange={onAvatarFile}
        />

        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 bg-zinc-950/40 p-3.5 sm:p-4 rounded-xl border border-zinc-800">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-zinc-900 border border-zinc-750 flex items-center justify-center overflow-hidden shrink-0 relative group">
            {isUploadingAvatar ? (
              <div className="flex flex-col items-center gap-1.5 text-emerald-400">
                <Loader2 className="w-6 h-6 animate-spin" />
                <span className="text-[10px] font-semibold">
                  Đang upload...
                </span>
              </div>
            ) : avatarUrl ? (
              <>
                <img
                  src={avatarUrl}
                  alt="Portrait"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                  <button
                    type="button"
                    onClick={() => avatarInputRef.current?.click()}
                    className="p-1.5 bg-zinc-800 text-white rounded-full hover:bg-zinc-700 cursor-pointer"
                    title="Thay đổi ảnh"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>
              </>
            ) : (
              <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-zinc-600" />
            )}
          </div>

          <div className="flex-1 w-full text-center sm:text-left">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={() => avatarInputRef.current?.click()}
                className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4 shrink-0" />
                {avatarUrl ? "Thay đổi ảnh chân dung" : "Tải ảnh từ thiết bị"}
              </button>
              {avatarUrl && (
                <span className="text-xs text-emerald-400 flex items-center justify-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 w-fit mx-auto sm:mx-0">
                  <Check className="w-3.5 h-3.5 shrink-0" /> Đã tải lên
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 leading-normal">
              Ảnh chụp trực diện, rõ nét gương mặt, phông nền sáng (JPG, PNG,
              WEBP, tối đa 5 MB).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
