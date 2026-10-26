"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, AlertCircle, Loader2, Dumbbell } from "lucide-react";
import { useAuth, getRedirectPathByRole } from "../../AuthProvider";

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
        if (defaultPath === "/" && redirectUrl) {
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
        setErrorMsg("Phiên đăng nhập của bạn đã hết hạn. Vui lòng đăng nhập lại để tiếp tục làm việc.");
      }
    }
  }, []);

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
        throw new Error(data.message || "Đăng nhập bằng Google thất bại.");
      }

      // Luu thong tin dang nhap va token JWT RSA
      login(data.user, data.accessToken, data.refreshToken);

      // Chuyen huong theo vai tro (Admin/Staff -> /admin/dashboard, Trainer -> /trainer/dashboard, Khach -> redirect hoặc /)
      const defaultPath = getRedirectPathByRole(data.user);
      let targetPath = defaultPath;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const redirectUrl = params.get("redirect");
        if (defaultPath === "/" && redirectUrl) {
          targetPath = redirectUrl;
        }
      }
      router.push(targetPath);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi khi đăng nhập bằng tài khoản Google.");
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
      setErrorMsg("Dịch vụ Google đang được tải, vui lòng thử lại sau vài giây.");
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
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Đăng nhập thất bại. Vui lòng kiểm tra lại email và mật khẩu.");
      }

      // Luu thong tin dang nhap va token JWT RSA
      login(data.user, data.accessToken, data.refreshToken);

      // Chuyen huong theo vai tro (Admin/Staff -> /admin/dashboard, Trainer -> /trainer/dashboard, Khach -> redirect hoặc /)
      const defaultPath = getRedirectPathByRole(data.user);
      let targetPath = defaultPath;
      if (typeof window !== "undefined") {
        const params = new URLSearchParams(window.location.search);
        const redirectUrl = params.get("redirect");
        if (defaultPath === "/" && redirectUrl) {
          targetPath = redirectUrl;
        }
      }
      router.push(targetPath);
      router.refresh();
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi kết nối tới máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 text-zinc-300">
      {/* Title */}
      <div className="text-center lg:text-left space-y-1.5">
        <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          Chào mừng trở lại
        </h2>
        <p className="text-xs sm:text-sm text-zinc-400">
          Đăng nhập để tiếp tục hành trình tập luyện của bạn
        </p>
      </div>

      {/* Auth Tabs */}
      <div className="p-1 bg-[#111622] rounded-lg flex gap-1 border border-white/[0.08]">
        <button className="flex-1 py-1.5 text-xs font-semibold rounded-md bg-zinc-800 text-white shadow-xs">
          Đăng nhập
        </button>
        <Link href="/register" className="flex-1 py-1.5 text-xs font-medium rounded-md text-zinc-400 hover:text-zinc-200 text-center transition-colors">
          Đăng ký
        </Link>
      </div>

      {/* Social Login Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handleGoogleClick}
          disabled={loading || googleLoading}
          className="py-2.5 px-4 border border-zinc-800 hover:border-zinc-700 bg-[#090d14] hover:bg-zinc-900/60 text-white text-xs font-medium rounded-lg flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-50"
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
          <span>{googleLoading ? "Đang xử lý..." : "Google"}</span>
        </button>

        <button
          type="button"
          onClick={() => alert("Đăng nhập bằng Facebook đang được hoàn thiện.")}
          className="py-2.5 px-4 border border-zinc-800 bg-[#090d14] opacity-50 cursor-not-allowed text-white text-xs font-medium rounded-lg flex items-center justify-center gap-2"
        >
          <svg className="w-4 h-4 fill-current text-[#1877F2]" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          Facebook
        </button>
      </div>

      {/* Divider */}
      <div className="relative flex items-center justify-center my-5">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-white/[0.08]"></div>
        </div>
        <span className="relative px-3 text-[11px] font-medium text-zinc-500 bg-[#090d14]">
          Hoặc đăng nhập bằng email
        </span>
      </div>

      {/* Alerts */}
      {errorMsg && (
        <div className="p-3 bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs font-medium rounded-lg flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleLoginSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-medium text-zinc-300 mb-1.5">
            Địa chỉ email
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 bg-[#090d14] border border-zinc-800 focus:border-emerald-500/50 rounded-lg text-xs text-white focus:outline-none transition-colors"
            placeholder="email@gmail.com"
            disabled={loading || googleLoading}
          />
        </div>

        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label className="block text-xs font-medium text-zinc-300">
              Mật khẩu
            </label>
          </div>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full px-3.5 py-2.5 bg-[#090d14] border border-zinc-800 focus:border-emerald-500/50 rounded-lg text-xs text-white focus:outline-none pr-10 transition-colors"
              placeholder="••••••••"
              disabled={loading || googleLoading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 p-1 flex items-center justify-center cursor-pointer"
              disabled={loading || googleLoading}
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Checkbox and Forgot Password */}
        <div className="flex justify-between items-center text-xs">
          <label className="flex items-center gap-2 cursor-pointer select-none">
            <input
              type="checkbox"
              className="w-3.5 h-3.5 border border-zinc-800 bg-[#090d14] rounded text-emerald-500 focus:ring-0"
              disabled={loading || googleLoading}
            />
            <span className="text-zinc-400 font-normal">Ghi nhớ đăng nhập</span>
          </label>
          <Link href="/forgot-password" className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors">
            Quên mật khẩu?
          </Link>
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg transition-colors flex items-center justify-center gap-1.5 disabled:opacity-50 cursor-pointer shadow-xs"
          disabled={loading || googleLoading}
        >
          {loading && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
          <span>Đăng nhập</span>
        </button>
      </form>

      {/* Banner đăng ký Huấn luyện viên */}
      <div className="p-3.5 bg-[#111622] border border-white/[0.07] rounded-xl flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="size-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
            <Dumbbell className="size-4 text-emerald-400" />
          </div>
          <div className="text-left min-w-0">
            <p className="text-xs font-semibold text-white truncate">Bạn là Huấn luyện viên?</p>
            <p className="text-[10px] text-zinc-400 truncate">Ứng tuyển gia nhập đội ngũ PT OmniGym</p>
          </div>
        </div>
        <Link
          href="/dang-ky-pt"
          className="px-3 py-1.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-200 hover:text-white text-xs font-medium rounded-lg transition-colors shrink-0 cursor-pointer"
        >
          Đăng ký
        </Link>
      </div>
    </div>
  );
}
