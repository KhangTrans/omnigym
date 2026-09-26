"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  Award,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  User,
  Mail,
  Phone,
  Lock,
  Briefcase,
  FileCheck,
  Send,
  Loader2,
  ChevronRight,
  ShieldCheck,
  Sparkles,
  CreditCard,
  Camera,
  UploadCloud,
  Check,
  RefreshCw,
} from "lucide-react";
import { toast } from "@/lib/toast";

interface CertificateItem {
  id: string;
  certificate_name: string;
  issuingOrg: string;
  certificate_url: string;
  issueDate: string;
  expiryDate: string;
  isUploading?: boolean;
}

export default function RegisterTrainerPage() {

  // Form states
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  // OTP states (đồng bộ cấu trúc với trang register)
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  // Bộ đếm ngược gửi lại OTP
  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOtpSent && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOtpSent, resendCooldown]);


  // Avatar & Identity states
  const [avatarUrl, setAvatarUrl] = useState("");
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const [identityNumber, setIdentityNumber] = useState("");
  const [identityCardFront, setIdentityCardFront] = useState("");
  const [isUploadingFront, setIsUploadingFront] = useState(false);

  const [identityCardBack, setIdentityCardBack] = useState("");
  const [isUploadingBack, setIsUploadingBack] = useState(false);

  // Professional background
  const [specialization, setSpecialization] = useState("");
  const [experienceYears, setExperienceYears] = useState<number | "">(1);
  const [bio, setBio] = useState("");

  // Certificates list (Bắt buộc tối thiểu 1 chứng chỉ)
  const [certificates, setCertificates] = useState<CertificateItem[]>([
    {
      id: "cert-1",
      certificate_name: "",
      issuingOrg: "",
      certificate_url: "",
      issueDate: "",
      expiryDate: "",
    },
  ]);

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [isSuccess, setIsSuccess] = useState(false);
  const [, setSuccessData] = useState<Record<string, unknown> | null>(null);

  // File input refs
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  // Hàm upload ảnh từ thiết bị lên hệ thống
  const uploadImage = async (file: File, folder: string): Promise<string> => {
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      throw new Error("Chỉ chấp nhận tệp hình ảnh (JPG, PNG, WEBP) hoặc tài liệu PDF.");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("Dung lượng tệp vượt quá 5 MB cho phép.");
    }

    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const res = await fetch("/api/trainers/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file: base64, folder }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Tải ảnh lên hệ thống thất bại.");
    }

    return data.url;
  };

  // Xử lý upload ảnh chân dung
  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    setErrorMsg("");
    try {
      const url = await uploadImage(file, "omnigym/trainers/avatars");
      setAvatarUrl(url);
      toast.success("Đã tải ảnh chân dung thành công!");
    } catch (err: unknown) {
      setErrorMsg((err instanceof Error ? err.message : String(err)) || "Không thể tải ảnh chân dung lên.");
      toast.error((err instanceof Error ? err.message : String(err)) || "Lỗi tải ảnh.");
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  // Xử lý upload mặt trước CCCD
  const handleFrontFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingFront(true);
    setErrorMsg("");
    try {
      const url = await uploadImage(file, "omnigym/trainers/cccd");
      setIdentityCardFront(url);
      toast.success("Đã tải ảnh mặt trước CCCD thành công!");
    } catch (err: unknown) {
      setErrorMsg((err instanceof Error ? err.message : String(err)) || "Không thể tải ảnh mặt trước CCCD.");
      toast.error((err instanceof Error ? err.message : String(err)) || "Lỗi tải ảnh.");
    } finally {
      setIsUploadingFront(false);
      if (frontInputRef.current) frontInputRef.current.value = "";
    }
  };

  // Xử lý upload mặt sau CCCD
  const handleBackFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingBack(true);
    setErrorMsg("");
    try {
      const url = await uploadImage(file, "omnigym/trainers/cccd");
      setIdentityCardBack(url);
      toast.success("Đã tải ảnh mặt sau CCCD thành công!");
    } catch (err: unknown) {
      setErrorMsg((err instanceof Error ? err.message : String(err)) || "Không thể tải ảnh mặt sau CCCD.");
      toast.error((err instanceof Error ? err.message : String(err)) || "Lỗi tải ảnh.");
    } finally {
      setIsUploadingBack(false);
      if (backInputRef.current) backInputRef.current.value = "";
    }
  };

  // Xử lý upload ảnh chứng chỉ
  const handleCertFile = async (id: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setCertificates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isUploading: true } : c))
    );
    setErrorMsg("");
    try {
      const url = await uploadImage(file, "omnigym/trainers/certificates");
      setCertificates((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, certificate_url: url, isUploading: false } : c
        )
      );
      toast.success("Đã tải ảnh chứng chỉ thành công!");
    } catch (err: unknown) {
      setErrorMsg((err instanceof Error ? err.message : String(err)) || "Không thể tải ảnh chứng chỉ.");
      toast.error((err instanceof Error ? err.message : String(err)) || "Lỗi tải ảnh chứng chỉ.");
      setCertificates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isUploading: false } : c))
      );
    }
  };


  // Xử lý nhập từng ô OTP (y hệt logic trang register)
  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    // Tự động nhảy sang ô tiếp theo
    if (value && index < 5) {
      const nextInput = document.getElementById(`trainer-otp-${index + 1}`);
      nextInput?.focus();
    }
  };

  // Xử lý dán (Paste) mã OTP tự động điền toàn bộ 6 ô
  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pastedData) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || "";
    }
    setOtp(newOtp);

    // Chuyển focus đến ô cuối cùng được paste
    const targetIdx = Math.min(pastedData.length, 5);
    const targetInput = document.getElementById(`trainer-otp-${targetIdx}`);
    targetInput?.focus();
  };

  const handleKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`trainer-otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  // Gửi mã OTP về email
  const handleSendOtp = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setErrorMsg("Vui lòng nhập địa chỉ email hợp lệ trước khi gửi mã OTP.");
      toast.error("Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }

    setOtpLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/trainers/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gửi mã OTP thất bại.");
      }

      setIsOtpSent(true);
      setResendCooldown(60);
      setOtp(["", "", "", "", "", ""]);
      toast.success(data.message || "Mã OTP đã được gửi đến email của bạn!");
    } catch (err: unknown) {
      setErrorMsg((err instanceof Error ? err.message : String(err)) || "Không thể gửi mã OTP.");
      toast.error((err instanceof Error ? err.message : String(err)) || "Gửi mã OTP thất bại.");
    } finally {
      setOtpLoading(false);
    }
  };

  // Xác thực mã OTP
  const handleVerifyOtp = async () => {
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      setErrorMsg("Vui lòng nhập đầy đủ mã OTP 6 chữ số.");
      toast.error("Vui lòng nhập đủ 6 chữ số OTP.");
      return;
    }

    setOtpLoading(true);
    setErrorMsg("");

    try {
      const res = await fetch("/api/trainers/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: email.trim().toLowerCase(),
          otp: otpCode,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Xác thực OTP thất bại.");
      }

      setIsEmailVerified(true);
      toast.success("Xác thực email thành công!");
    } catch (err: unknown) {
      setErrorMsg((err instanceof Error ? err.message : String(err)) || "Xác thực OTP thất bại.");
      toast.error((err instanceof Error ? err.message : String(err)) || "Mã OTP không hợp lệ.");
    } finally {
      setOtpLoading(false);
    }
  };

  // Thêm chứng chỉ mới
  const handleAddCertificate = () => {
    setCertificates((prev) => [
      ...prev,
      {
        id: `cert-${Date.now()}`,
        certificate_name: "",
        issuingOrg: "",
        certificate_url: "",
        issueDate: "",
        expiryDate: "",
      },
    ]);
  };

  // Xóa chứng chỉ
  const handleRemoveCertificate = (id: string) => {
    if (certificates.length <= 1) {
      toast.warning("Bạn phải đính kèm ít nhất 1 chứng chỉ thể hình.");
      return;
    }
    setCertificates((prev) => prev.filter((c) => c.id !== id));
  };

  // Cập nhật giá trị chứng chỉ
  const handleCertChange = (
    id: string,
    field: keyof Omit<CertificateItem, "id" | "isUploading">,
    value: string
  ) => {
    setCertificates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c))
    );
  };

  // Submit Form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // Validate thông tin cơ bản
    if (!fullName.trim()) {
      setErrorMsg("Vui lòng nhập họ và tên của bạn.");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("Vui lòng nhập địa chỉ email.");
      return;
    }
    if (!isEmailVerified) {
      setErrorMsg("Vui lòng gửi mã OTP và xác thực email của bạn trước khi nộp hồ sơ.");
      toast.error("Vui lòng xác thực email bằng mã OTP.");
      return;
    }
    if (!phone.trim()) {
      setErrorMsg("Vui lòng nhập số điện thoại.");
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg("Mật khẩu phải có ít nhất 6 ký tự.");
      return;
    }

    // Validate ảnh chân dung gương mặt
    if (!avatarUrl.trim()) {
      setErrorMsg("Vui lòng tải lên ảnh chân dung rõ gương mặt từ thiết bị của bạn.");
      return;
    }

    // Validate Căn cước công dân (CCCD)
    if (!identityNumber.trim()) {
      setErrorMsg("Vui lòng nhập số thẻ Căn cước công dân (CCCD).");
      return;
    }
    if (!/^[0-9]{9,12}$/.test(identityNumber.trim())) {
      setErrorMsg("Số Căn cước công dân không hợp lệ (gồm 9 hoặc 12 chữ số).");
      return;
    }
    if (!identityCardFront.trim()) {
      setErrorMsg("Vui lòng tải lên ảnh chụp mặt trước thẻ CCCD.");
      return;
    }
    if (!identityCardBack.trim()) {
      setErrorMsg("Vui lòng tải lên ảnh chụp mặt sau thẻ CCCD.");
      return;
    }

    // Validate chứng chỉ
    if (certificates.length === 0) {
      setErrorMsg("Ứng viên Huấn luyện viên bắt buộc phải tải lên ít nhất một chứng chỉ thể hình hợp lệ.");
      return;
    }

    for (let i = 0; i < certificates.length; i++) {
      const c = certificates[i];
      if (!c.certificate_name.trim()) {
        setErrorMsg(`Vui lòng nhập Tên chứng chỉ cho chứng chỉ thứ ${i + 1}.`);
        return;
      }
      if (!c.issuingOrg.trim()) {
        setErrorMsg(`Vui lòng nhập Tổ chức cấp cho chứng chỉ thứ ${i + 1}.`);
        return;
      }
      if (!c.issueDate) {
        setErrorMsg(`Vui lòng chọn Ngày cấp cho chứng chỉ thứ ${i + 1}.`);
        return;
      }
    }

    if (!agreeTerms) {
      setErrorMsg("Bạn cần cam kết các thông tin, giấy tờ tùy thân và bằng cấp cung cấp là chính xác và trung thực.");
      return;
    }

    setLoading(true);

    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        otp: otp.join(""),
        avatarUrl: avatarUrl.trim(),
        identity_number: identityNumber.trim(),
        identity_card_front: identityCardFront.trim(),
        identity_card_back: identityCardBack.trim(),
        specialization: specialization.trim() || undefined,
        experience_years: experienceYears === "" ? 0 : Number(experienceYears),
        bio: bio.trim() || undefined,
        certificates: certificates.map((c) => ({
          certificate_name: c.certificate_name.trim(),
          issuingOrg: c.issuingOrg.trim(),
          certificate_url: c.certificate_url.trim() || undefined,
          issueDate: c.issueDate,
          expiryDate: c.expiryDate || undefined,
        })),
      };

      const res = await fetch("/api/trainers/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        const errorText = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message || "Đã xảy ra lỗi khi gửi hồ sơ đăng ký.";
        throw new Error(errorText);
      }

      setSuccessData(data);
      setIsSuccess(true);
      toast.success("Hồ sơ đăng ký đã gửi thành công!");
    } catch (err: unknown) {
      setErrorMsg((err instanceof Error ? err.message : String(err)) || "Không thể kết nối đến máy chủ.");
      toast.error((err instanceof Error ? err.message : String(err)) || "Đăng ký thất bại.");
    } finally {
      setLoading(false);
    }
  };

  // Màn hình thành công (Success State)
  if (isSuccess) {
    return (
      <div className="min-h-screen bg-[#070b13] text-zinc-100 py-8 sm:py-12 px-3.5 sm:px-4 flex items-center justify-center">
        <div className="max-w-xl w-full bg-zinc-900/80 border border-emerald-500/30 rounded-xl sm:rounded-2xl p-5 sm:p-8 backdrop-blur-xl shadow-2xl text-center">
          <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto mb-4 sm:mb-6">
            <CheckCircle2 className="w-8 h-8 sm:w-9 sm:h-9" />
          </div>

          <h2 className="text-xl sm:text-3xl font-bold text-white mb-2 sm:mb-3 leading-tight">
            Hồ sơ đã được gửi thành công!
          </h2>
          <p className="text-zinc-300 text-xs sm:text-base leading-relaxed mb-5 sm:mb-6">
            Cảm ơn bạn <strong className="text-emerald-400">{fullName}</strong> đã quan tâm và đăng ký gia nhập đội ngũ Huấn luyện viên chuyên nghiệp tại OmniGym.
          </p>

          <div className="bg-zinc-800/60 border border-zinc-700/50 rounded-xl p-4 sm:p-5 text-left mb-5 sm:mb-6 space-y-2.5 sm:space-y-3">
            <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
              <span className="text-zinc-400">Trạng thái hồ sơ:</span>
              <span className="inline-flex items-center w-fit px-2.5 py-0.5 sm:py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30">
                Chờ duyệt (PENDING)
              </span>
            </div>
            <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
              <span className="text-zinc-400">Email nhận kết quả:</span>
              <span className="text-zinc-200 font-mono text-xs break-all">{email}</span>
            </div>
            <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
              <span className="text-zinc-400">Số CCCD xác thực:</span>
              <span className="text-zinc-200 font-mono text-xs">{identityNumber}</span>
            </div>
            <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
              <span className="text-zinc-400">Ảnh CCCD & Chân dung:</span>
              <span className="text-emerald-400 font-semibold flex items-center gap-1 text-xs sm:text-sm">
                <Check className="w-4 h-4 shrink-0" /> Đã hoàn tất tải lên
              </span>
            </div>
            <div className="flex flex-col xs:flex-row xs:items-center justify-between gap-1 text-xs sm:text-sm">
              <span className="text-zinc-400">Số chứng chỉ đã gửi:</span>
              <span className="text-zinc-200 font-semibold">{certificates.length} văn bằng</span>
            </div>
            <div className="pt-2 border-t border-zinc-700/40 text-[11px] sm:text-xs text-zinc-400 leading-relaxed">
              📧 <strong>Lưu ý:</strong> Một email xác nhận đã được gửi tự động đến hòm thư của bạn. Quản lý phòng gym sẽ thẩm định hồ sơ, đối chiếu giấy tờ tùy thân trong vòng <strong>3 - 5 ngày làm việc</strong> và gửi hướng dẫn kích hoạt tài khoản.
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5 sm:gap-3 justify-center w-full">
            <Link
              href="/"
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-sm font-medium transition text-center"
            >
              Về Trang chủ
            </Link>
            <Link
              href="/huan-luyen-vien"
              className="w-full sm:w-auto px-6 py-3 sm:py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-medium transition text-center"
            >
              Xem Đội ngũ Huấn luyện viên
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#070b13] text-zinc-100 py-6 sm:py-10 px-3.5 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb navigation */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-zinc-400 mb-4 sm:mb-6">
          <Link href="/" className="hover:text-zinc-200 transition">Trang chủ</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href="/huan-luyen-vien" className="hover:text-zinc-200 transition">Huấn luyện viên</Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-emerald-400 font-medium">Đăng ký làm HLV</span>
        </div>

        {/* Hero Header */}
        <div className="bg-gradient-to-r from-emerald-950/40 via-zinc-900/60 to-blue-950/30 border border-emerald-500/20 rounded-xl sm:rounded-2xl p-4 sm:p-8 mb-6 sm:mb-8 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] sm:text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 mb-2.5 sm:mb-3">
              <Sparkles className="w-3.5 h-3.5 shrink-0" /> Tuyển dụng Huấn luyện viên cá nhân (PT)
            </div>
            <h1 className="text-xl sm:text-3xl lg:text-4xl font-extrabold text-white tracking-tight mb-2 sm:mb-3 leading-tight">
              Gia nhập đội ngũ Huấn luyện viên OmniGym
            </h1>
            <p className="text-zinc-300 text-xs sm:text-base max-w-2xl leading-relaxed">
              Trở thành đối tác huấn luyện viên chuyên nghiệp tại hệ thống phòng tập OmniGym. Tải lên hình ảnh CCCD, ảnh chân dung và chứng chỉ chuyên môn trực tiếp từ thiết bị để hoàn tất hồ sơ ứng tuyển.
            </p>
          </div>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="mb-5 sm:mb-6 p-3.5 sm:p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-200">Không thể gửi hồ sơ:</p>
              <p className="text-xs sm:text-sm mt-0.5 text-red-300/90">{errorMsg}</p>
            </div>
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
          {/* Section 1: Thông tin cá nhân & tài khoản */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
            <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center">
                <User className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">1. Thông tin cá nhân & Tài khoản</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Thông tin dùng để định danh và đăng nhập sau khi hồ sơ được duyệt</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-5">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Họ và tên đầy đủ <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder="Nguyễn Văn Huấn"
                    className="w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div className="sm:col-span-2">
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-semibold text-zinc-300">
                    Địa chỉ Email <span className="text-red-400">*</span>
                  </label>
                  {isEmailVerified && (
                    <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-2.5 py-0.5 rounded-full">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Đã xác thực OTP
                    </span>
                  )}
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <div className="relative flex-1">
                    <Mail className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
                    <input
                      type="email"
                      required
                      value={email}
                      disabled={isEmailVerified || loading}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (isOtpSent || isEmailVerified) {
                          setIsOtpSent(false);
                          setIsEmailVerified(false);
                          setOtp(["", "", "", "", "", ""]);
                        }
                      }}
                      placeholder="huan.nguyen@example.com"
                      className={`w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none transition ${
                        isEmailVerified
                          ? "border-emerald-500/50 bg-emerald-950/20 text-emerald-200"
                          : "border-zinc-700/60 focus:border-emerald-500"
                      }`}
                    />
                  </div>

                  {!isEmailVerified ? (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={otpLoading || (isOtpSent && resendCooldown > 0)}
                      className="px-4 py-2.5 shrink-0 bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 text-white text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer shadow-sm disabled:cursor-not-allowed"
                    >
                      {otpLoading && !isOtpSent ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                          <span>Đang gửi...</span>
                        </>
                      ) : isOtpSent ? (
                        <span>Gửi lại {resendCooldown > 0 ? `(${resendCooldown}s)` : ""}</span>
                      ) : (
                        <span>Nhận mã OTP</span>
                      )}
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setIsEmailVerified(false);
                        setIsOtpSent(false);
                        setOtp(["", "", "", "", "", ""]);
                      }}
                      className="px-3.5 py-2.5 shrink-0 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 text-xs font-medium rounded-xl transition cursor-pointer"
                    >
                      Đổi email
                    </button>
                  )}
                </div>

                <span className="text-[11px] text-zinc-500 mt-1 block">
                  Email nhận thông báo kết quả xét duyệt và dùng để đăng nhập vào hệ thống
                </span>

                {/* Khối nhập mã OTP 6 số (giao diện và phím điều hướng y hệt trang đăng ký) */}
                {isOtpSent && !isEmailVerified && (
                  <div className="mt-3 p-3.5 sm:p-4 rounded-xl bg-[#0c101d] border border-emerald-500/30 space-y-3 animate-in fade-in">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs">
                      <div className="flex items-center gap-1.5 font-bold text-white">
                        <ShieldCheck className="w-4 h-4 text-emerald-400" />
                        <span>Xác thực OTP</span>
                      </div>
                      <span className="text-[11px] text-zinc-400">
                        Đã gửi mã 6 chữ số tới <span className="text-emerald-400 font-medium">{email}</span>
                      </span>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
                      <div className="flex gap-1.5 sm:gap-2">
                        {otp.map((digit, idx) => (
                          <input
                            key={idx}
                            id={`trainer-otp-${idx}`}
                            type="text"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(idx, e.target.value)}
                            onKeyDown={(e) => handleKeyDown(idx, e)}
                            onPaste={handlePaste}
                            className="w-10 h-12 sm:w-11 sm:h-13 bg-zinc-900 border border-zinc-750 focus:border-emerald-500 rounded-xl text-center text-lg sm:text-xl font-bold text-white focus:outline-none transition-all"
                            disabled={otpLoading}
                          />
                        ))}
                      </div>

                      <button
                        type="button"
                        onClick={handleVerifyOtp}
                        disabled={otpLoading || otp.join("").length !== 6}
                        className="px-4 py-3 bg-gradient-to-r from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700 disabled:opacity-50 text-white font-bold text-xs rounded-xl shadow-md transition flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                      >
                        {otpLoading ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Check className="w-3.5 h-3.5" />
                        )}
                        Xác Thực & Hoàn Tất
                      </button>
                    </div>

                    <div className="flex items-center justify-between text-xs pt-2 border-t border-zinc-800">
                      <span className="text-zinc-500 text-[11px]">
                        Chưa nhận được mã?{" "}
                        {resendCooldown > 0 ? (
                          <span className="text-zinc-400">Gửi lại sau {resendCooldown}s</span>
                        ) : (
                          <button
                            type="button"
                            onClick={handleSendOtp}
                            disabled={otpLoading}
                            className="text-emerald-400 hover:underline font-bold cursor-pointer"
                          >
                            Gửi lại ngay
                          </button>
                        )}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Số điện thoại liên lạc <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="0987654321"
                    className="w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Mật khẩu khởi tạo <span className="text-red-400">*</span>
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Tối thiểu 6 ký tự"
                    className="w-full pl-10 pr-10 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 sm:top-3 text-zinc-500 hover:text-zinc-300"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {/* Ảnh chân dung gương mặt - Upload trực tiếp từ thiết bị */}
            <div className="pt-4 border-t border-zinc-800/80">
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Ảnh chân dung / Gương mặt ứng viên <span className="text-red-400">*</span>
              </label>

              <input
                type="file"
                ref={avatarInputRef}
                accept="image/*"
                className="hidden"
                onChange={handleAvatarFile}
              />

              <div className="flex flex-col sm:flex-row items-center gap-3.5 sm:gap-4 bg-zinc-950/40 p-3.5 sm:p-4 rounded-xl border border-zinc-800">
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-zinc-900 border border-zinc-750 flex items-center justify-center overflow-hidden shrink-0 relative group">
                  {isUploadingAvatar ? (
                    <div className="flex flex-col items-center gap-1.5 text-emerald-400">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="text-[10px] font-semibold">Đang upload...</span>
                    </div>
                  ) : avatarUrl ? (
                    <>
                      <img src={avatarUrl} alt="Portrait" className="w-full h-full object-cover" />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center">
                        <button
                          type="button"
                          onClick={() => avatarInputRef.current?.click()}
                          className="p-1.5 bg-zinc-800 text-white rounded-full hover:bg-zinc-700"
                          title="Thay đổi ảnh"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </>
                  ) : (
                    <Camera className="w-7 h-7 sm:w-8 sm:h-8 text-zinc-600" />
                  )}
                </div>

                <div className="flex-1 w-full text-center sm:text-left">
                  <div className="flex flex-col sm:flex-row sm:items-center gap-2 mb-2">
                    <button
                      type="button"
                      disabled={isUploadingAvatar}
                      onClick={() => avatarInputRef.current?.click()}
                      className="w-full sm:w-auto px-4 py-2.5 sm:py-2 rounded-xl bg-emerald-600/20 hover:bg-emerald-600/30 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center justify-center gap-2 transition disabled:opacity-50"
                    >
                      <UploadCloud className="w-4 h-4 shrink-0" />
                      {avatarUrl ? "Thay đổi ảnh chân dung" : "Tải ảnh từ thiết bị"}
                    </button>
                    {avatarUrl && (
                      <span className="text-xs text-emerald-400 flex items-center justify-center gap-1 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20 w-fit mx-auto sm:mx-0">
                        <Check className="w-3.5 h-3.5 shrink-0" /> Đã tải lên
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-zinc-500 leading-normal">
                    Ảnh chụp trực diện, rõ nét gương mặt, phông nền sáng (JPG, PNG, WEBP, tối đa 5 MB).
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Xác thực Căn cước công dân (CCCD) */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
            <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center">
                <CreditCard className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-2">
                  2. Xác thực định danh Căn cước công dân (CCCD)
                  <span className="text-[11px] px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30">
                    Bắt buộc
                  </span>
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">Tải lên ảnh 2 mặt thẻ CCCD từ thiết bị để phục vụ xác minh danh tính</p>
              </div>
            </div>

            <div className="mb-5">
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Số Căn cước công dân (12 chữ số) <span className="text-red-400">*</span>
              </label>
              <div className="relative">
                <CreditCard className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
                <input
                  type="text"
                  required
                  maxLength={12}
                  value={identityNumber}
                  onChange={(e) => setIdentityNumber(e.target.value)}
                  placeholder="001201012345"
                  className="w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition font-mono"
                />
              </div>
            </div>

            {/* Upload CCCD 2 mặt */}
            <input
              type="file"
              ref={frontInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleFrontFile}
            />
            <input
              type="file"
              ref={backInputRef}
              accept="image/*"
              className="hidden"
              onChange={handleBackFile}
            />

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              {/* Mặt trước CCCD */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-950/50 border border-zinc-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-zinc-300">
                      Ảnh CCCD Mặt Trước <span className="text-red-400">*</span>
                    </label>
                    {identityCardFront && (
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        <Check className="w-3 h-3 shrink-0" /> Đã tải lên
                      </span>
                    )}
                  </div>

                  <div
                    onClick={() => !isUploadingFront && frontInputRef.current?.click()}
                    className="h-44 sm:h-36 rounded-lg bg-zinc-900 border border-dashed border-zinc-700 hover:border-emerald-500/50 cursor-pointer flex items-center justify-center overflow-hidden transition relative group mb-3"
                  >
                    {isUploadingFront ? (
                      <div className="flex flex-col items-center gap-2 text-emerald-400">
                        <Loader2 className="w-7 h-7 animate-spin" />
                        <span className="text-xs font-medium">Đang tải lên...</span>
                      </div>
                    ) : identityCardFront ? (
                      <>
                        <img src={identityCardFront} alt="CCCD Mặt trước" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold gap-1">
                          <RefreshCw className="w-4 h-4" /> Bấm để đổi ảnh
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-3">
                        <UploadCloud className="w-8 h-8 text-zinc-500 mx-auto mb-1 group-hover:text-emerald-400 transition" />
                        <p className="text-xs font-semibold text-zinc-300">Tải ảnh mặt trước từ thiết bị</p>
                        <span className="text-[11px] text-zinc-500 block mt-0.5">Nhấp để chọn tệp (tối đa 5 MB)</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isUploadingFront}
                  onClick={() => frontInputRef.current?.click()}
                  className="w-full py-2.5 sm:py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs font-semibold text-zinc-200 transition"
                >
                  {identityCardFront ? "Chọn ảnh khác" : "Chọn ảnh từ máy"}
                </button>
              </div>

              {/* Mặt sau CCCD */}
              <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-950/50 border border-zinc-800 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <label className="text-xs font-semibold text-zinc-300">
                      Ảnh CCCD Mặt Sau <span className="text-red-400">*</span>
                    </label>
                    {identityCardBack && (
                      <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                        <Check className="w-3 h-3 shrink-0" /> Đã tải lên
                      </span>
                    )}
                  </div>

                  <div
                    onClick={() => !isUploadingBack && backInputRef.current?.click()}
                    className="h-44 sm:h-36 rounded-lg bg-zinc-900 border border-dashed border-zinc-700 hover:border-emerald-500/50 cursor-pointer flex items-center justify-center overflow-hidden transition relative group mb-3"
                  >
                    {isUploadingBack ? (
                      <div className="flex flex-col items-center gap-2 text-emerald-400">
                        <Loader2 className="w-7 h-7 animate-spin" />
                        <span className="text-xs font-medium">Đang tải lên...</span>
                      </div>
                    ) : identityCardBack ? (
                      <>
                        <img src={identityCardBack} alt="CCCD Mặt sau" className="w-full h-full object-cover" />
                        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold gap-1">
                          <RefreshCw className="w-4 h-4" /> Bấm để đổi ảnh
                        </div>
                      </>
                    ) : (
                      <div className="text-center p-3">
                        <UploadCloud className="w-8 h-8 text-zinc-500 mx-auto mb-1 group-hover:text-emerald-400 transition" />
                        <p className="text-xs font-semibold text-zinc-300">Tải ảnh mặt sau từ thiết bị</p>
                        <span className="text-[11px] text-zinc-500 block mt-0.5">Nhấp để chọn tệp (tối đa 5 MB)</span>
                      </div>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isUploadingBack}
                  onClick={() => backInputRef.current?.click()}
                  className="w-full py-2.5 sm:py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs font-semibold text-zinc-200 transition"
                >
                  {identityCardBack ? "Chọn ảnh khác" : "Chọn ảnh từ máy"}
                </button>
              </div>
            </div>
          </div>

          {/* Section 3: Chuyên môn & Kinh nghiệm */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
            <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
              <div className="w-9 h-9 shrink-0 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center">
                <Briefcase className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base sm:text-lg font-bold text-white">3. Chuyên môn & Kinh nghiệm làm việc</h3>
                <p className="text-xs text-zinc-400 mt-0.5">Giới thiệu thế mạnh và kinh nghiệm đào tạo của bạn</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4 mb-4">
              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Chuyên môn thế mạnh
                </label>
                <input
                  type="text"
                  value={specialization}
                  onChange={(e) => setSpecialization(e.target.value)}
                  placeholder="Ví dụ: Tăng cơ giảm mỡ, Thể hình, Calisthenics"
                  className="w-full px-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                  Số năm kinh nghiệm làm HLV (năm)
                </label>
                <input
                  type="number"
                  min="0"
                  max="40"
                  value={experienceYears}
                  onChange={(e) => setExperienceYears(e.target.value === "" ? "" : Number(e.target.value))}
                  placeholder="1"
                  className="w-full px-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Tiểu sử / Giới thiệu bản thân
              </label>
              <textarea
                rows={3}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder="Chia sẻ về phong cách huấn luyện, thành tích và mục tiêu nghề nghiệp của bạn..."
                className="w-full px-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>
          </div>

          {/* Section 4: Bằng cấp & Chứng chỉ chuyên môn */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
              <div className="flex items-start sm:items-center gap-3">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20 flex items-center justify-center">
                  <Award className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-2">
                    4. Bằng cấp & Chứng chỉ thể hình
                    <span className="text-[11px] px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30">
                      Bắt buộc
                    </span>
                  </h3>
                  <p className="text-xs text-zinc-400 mt-0.5">Bắt buộc tối thiểu 1 chứng chỉ hợp lệ (NASM, ACE, FISAF hoặc tương đương)</p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleAddCertificate}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-3.5 py-2 sm:py-1.5 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold transition"
              >
                <Plus className="w-3.5 h-3.5 shrink-0" /> Thêm chứng chỉ khác
              </button>
            </div>

            {/* Danh sách chứng chỉ */}
            <div className="space-y-4">
              {certificates.map((cert, index) => (
                <div
                  key={cert.id}
                  className="bg-zinc-950/50 border border-zinc-800/80 rounded-xl p-3.5 sm:p-4 relative transition hover:border-zinc-700"
                >
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-xs font-bold text-emerald-400 flex items-center gap-1.5">
                      <FileCheck className="w-4 h-4 shrink-0" /> Chứng chỉ #{index + 1}
                    </span>
                    {certificates.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleRemoveCertificate(cert.id)}
                        className="text-zinc-500 hover:text-red-400 transition p-1"
                        title="Xóa chứng chỉ này"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                        Tên chứng chỉ / bằng cấp <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={cert.certificate_name}
                        onChange={(e) => handleCertChange(cert.id, "certificate_name", e.target.value)}
                        placeholder="VD: NASM Certified Personal Trainer"
                        className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                        Tổ chức cấp bằng <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="text"
                        required
                        value={cert.issuingOrg}
                        onChange={(e) => handleCertChange(cert.id, "issuingOrg", e.target.value)}
                        placeholder="VD: National Academy of Sports Medicine"
                        className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                        Ngày cấp <span className="text-red-400">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={cert.issueDate}
                        onChange={(e) => handleCertChange(cert.id, "issueDate", e.target.value)}
                        className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-zinc-300 mb-1">
                        Ngày hết hạn (nếu có)
                      </label>
                      <input
                        type="date"
                        value={cert.expiryDate}
                        onChange={(e) => handleCertChange(cert.id, "expiryDate", e.target.value)}
                        className="w-full px-3 py-2.5 sm:py-2 bg-zinc-900 border border-zinc-700/50 rounded-lg text-base sm:text-xs text-zinc-100 focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>

                  {/* Upload File Bằng cấp từ thiết bị */}
                  <div className="pt-2.5 border-t border-zinc-850">
                    <div className="flex items-center justify-between mb-2">
                      <label className="text-[11px] font-semibold text-zinc-300">
                        Tệp chứng chỉ / văn bằng scan
                      </label>
                      {cert.certificate_url && (
                        <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          <Check className="w-3 h-3 shrink-0" /> Đã tải lên
                        </span>
                      )}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-3">
                      <label className="cursor-pointer inline-flex items-center justify-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs font-semibold text-zinc-200 transition w-full sm:w-auto">
                        {cert.isUploading ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400 shrink-0" />
                            <span>Đang upload...</span>
                          </>
                        ) : (
                          <>
                            <UploadCloud className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                            <span>{cert.certificate_url ? "Chọn lại tệp khác" : "Tải tệp từ thiết bị"}</span>
                          </>
                        )}
                        <input
                          type="file"
                          accept="image/*,application/pdf"
                          className="hidden"
                          disabled={cert.isUploading}
                          onChange={(e) => handleCertFile(cert.id, e)}
                        />
                      </label>

                      {cert.certificate_url && (
                        <a
                          href={cert.certificate_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-xs text-emerald-400 hover:underline truncate max-w-full sm:max-w-xs block text-center sm:text-left"
                        >
                          Xem tệp đã tải lên ↗
                        </a>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 5: Cam kết & Submit */}
          <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
            <label className="flex items-start gap-2.5 sm:gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={agreeTerms}
                onChange={(e) => setAgreeTerms(e.target.checked)}
                className="mt-1 w-4 h-4 shrink-0 rounded border-zinc-700 bg-zinc-950 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-zinc-900"
              />
              <span className="text-xs text-zinc-300 leading-relaxed select-none">
                Tôi cam kết toàn bộ thông tin cá nhân, ảnh CCCD/CMND và bằng cấp, chứng chỉ thể hình cung cấp trên là hoàn toàn chính xác và trung thực. Tôi đồng ý để Ban Quản lý OmniGym tiến hành thẩm định và liên hệ qua email/số điện thoại đã đăng ký.
              </span>
            </label>

            <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-zinc-800">
              <p className="text-xs text-zinc-400 flex items-start sm:items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
                <span>Thông tin và giấy tờ tùy thân của bạn được bảo mật tuyệt đối theo chính sách tuyển dụng OmniGym.</span>
              </p>

              <button
                type="submit"
                disabled={loading || isUploadingAvatar || isUploadingFront || isUploadingBack}
                className="w-full sm:w-auto px-8 py-3.5 sm:py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                    <span>Đang gửi hồ sơ...</span>
                  </>
                ) : (
                  <>
                    <Send className="w-4 h-4 shrink-0" />
                    <span>Nộp Hồ Sơ Đăng Ký</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
