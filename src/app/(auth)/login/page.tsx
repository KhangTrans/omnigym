"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, AlertCircle, Loader2, Dumbbell, Mail, Lock, Sparkles, ArrowRight } from "lucide-react";
import { useAuth, getRedirectPathByRole } from "../../AuthProvider";

function isSafeRedirect(url: string | null): boolean {
  if (!url || typeof url !== "string") return false;
  // Must be an internal relative path starting with a single '/' and not protocol-relative
  return url.startsWith("/") && !url.startsWith("//") && !url.startsWith("/\\");
}

export default function LoginPage() {
  const [showPassword, setShowPassword] = useState(false);
  const { login, isSignedIn, user, loading: authLoading } = useAuth();
  const router = useRouter();
  const tokenClientRef = useRef<any>(null);
  const gsiInitializedRef = useRef<boolean>(false);

  useEffect(() => {
    if (!authLoading && isSignedIn && user) {
      const defaultPath = getRedirectPathByRole(user);
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const redirectUrl = params.get("redirect");
        if (defaultPath === "/" && redirectUrl && isSafeRedirect(redirectUrl)) {
          router.push(redirectUrl);
          return;
        }
      }
      router.push(defaultPath);
    }
  }, [authLoading, isSignedIn, user, router]);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("session_expired") === "true") {
        setErrorMsg("Your session has expired. Please sign in again to continue.");
      }
    }
  }, []);

  // Handle Google Token authentication
  const handleGoogleAuthToken = async (idOrAccessToken: string) => {
    if (!idOrAccessToken) return;

    setGoogleLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/auth/google", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ idToken: idOrAccessToken }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Google sign-in failed.");
      }

      // Save user login info & tokens
      login(data.user, data.accessToken, data.refreshToken);

      const defaultPath = getRedirectPathByRole(data.user);
      let targetPath = defaultPath;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const redirectUrl = params.get("redirect");
        if (defaultPath === "/" && redirectUrl && isSafeRedirect(redirectUrl)) {
          targetPath = redirectUrl;
        }
      }
      router.push(targetPath);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred while signing in with Google.");
    } finally {
      setGoogleLoading(false);
    }
  };

  // Khoi tao Google Identity Services (GIS) & OAuth2 Token Client
  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

    const initGoogleGIS = () => {
      if (typeof window === "undefined") return;
      if ((window as any).__omnigym_gsi_initialized || gsiInitializedRef.current) return;
      if ((window as any).google?.accounts) {
        // 1. Khoi tao GIS One-Tap voi use_fedcm_for_prompt: false de tranh loi FedCM
        try {
          (window as any).google.accounts.id.initialize({
            client_id: clientId,
            callback: (res: any) => {
              if (res?.credential) {
                handleGoogleAuthToken(res.credential);
              }
            },
            auto_select: false,
            cancel_on_tap_outside: true,
            use_fedcm_for_prompt: false,
          });
          gsiInitializedRef.current = true;
          (window as any).__omnigym_gsi_initialized = true;
        } catch (e) {
          console.warn("GSI init warning", e);
        }

        // 2. Khoi tao OAuth2 Token Client cho Popup Login
        try {
          tokenClientRef.current = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: "email profile openid",
            callback: (response: any) => {
              if (response?.access_token) {
                handleGoogleAuthToken(response.access_token);
              } else if (response?.error) {
                console.error("Google OAuth error", response);
              }
            },
          });
        } catch (e) {
          console.warn("OAuth2 init warning", e);
        }
      }
    };

    if (typeof window !== "undefined") {
      if ((window as any).google?.accounts) {
        initGoogleGIS();
      } else {
        const existingScript = document.getElementById("google-gsi-script");
        if (!existingScript) {
          const script = document.createElement("script");
          script.id = "google-gsi-script";
          script.src = "https://accounts.google.com/gsi/client";
          script.async = true;
          script.defer = true;
          script.onload = initGoogleGIS;
          document.body.appendChild(script);
        }
      }
    }
  }, []);

  const handleGoogleClick = () => {
    if (tokenClientRef.current) {
      // Mo popup dang nhap Google OAuth chuan
      tokenClientRef.current.requestAccessToken({ prompt: "select_account" });
    } else if (typeof window !== "undefined" && (window as any).google?.accounts?.id) {
      (window as any).google.accounts.id.prompt();
    } else {
      setErrorMsg("Google services are loading, please try again in a few seconds.");
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email,
          password,
          portal: "CLIENT",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Sign-in failed. Please verify your email and password.");
      }

      // Save user session and JWT tokens
      login(data.user, data.accessToken, data.refreshToken);

      const defaultPath = getRedirectPathByRole(data.user);
      let targetPath = defaultPath;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const redirectUrl = params.get("redirect");
        if (defaultPath === "/" && redirectUrl && isSafeRedirect(redirectUrl)) {
          targetPath = redirectUrl;
        }
      }
      router.push(targetPath);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-zinc-300">
      {/* Title & Badge */}
      <div className="text-center lg:text-left space-y-2">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <Sparkles className="w-3.5 h-3.5" />
          <span>System Portal</span>
        </div>
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Welcome Back!
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400">
          Sign in to continue your training journey & achieve your fitness goals
        </p>
      </div>

      {/* Segmented Auth Tabs */}
      <div className="p-1 bg-[#10131c] rounded-xl flex gap-1 border border-white/[0.08] shadow-inner">
        <button className="flex-1 py-2 text-xs font-semibold rounded-lg bg-zinc-800 text-white shadow-sm border border-white/[0.08] transition-all">
          Sign In
        </button>
        <Link
          href="/register"
          className="flex-1 py-2 text-xs font-medium rounded-lg text-zinc-400 hover:text-zinc-100 text-center transition-colors"
        >
          Sign Up
        </Link>
      </div>

      {/* Social Login Button (Google Only - Facebook Removed) */}
      <div>
        <button
          type="button"
          onClick={handleGoogleClick}
          disabled={loading || googleLoading}
          className="w-full h-11 px-4 border border-white/[0.1] hover:border-emerald-500/40 bg-[#111522] hover:bg-[#161c2d] text-white text-xs sm:text-sm font-medium rounded-xl flex items-center justify-center gap-3 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:shadow-emerald-500/5 active:scale-[0.99] disabled:opacity-50"
        >
          {googleLoading ? (
            <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
          ) : (
            <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24">
              <path
                fill="#EA4335"
                d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.745 1.058 14.974 0 12 0 7.354 0 3.307 2.69 1.266 6.609l4 3.156z"
              />
              <path
                fill="#34A853"
                d="M12 24c3.24 0 5.958-1.077 7.944-2.923l-3.944-3.093c-1.096.734-2.502 1.182-4 1.182-3.085 0-5.702-2.086-6.633-4.909l-4 3.156A11.968 11.968 0 0 0 12 24z"
              />
              <path
                fill="#4285F4"
                d="M23.792 12.273c0-.825-.075-1.634-.208-2.424H12v4.624h6.617a5.674 5.674 0 0 1-2.454 3.738v3.093h3.944c2.302-2.123 3.685-5.253 3.685-9.031z"
              />
              <path
                fill="#FBBC05"
                d="M5.266 14.235a7.077 7.077 0 0 1 0-4.47l-4-3.156A11.968 11.968 0 0 0 0 12c0 1.92.458 3.734 1.266 5.391l4-3.156z"
              />
            </svg>
          )}
          <span>{googleLoading ? "Authenticating with Google..." : "Continue with Google"}</span>
        </button>
      </div>

      {/* Divider */}
      <div className="relative flex items-center justify-center my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/[0.08]"></div>
        </div>
        <span className="relative px-3 text-[11px] font-medium text-zinc-500 bg-[#07090e]">
          or sign in with email
        </span>
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div
          className={`p-3.5 text-xs font-medium rounded-xl flex items-start gap-2.5 animate-in fade-in slide-in-from-top-1 duration-200 ${
            errorMsg.toLowerCase().includes("operations portal") ||
            errorMsg.toLowerCase().includes("staff") ||
            errorMsg.toLowerCase().includes("trainer")
              ? "bg-amber-500/10 border border-amber-500/30 text-amber-300"
              : "bg-rose-500/10 border border-rose-500/25 text-rose-300"
          }`}
        >
          <AlertCircle
            className={`w-4 h-4 shrink-0 mt-0.5 ${
              errorMsg.toLowerCase().includes("operations portal") ||
              errorMsg.toLowerCase().includes("staff") ||
              errorMsg.toLowerCase().includes("trainer")
                ? "text-amber-400"
                : "text-rose-400"
            }`}
          />
          <div className="space-y-2 flex-1">
            <span className="leading-relaxed block">{errorMsg}</span>
            {(errorMsg.toLowerCase().includes("operations portal") ||
              errorMsg.toLowerCase().includes("staff") ||
              errorMsg.toLowerCase().includes("trainer")) && (
              <div>
                <Link
                  href="/admin/login"
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 underline underline-offset-4"
                >
                  <span>Go to Operations Portal</span>
                  <ArrowRight className="w-3 h-3" />
                </Link>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleLoginSubmit} className="space-y-4">
        {/* Email Field */}
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Email address
          </label>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <Mail className="w-4 h-4" />
            </div>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full h-11 pl-10 pr-3.5 bg-[#0e121b] border border-white/[0.09] hover:border-white/[0.18] focus:border-emerald-500/70 focus:ring-4 focus:ring-emerald-500/10 rounded-xl text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all duration-200"
              placeholder="name@example.com"
              disabled={loading || googleLoading}
            />
          </div>
        </div>

        {/* Password Field */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              Password
            </label>
          </div>
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-zinc-500">
              <Lock className="w-4 h-4" />
            </div>
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full h-11 pl-10 pr-10 bg-[#0e121b] border border-white/[0.09] hover:border-white/[0.18] focus:border-emerald-500/70 focus:ring-4 focus:ring-emerald-500/10 rounded-xl text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all duration-200"
              placeholder="Enter your password"
              disabled={loading || googleLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-200 p-1 flex items-center justify-center cursor-pointer transition-colors"
              disabled={loading || googleLoading}
              title={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Remember me & Forgot Password */}
        <div className="flex justify-between items-center text-xs pt-0.5">
          <label className="flex items-center gap-2 cursor-pointer select-none group">
            <input
              type="checkbox"
              className="w-4 h-4 border border-zinc-700 rounded bg-[#0e121b] text-emerald-500 focus:ring-emerald-500/20 focus:ring-offset-0 transition-colors accent-emerald-500"
              disabled={loading || googleLoading}
            />
            <span className="text-zinc-400 group-hover:text-zinc-300 transition-colors">
              Remember me
            </span>
          </label>
          <Link
            href="/forgot-password"
            className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors hover:underline"
          >
            Forgot password?
          </Link>
        </div>

        {/* Primary Submit Button */}
        <button
          type="submit"
          className="w-full h-11 bg-gradient-to-r from-emerald-500 via-emerald-400 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-black font-bold text-xs sm:text-sm rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 active:scale-[0.99] disabled:opacity-50 cursor-pointer mt-2"
          disabled={loading || googleLoading}
        >
          {loading ? (
            <Loader2 className="w-4 h-4 animate-spin text-black" />
          ) : (
            <ArrowRight className="w-4 h-4 text-black" />
          )}
          <span>{loading ? "Signing in..." : "Sign In"}</span>
        </button>
      </form>

      {/* Personal Trainer Recruitment Banner */}
      <div className="p-3.5 bg-gradient-to-r from-[#101420] to-[#121827] border border-emerald-500/20 rounded-xl flex items-center justify-between gap-3 shadow-sm hover:border-emerald-500/30 transition-all">
        <div className="flex items-center gap-3 min-w-0">
          <div className="size-9 rounded-xl bg-emerald-500/10 border border-emerald-500/25 flex items-center justify-center shrink-0 shadow-sm">
            <Dumbbell className="size-4 text-emerald-400" />
          </div>
          <div className="text-left min-w-0">
            <p className="text-xs font-semibold text-white truncate">Are you a Personal Trainer?</p>
            <p className="text-[11px] text-zinc-400 truncate">Join the professional OmniGym coaching team</p>
          </div>
        </div>
        <Link
          href="/trainer-registration"
          className="px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 hover:border-emerald-500/50 text-emerald-300 hover:text-emerald-200 text-xs font-semibold rounded-lg transition-all shrink-0 cursor-pointer"
        >
          Apply Now →
        </Link>
      </div>

      {/* Staff & Coach Portal Gateway Link */}
      <div className="text-center pt-1 border-t border-white/[0.06]">
        <Link
          href="/admin/login"
          className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-emerald-400 transition-colors group py-1"
        >
          <span>Trainer or Staff Member?</span>
          <span className="font-semibold underline underline-offset-4 group-hover:text-emerald-300">
            Operations Portal Sign In ➔
          </span>
        </Link>
      </div>
    </div>
  );
}
