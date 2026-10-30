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
  UserCheck,
  Shield,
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
    <div className="min-h-screen relative flex flex-col justify-between bg-[#07090e] text-zinc-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-300 overflow-x-hidden">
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
            className="object-cover object-center filter brightness-[0.32] contrast-[1.15] saturate-[1.1] animate-ken-burns select-none"
          />
        </div>

        {/* Cinematic dark gradients to guarantee optimal legibility & contrast */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-[#07090e]/80 to-[#07090e]/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090e]/90 via-transparent to-[#07090e]/90" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,transparent_0%,rgba(7,9,14,0.65)_60%,rgba(7,9,14,0.95)_100%)]" />

        {/* Ambient neon emerald & teal glow pulses */}
        <div className="absolute -top-32 -left-32 w-[600px] h-[600px] bg-emerald-500/15 rounded-full blur-[160px] animate-glow-pulse" />
        <div className="absolute -bottom-32 -right-32 w-[550px] h-[550px] bg-teal-500/12 rounded-full blur-[150px] animate-glow-pulse [animation-delay:4s]" />

        {/* Subtle high-tech dot matrix pattern */}
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff0a_1px,transparent_1px)] [background-size:28px_28px] opacity-40" />
      </div>

      {/* =========================================================================
          TOP NAVIGATION BAR
          ========================================================================= */}
      <header className="relative z-10 w-full px-6 py-4 sm:px-10 sm:py-6 flex items-center justify-between">
        {/* Brand identity */}
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center bg-black/60 border border-emerald-500/30 shadow-lg shadow-emerald-500/10 shrink-0 p-1.5 backdrop-blur-md">
            <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <span className="font-extrabold text-base sm:text-lg text-white tracking-wider flex items-center gap-1.5">
              OMNIGYM
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400" />
            </span>
            <p className="text-[10px] sm:text-[11px] text-zinc-400 font-mono tracking-tight">
              OPERATIONS GATEWAY
            </p>
          </div>
        </div>

        {/* Live System Status & Switcher */}
        <div className="flex items-center gap-3">
          <div className="hidden sm:inline-flex items-center gap-2 px-3 py-1 rounded-full bg-black/40 border border-white/[0.08] text-zinc-300 text-xs font-mono backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <span>All Systems Operational</span>
          </div>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] hover:bg-emerald-500/10 border border-white/[0.08] hover:border-emerald-500/30 text-xs font-medium text-zinc-300 hover:text-emerald-300 transition-all backdrop-blur-md"
          >
            <span>Member Portal</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      {/* =========================================================================
          CENTER LOGIN CARD
          ========================================================================= */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 py-8 sm:px-6">
        <div className="w-full max-w-[460px] space-y-6">
          {/* Main Card Container */}
          <div className="relative rounded-2xl bg-[#0c1017]/85 border border-white/[0.08] backdrop-blur-2xl shadow-[0_20px_60px_-15px_rgba(0,0,0,0.85),0_0_35px_-10px_rgba(16,185,129,0.12)] p-6 sm:p-8 space-y-6 overflow-hidden">
            {/* Top Emerald Hairline Shimmer */}
            <div className="absolute top-0 inset-x-8 h-[1px] bg-gradient-to-r from-transparent via-emerald-400/50 to-transparent" />

            {/* Header within Card */}
            <div className="text-center space-y-2.5">
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/25 tracking-wide uppercase">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Internal Gateway</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
                Operations Sign In
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 max-w-sm mx-auto leading-relaxed">
                Authorized access for Personal Trainers, Staff, Branch Managers & Administrators.
              </p>

              {/* Authorized Roles Preview Grid */}
              <div className="grid grid-cols-4 gap-1.5 pt-2">
                <div className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center">
                  <Dumbbell className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
                  <span className="text-[10px] text-zinc-400 font-medium block">Trainer</span>
                </div>
                <div className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center">
                  <UserCheck className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
                  <span className="text-[10px] text-zinc-400 font-medium block">Staff</span>
                </div>
                <div className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center">
                  <Building2 className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
                  <span className="text-[10px] text-zinc-400 font-medium block">Manager</span>
                </div>
                <div className="p-2 rounded-lg bg-white/[0.02] border border-white/[0.04] text-center">
                  <Shield className="w-3.5 h-3.5 text-emerald-400 mx-auto mb-1" />
                  <span className="text-[10px] text-zinc-400 font-medium block">Admin</span>
                </div>
              </div>
            </div>

            {/* Error Message Alert */}
            {errorMsg && (
              <div
                className={`p-3.5 rounded-xl border text-xs leading-relaxed flex items-start gap-2.5 animate-in fade-in duration-200 ${
                  isCustomerError
                    ? "bg-amber-500/10 border-amber-500/30 text-amber-300"
                    : "bg-rose-500/10 border-rose-500/30 text-rose-300"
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

            {/* Form */}
            <form onSubmit={handleAdminLoginSubmit} className="space-y-4">
              {/* Account Identifier Input */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
                  <span>Email or Staff / Manager Code</span>
                  <span className="text-[10px] text-zinc-500 font-mono">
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
                    className="w-full h-11 sm:h-12 pl-10 pr-4 bg-[#111622]/90 border border-white/[0.08] focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 transition-all outline-none"
                  />
                  <User className="w-4 h-4 text-zinc-500 group-focus-within:text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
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
                <div className="relative group">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full h-11 sm:h-12 pl-10 pr-10 bg-[#111622]/90 border border-white/[0.08] focus:border-emerald-500/70 focus:ring-2 focus:ring-emerald-500/20 rounded-xl text-xs sm:text-sm text-white placeholder-zinc-500 transition-all outline-none"
                  />
                  <Lock className="w-4 h-4 text-zinc-500 group-focus-within:text-emerald-400 absolute left-3.5 top-1/2 -translate-y-1/2 transition-colors" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 transition-colors cursor-pointer"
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

              {/* Security Statement Notice */}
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
                className="w-full h-11 sm:h-12 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] text-zinc-950 font-bold text-xs sm:text-sm rounded-xl flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-[0_0_25px_rgba(16,185,129,0.3)] disabled:opacity-50 disabled:cursor-not-allowed"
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

          {/* Member Switcher Card */}
          <div className="text-center">
            <Link
              href="/login"
              className="inline-flex items-center gap-2 text-xs text-zinc-400 hover:text-white transition-colors group px-4 py-2.5 rounded-xl bg-black/30 hover:bg-white/[0.04] border border-white/[0.06] backdrop-blur-md"
            >
              <Dumbbell className="w-3.5 h-3.5 text-emerald-400" />
              <span>Are you a Gym Member?</span>
              <span className="text-emerald-400 font-semibold group-hover:underline underline-offset-4">
                Sign In via Member Portal ➔
              </span>
            </Link>
          </div>
        </div>
      </main>

      {/* =========================================================================
          FOOTER
          ========================================================================= */}
      <footer className="relative z-10 w-full py-4 text-center text-[11px] text-zinc-500 font-mono">
        OmniGym Operations Platform · Zero-Trust Security Protocol
      </footer>
    </div>
  );
}
