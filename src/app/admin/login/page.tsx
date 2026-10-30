"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Eye,
  EyeOff,
  AlertCircle,
  Loader2,
  ShieldCheck,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  Building2,
  Dumbbell,
} from "lucide-react";
import { useAuth, getRedirectPathByRole } from "../../AuthProvider";

export default function AdminLoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isSignedIn, user, loading: authLoading } = useAuth();
  const router = useRouter();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Automatically redirect if internal staff is already authenticated
  useEffect(() => {
    if (!authLoading && isSignedIn && user) {
      const role = (user.role || "").toUpperCase();
      const roles = (user.roles || []).map((r) => r.toUpperCase());
      const allRoles = Array.from(new Set([role, ...roles]));

      const isInternal =
        allRoles.includes("ADMIN") ||
        allRoles.includes("SYSTEM_ADMIN") ||
        allRoles.includes("MANAGER") ||
        allRoles.includes("STAFF") ||
        allRoles.includes("TRAINER");

      if (isInternal) {
        const defaultPath = getRedirectPathByRole(user);
        router.push(defaultPath);
      }
    }
  }, [authLoading, isSignedIn, user, router]);

  const handleAdminLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim() || !password) {
      setErrorMsg("Please enter both your Email / Staff Code and password.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: identifier.trim(),
          password,
          portal: "INTERNAL",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message ||
            "Authentication failed. Please verify your credentials or contact system administration."
        );
      }

      // Persist session and tokens
      login(data.user, data.accessToken, data.refreshToken);

      // Intelligent role-based redirection
      const targetPath = getRedirectPathByRole(data.user);
      router.push(targetPath);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(
        err.message || "Unable to connect to the authentication server. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const isCustomerError =
    errorMsg.toLowerCase().includes("member") ||
    errorMsg.toLowerCase().includes("customer") ||
    errorMsg.toLowerCase().includes("hội viên") ||
    errorMsg.toLowerCase().includes("khách hàng");

  return (
    <div className="min-h-screen relative flex items-center justify-center bg-[#07090e] text-zinc-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-300 p-4 sm:p-6 overflow-hidden">
      {/* Background Decor Gradients */}
      <div className="fixed inset-0 pointer-events-none z-0">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-gradient-to-b from-emerald-500/10 via-cyan-500/5 to-transparent blur-[120px]" />
        <div className="absolute bottom-0 right-0 w-[450px] h-[450px] bg-teal-500/10 rounded-full blur-[140px]" />
        <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_40%,#000_70%,transparent_100%)] opacity-40" />
      </div>

      <div className="w-full max-w-md relative z-10 space-y-6">
        {/* Brand & Badge Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-gradient-to-br from-[#121824] to-[#0b0e14] border border-emerald-500/30 shadow-xl shadow-emerald-500/10 p-2.5 mx-auto">
            <img
              src="/logo.png"
              alt="OmniGym Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 tracking-wide uppercase">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Operations & Management Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
              Internal Gateway
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto">
              Dedicated portal for Personal Trainers, Reception Staff, Branch Managers & System Administrators
            </p>
          </div>
        </div>

        {/* Login Card */}
        <div className="p-6 sm:p-8 rounded-2xl bg-[#0c1017]/90 border border-white/[0.08] backdrop-blur-xl shadow-2xl shadow-black/80 space-y-5">
          {/* Error Message Alert */}
          {errorMsg && (
            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 animate-in fade-in duration-200 ${
                isCustomerError
                  ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                  : "bg-red-500/10 border-red-500/30 text-red-300"
              }`}
            >
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="space-y-2 flex-1">
                <span>{errorMsg}</span>
                {isCustomerError && (
                  <div>
                    <Link
                      href="/login"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                    >
                      <span>Switch to Member Portal</span>
                      <ArrowRight className="w-3 h-3" />
                    </Link>
                  </div>
                )}
              </div>
            </div>
          )}

          <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
            {/* Account Identifier Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
                <span>Email or Staff / Manager Code</span>
                <span className="text-[10px] text-zinc-500 font-mono">
                  e.g. ST-001 or admin@omnigym.vn
                </span>
              </label>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter email or staff code..."
                  className="w-full h-11 pl-10 pr-4 bg-[#121620] border border-white/[0.08] focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 transition-all outline-none"
                />
                <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
                <span>Password</span>
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-zinc-400 hover:text-emerald-400 transition-colors"
                >
                  Forgot password?
                </Link>
              </label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 pl-10 pr-10 bg-[#121620] border border-white/[0.08] focus:border-emerald-500/60 focus:ring-1 focus:ring-emerald-500/40 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 transition-all outline-none"
                />
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Security Notice */}
            <div className="p-3 rounded-xl bg-white/[0.03] border border-white/[0.05] text-[11px] text-zinc-400 flex items-start gap-2">
              <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                All portal access attempts are encrypted, authenticated, and continuously audited.
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.99] text-zinc-950 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-lg shadow-emerald-500/20 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Authenticating credentials...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Sign In to Operations Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>
        </div>

        {/* Footer Navigation Link */}
        <div className="text-center pt-2">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition-colors group px-4 py-2 rounded-xl hover:bg-white/[0.04]"
          >
            <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
            <span>Are you a Gym Member?</span>
            <span className="text-emerald-400 font-semibold group-hover:underline underline-offset-4">
              Sign In via Member Portal ➔
            </span>
          </Link>
        </div>
      </div>
    </div>
  );
}
