"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  KeyRound,
  Mail,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle2,
  AlertCircle,
  Loader2,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";

export default function ForgotPasswordPage() {
  const router = useRouter();

  // Các bước: 'EMAIL' -> 'RESET' -> 'SUCCESS'
  const [step, setStep] = useState<"EMAIL" | "RESET" | "SUCCESS">("EMAIL");

  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  // Countdown đếm ngược gửi lại OTP
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown(resendCooldown - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  // Đánh giá độ mạnh mật khẩu
  const getPasswordStrength = () => {
    if (!newPassword) return { percent: 0, text: "Chưa nhập", color: "bg-zinc-800" };
    if (newPassword.length < 6)
      return { percent: 25, text: "Yếu (tối thiểu 6 ký tự)", color: "bg-red-500" };
    if (newPassword.length < 10)
      return { percent: 65, text: "Khá", color: "bg-yellow-500" };
    return { percent: 100, text: "Rất mạnh", color: "bg-emerald-500" };
  };
  const passwordStrength = getPasswordStrength();

  // BƯỚC 1: Gửi yêu cầu OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email.trim()) {
      setErrorMsg("Vui lòng nhập địa chỉ email.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Không thể gửi mã OTP. Vui lòng thử lại.");
      }

      setSuccessMsg(data.message || "Mã xác thực OTP đã được gửi đến email của bạn.");
      setResendCooldown(60);
      setStep("RESET");
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi kết nối tới máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  // Gửi lại mã OTP
  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setErrorMsg("");
    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email.trim() }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gửi lại OTP thất bại.");
      }

      setSuccessMsg("Mã OTP mới đã được gửi lại vào email của bạn!");
      setResendCooldown(60);
    } catch (err: any) {
      setErrorMsg(err.message || "Không thể gửi lại mã OTP.");
    } finally {
      setLoading(false);
    }
  };

  // BƯỚC 2: Xác thực OTP & Đặt mật khẩu mới
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!otp.trim()) {
      setErrorMsg("Vui lòng nhập mã OTP 6 chữ số.");
      return;
    }
    if (otp.trim().length !== 6) {
      setErrorMsg("Mã OTP phải gồm đúng 6 chữ số.");
      return;
    }
    if (!newPassword) {
      setErrorMsg("Vui lòng nhập mật khẩu mới.");
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg("Mật khẩu mới phải có ít nhất 6 ký tự.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Mật khẩu xác nhận không trùng khớp.");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim(),
          otp: otp.trim(),
          newPassword,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Đặt lại mật khẩu thất bại.");
      }

      setStep("SUCCESS");
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi khi đặt lại mật khẩu.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-500/20 to-cyan-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 mx-auto shadow-lg shadow-emerald-500/10">
          {step === "SUCCESS" ? (
            <CheckCircle2 className="w-6 h-6 text-emerald-400" />
          ) : step === "RESET" ? (
            <ShieldCheck className="w-6 h-6 text-emerald-400" />
          ) : (
            <KeyRound className="w-6 h-6 text-emerald-400" />
          )}
        </div>
        <h2 className="text-2xl font-extrabold text-white tracking-tight">
          {step === "SUCCESS"
            ? "Đổi mật khẩu thành công!"
            : step === "RESET"
            ? "Đặt lại mật khẩu mới"
            : "Quên mật khẩu?"}
        </h2>
        <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
          {step === "SUCCESS"
            ? "Mật khẩu tài khoản OmniGym của bạn đã được cập nhật an toàn. Hãy đăng nhập ngay."
            : step === "RESET"
            ? `Nhập mã xác thực 6 số gửi tới ${email} cùng mật khẩu mới của bạn.`
            : "Nhập địa chỉ email đăng ký để nhận mã OTP xác thực đặt lại mật khẩu."}
        </p>
      </div>

      {/* Alert Error */}
      {errorMsg && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/30 rounded-xl flex items-start gap-2.5 text-xs text-red-400 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
          <span className="leading-relaxed">{errorMsg}</span>
        </div>
      )}

      {/* Alert Success / Info */}
      {successMsg && step !== "SUCCESS" && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/30 rounded-xl flex items-start gap-2.5 text-xs text-emerald-400 animate-fade-in">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          <span className="leading-relaxed">{successMsg}</span>
        </div>
      )}

      {/* STEP 1: FORM NHẬP EMAIL */}
      {step === "EMAIL" && (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-300">
              Địa chỉ Email
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
              />
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang gửi mã OTP...</span>
              </>
            ) : (
              <span>Gửi mã xác thực OTP</span>
            )}
          </button>
        </form>
      )}

      {/* STEP 2: FORM NHẬP OTP & ĐẶT MẬT KHẨU MỚI */}
      {step === "RESET" && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          {/* OTP Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-semibold text-zinc-300">
                Mã xác thực OTP (6 chữ số)
              </label>
              <button
                type="button"
                onClick={() => {
                  setStep("EMAIL");
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-medium cursor-pointer"
              >
                Đổi email khác
              </button>
            </div>
            <div className="relative">
              <input
                type="text"
                required
                maxLength={6}
                value={otp}
                onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                placeholder="123456"
                className="w-full pl-10 pr-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-center text-lg tracking-[0.4em] font-mono font-bold text-emerald-400 placeholder-zinc-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
              />
              <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-300">
              Mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự"
                className="w-full pl-10 pr-10 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
              />
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3.5 top-3 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>

            {/* Password Strength Meter */}
            {newPassword && (
              <div className="space-y-1 pt-1">
                <div className="flex justify-between items-center text-[10px] font-bold">
                  <span className="text-zinc-500">Độ mạnh mật khẩu:</span>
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
                <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                  <div
                    className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                    style={{ width: `${passwordStrength.percent}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Confirm Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-semibold text-zinc-300">
              Xác nhận mật khẩu mới
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu mới"
                className="w-full pl-10 pr-10 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50 transition-all"
              />
              <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
              <button
                type="button"
                onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                className="absolute right-3.5 top-3 text-zinc-500 hover:text-zinc-300 transition-colors"
              >
                {showConfirmPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          {/* Resend OTP button */}
          <div className="text-center pt-1">
            <button
              type="button"
              disabled={resendCooldown > 0 || loading}
              onClick={handleResendOtp}
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-emerald-400 disabled:opacity-50 disabled:hover:text-zinc-400 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>
                {resendCooldown > 0
                  ? `Gửi lại mã sau ${resendCooldown}s`
                  : "Chưa nhận được mã? Gửi lại"}
              </span>
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Đang đặt lại mật khẩu...</span>
              </>
            ) : (
              <span>Xác nhận & Đổi mật khẩu</span>
            )}
          </button>
        </form>
      )}

      {/* STEP 3: SUCCESS */}
      {step === "SUCCESS" && (
        <div className="space-y-6 text-center py-2">
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-sm">
            Mật khẩu mới đã được kích hoạt. Hãy đăng nhập lại để tiếp tục trải nghiệm OmniGym.
          </div>
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full py-3 px-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-bold text-sm rounded-xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
          >
            Đăng nhập ngay
          </button>
        </div>
      )}

      {/* Back to Login Footer */}
      <div className="pt-2 text-center">
        <Link
          href="/login"
          className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-colors"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại trang Đăng nhập</span>
        </Link>
      </div>
    </div>
  );
}
