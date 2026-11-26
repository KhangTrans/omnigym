"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, AlertCircle, CheckCircle, Loader2, Dumbbell } from "lucide-react";
import { useAuth, getRedirectPathByRole } from "../../AuthProvider";
import { GymLoader } from "@/components/ui/gym-loader";

export default function RegisterPage() {
  const { login, isSignedIn, user } = useAuth();
  const router = useRouter();
  const tokenClientRef = useRef<any>(null);

  useEffect(() => {
    if (isSignedIn && user) {
      router.push(getRedirectPathByRole(user));
    }
  }, [isSignedIn, user, router]);

  const [showPassword, setShowPassword] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [registrationData, setRegistrationData] = useState({
    fullName: "",
    email: "",
    phoneNumber: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [resendCooldown, setResendCooldown] = useState(60);

  // Bo dem nguoc thoi gian gui lai OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOtpSent && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOtpSent, resendCooldown]);

  // Xu ly xac thuc Token Google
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
        throw new Error(data.message || "Google registration/sign-in failed.");
      }

      // Save user session and tokens
      login(data.user, data.accessToken, data.refreshToken);

      router.push(getRedirectPathByRole(data.user));
    } catch (err: any) {
      setErrorMsg(err.message || "An error occurred while registering with Google.");
    } finally {
      setGoogleLoading(false);
    }
  };

  // Khoi tao Google Identity Services (GIS) & OAuth2 Token Client
  useEffect(() => {
    const clientId = process.env.NEXT_PUBLIC_GOOGLE_CLIENT_ID || "";

    const initGoogleGIS = () => {
      if (typeof window !== "undefined" && (window as any).google?.accounts) {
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
        } catch (e) {
          console.warn("GSI init warning", e);
        }

        try {
          tokenClientRef.current = (window as any).google.accounts.oauth2.initTokenClient({
            client_id: clientId,
            scope: "email profile openid",
            callback: (response: any) => {
              if (response?.access_token) {
                handleGoogleAuthToken(response.access_token);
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
      tokenClientRef.current.requestAccessToken({ prompt: "select_account" });
    } else if (typeof window !== "undefined" && (window as any).google?.accounts?.id) {
      (window as any).google.accounts.id.prompt();
    } else {
      setErrorMsg("Google services are loading, please try again in a few seconds.");
    }
  };

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: registrationData.email.trim(),
          password: registrationData.password,
          fullName: registrationData.fullName.trim(),
          phoneNumber: registrationData.phoneNumber.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Registration failed. Please check your information.");
      }

      setIsOtpSent(true);
      setResendCooldown(60);
      setSuccessMsg(data.message || "An OTP code has been sent to your email address.");
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Tu dong nhay sang o tiep theo
    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-input-${index + 1}`);
      nextInput?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedData) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || "";
    }
    setOtp(newOtp);

    const targetIdx = Math.min(pastedData.length, 5);
    const targetInput = document.getElementById(`otp-input-${targetIdx}`);
    targetInput?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-input-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      setErrorMsg("Please enter the complete 6-digit OTP code.");
      return;
    }

    setLoading(true);
    setErrorMsg("");
    setSuccessMsg("");

    try {
      const response = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: registrationData.email,
          otp: otpCode,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "OTP verification failed.");
      }

      setSuccessMsg("Account activated successfully! Redirecting to sign in...");
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;
    setLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: registrationData.email.trim(),
          password: registrationData.password,
          fullName: registrationData.fullName.trim(),
          phoneNumber: registrationData.phoneNumber.trim(),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Unable to resend OTP code.");
      }

      setResendCooldown(60);
      setSuccessMsg("A new OTP code has been sent to your email.");
    } catch (err: any) {
      setErrorMsg(err.message || "Connection error occurred.");
    } finally {
      setLoading(false);
    }
  };

  if (isOtpSent) {
    return (
      <div className="space-y-6 text-zinc-300">
        <div className="text-center lg:text-left space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            OTP Verification
          </h2>
          <p className="text-sm text-zinc-400">
            We have sent a 6-digit verification code to{" "}
            <span className="text-emerald-400 font-medium">{registrationData.email}</span>
          </p>
        </div>

        {errorMsg && (
          <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold rounded-xl flex items-center gap-2 animate-fade-in">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
        )}

        {successMsg && (
          <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-xl flex items-center gap-2 animate-fade-in">
            <CheckCircle className="w-4 h-4 shrink-0" />
            <span>{successMsg}</span>
          </div>
        )}

        <form onSubmit={handleVerifyOtpSubmit} className="space-y-6">
          <div className="flex justify-between gap-2 sm:gap-3">
            {otp.map((digit, idx) => (
              <input
                key={idx}
                id={`otp-input-${idx}`}
                type="text"
                maxLength={1}
                value={digit}
                onChange={(e) => handleOtpChange(idx, e.target.value)}
                onKeyDown={(e) => handleKeyDown(idx, e)}
                onPaste={handlePaste}
                className="w-11 h-13 sm:w-12 sm:h-14 bg-[#111622] border border-white/[0.08] focus:border-emerald-500 rounded-xl text-center text-xl font-mono font-bold text-white focus:outline-none transition-all tabular-nums"
                disabled={loading}
              />
            ))}
          </div>

          <button
            type="submit"
            className="w-full py-3 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold rounded-xl transition-colors flex items-center justify-center gap-2 disabled:opacity-50 cursor-pointer shadow-xs"
            disabled={loading}
          >
            {loading && <GymLoader size="sm" variant="plate" />}
            Verify & Complete
          </button>
        </form>

        <div className="flex flex-col items-center gap-3 text-xs">
          <div className="text-zinc-500">
            Didn&apos;t receive code?{" "}
            {resendCooldown > 0 ? (
              <span className="text-zinc-400">Resend in {resendCooldown}s</span>
            ) : (
              <button
                onClick={handleResendOtp}
                className="text-emerald-400 hover:underline font-bold cursor-pointer"
                disabled={loading}
              >
                Resend Now
              </button>
            )}
          </div>
          <button
            onClick={() => setIsOtpSent(false)}
            className="text-zinc-400 hover:text-zinc-200 font-medium transition-colors cursor-pointer"
            disabled={loading}
          >
            Back to edit details
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 text-zinc-300">
      {/* Title */}
      <div className="text-center lg:text-left space-y-0.5">
        <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white">
          Create an Account
        </h2>
        <p className="text-sm text-zinc-400">
          Sign up for a member account to start your training journey at OmniGym
        </p>
      </div>

      {/* Auth Tabs */}
      <div className="p-1 bg-[#10131c] rounded-xl flex gap-1 border border-white/[0.08] shadow-inner">
        <Link href="/login" className="flex-1 py-2 text-xs font-medium rounded-lg text-zinc-400 hover:text-zinc-100 text-center transition-colors">
          Sign In
        </Link>
        <button className="flex-1 py-2 text-xs font-semibold rounded-lg bg-zinc-800 text-white shadow-sm border border-white/[0.08] transition-all">
          Sign Up
        </button>
      </div>

      {/* Social Sign Up (Google Only - Facebook Removed) */}
      <div>
        <button
          type="button"
          onClick={handleGoogleClick}
          disabled={loading || googleLoading}
          className="w-full h-10 px-4 border border-white/[0.1] hover:border-emerald-500/40 bg-[#111522] hover:bg-[#161c2d] text-white text-xs sm:text-sm font-medium rounded-xl flex items-center justify-center gap-3 transition-all duration-200 cursor-pointer shadow-sm hover:shadow-md hover:shadow-emerald-500/5 active:scale-[0.99] disabled:opacity-50"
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
          <span>{googleLoading ? "Processing Google..." : "Continue with Google"}</span>
        </button>
      </div>

      {/* Divider */}
      <div className="relative flex items-center justify-center my-3">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/[0.07]"></div>
        </div>
        <span className="relative px-3 text-[11px] font-medium text-zinc-500 bg-[#090d14]">
          Or fill in your registration details
        </span>
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-medium rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleRegisterSubmit} className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            Full name
          </label>
          <input
            type="text"
            required
            value={registrationData.fullName}
            onChange={(e) => setRegistrationData({ ...registrationData, fullName: e.target.value })}
            className="w-full h-10 px-4 bg-[#0e121b] border border-white/[0.09] hover:border-white/[0.18] focus:border-emerald-500/70 focus:ring-4 focus:ring-emerald-500/10 rounded-xl text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all duration-200"
            placeholder="John Doe"
            disabled={loading || googleLoading}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            Email address
          </label>
          <input
            type="email"
            required
            value={registrationData.email}
            onChange={(e) => setRegistrationData({ ...registrationData, email: e.target.value })}
            className="w-full h-10 px-4 bg-[#0e121b] border border-white/[0.09] hover:border-white/[0.18] focus:border-emerald-500/70 focus:ring-4 focus:ring-emerald-500/10 rounded-xl text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all duration-200"
            placeholder="email@example.com"
            disabled={loading || googleLoading}
          />
        </div>
        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            Phone number
          </label>
          <input
            type="tel"
            required
            value={registrationData.phoneNumber}
            onChange={(e) => setRegistrationData({ ...registrationData, phoneNumber: e.target.value })}
            className="w-full h-10 px-4 bg-[#0e121b] border border-white/[0.09] hover:border-white/[0.18] focus:border-emerald-500/70 focus:ring-4 focus:ring-emerald-500/10 rounded-xl text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all duration-200"
            placeholder="0912345678"
            disabled={loading || googleLoading}
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-zinc-400 mb-1">
            Password
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={registrationData.password}
              onChange={(e) => setRegistrationData({ ...registrationData, password: e.target.value })}
              className="w-full h-10 px-4 pr-10 bg-[#0e121b] border border-white/[0.09] hover:border-white/[0.18] focus:border-emerald-500/70 focus:ring-4 focus:ring-emerald-500/10 rounded-xl text-xs sm:text-sm text-white placeholder:text-zinc-600 focus:outline-none transition-all duration-200"
              placeholder="••••••••"
              disabled={loading || googleLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1 flex items-center justify-center cursor-pointer"
              disabled={loading || googleLoading}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Terms checkbox */}
        <label className="flex items-start gap-2.5 text-xs text-zinc-400 cursor-pointer py-1 select-none">
          <input
            type="checkbox"
            required
            className="mt-0.5 w-4 h-4 border border-zinc-800 bg-[#111622] rounded text-emerald-500 focus:ring-0 focus:ring-offset-0"
            disabled={loading || googleLoading}
          />
          <span>
            I agree to the{" "}
            <a href="#" className="text-zinc-300 font-medium hover:underline">
              Terms of Service
            </a>{" "}
            and{" "}
            <a href="#" className="text-zinc-300 font-medium hover:underline">
              Privacy Policy
            </a>{" "}
            of OmniGym.
          </span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          className="w-full h-10 bg-emerald-500 hover:bg-emerald-400 text-black font-bold text-xs sm:text-sm rounded-xl transition-all duration-200 flex items-center justify-center gap-2 shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/35 active:scale-[0.99] disabled:opacity-50 cursor-pointer mt-2"
          disabled={loading || googleLoading}
        >
          {loading && <GymLoader size="sm" variant="plate" />}
          Sign Up
        </button>
      </form>

      {/* Personal Trainer Recruitment Banner */}
      <div className="p-3 bg-gradient-to-r from-[#101420] to-[#121827] border border-emerald-500/20 rounded-xl flex items-center justify-between gap-3 shadow-sm hover:border-emerald-500/30 transition-all">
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
    </div>
  );
}
