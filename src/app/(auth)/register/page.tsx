"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { useSignUp } from "@clerk/nextjs/legacy";
import { useAuth } from "@clerk/nextjs";

export default function RegisterPage() {
  const { signUp, isLoaded } = useSignUp();
  const { isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      router.push("/");
    }
  }, [isSignedIn, router]);
  
  const handleSocialSignUp = async (strategy: "oauth_google" | "oauth_facebook") => {
    if (!isLoaded) return;
    try {
      await signUp.authenticateWithRedirect({
        strategy,
        redirectUrl: "/sign-up/sso-callback",
        redirectUrlComplete: "/",
      });
    } catch (err: any) {
      if (err.errors?.[0]?.code === "already_signed_in" || err.message?.includes("already signed in")) {
        router.push("/");
      } else {
        console.error("Social sign up error:", err);
      }
    }
  };

  const [showPassword, setShowPassword] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [registrationData, setRegistrationData] = useState({
    name: "",
    emailOrPhone: "",
    password: "",
  });

  const handleRegisterSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Simulate sending OTP to email/phone
    setIsOtpSent(true);
  };

  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;

    setOtp([...otp.map((d, idx) => (idx === index ? element.value : d))]);

    // Focus next input
    if (element.value !== "" && element.nextSibling) {
      (element.nextSibling as HTMLInputElement).focus();
    }
  };

  const handleOtpSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length === 6) {
      alert("Đăng ký tài khoản thành công!");
      router.push("/login");
    } else {
      alert("Vui lòng điền đầy đủ 6 chữ số mã OTP!");
    }
  };

  if (isOtpSent) {
    return (
      <div className="space-y-6 text-zinc-300 animate-fade-in">
        {/* Title */}
        <div className="text-center lg:text-left space-y-2">
          <h2 className="text-3xl font-extrabold tracking-tight text-white">
            Xác thực OTP
          </h2>
          <p className="text-sm text-zinc-400">
            Chúng tôi đã gửi mã xác thực gồm 6 chữ số đến <span className="text-emerald-400 font-semibold">{registrationData.emailOrPhone || "email của bạn"}</span>
          </p>
        </div>

        {/* OTP Input Fields */}
        <form onSubmit={handleOtpSubmit} className="space-y-6">
          <div className="flex justify-between gap-2 py-4">
            {otp.map((data, index) => (
              <input
                key={index}
                type="text"
                maxLength={1}
                value={data}
                onChange={(e) => handleOtpChange(e.target, index)}
                onFocus={(e) => e.target.select()}
                className="w-12 h-14 text-center bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xl font-bold text-white focus:outline-none transition-colors"
              />
            ))}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-xl transition-all duration-200"
          >
            Xác nhận & Hoàn tất
          </button>
        </form>

        {/* Resend and go back */}
        <div className="space-y-4 text-center text-xs">
          <p className="text-zinc-500">
            Không nhận được mã?{" "}
            <button className="text-emerald-500 hover:text-emerald-450 font-bold transition-colors">
              Gửi lại mã (59s)
            </button>
          </p>
          <button
            onClick={() => setIsOtpSent(false)}
            className="text-zinc-450 hover:text-zinc-200 font-medium transition-colors cursor-pointer"
          >
            ← Quay lại chỉnh sửa thông tin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-zinc-300">
      <div id="clerk-captcha" />
      {/* Title */}
      <div className="text-center lg:text-left space-y-2">
        <h2 className="text-3xl font-extrabold tracking-tight text-white">
          Tạo tài khoản mới
        </h2>
        <p className="text-sm text-zinc-400">
          Đăng ký thành viên để bắt đầu hành trình của bạn
        </p>
      </div>

      {/* Auth Tabs */}
      <div className="p-1.5 bg-[#0e1422] rounded-xl flex gap-1 border border-zinc-800/40">
        <Link href="/login" className="flex-1 py-2 text-xs font-bold rounded-lg text-zinc-400 hover:text-zinc-200 text-center transition-colors">
          Đăng Nhập
        </Link>
        <button className="flex-1 py-2 text-xs font-bold rounded-lg bg-zinc-800/80 text-white shadow-inner">
          Đăng Ký
        </button>
      </div>

      {/* Social Sign Up Buttons */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => handleSocialSignUp("oauth_google")}
          className="py-2.5 px-4 border border-zinc-800 bg-[#0c101d] hover:bg-zinc-800/30 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
        >
          <svg className="w-4 h-4" viewBox="0 0 24 24">
            <path
              fill="#EA4335"
              d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.745 1.058 14.974 0 12 0 7.354 0 3.307 2.69 1.266 6.609l4 3.156z"
            />
            <path
              fill="#FBBC05"
              d="M16.04 15.343c1.15-.99 1.87-2.483 1.87-4.434 0-.485-.05-1.002-.146-1.465H12v3.381h3.354a2.9 2.9 0 0 1-1.258 1.963l3.944 3.093c2.302-2.123 3.633-5.253 3.633-8.868 0-.825-.075-1.634-.208-2.424H12v2.424h5.683a4.896 4.896 0 0 1-2.122 3.204l3.944 3.093a7.896 7.896 0 0 0 2.535-5.322l-4-3.156z"
              transform="scale(-1, 1) translate(-24, 0)"
            />
            <path
              fill="#4285F4"
              d="M23.792 12.273c0-.825-.075-1.634-.208-2.424H12v4.624h6.617a5.674 5.674 0 0 1-2.454 3.738v3.093h3.944c2.302-2.123 3.685-5.253 3.685-9.031z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.958-1.077 7.944-2.923l-3.944-3.093c-1.096.734-2.502 1.182-4 1.182-3.085 0-5.702-2.086-6.633-4.909l-4 3.156A11.968 11.968 0 0 0 12 24z"
            />
          </svg>
          Google
        </button>

        <button
          onClick={() => handleSocialSignUp("oauth_facebook")}
          className="py-2.5 px-4 border border-zinc-800 bg-[#0c101d] hover:bg-zinc-800/30 text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2 transition-colors"
        >
          <svg className="w-4 h-4 fill-current text-[#1877F2]" viewBox="0 0 24 24">
            <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
          </svg>
          Facebook
        </button>
      </div>

      {/* Divider */}
      <div className="relative flex items-center justify-center my-6">
        <div className="absolute inset-0 flex items-center">
          <div className="w-full border-t border-zinc-800/80"></div>
        </div>
        <span className="relative px-3 text-[11px] font-bold text-zinc-500 bg-[#080c14] uppercase tracking-wider">
          Hoặc điền thông tin đăng ký
        </span>
      </div>

      {/* Form */}
      <form onSubmit={handleRegisterSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
            Họ và tên
          </label>
          <input
            type="text"
            required
            value={registrationData.name}
            onChange={(e) => setRegistrationData({ ...registrationData, name: e.target.value })}
            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-sm text-white focus:outline-none transition-colors"
            placeholder="Nguyễn Văn A"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
            Số điện thoại / Email
          </label>
          <input
            type="text"
            required
            value={registrationData.emailOrPhone}
            onChange={(e) => setRegistrationData({ ...registrationData, emailOrPhone: e.target.value })}
            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-sm text-white focus:outline-none transition-colors"
            placeholder="0901 234 567 hoặc email@gmail.com"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
            Mật khẩu
          </label>
          <div className="relative">
            <input
              type={showPassword ? "text" : "password"}
              required
              value={registrationData.password}
              onChange={(e) => setRegistrationData({ ...registrationData, password: e.target.value })}
              className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-sm text-white focus:outline-none pr-10 transition-colors"
              placeholder="••••••••"
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-355 p-1 flex items-center justify-center"
            >
              {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Terms checkbox */}
        <label className="flex items-start gap-2.5 text-xs text-zinc-450 cursor-pointer py-1 select-none">
          <input
            type="checkbox"
            required
            className="mt-0.5 w-4 h-4 border border-zinc-800 bg-[#0c101d] rounded text-emerald-500 focus:ring-0 focus:ring-offset-0"
          />
          <span>
            Tôi đồng ý với{" "}
            <a href="#" className="text-emerald-450 font-bold hover:underline">
              Điều khoản dịch vụ
            </a>{" "}
            và{" "}
            <a href="#" className="text-emerald-450 font-bold hover:underline">
              Chính sách bảo mật
            </a>{" "}
            của OmniGym.
          </span>
        </label>

        {/* Submit */}
        <button
          type="submit"
          className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-xl transition-all duration-200"
        >
          Đăng Ký Ngay
        </button>
      </form>


    </div>
  );
}

