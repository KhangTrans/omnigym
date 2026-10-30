"use client";

import React, { useState, useEffect } from "react";
import Image from "next/image";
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
      {/* =========================================================================
          CINEMATIC GYM BACKGROUND WITH MOTION ANIMATION
          ========================================================================= */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        {/* Animated Gym Image (Ken Burns slow zoom & pan effect) */}
        <div className="absolute inset-[-5%] w-[110%] h-[110%]">
          <Image
            src="/gym_auth_bg.png"
            alt="OmniGym Athletic Arena"
            fill
            sizes="100vw"
            priority
            className="object-cover object-center filter brightness-[0.52] contrast-[1.12] saturate-[1.15] animate-ken-burns select-none"
          />
        </div>

        {/* Soft atmospheric gradient overlays - transparent to let gym motion shine */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/65" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-transparent to-black/60" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_20%,rgba(0,0,0,0.75)_85%)]" />

        {/* Ambient neon emerald & teal glow pulses */}
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-emerald-500/15 rounded-full blur-[160px] animate-glow-pulse" />
        <div className="absolute -bottom-32 -right-32 w-[550px] h-[550px] bg-teal-500/12 rounded-full blur-[150px] animate-glow-pulse [animation-delay:4s]" />

        {/* Subtle high-tech dot matrix pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0c_1px,transparent_1px)] [background-size:28px_28px] opacity-40" />
      </div>

      {/* =========================================================================
          CENTER CONTENT (TRANSPARENT GLASS CARD)
          ========================================================================= */}
      <div className="w-full max-w-[440px] relative z-10 space-y-6 my-auto">
        {/* Brand & Badge Header */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-black/40 backdrop-blur-xl border border-emerald-500/30 shadow-xl shadow-emerald-500/15 p-2.5 mx-auto">
            <img
              src="/logo.png"
              alt="OmniGym Logo"
              className="w-full h-full object-contain"
            />
          </div>

          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 tracking-wide uppercase backdrop-blur-md">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Operations & Management Portal</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-md">
              Internal Gateway
            </h1>
            <p className="text-xs sm:text-sm text-zinc-300/90 max-w-sm mx-auto leading-relaxed drop-shadow-xs">
              Dedicated portal for Personal Trainers, Reception Staff, Branch Managers & System Administrators
            </p>
          </div>
        </div>

        {/* Transparent Glassmorphism Card */}
        <div className="relative rounded-2xl bg-black/35 border border-white/[0.12] backdrop-blur-xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85),0_0_35px_-10px_rgba(16,185,129,0.12)] p-6 sm:p-8 space-y-5 overflow-hidden">
          {/* Top Emerald Hairline Shimmer */}
          <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

          {/* Error Message Alert */}
          {errorMsg && (
            <div
              className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 animate-in fade-in duration-200 backdrop-blur-md ${
                isCustomerError
                  ? "bg-amber-500/15 border-amber-500/30 text-amber-200"
                  : "bg-rose-500/15 border-rose-500/30 text-rose-200"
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

          {/* Login Form */}
          <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
            {/* Account Identifier Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-200 flex items-center justify-between">
                <span>Email or Staff / Manager Code</span>
                <span className="text-[10px] text-zinc-400 font-mono">
                  e.g. ST-001 or admin@omnigym.vn
                </span>
              </label>
              <div className="relative group">
                <input
                  type="text"
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="Enter email or staff code..."
                  className="w-full h-11 sm:h-12 pl-10 pr-4 bg-black/40 border border-white/[0.12] hover:border-white/[0.2] focus:border-emerald-500/80 focus:bg-black/60 focus:ring-2 focus:ring-emerald-500/25 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-400 transition-all outline-none backdrop-blur-sm"
                />
                <User className="w-4 h-4 text-zinc-400 group-focus-within:text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
              </div>
            </div>

            {/* Password Input */}
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-zinc-200 flex items-center justify-between">
                <span>Password</span>
                <Link
                  href="/forgot-password"
                  className="text-[11px] text-zinc-400 hover:text-emerald-400 transition-colors"
                >
                  Forgot password?
                </Link>
              </label>
              <div className="relative group">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full h-11 sm:h-12 pl-10 pr-10 bg-black/40 border border-white/[0.12] hover:border-white/[0.2] focus:border-emerald-500/80 focus:bg-black/60 focus:ring-2 focus:ring-emerald-500/25 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-400 transition-all outline-none backdrop-blur-sm"
                />
                <Lock className="w-4 h-4 text-zinc-400 group-focus-within:text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white transition-colors cursor-pointer"
                  aria-label={showPassword ? "Hide password" : "Show password"}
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
            <div className="p-3 rounded-xl bg-black/30 border border-white/[0.08] text-[11px] text-zinc-300 flex items-start gap-2 backdrop-blur-sm">
              <Building2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
              <span>
                All portal access attempts are encrypted, authenticated, and continuously audited.
              </span>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className="w-full h-11 sm:h-12 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-zinc-950 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-[0_0_25px_rgba(16,185,129,0.35)] disabled:opacity-50 disabled:cursor-not-allowed"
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

        {/* Footer Navigation Link (Member Portal Switcher) */}
        <div className="text-center">
          <Link
            href="/login"
            className="inline-flex items-center gap-2 text-xs text-zinc-300 hover:text-white transition-all group px-4 py-2.5 rounded-xl bg-black/40 hover:bg-black/60 border border-white/[0.1] backdrop-blur-md shadow-lg"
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
