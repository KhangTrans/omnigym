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
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import { GymLoader } from "@/components/ui/gym-loader";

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

  // Evaluate password strength
  const getPasswordStrength = () => {
    if (!newPassword) return { percent: 0, text: "Empty", color: "bg-zinc-800" };
    if (newPassword.length < 6)
      return { percent: 25, text: "Weak (min 6 characters)", color: "bg-red-500" };
    if (newPassword.length < 10)
      return { percent: 65, text: "Medium", color: "bg-yellow-500" };
    return { percent: 100, text: "Very Strong", color: "bg-emerald-500" };
  };
  const passwordStrength = getPasswordStrength();

  // STEP 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");
    setSuccessMsg("");

    if (!email.trim()) {
      setErrorMsg("Please enter your email address.");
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
        throw new Error(data.message || "Unable to send OTP code. Please try again.");
      }

      setSuccessMsg(data.message || "An OTP code has been sent to your email address.");
      setResendCooldown(60);
      setStep("RESET");
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  // Resend OTP code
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
        throw new Error(data.message || "Failed to resend OTP.");
      }

      setSuccessMsg("A new OTP code has been sent to your email!");
      setResendCooldown(60);
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to resend OTP code.");
    } finally {
      setLoading(false);
    }
  };

  // STEP 2: Verify OTP & Set New Password
  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!otp.trim()) {
      setErrorMsg("Please enter the 6-digit OTP code.");
      return;
    }
    if (otp.trim().length !== 6) {
      setErrorMsg("OTP code must be exactly 6 digits.");
      return;
    }
    if (!newPassword) {
      setErrorMsg("Please enter your new password.");
      return;
    }
    if (newPassword.length < 6) {
      setErrorMsg("New password must be at least 6 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setErrorMsg("Password confirmation does not match.");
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
        throw new Error(data.message || "Failed to reset password.");
      }

      setStep("SUCCESS");
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred while resetting your password.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-md mx-auto space-y-6 animate-fade-in">
      {/* Header */}
      <div className="text-center space-y-2">
        <div className="w-12 h-12 rounded-xl bg-white/[0.05] border border-white/[0.08] flex items-center justify-center text-zinc-200 mx-auto">
          {step === "SUCCESS" ? (
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          ) : step === "RESET" ? (
            <ShieldCheck className="w-5 h-5 text-zinc-300" />
          ) : (
            <KeyRound className="w-5 h-5 text-zinc-300" />
          )}
        </div>
        <h2 className="text-2xl font-bold text-white tracking-tight">
          {step === "SUCCESS"
            ? "Password Reset Successful"
            : step === "RESET"
            ? "Set New Password"
            : "Forgot Password"}
        </h2>
        <p className="text-xs text-zinc-400 max-w-sm mx-auto leading-relaxed">
          {step === "SUCCESS"
            ? "Your OmniGym account password has been safely updated. Please sign in now."
            : step === "RESET"
            ? `Enter the 6-digit verification code sent to ${email} and your new password.`
            : "Enter your registered email address to receive a password reset verification code."}
        </p>
      </div>

      {/* Alert Error */}
      {errorMsg && (
        <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl flex items-start gap-2.5 text-xs text-red-400">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5 text-red-400" />
          <span className="leading-relaxed">{errorMsg}</span>
        </div>
      )}

      {/* Alert Success / Info */}
      {successMsg && step !== "SUCCESS" && (
        <div className="p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-start gap-2.5 text-xs text-emerald-400">
          <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
          <span className="leading-relaxed">{successMsg}</span>
        </div>
      )}

      {/* STEP 1: ENTER EMAIL */}
      {step === "EMAIL" && (
        <form onSubmit={handleRequestOtp} className="space-y-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              Email address
            </label>
            <div className="relative">
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@example.com"
                className="w-full pl-10 pr-4 py-2.5 bg-[#111622] border border-white/[0.08] focus:border-white/30 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />
              <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3" />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <GymLoader size="sm" variant="plate" />
                <span>Sending code...</span>
              </>
            ) : (
              <span>Send Verification Code</span>
            )}
          </button>
        </form>
      )}

      {/* STEP 2: ENTER OTP & NEW PASSWORD */}
      {step === "RESET" && (
        <form onSubmit={handleResetPassword} className="space-y-4">
          {/* OTP Input */}
          <div className="space-y-1.5">
            <div className="flex justify-between items-center">
              <label className="block text-xs font-medium text-zinc-300">
                Verification Code (6 digits)
              </label>
              <button
                type="button"
                onClick={() => {
                  setStep("EMAIL");
                  setErrorMsg("");
                  setSuccessMsg("");
                }}
                className="text-[11px] text-zinc-400 hover:text-white font-medium cursor-pointer transition-colors"
              >
                Use different email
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
                className="w-full pl-10 pr-4 py-2.5 bg-[#111622] border border-white/[0.08] focus:border-white/30 rounded-xl text-center text-lg tracking-[0.4em] font-mono font-bold text-white placeholder-zinc-600 focus:outline-none transition-colors"
              />
              <KeyRound className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5" />
            </div>
          </div>

          {/* New Password */}
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              New Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                required
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="Minimum 6 characters"
                className="w-full pl-10 pr-10 py-2.5 bg-[#111622] border border-white/[0.08] focus:border-white/30 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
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
                <div className="flex justify-between items-center text-[10px] font-medium">
                  <span className="text-zinc-500">Password strength:</span>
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
            <label className="block text-xs font-medium text-zinc-300">
              Confirm New Password
            </label>
            <div className="relative">
              <input
                type={showConfirmPassword ? "text" : "password"}
                required
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter new password"
                className="w-full pl-10 pr-10 py-2.5 bg-[#111622] border border-white/[0.08] focus:border-white/30 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none transition-colors"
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
              className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-zinc-200 disabled:opacity-50 disabled:hover:text-zinc-400 cursor-pointer transition-colors"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? "animate-spin" : ""}`} />
              <span>
                {resendCooldown > 0
                  ? `Resend code in ${resendCooldown}s`
                  : "Didn't receive code? Resend"}
              </span>
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 px-4 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm rounded-xl shadow-xs transition-colors flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <>
                <GymLoader size="sm" variant="plate" />
                <span>Resetting password...</span>
              </>
            ) : (
              <span>Confirm & Reset Password</span>
            )}
          </button>
        </form>
      )}

      {/* STEP 3: SUCCESS */}
      {step === "SUCCESS" && (
        <div className="space-y-6 text-center py-2">
          <div className="p-4 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-200 text-sm">
            Your new password is now active. Please sign in to continue using OmniGym.
          </div>
          <button
            type="button"
            onClick={() => router.push("/login")}
            className="w-full py-3 px-4 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-sm rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            Sign In Now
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
          <span>Back to Sign In</span>
        </Link>
      </div>
    </div>
  );
}
