"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Eye, EyeOff, AlertCircle, CheckCircle, Loader2 } from "lucide-react";
import { useAuth } from "../../AuthProvider";

export default function RegisterPage() {
  const { isSignedIn } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isSignedIn) {
      router.push("/");
    }
  }, [isSignedIn, router]);

  const [showPassword, setShowPassword] = useState(false);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [registrationData, setRegistrationData] = useState({
    fullName: "",
    email: "",
    password: "",
  });

  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [resendCooldown, setResendCooldown] = useState(60);

  // Bộ đếm ngược thời gian gửi lại OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOtpSent && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOtpSent, resendCooldown]);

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
          email: registrationData.email,
          password: registrationData.password,
          fullName: registrationData.fullName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Đăng ký không thành công. Vui lòng kiểm tra lại thông tin.");
      }

      setSuccessMsg(data.message || "Mã xác thực OTP đã được gửi đến email của bạn.");
      setIsOtpSent(true);
      setResendCooldown(60); // Đặt lại bộ đếm giây
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi kết nối tới máy chủ.");
    } finally {
      setLoading(false);
    }
  };

  const handleResendOtp = async () => {
    if (resendCooldown > 0 || loading) return;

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
          email: registrationData.email,
          password: registrationData.password,
          fullName: registrationData.fullName,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Không thể gửi lại mã OTP.");
      }

      setSuccessMsg("Mã OTP mới đã được gửi lại vào email của bạn.");
      setResendCooldown(60); // Đặt lại bộ đếm giây
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi gửi lại mã OTP.");
    } finally {
      setLoading(false);
    }
  };

  const handleOtpChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;

    const newOtp = [...otp];
    newOtp[index] = element.value;
    setOtp(newOtp);

    // Di chuyển tiêu điểm sang ô tiếp theo
    if (element.value !== "" && element.nextSibling) {
      (element.nextSibling as HTMLInputElement).focus();
    }
  };

  const handleOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const enteredOtp = otp.join("");
    if (enteredOtp.length !== 6) {
      setErrorMsg("Vui lòng điền đầy đủ 6 chữ số mã OTP!");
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
          otp: enteredOtp,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Mã OTP không chính xác hoặc đã hết hạn.");
      }

      setSuccessMsg(data.message || "Đăng ký tài khoản thành công!");
      
      // Chuyển hướng tới trang Đăng nhập sau 1.5 giây
      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (err: any) {
      setErrorMsg(err.message || "Đã xảy ra lỗi xác thực OTP.");
    } finally {
      setLoading(false);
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
            Chúng tôi đã gửi mã xác thực gồm 6 chữ số đến <span className="text-emerald-400 font-semibold">{registrationData.email || "email của bạn"}</span>
          </p>
        </div>

        {/* Alerts */}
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
                disabled={loading}
              />
            ))}
          </div>

          {/* Submit */}
          <button
            type="submit"
            className="w-full py-3.5 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
            disabled={loading}
          >
            {loading && <Loader2 className="w-4 h-4 animate-spin" />}
            Xác nhận & Hoàn tất
          </button>
        </form>

        {/* Resend and go back */}
        <div className="space-y-4 text-center text-xs">
          <p className="text-zinc-500">
            Không nhận được mã?{" "}
            {resendCooldown > 0 ? (
              <span className="text-emerald-500 font-bold">
                Gửi lại mã ({resendCooldown}s)
              </span>
            ) : (
              <button
                onClick={handleResendOtp}
                type="button"
                className="text-emerald-500 hover:text-emerald-400 font-bold transition-colors underline decoration-dotted"
                disabled={loading}
              >
                Gửi lại mã ngay
              </button>
            )}
          </p>
          <button
            onClick={() => {
              setIsOtpSent(false);
              setErrorMsg("");
              setSuccessMsg("");
            }}
            className="text-zinc-450 hover:text-zinc-200 font-medium transition-colors cursor-pointer"
            disabled={loading}
          >
            ← Quay lại chỉnh sửa thông tin
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 text-zinc-300">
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

      {/* Social Sign Up Placeholders */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => alert("Đăng nhập bằng Google đang bảo trì.")}
          className="py-2.5 px-4 border border-zinc-800 bg-[#0c101d] opacity-50 cursor-not-allowed text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2"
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
          onClick={() => alert("Đăng nhập bằng Facebook đang bảo trì.")}
          className="py-2.5 px-4 border border-zinc-800 bg-[#0c101d] opacity-50 cursor-not-allowed text-white text-xs font-semibold rounded-lg flex items-center justify-center gap-2"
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

      {/* Alerts */}
      {errorMsg && (
        <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs font-semibold rounded-xl flex items-center gap-2 animate-fade-in">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Form */}
      <form onSubmit={handleRegisterSubmit} className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
            Họ và tên
          </label>
          <input
            type="text"
            required
            value={registrationData.fullName}
            onChange={(e) => setRegistrationData({ ...registrationData, fullName: e.target.value })}
            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-sm text-white focus:outline-none transition-colors"
            placeholder="Nguyễn Văn A"
            disabled={loading}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-zinc-400 uppercase tracking-widest mb-1.5">
            Địa chỉ Email
          </label>
          <input
            type="email"
            required
            value={registrationData.email}
            onChange={(e) => setRegistrationData({ ...registrationData, email: e.target.value })}
            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-sm text-white focus:outline-none transition-colors"
            placeholder="email@gmail.com"
            disabled={loading}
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
              disabled={loading}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-355 p-1 flex items-center justify-center"
              disabled={loading}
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
            className="mt-0.5 w-4 h-4 border border-zinc-800 bg-[#0c101d] rounded text-emerald-500 focus:ring-0 focus:ring-offset-0"
            disabled={loading}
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
          className="w-full py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 text-white font-bold rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-xl transition-all duration-200 flex items-center justify-center gap-2 disabled:opacity-50"
          disabled={loading}
        >
          {loading && <Loader2 className="w-4 h-4 animate-spin" />}
          Đăng Ký Ngay
        </button>
      </form>
    </div>
  );
}
