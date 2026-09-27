"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { AlertCircle, ChevronRight, Sparkles } from "lucide-react";
import { toast } from "@/lib/toast";

import { CertificateItem } from "./components/types";
import { RegistrationSuccessCard } from "./components/RegistrationSuccessCard";
import { PersonalInfoSection } from "./components/PersonalInfoSection";
import { IdentitySection } from "./components/IdentitySection";
import { ProfessionalSection } from "./components/ProfessionalSection";
import { CertificatesSection } from "./components/CertificatesSection";
import { TermsAndSubmitSection } from "./components/TermsAndSubmitSection";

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

  // File input refs
  const avatarInputRef = useRef<HTMLInputElement>(null);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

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

  // Xử lý upload ảnh chứng chỉ
  const handleCertFile = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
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
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Không thể tải ảnh chứng chỉ.";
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
      setErrorMsg(
        "Ứng viên Huấn luyện viên bắt buộc phải tải lên ít nhất một chứng chỉ thể hình hợp lệ."
      );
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
        identityNumber: identityNumber.trim(),
        identityCardFront: identityCardFront.trim(),
        identityCardBack: identityCardBack.trim(),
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

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-6 sm:space-y-8">
          {/* Section 1: Thông tin cá nhân & tài khoản */}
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

          {/* Section 2: Xác thực Căn cước công dân (CCCD) */}
          <IdentitySection
            identityNumber={identityNumber}
            setIdentityNumber={setIdentityNumber}
            identityCardFront={identityCardFront}
            isUploadingFront={isUploadingFront}
            frontInputRef={frontInputRef}
            onFrontFile={handleFrontFile}
            identityCardBack={identityCardBack}
            isUploadingBack={isUploadingBack}
            backInputRef={backInputRef}
            onBackFile={handleBackFile}
          />

          {/* Section 3: Chuyên môn & Kinh nghiệm */}
          <ProfessionalSection
            specialization={specialization}
            setSpecialization={setSpecialization}
            experienceYears={experienceYears}
            setExperienceYears={setExperienceYears}
            bio={bio}
            setBio={setBio}
          />

          {/* Section 4: Bằng cấp & Chứng chỉ chuyên môn */}
          <CertificatesSection
            certificates={certificates}
            onAddCertificate={handleAddCertificate}
            onRemoveCertificate={handleRemoveCertificate}
            onCertChange={handleCertChange}
            onCertFile={handleCertFile}
          />

          {/* Section 5: Cam kết & Submit */}
          <TermsAndSubmitSection
            agreeTerms={agreeTerms}
            setAgreeTerms={setAgreeTerms}
            loading={loading}
            isUploadingAny={
              isUploadingAvatar || isUploadingFront || isUploadingBack
            }
          />
        </form>
      </div>
    </div>
  );
}
