"use client";

import React, { useState, useRef, useEffect } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ChevronRight,
  ChevronLeft,
  ArrowRight,
  Check,
  ShieldCheck,
  Loader2,
  Send,
} from "lucide-react";
import { toast } from "@/lib/toast";

import { CertificateItem } from "./types";
import { RegistrationSuccessCard } from "./RegistrationSuccessCard";
import { PersonalInfoSection } from "./PersonalInfoSection";
import { IdentitySection } from "./IdentitySection";
import { ProfessionalSection, TrainerTier } from "./ProfessionalSection";
import { CertificatesSection } from "./CertificatesSection";
import { parseSpecializationCodes } from "@/lib/trainer-specializations";

export default function TrainerRegistrationWizard() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [isOtpSent, setIsOtpSent] = useState(false);
  const [isEmailVerified, setIsEmailVerified] = useState(false);
  const [otpLoading, setOtpLoading] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isOtpSent && resendCooldown > 0) {
      timer = setInterval(() => {
        setResendCooldown((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(timer);
  }, [isOtpSent, resendCooldown]);

  const [avatarUrl, setAvatarUrl] = useState("");
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const [identityNumber, setIdentityNumber] = useState("");
  const [identityCardFront, setIdentityCardFront] = useState("");
  const [isUploadingFront, setIsUploadingFront] = useState(false);

  const [identityCardBack, setIdentityCardBack] = useState("");
  const [isUploadingBack, setIsUploadingBack] = useState(false);
  const [isKycVerified, setIsKycVerified] = useState(false);

  const [specialization, setSpecialization] = useState("");
  const [trainerTier, setTrainerTier] = useState<TrainerTier>("JUNIOR");
  const [bio, setBio] = useState("");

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

  const avatarInputRef = useRef<HTMLInputElement>(null);
  const frontInputRef = useRef<HTMLInputElement>(null);
  const backInputRef = useRef<HTMLInputElement>(null);

  const [activeStep, setActiveStep] = useState(1);

  const goToStep = (step: number) => {
    if (step > 1) {
      if (!fullName.trim() || !email.trim() || !phone.trim()) {
        toast.warning(
          "Please complete personal information and verify email in Step 1 first.",
        );
        return;
      }
      if (!isEmailVerified) {
        toast.warning(
          "Please complete personal information and verify email in Step 1 first.",
        );
        return;
      }
    }
    setActiveStep(step);
    window.scrollTo({ top: 380, behavior: "smooth" });
  };

  const uploadImage = async (file: File, folder: string): Promise<string> => {
    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      throw new Error(
        "Only image files (JPG, PNG, WEBP) or PDF documents are accepted.",
      );
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("File size exceeds the 5 MB limit.");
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
      throw new Error(data.message || "Failed to upload image.");
    }

    return data.url;
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    setErrorMsg("");
    try {
      const url = await uploadImage(file, "omnigym/trainers/avatars");
      setAvatarUrl(url);
      toast.success("Portrait photo uploaded successfully!");
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Failed to upload portrait photo.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleFrontFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingFront(true);
    setErrorMsg("");
    try {
      const url = await uploadImage(file, "omnigym/trainers/identity");
      setIdentityCardFront(url);
      toast.success("ID card front uploaded successfully!");
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Failed to upload ID card front.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsUploadingFront(false);
      if (frontInputRef.current) frontInputRef.current.value = "";
    }
  };

  const handleBackFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingBack(true);
    setErrorMsg("");
    try {
      const url = await uploadImage(file, "omnigym/trainers/identity");
      setIdentityCardBack(url);
      toast.success("ID card back uploaded successfully!");
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Failed to upload ID card back.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setIsUploadingBack(false);
      if (backInputRef.current) backInputRef.current.value = "";
    }
  };

  const handleCertFile = async (
    id: string,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!isEmailVerified) {
      toast.warning(
        "Please complete personal information and verify email in Step 1 first.",
      );
      if (e.target) e.target.value = "";
      return;
    }

    if (!file.type.startsWith("image/") && file.type !== "application/pdf") {
      toast.error(
        "Only image files (JPG, PNG, WEBP) or PDF documents are accepted.",
      );
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      toast.error("File size exceeds the 10 MB limit.");
      return;
    }

    setCertificates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, isUploading: true } : c)),
    );
    setErrorMsg("");

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const checkRes = await fetch("/api/trainers/certificates/pre-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file: base64 }),
      });

      const checkData = await checkRes.json().catch(() => ({}));

      if (!checkRes.ok || checkData.valid === false) {
        let reason = checkData.reason;
        if (!reason) {
          const rawMsg =
            typeof checkData.message === "string" ? checkData.message : "";
          if (
            rawMsg &&
            !rawMsg.includes("Cannot ") &&
            !rawMsg.includes("POST /")
          ) {
            reason = rawMsg;
          } else {
            reason = "Certificate document does not meet validation standards.";
          }
        }
        setErrorMsg(reason);
        toast.error(reason);
        setCertificates((prev) =>
          prev.map((c) => (c.id === id ? { ...c, isUploading: false } : c)),
        );
        if (e.target) e.target.value = "";
        return;
      }

      toast.success("Certificate document valid! Uploading file...");

      const url = await uploadImage(file, "omnigym/trainers/certificates");
      setCertificates((prev) =>
        prev.map((c) =>
          c.id === id ? { ...c, certificate_url: url, isUploading: false } : c,
        ),
      );
      toast.success("Certificate uploaded successfully!");
    } catch (err: unknown) {
      let msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Failed to verify or upload certificate.";
      if (msg.includes("fetch failed") || msg.includes("Cannot ")) {
        msg =
          "Server connection error while uploading certificate. Please try again.";
      }
      setErrorMsg(msg);
      toast.error(msg);
      setCertificates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, isUploading: false } : c)),
      );
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    if (value.length > 1) {
      value = value.slice(-1);
    }
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`trainer-otp-${index + 1}`);
      nextInput?.focus();
    }
  };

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
    e: React.KeyboardEvent<HTMLInputElement>,
  ) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`trainer-otp-${index - 1}`);
      prevInput?.focus();
    }
  };

  const handleSendOtp = async () => {
    const trimmedEmail = email.trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmedEmail || !emailRegex.test(trimmedEmail)) {
      setErrorMsg(
        "Please enter a valid email address before requesting an OTP code.",
      );
      toast.error("Please enter a valid email address.");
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
        throw new Error(data.message || "Failed to send OTP code.");
      }

      setIsOtpSent(true);
      setResendCooldown(60);
      setOtp(["", "", "", "", "", ""]);
      toast.success(data.message || "OTP code has been sent to your email!");
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Failed to send OTP code.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setOtpLoading(false);
    }
  };

  const handleVerifyOtp = async () => {
    const otpCode = otp.join("");
    if (otpCode.length !== 6) {
      setErrorMsg("Please enter the complete 6-digit OTP code.");
      toast.error("Please enter the complete 6-digit OTP code.");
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
        throw new Error(data.message || "OTP verification failed.");
      }

      setIsEmailVerified(true);
      toast.success("Email verified successfully!");
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "OTP verification failed.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setOtpLoading(false);
    }
  };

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

  const handleRemoveCertificate = (id: string) => {
    if (certificates.length <= 1) {
      toast.warning("You must attach at least 1 fitness certificate.");
      return;
    }
    setCertificates((prev) => prev.filter((c) => c.id !== id));
  };

  const handleCertChange = (
    id: string,
    field: keyof Omit<CertificateItem, "id" | "isUploading">,
    value: string,
  ) => {
    setCertificates((prev) =>
      prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)),
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    if (!fullName.trim()) {
      setErrorMsg("Please enter your full legal name.");
      return;
    }
    if (!email.trim()) {
      setErrorMsg("Please enter an email address.");
      return;
    }
    if (!isEmailVerified) {
      setErrorMsg("Please send OTP and verify your email before submitting.");
      toast.error("Please verify your email via OTP.");
      return;
    }
    if (!phone.trim()) {
      setErrorMsg("Please enter a contact phone number.");
      return;
    }
    if (!password || password.length < 6) {
      setErrorMsg("Password must be at least 6 characters.");
      return;
    }

    if (!parseSpecializationCodes(specialization).length) {
      setErrorMsg("Please select at least one training specialization.");
      return;
    }

    if (!avatarUrl.trim()) {
      setErrorMsg("Please upload a clear front-facing portrait photo.");
      return;
    }

    if (!isKycVerified) {
      setErrorMsg("Please complete eKYC identity verification.");
      toast.warning("Please complete eKYC identity verification.");
      return;
    }
    if (identityNumber.trim() && !/^[0-9]{9,12}$/.test(identityNumber.trim())) {
      setErrorMsg("National ID number is invalid (must be 9 or 12 digits).");
      return;
    }

    if (certificates.length === 0) {
      setErrorMsg(
        "Trainer candidates must upload at least one valid fitness certificate.",
      );
      return;
    }

    const todayStr = new Date().toISOString().split("T")[0];

    for (let i = 0; i < certificates.length; i++) {
      const c = certificates[i];
      if (!c.certificate_name.trim()) {
        setErrorMsg(`Please enter certificate name for certificate #${i + 1}.`);
        return;
      }
      if (!c.issuingOrg.trim()) {
        setErrorMsg(
          `Please enter issuing organization for certificate #${i + 1}.`,
        );
        return;
      }
      if (!c.issueDate) {
        setErrorMsg(`Please select issue date for certificate #${i + 1}.`);
        return;
      }
      if (c.issueDate > todayStr) {
        setErrorMsg("Certificate issue date cannot be in the future.");
        return;
      }
      if (c.expiryDate && c.expiryDate <= c.issueDate) {
        setErrorMsg("Certificate expiry date must be after issue date.");
        return;
      }
    }

    if (!agreeTerms) {
      setErrorMsg(
        "You must certify that all provided information and credentials are true and accurate.",
      );
      return;
    }

    setLoading(true);

    try {
      const payload: any = {
        fullName: fullName.trim(),
        email: email.trim().toLowerCase(),
        phone: phone.trim(),
        password,
        avatarUrl: avatarUrl.trim() || undefined,
        identity_number: identityNumber.trim(),
        identity_card_front: identityCardFront.trim(),
        identity_card_back: identityCardBack.trim(),
        specialization: specialization.trim() || undefined,
        trainer_tier: trainerTier,
        experience_years:
          trainerTier === "MASTER" ? 7 : trainerTier === "SENIOR" ? 3 : 1,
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
          errorDetail ||
            "Trainer application submission failed. Please try again.",
        );
      }

      toast.success("Trainer application submitted successfully!");
      setIsSuccess(true);
    } catch (err: unknown) {
      const msg =
        (err instanceof Error ? err.message : String(err)) ||
        "An error occurred while submitting your application.";
      setErrorMsg(msg);
      toast.error(msg);
    } finally {
      setLoading(false);
    }
  };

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
    <div className="min-h-screen bg-[#090d14] text-zinc-100 py-6 sm:py-10 px-3.5 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Breadcrumb */}
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 text-xs text-zinc-400 mb-4 sm:mb-6">
          <Link href="/" className="hover:text-zinc-200 transition">
            Home
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <Link href="/trainers" className="hover:text-zinc-200 transition">
            Trainers
          </Link>
          <ChevronRight className="w-3.5 h-3.5 shrink-0" />
          <span className="text-emerald-400 font-medium">Apply as Trainer</span>
        </div>

        {/* Hero Header */}
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-8 mb-6 sm:mb-8 relative overflow-hidden">
          <div className="relative z-10">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 mb-2.5 sm:mb-3"> Personal Trainer
              (PT) Recruitment
            </div>
            <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-white tracking-tight mb-2 sm:mb-3 leading-tight">
              Join the OmniGym Coaching Team
            </h1>
            <p className="text-zinc-400 text-xs sm:text-sm max-w-2xl leading-relaxed">
              Become a certified personal trainer partner with the OmniGym
              fitness network. Complete eKYC identity verification, upload your
              headshot, and submit certified credentials.
            </p>
          </div>
        </div>

        {/* 4-Step Stepper */}
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-6 mb-6 sm:mb-8">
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
                  Step 1
                </p>
                <p
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 line-clamp-1 transition ${
                    activeStep >= 1 ? "text-zinc-200" : "text-zinc-500"
                  }`}
                >
                  Account & Personal
                </p>
                <p className="text-[10px] text-zinc-400 hidden md:block">
                  Name, email, phone, password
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
                  Step 2
                </p>
                <p
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 line-clamp-1 transition ${
                    activeStep >= 2 ? "text-zinc-200" : "text-zinc-500"
                  }`}
                >
                  ID Verification
                </p>
                <p className="text-[10px] text-zinc-400 hidden md:block">
                  National ID & scanned card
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
                  Step 3
                </p>
                <p
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 line-clamp-1 transition ${
                    activeStep >= 3 ? "text-zinc-200" : "text-zinc-500"
                  }`}
                >
                  Specialization & Exp
                </p>
                <p className="text-[10px] text-zinc-400 hidden md:block">
                  Specialty & experience tier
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
                  Step 4
                </p>
                <p
                  className={`text-[11px] sm:text-xs font-semibold mt-0.5 line-clamp-1 transition ${
                    activeStep >= 4 ? "text-zinc-200" : "text-zinc-500"
                  }`}
                >
                  Certifications & Degrees
                </p>
                <p className="text-[10px] text-zinc-400 hidden md:block">
                  Fitness certifications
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
              <p className="font-semibold text-red-200">
                Unable to submit application:
              </p>
              <p className="text-xs sm:text-sm mt-0.5 text-red-300/90">
                {errorMsg}
              </p>
            </div>
          </div>
        )}

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="overflow-hidden w-full rounded-2xl">
            <div
              className="flex transition-transform duration-500 ease-in-out w-full"
              style={{ transform: `translateX(-${(activeStep - 1) * 100}%)` }}
            >
              {/* Step 1 */}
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
                    Proceed to Step 2: National ID{" "}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Step 2 */}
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
                    <ChevronLeft className="w-4 h-4" /> Back to Step 1
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    Proceed to Step 3: Specialization{" "}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Step 3 */}
              <div className="w-full shrink-0 basis-full min-w-full max-w-full overflow-hidden flex flex-col justify-between min-h-[640px] md:min-h-[600px] space-y-4">
                <ProfessionalSection
                  specialization={specialization}
                  setSpecialization={setSpecialization}
                  trainerTier={trainerTier}
                  setTrainerTier={setTrainerTier}
                  bio={bio}
                  setBio={setBio}
                />
                <div className="flex items-center justify-between pt-4 border-t border-zinc-800/60 mt-auto px-1">
                  <button
                    type="button"
                    onClick={() => goToStep(2)}
                    className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back to Step 2
                  </button>
                  <button
                    type="button"
                    onClick={() => goToStep(4)}
                    className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs sm:text-sm flex items-center gap-2 transition shadow-md shadow-emerald-600/20 cursor-pointer"
                  >
                    Proceed to Step 4: Certifications{" "}
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Step 4 */}
              <div className="w-full shrink-0 basis-full min-w-full max-w-full overflow-hidden flex flex-col justify-between min-h-[640px] md:min-h-[600px] space-y-4">
                <div className="space-y-4">
                  <CertificatesSection
                    certificates={certificates}
                    onAddCertificate={handleAddCertificate}
                    onRemoveCertificate={handleRemoveCertificate}
                    onCertChange={handleCertChange}
                    onCertFile={handleCertFile}
                  />

                  {/* Agreement & Privacy */}
                  <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-5 backdrop-blur-md">
                    <label className="flex items-start gap-2.5 sm:gap-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={agreeTerms}
                        onChange={(e) => setAgreeTerms(e.target.checked)}
                        className="mt-1 w-4 h-4 shrink-0 rounded border-zinc-700 bg-zinc-950 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-zinc-900"
                      />
                      <span className="text-xs text-zinc-300 leading-relaxed select-none">
                        I certify that all personal information, ID documents,
                        and fitness certifications provided above are accurate
                        and truthful. I agree to allow OmniGym Management to
                        verify these credentials and contact me via registered
                        email/phone.
                      </span>
                    </label>

                    <p className="text-[11px] text-zinc-400 flex items-center gap-2 mt-3 pt-3 border-t border-zinc-800/80">
                      <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>
                        Your personal information and identity documents are
                        strictly confidential under OmniGym recruitment policy.
                      </span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-4 border-t border-zinc-800/60 mt-auto px-1">
                  <button
                    type="button"
                    onClick={() => goToStep(3)}
                    className="px-5 py-2.5 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-semibold text-xs sm:text-sm flex items-center gap-1.5 transition cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" /> Back to Step 3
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
                        <span>Submitting Application...</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4 shrink-0" />
                        <span>Submit Application</span>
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
