"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Sparkles,
  Check,
  ShieldCheck,
  Loader2,
  Send,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { CertificateItem } from "./components/types";
import { RegistrationSuccessCard } from "./components/RegistrationSuccessCard";
import { PersonalInfoSection } from "./components/PersonalInfoSection";
import { IdentitySection } from "./components/IdentitySection";
import { ProfessionalSection } from "./components/ProfessionalSection";
import { CertificatesSection } from "./components/CertificatesSection";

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
  const [isKycVerified, setIsKycVerified] = useState(false);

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

  // File input refs
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  // Active Step state (1, 2, 3, 4)
  const [activeStep, setActiveStep] = useState(1);

  const goToStep = (step: number) => {
    if (step > 1) {
      if (!fullName.trim() || !email.trim() || !phone.trim()) {
        toast.warning("Vui lòng hoàn thành thông tin và xác thực email ở Bước 1 trước.");
        return;
      }
      if (!isEmailVerified) {
        toast.warning("Vui lòng hoàn thành thông tin và xác thực email ở Bước 1 trước.");
        return;
      }
    }
    setActiveStep(step);
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  // Hàm upload ảnh từ thiết bị lên hệ thống
  const uploadImage = async (file: File, folder: string): Promise<string> => {
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      throw new Error(
        "Chỉ chấp nhận tệp hình ảnh (JPG, PNG, WEBP) hoặc tài liệu PDF."
      );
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
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Không thể tải ảnh chân dung lên.";
      setErrorMsg(msg);
      toast.error(msg);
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
      const url = await uploadImage(file, "omnigym/trainers/identity");
      setIdentityCardFront(url);
      toast.success("Đã tải ảnh mặt trước CCCD thành công!");
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Không thể tải ảnh mặt trước CCCD.";
      setErrorMsg(msg);
      toast.error(msg);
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
      const url = await uploadImage(file, "omnigym/trainers/identity");
      setIdentityCardBack(url);
      toast.success("Đã tải ảnh mặt sau CCCD thành công!");
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Không thể tải ảnh mặt sau CCCD.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsUploadingBack(false);
      if (backInputRef.current) backInputRef.current.value = "";
    }
  };

  // Xử lý upload ảnh chứng chỉ kèm tiền kiểm tra (Pre-check)
  const handleCertFile = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isEmailVerified) {
      toast.warning("Vui lòng hoàn thành thông tin và xác thực email ở Bước 1 trước.");
      if (e.target) e.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      toast.error(
        "Chỉ chấp nhận tệp hình ảnh (JPG, PNG, WEBP) hoặc tài liệu PDF."
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("Dung lượng tệp vượt quá 10 MB cho phép.");
      return;
    }

    setCertificates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isUploading: true } : c))
    );
    setErrorMsg("");

    try {
      // 1. Chuyển đổi file sang Base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // 2. BƯỚC 3: Gọi API Pre-check kiểm tra độ phân giải, màu sắc và Google Vision OCR
      const checkRes = await fetch("/api/trainers/certificates/pre-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file: base64 }),
      });

      const checkData = await checkRes.json().catch(() => ({}));

      if (!checkRes.ok || checkData.valid === false) {
        let reason = checkData.reason;
        if (!reason) {
          const rawMsg = typeof checkData.message === "string" ? checkData.message : "";
          if (rawMsg && !rawMsg.includes("Cannot ") && !rawMsg.includes("POST /")) {
            reason = rawMsg;
          } else {
            reason = "Ảnh chứng chỉ không đáp ứng tiêu chuẩn kiểm định hoặc tệp không hợp lệ.";
          }
        }
        setErrorMsg(reason);
        toast.error(reason);
        setCertificates((prev) =>
          prev.map((c) => (c.id === id ? { ...c, isUploading: false } : c))
        );
        if (e.target) e.target.value = "";
        return;
      }

      toast.success("Ảnh chứng chỉ hợp lệ! Đang lưu trữ tệp...");

      // 3. Tiến hành upload lên Cloudinary sau khi đã qua bước kiểm tra
      const url = await uploadImage(file, "omnigym/trainers/certificates");
      setCertificates((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, certificate_url: url, isUploading: false } : c
        )
      );
      toast.success("Đã tải ảnh chứng chỉ thành công!");
    } catch (err: unknown) {
      let msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Không thể kiểm tra hoặc tải ảnh chứng chỉ.";
      if (msg.includes("fetch failed") || msg.includes("Cannot ")) {
        msg = "Lỗi kết nối máy chủ khi tải ảnh chứng chỉ. Vui lòng thử lại.";
      }
      setErrorMsg(msg);
      toast.error(msg);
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
    const pastedData = e.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 6);
    if (!pastedData) return;

    const newOtp = [...otp];
    for (let i = 0; i < 6; i++) {
      newOtp[i] = pastedData[i] || "";
    }
    setOtp(newOtp);

    const targetIdx = Math.min(pastedData.length, 5);
    const targetInput = document.getElementById(`trainer-otp-${targetIdx}`);
    targetInput?.focus();
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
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
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Không thể gửi mã OTP.";
      setErrorMsg(msg);
      toast.error(msg);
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
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Xác thực OTP thất bại.";
      setErrorMsg(msg);
      toast.error(msg);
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
      setErrorMsg(
        "Vui lòng gửi mã OTP và xác thực email của bạn trước khi nộp hồ sơ."
      );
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
      setErrorMsg(
        "Vui lòng tải lên ảnh chân dung rõ gương mặt từ thiết bị của bạn."
      );
      return;
    }

    // Validate Căn cước công dân (CCCD): Bắt buộc hoàn tất eKYC hoặc tải ảnh CCCD hợp lệ
    if (!isKycVerified && !identityNumber.trim()) {
      setErrorMsg("Vui lòng hoàn tất xác thực eKYC hoặc nhập số thẻ CCCD.");
      return;
    }
    if (identityNumber.trim() && !/^[0-9]{9,12}$/.test(identityNumber.trim())) {
      setErrorMsg("Số Căn cước công dân không hợp lệ (gồm 9 hoặc 12 chữ số).");
      return;
    }
    if (!isKycVerified && !identityCardFront.trim()) {
      setErrorMsg("Vui lòng xác thực eKYC hoặc tải lên ảnh chụp mặt trước thẻ CCCD.");
      return;
    }
    if (!isKycVerified && !identityCardBack.trim()) {
      setErrorMsg("Vui lòng xác thực eKYC hoặc tải lên ảnh chụp mặt sau thẻ CCCD.");
      return;
    }

    // Validate chứng chỉ
    if (certificates.length === 0) {
      setErrorMsg(
        "Ứng viên Huấn luyện viên bắt buộc phải tải lên ít nhất một chứng chỉ thể hình hợp lệ."
      );
      return;
    }

    const todayStr = new Date().toISOString().split("T")[0];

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
      if (c.issueDate > todayStr) {
        setErrorMsg('Ngày cấp chứng chỉ không hợp lệ.');
        return;
      }
      if (c.expiryDate && c.expiryDate <= c.issueDate) {
        setErrorMsg('Ngày hết hạn chứng chỉ không hợp lệ.');
        return;
      }
    }

    if (!agreeTerms) {
      setErrorMsg(
        "Bạn cần cam kết các thông tin, giấy tờ tùy thân và bằng cấp cung cấp là chính xác và trung thực."
      );
      return;
    }

    setLoading(true);

    try {
      const payload = {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        avatarUrl: avatarUrl.trim() || undefined,
        identity_number: identityNumber.trim(),
        identity_card_front: identityCardFront.trim(),
        identity_card_back: identityCardBack.trim(),
        specialization: specialization.trim() || undefined,
        experience_years:
          experienceYears !== "" ? Number(experienceYears) : undefined,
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
        const errorDetail =
          Array.isArray(data.message) && data.message.length > 0
            ? data.message.join(", ")
            : data.message;
        throw new Error(
          errorDetail || "Nộp hồ sơ Huấn luyện viên thất bại. Vui lòng thử lại."
        );
      }

      toast.success(
        "Hồ sơ đăng ký Huấn luyện viên đã được tiếp nhận thành công!"
      );
      setIsSuccess(true);
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Đã xảy ra lỗi khi gửi hồ sơ.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

  // Màn hình thông báo nộp đơn thành công
  if (isSuccess) {
    return (
      <RegistrationSuccessCard
        fullName={fullName}
        email={email}
        identityNumber={identityNumber}
        certificatesCount={certificates.length}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#070b13] text-zinc-100 py-6 sm:py-10 px-3.5 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb navigation */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-zinc-400 mb-4 sm:mb-6">
          <Link href="/" className="hover:text-zinc-200 transition">
            Trang chủ
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href="/huan-luyen-vien" className="hover:text-zinc-200 transition">
            Huấn luyện viên
          </Link>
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

        {/* Timeline 4 Bước (Mẫu Stepper Header chuyển màu theo bước) */}
        <div className="bg-zinc-900/80 border border-zinc-800/90 rounded-2xl p-4 sm:p-6 mb-6 sm:mb-8 shadow-xl backdrop-blur-md">
          <div className="flex items-center justify-between gap-1 sm:gap-2">
            {/* Step 1 */}
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="flex-1 flex flex-col items-center text-center group cursor-pointer"
            >
              <div className="flex items-center w-full">
                <div className="flex-1 h-0.5 bg-transparent" />
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 transition-all duration-300 shadow-md ${
                    activeStep > 1
                      ? "bg-emerald-500 text-white shadow-emerald-500/30 ring-4 ring-emerald-500/20"
                      : activeStep === 1
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ring-4 ring-emerald-500/30 scale-105"
                      : "bg-zinc-800 text-zinc-500 border border-zinc-700/60"
                  }`}
                >
                  {activeStep > 1 ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    "1"
                  )}
                </div>
                <div
                  className={`flex-1 h-0.5 transition-colors duration-300 ${
                    activeStep >= 2 ? "bg-emerald-500" : "bg-zinc-800"
                  }`}
                />
              </div>
              <div className="mt-2.5">
                <p
                  className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider transition ${
                    activeStep >= 1 ? "text-emerald-400" : "text-zinc-500"
                  }`}
                >
                  Bước 1
                </p>
                <p
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 line-clamp-1 transition ${
                    activeStep >= 1 ? "text-zinc-200" : "text-zinc-500"
                  }`}
                >
                  Tài Khoản & Cá Nhân
                </p>
                <p className="text-[10px] text-zinc-400 hidden md:block">
                  Họ tên, email, SĐT, mật khẩu
                </p>
              </div>
            </button>

            {/* Step 2 */}
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="flex-1 flex flex-col items-center text-center group cursor-pointer"
            >
              <div className="flex items-center w-full">
                <div
                  className={`flex-1 h-0.5 transition-colors duration-300 ${
                    activeStep >= 2 ? "bg-emerald-500" : "bg-zinc-800"
                  }`}
                />
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 transition-all duration-300 shadow-md ${
                    activeStep > 2
                      ? "bg-emerald-500 text-white shadow-emerald-500/30 ring-4 ring-emerald-500/20"
                      : activeStep === 2
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ring-4 ring-emerald-500/30 scale-105"
                      : "bg-zinc-800 text-zinc-500 border border-zinc-700/60"
                  }`}
                >
                  {activeStep > 2 ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    "2"
                  )}
                </div>
                <div
                  className={`flex-1 h-0.5 transition-colors duration-300 ${
                    activeStep >= 3 ? "bg-emerald-500" : "bg-zinc-800"
                  }`}
                />
              </div>
              <div className="mt-2.5">
                <p
                  className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider transition ${
                    activeStep >= 2 ? "text-emerald-400" : "text-zinc-500"
                  }`}
                >
                  Bước 2
                </p>
                <p
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 line-clamp-1 transition ${
                    activeStep >= 2 ? "text-zinc-200" : "text-zinc-500"
                  }`}
                >
                  Định Danh CCCD
                </p>
                <p className="text-[10px] text-zinc-400 hidden md:block">
                  Số CCCD & 2 mặt thẻ scan
                </p>
              </div>
            </button>

            {/* Step 3 */}
            <button
              type="button"
              onClick={() => goToStep(3)}
              className="flex-1 flex flex-col items-center text-center group cursor-pointer"
            >
              <div className="flex items-center w-full">
                <div
                  className={`flex-1 h-0.5 transition-colors duration-300 ${
                    activeStep >= 3 ? "bg-emerald-500" : "bg-zinc-800"
                  }`}
                />
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 transition-all duration-300 shadow-md ${
                    activeStep > 3
                      ? "bg-emerald-500 text-white shadow-emerald-500/30 ring-4 ring-emerald-500/20"
                      : activeStep === 3
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ring-4 ring-emerald-500/30 scale-105"
                      : "bg-zinc-800 text-zinc-500 border border-zinc-700/60"
                  }`}
                >
                  {activeStep > 3 ? (
                    <Check className="w-4 h-4 stroke-[3]" />
                  ) : (
                    "3"
                  )}
                </div>
                <div
                  className={`flex-1 h-0.5 transition-colors duration-300 ${
                    activeStep >= 4 ? "bg-emerald-500" : "bg-zinc-800"
                  }`}
                />
              </div>
              <div className="mt-2.5">
                <p
                  className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider transition ${
                    activeStep >= 3 ? "text-emerald-400" : "text-zinc-500"
                  }`}
                >
                  Bước 3
                </p>
                <p
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 line-clamp-1 transition ${
                    activeStep >= 3 ? "text-zinc-200" : "text-zinc-500"
                  }`}
                >
                  Chuyên Môn & KN
                </p>
                <p className="text-[10px] text-zinc-400 hidden md:block">
                  Chuyên môn & năm kinh nghiệm
                </p>
              </div>
            </button>

            {/* Step 4 */}
            <button
              type="button"
              onClick={() => goToStep(4)}
              className="flex-1 flex flex-col items-center text-center group cursor-pointer"
            >
              <div className="flex items-center w-full">
                <div
                  className={`flex-1 h-0.5 transition-colors duration-300 ${
                    activeStep >= 4 ? "bg-emerald-500" : "bg-zinc-800"
                  }`}
                />
                <div
                  className={`w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center font-bold text-xs sm:text-sm shrink-0 transition-all duration-300 shadow-md ${
                    activeStep === 4
                      ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/40 ring-4 ring-emerald-500/30 scale-105"
                      : "bg-zinc-800 text-zinc-500 border border-zinc-700/60"
                  }`}
                >
                  4
                </div>
                <div className="flex-1 h-0.5 bg-transparent" />
              </div>
              <div className="mt-2.5">
                <p
                  className={`text-[11px] sm:text-xs font-bold uppercase tracking-wider transition ${
                    activeStep >= 4 ? "text-emerald-400" : "text-zinc-500"
                  }`}
                >
                  Bước 4
                </p>
                <p
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 line-clamp-1 transition ${
                    activeStep >= 4 ? "text-zinc-200" : "text-zinc-500"
                  }`}
                >
                  Bằng Cấp & Chứng Chỉ
                </p>
                <p className="text-[10px] text-zinc-400 hidden md:block">
                  Chứng chỉ thể hình
                </p>
              </div>
            </button>
          </div>
        </div>

        {/* Error notification */}
        {errorMsg && (
          <div className="mb-5 sm:mb-6 p-3.5 sm:p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-300 text-sm flex items-start gap-3 animate-in fade-in">
            <AlertCircle className="w-5 h-5 text-red-400 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-red-200">Không thể gửi hồ sơ:</p>
              <p className="text-xs sm:text-sm mt-0.5 text-red-300/90">
                {errorMsg}
              </p>
            </div>
          </div>
        )}

        {/* Form Container (Hiển thị từng bước trượt mượt mà, canh chính giữa, không bị ló) */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="overflow-hidden w-full rounded-2xl">
            <div
              className="flex transition-transform duration-500 ease-in-out w-full"
              style={{ transform: `translateX(-${(activeStep - 1) * 100}%)` }}
            >
              {/* Khung 1: Thông tin cá nhân & tài khoản */}
              <div className="w-full shrink-0 basis-full min-w-full max-w-full overflow-hidden flex flex-col justify-between min-h-[640px] md:min-h-[600px] space-y-4">
                <PersonalInfoSection
                  fullName={fullName}
                  setFullName={setFullName}
                  email={email}
                  setEmail={setEmail}
                  phone={phone}
                  setPhone={setPhone}
                  password={password}
                  setPassword={setPassword}
                  showPassword={showPassword}
                  setShowPassword={setShowPassword}
                  avatarUrl={avatarUrl}
                  isUploadingAvatar={isUploadingAvatar}
                  avatarInputRef={avatarInputRef}
                  onAvatarFile={handleAvatarFile}
                  isEmailVerified={isEmailVerified}
                  setIsEmailVerified={setIsEmailVerified}
                  isOtpSent={isOtpSent}
                  setIsOtpSent={setIsOtpSent}
                  otp={otp}
                  setOtp={setOtp}
                  otpLoading={otpLoading}
                  resendCooldown={resendCooldown}
                  onSendOtp={handleSendOtp}
                  onVerifyOtp={handleVerifyOtp}
                  onOtpChange={handleOtpChange}
                  onKeyDown={handleKeyDown}
                  onPaste={handlePaste}
                  loading={loading}
                />
                <div className="flex items-center justify-between pt-4 border-t border-zinc-800/60 mt-auto px-1">
                  <div />
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    Sang Bước 2: Định danh CCCD <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Khung 2: Xác thực Căn cước công dân (CCCD) */}
              <div className="w-full shrink-0 basis-full min-w-full max-w-full overflow-hidden flex flex-col justify-between min-h-[640px] md:min-h-[600px] space-y-4">
                <IdentitySection
                  email={email}
                  identityNumber={identityNumber}
                  setIdentityNumber={setIdentityNumber}
                  identityCardFront={identityCardFront}
                  setIdentityCardFront={setIdentityCardFront}
                  isUploadingFront={isUploadingFront}
                  frontInputRef={frontInputRef}
                  onFrontFile={handleFrontFile}
                  identityCardBack={identityCardBack}
                  setIdentityCardBack={setIdentityCardBack}
                  isUploadingBack={isUploadingBack}
                  backInputRef={backInputRef}
                  onBackFile={handleBackFile}
                  avatarUrl={avatarUrl}
                  setAvatarUrl={setAvatarUrl}
                  kycVerified={isKycVerified}
                  setKycVerified={setIsKycVerified}
                />
                <div className="flex items-center justify-between pt-4 border-t border-zinc-800/60 mt-auto px-1">
                  <button
                    type="button"
                    onClick={() => goToStep(1)}
                    className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Quay lại Bước 1
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    Sang Bước 3: Chuyên môn <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Khung 3: Chuyên môn & Kinh nghiệm */}
              <div className="w-full shrink-0 basis-full min-w-full max-w-full overflow-hidden flex flex-col justify-between min-h-[640px] md:min-h-[600px] space-y-4">
                <ProfessionalSection
                  specialization={specialization}
                  setSpecialization={setSpecialization}
                  experienceYears={experienceYears}
                  setExperienceYears={setExperienceYears}
                  bio={bio}
                  setBio={setBio}
                />
                <div className="flex items-center justify-between pt-4 border-t border-zinc-800/60 mt-auto px-1">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Quay lại Bước 2
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    Sang Bước 4: Bằng cấp & Chứng chỉ <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Khung 4: Bằng cấp & Chứng chỉ thể hình & Nộp hồ sơ */}
              <div className="w-full shrink-0 basis-full min-w-full max-w-full overflow-hidden flex flex-col justify-between min-h-[640px] md:min-h-[600px] space-y-4">
                <div className="space-y-4">
                  <CertificatesSection
                    certificates={certificates}
                    onAddCertificate={handleAddCertificate}
                    onRemoveCertificate={handleRemoveCertificate}
                    onCertChange={handleCertChange}
                    onCertFile={handleCertFile}
                  />

                  {/* Cam kết & Bảo mật thông tin */}
                  <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-5 backdrop-blur-md">
                    <label className="flex items-start gap-2.5 sm:gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="mt-1 w-4 h-4 shrink-0 rounded border-zinc-700 bg-zinc-950 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-zinc-900"
                      />
                      <span className="text-xs text-zinc-300 leading-relaxed select-none">
                        Tôi cam kết toàn bộ thông tin cá nhân, ảnh CCCD/CMND và bằng cấp, chứng
                        chỉ thể hình cung cấp trên là hoàn toàn chính xác và trung thực. Tôi
                        đồng ý để Ban Quản lý OmniGym tiến hành thẩm định và liên hệ qua
                        email/số điện thoại đã đăng ký.
                      </span>
                    </label>

                    <p className="text-[11px] text-zinc-400 flex items-center gap-2 mt-3 pt-3 border-t border-zinc-800/80">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        Thông tin và giấy tờ tùy thân của bạn được bảo mật tuyệt đối theo
                        chính sách tuyển dụng OmniGym.
                      </span>
                    </p>
                  </div>
                </div>

                {/* Hàng nút điều hướng Bước 4 - Căn đều vị trí với các bước trước */}
                <div className="flex items-center justify-between pt-4 border-t border-zinc-800/60 mt-auto px-1">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Quay lại Bước 3
                  </button>
                  <button
                    type="submit"
                    disabled={
                      loading ||
                      isUploadingAvatar ||
                      isUploadingFront ||
                      isUploadingBack
                    }
                    className="px-8 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm shadow-md shadow-emerald-600/20 flex items-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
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
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
