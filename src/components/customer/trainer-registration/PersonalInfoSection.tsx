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
import { GymLoader } from "@/components/ui/gym-loader";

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
    <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-6">
      <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-white/[0.08]">
        <div className="w-9 h-9 shrink-0 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
          <User className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight">
            1. Personal Information & Account
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Details used for identification and login credentials once approved
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-5">
        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Full Legal Name <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="e.g. Alex Nguyen"
              className="w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-zinc-300">
              Email Address <span className="text-red-400">*</span>
            </label>
            {isEmailVerified && (
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" /> OTP Verified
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
                onKeyDown={(e) => {
                  // Prevent the parent form from submitting while the email is being entered.
                  // The registration request must only run from Step 4.
                  if (e.key === "Enter") {
                    e.preventDefault();
                  }
                }}
                placeholder="alex.nguyen@example.com"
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
                className="px-4 py-2.5 shrink-0 bg-emerald-600 hover:bg-emerald-500 disabled:opacity-40 disabled:pointer-events-none text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm"
              >
                {otpLoading && !isOtpSent ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Sending...</span>
                  </>
                ) : isOtpSent ? (
                  <span>
                    Resend {resendCooldown > 0 ? `(${resendCooldown}s)` : ""}
                  </span>
                ) : (
                  <span>Get OTP Code</span>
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
                Change Email
              </button>
            )}
          </div>

          <span className="text-[11px] text-zinc-500 mt-1 block">
            Used for application status updates and system login
          </span>

          {/* 6-digit OTP code block */}
          {isOtpSent && !isEmailVerified && (
            <div className="mt-3 p-3.5 sm:p-4 rounded-xl bg-[#090d14] border border-white/[0.08] space-y-3 animate-in fade-in">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                <div className="flex items-center gap-1.5 font-medium text-white">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>OTP Verification</span>
                </div>
                <span className="text-[11px] text-zinc-400">
                  Enter 6-digit code sent to{" "}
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
                      className="w-10 h-12 sm:w-11 sm:h-12 bg-[#111622] border border-white/[0.08] focus:border-white/25 rounded-lg text-center text-lg sm:text-xl font-bold text-white focus:outline-none transition-all tabular-nums font-mono"
                      disabled={otpLoading}
                    />
                  ))}
                </div>

                <button
                  type="button"
                  onClick={onVerifyOtp}
                  disabled={otpLoading || otp.join("").length !== 6}
                  className="px-4 py-2.5 bg-zinc-100 hover:bg-white disabled:opacity-40 text-zinc-950 font-semibold text-xs rounded-lg shadow-xs transition flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  {otpLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  Verify & Confirm
                </button>
              </div>

              <div className="flex items-center justify-between text-xs pt-2 border-t border-white/[0.06]">
                <span className="text-zinc-500 text-[11px]">
                  Didn&apos;t receive code?{" "}
                  {resendCooldown > 0 ? (
                    <span className="text-zinc-400 tabular-nums">
                      Resend in {resendCooldown}s
                    </span>
                  ) : (
                    <button
                      type="button"
                      onClick={onSendOtp}
                      disabled={otpLoading}
                      className="text-emerald-400 hover:underline font-bold cursor-pointer"
                    >
                      Resend now
                    </button>
                  )}
                </span>
              </div>
            </div>
          )}
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Contact Phone Number <span className="text-red-400">*</span>
          </label>
          {(() => {
            const trimmedPhone = phone.trim();
            const isPhoneInvalid =
              trimmedPhone.length > 0 &&
              !/^(0|\+84)[35789][0-9]{8}$/.test(trimmedPhone);
            return (
              <>
                <div className="relative">
                  <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0987654321"
                    className={`w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none transition ${
                      isPhoneInvalid
                        ? "border-red-500/70 focus:border-red-500"
                        : "border-zinc-700/60 focus:border-emerald-500"
                    }`}
                  />
                </div>
                {isPhoneInvalid && (
                  <p className="mt-1.5 text-[11px] text-red-400">
                    Invalid phone number (e.g. 0912345678 or +84912345678).
                  </p>
                )}
              </>
            );
          })()}
        </div>

        <div>
          <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
            Account Password <span className="text-red-400">*</span>
          </label>
          <div className="relative">
            <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters"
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

      {/* Portrait photo */}
      <div className="pt-4 border-t border-white/[0.08]">
        <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
          Portrait / Headshot Photo <span className="text-red-400">*</span>
        </label>

        <input
          type="file"
          ref={avatarInputRef}
          accept="image/*"
          className="hidden"
          onChange={onAvatarFile}
        />

        <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 bg-[#090d14] p-3.5 sm:p-4 rounded-xl border border-white/[0.08]">
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl bg-[#111622] border border-white/[0.08] flex items-center justify-center overflow-hidden shrink-0 relative group">
            {isUploadingAvatar ? (
              <div className="flex flex-col items-center gap-1.5 text-emerald-400">
                <GymLoader size="sm" variant="plate" />
                <span className="text-[10px] font-semibold">
                  Uploading...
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
                    className="p-1.5 bg-[#111622] text-white rounded-full hover:bg-white/[0.1] cursor-pointer"
                    title="Change photo"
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
                className="w-full sm:w-auto px-4 py-2 rounded-lg bg-[#111622] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white text-xs font-medium flex items-center justify-center gap-2 transition disabled:opacity-50 cursor-pointer"
              >
                <UploadCloud className="w-4 h-4 shrink-0" />
                {avatarUrl ? "Change Portrait Photo" : "Upload From Device"}
              </button>
              {avatarUrl && (
                <span className="text-xs text-emerald-400 flex items-center justify-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 w-fit mx-auto sm:mx-0">
                  <Check className="w-3.5 h-3.5 shrink-0" /> Uploaded
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-500 leading-normal">
              Direct front-facing photo, clear face visibility, neutral background (JPG, PNG, WEBP, max 5 MB).
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}