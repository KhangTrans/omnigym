"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import { Avatar, InfoList, OPage, Panel, Stars } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  ShieldCheck,
  Award,
  Dumbbell,
  AlertCircle,
  Loader2,
  Clock,
  CreditCard,
  Edit3,
  Send,
  ExternalLink,
  ZoomIn,
  X,
  Plus,
  UploadCloud,
  CheckCircle2,
  FileCheck,
  Trash2,
} from "lucide-react";
import { toast } from "@/lib/toast";

interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  certificateUrl?: string | null;
  issueDate: string;
  expiryDate?: string | null;
  status: string;
  reviewedBy?: string | null;
}

interface PackageItem {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  totalSessions?: number | null;
}

interface TrainerProfileData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string | null;
  identityNumber?: string | null;
  identityCardFront?: string | null;
  identityCardBack?: string | null;
  specialization?: string | null;
  experienceYears: number;
  trainerTier?: string | null;
  bio?: string | null;
  approvalStatus: string;
  ratingAvg: number;
  completedSessions: number;
  activeClients: number;
  joinedDate: string;
  certificates: CertificateItem[];
  packages: PackageItem[];
}

export function TrainerProfile() {
  const [profile, setProfile] = useState<TrainerProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { user, getAccessToken } = useAuth();

  // Lightbox preview
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    title: string;
  } | null>(null);

  // Certificate details modal (UC-44.2)
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(null);

  // Resubmit status
  const [isResubmitting, setIsResubmitting] = useState(false);

  // Upload Certificate modal state (UC-44.4)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [certToDelete, setCertToDelete] = useState<CertificateItem | null>(null);
  const [isDeletingCert, setIsDeletingCert] = useState(false);
  const [uploadFormData, setUploadFormData] = useState({
    name: "",
    issuer: "",
    issueDate: "",
    expiryDate: "",
  });
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certFilePreview, setCertFilePreview] = useState<string | null>(null);
  const [uploadedCertUrl, setUploadedCertUrl] = useState<string | null>(null);
  const [isCheckingOcr, setIsCheckingOcr] = useState(false);
  const [ocrSuccess, setOcrSuccess] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [isSubmittingCert, setIsSubmittingCert] = useState(false);

  // Fetch trainer profile
  const fetchTrainerProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get<TrainerProfileData>("/api/trainers/profile");
      setProfile(data);
    } catch (err: any) {
      const errMsg =
        err.message ||
        (err.status === 401
          ? "Session has expired. Please log in again."
          : err.status === 404
            ? "Trainer profile information not found in system."
            : "Unable to load trainer profile data from server.");
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainerProfile();
  }, []);

  // Resubmit profile for approval
  const handleResubmit = async () => {
    setIsResubmitting(true);
    try {
      const data = await api.post<{ message?: string }>(
        "/api/trainers/resubmit",
      );
      toast.success(
        data.message ||
          "Profile resubmitted successfully! Administrators will re-evaluate your application.",
      );
      setProfile((prev) =>
        prev ? { ...prev, approvalStatus: "PENDING" } : null,
      );
    } catch (err: any) {
      toast.error(err.message || "Error resubmitting profile.");
    } finally {
      setIsResubmitting(false);
    }
  };

  const handleOpenUploadModal = () => {
    setUploadFormData({
      name: "",
      issuer: "",
      issueDate: "",
      expiryDate: "",
    });
    setCertFile(null);
    setCertFilePreview(null);
    setUploadedCertUrl(null);
    setOcrSuccess(false);
    setOcrError(null);
    setIsUploadModalOpen(true);
  };

  // UC-44.4: File selection & OCR inspection
  const handleCertFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate format
    const validTypes = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      const err =
        "Unsupported file format. Please upload JPG, PNG, or WEBP certificate images.";
      setOcrError(err);
      toast.error(err);
      return;
    }

    // Validate size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      const err = "File size exceeds the 10MB allowed limit.";
      setOcrError(err);
      toast.error(err);
      return;
    }

    setCertFile(file);
    const localUrl = URL.createObjectURL(file);
    setCertFilePreview(localUrl);
    setOcrError(null);
    setOcrSuccess(false);
    setIsCheckingOcr(true);

    try {
      const base64String = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // OCR check
      const checkRes = await fetch("/api/trainers/certificates/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64String }),
      });

      const checkData = await checkRes.json().catch(() => ({}));

      if (!checkRes.ok || !checkData.valid) {
        const msg =
          checkData.message ||
          "Certificate image does not meet validation standards or characters could not be recognized.";
        setOcrError(msg);
        toast.error(msg);
        setIsCheckingOcr(false);
        return;
      }

      setOcrSuccess(true);
      toast.success("Certificate image valid! Passed OCR inspection.");

      // Upload image
      const uploadRes = await fetch("/api/trainers/certificates/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ imageBase64: base64String }),
      });

      const uploadData = await uploadRes.json().catch(() => ({}));

      if (!uploadRes.ok || !uploadData.url) {
        const msg =
          uploadData.message || "Failed to upload image to storage server.";
        setOcrError(msg);
        toast.error(msg);
        setIsCheckingOcr(false);
        return;
      }

      setUploadedCertUrl(uploadData.url);
      toast.success("Certificate file uploaded successfully!");
    } catch (err: any) {
      const msg =
        err.message ||
        "Server connection error during certificate inspection. Please try again.";
      setOcrError(msg);
      toast.error(msg);
    } finally {
      setIsCheckingOcr(false);
    }
  };

  // UC-44.4: Submit new certificate
  const handleUploadCertificateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!uploadFormData.name.trim()) {
      toast.error("Please enter the certificate name.");
      return;
    }
    if (!uploadFormData.issuer.trim()) {
      toast.error("Please enter the issuing organization.");
      return;
    }
    if (!uploadFormData.issueDate) {
      toast.error("Please select the certificate issue date.");
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    if (uploadFormData.issueDate > today) {
      toast.error(
        "Invalid issue date (cannot be in the future).",
      );
      return;
    }

    if (
      uploadFormData.expiryDate &&
      uploadFormData.expiryDate <= uploadFormData.issueDate
    ) {
      toast.error("Invalid expiry date (must be after issue date).");
      return;
    }

    if (!uploadedCertUrl || !ocrSuccess) {
      toast.error(
        "Please upload certificate image and complete OCR inspection.",
      );
      return;
    }

    setIsSubmittingCert(true);
    try {
      const res = await fetch("/api/trainers/certificates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: uploadFormData.name.trim(),
          issuer: uploadFormData.issuer.trim(),
          issueDate: uploadFormData.issueDate,
          expiryDate: uploadFormData.expiryDate || undefined,
          certificateUrl: uploadedCertUrl,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Failed to save certificate.");
      }

      toast.success(
        "Certificate uploaded successfully! Awaiting manager verification.",
      );
      setIsUploadModalOpen(false);
      await fetchTrainerProfile();
    } catch (err: any) {
      toast.error(err.message || "Failed to save certificate.");
    } finally {
      setIsSubmittingCert(false);
    }
  };

  // UC-44.3: Delete Certificate
  const handleDeleteCertificate = async () => {
    if (!certToDelete) return;
    setIsDeletingCert(true);
    try {
      const res = await fetch(`/api/trainers/certificates/${certToDelete.id}`, {
        method: "DELETE",
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Failed to delete certificate.");
      }

      toast.success("Certificate deleted successfully!");
      setCertToDelete(null);
      await fetchTrainerProfile();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete certificate.");
    } finally {
      setIsDeletingCert(false);
    }
  };

  if (loading) {
    return (
      <OPage area="trainer" title="Personal Trainer Profile">
        <div className="flex h-64 items-center justify-center">
          <div className="flex items-center gap-3 text-zinc-400">
            <Loader2 className="size-6 animate-spin text-primary" />
            <span className="text-sm">Loading trainer profile...</span>
          </div>
        </div>
      </OPage>
    );
  }

  if (error && !profile) {
    return (
      <OPage area="trainer" title="Personal Trainer Profile">
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-destructive">
          <AlertCircle className="size-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      </OPage>
    );
  }

  const data = profile!;

  return (
    <OPage area="trainer" title="Personal Trainer Profile">
      {/* PENDING status banner */}
      {data.approvalStatus === "PENDING" && (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-200 backdrop-blur-md shadow-lg shadow-amber-950/20">
          <div className="flex items-start gap-3.5">
            <Clock className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base text-amber-300">
                Trainer Profile Pending Administrator Approval
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Your credentials and certifications are currently being reviewed by administrators.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* REJECTED status banner */}
      {data.approvalStatus === "REJECTED" && (
        <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 p-5 text-red-200 backdrop-blur-md shadow-lg shadow-red-950/20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-base text-red-300">
                  Trainer Profile Rejected - Revision & Resubmission Required
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  Your profile credentials did not meet verification criteria. Please review information, update your profile, and click <strong>Resubmit Application</strong>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap shrink-0 items-center gap-2.5">
              <Link
                href="/trainer/profile/edit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition-colors border border-zinc-700"
              >
                <Edit3 className="size-3.5" />
                Edit Personal Profile
              </Link>
              <button
                type="button"
                onClick={handleResubmit}
                disabled={isResubmitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500 transition-colors shadow-md shadow-red-600/30 disabled:opacity-50 cursor-pointer"
              >
                {isResubmitting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                Resubmit Application
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Avatar, Status, Citizen ID */}
        <div className="space-y-6">
          <Panel>
            <div className="flex flex-col items-center text-center">
              <Avatar name={data.fullName} className="size-24 text-2xl" />
              <h2 className="mt-4 font-display text-2xl font-bold text-white">
                {data.fullName}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {data.specialization || "Personal Trainer"}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <Stars value={data.ratingAvg} />{" "}
                <span className="text-sm font-semibold text-zinc-300">
                  {data.ratingAvg > 0
                    ? `${data.ratingAvg} / 5.0`
                    : "Unrated"}
                </span>
              </div>

              <StatusBadge
                status={
                  data.approvalStatus === "APPROVED"
                    ? "approved"
                    : data.approvalStatus === "PENDING"
                      ? "pending"
                      : data.approvalStatus === "REJECTED"
                        ? "rejected"
                        : "inactive"
                }
                className="mt-3"
              />

              {data.approvalStatus !== "PENDING" && (
                <div className="mt-4 flex w-full gap-2">
                  <Link
                    href="/trainer/profile/edit"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors"
                  >
                    <Edit3 className="size-3.5" />
                    Edit Profile
                  </Link>
                </div>
              )}

              {/* Completed Sessions Metric */}
              <div className="mt-5 w-full rounded-xl border border-primary/20 bg-primary/10 p-4 text-center">
                <div className="flex items-center justify-center gap-2 text-primary">
                  <Dumbbell className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Total Completed Sessions
                  </span>
                </div>
                <p className="mt-1.5 font-display text-3xl font-extrabold text-white">
                  {data.completedSessions}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {data.activeClients} active clients
                </p>
              </div>
            </div>
          </Panel>

          {/* National Identity Card (Citizen ID) */}
          <Panel
            title={
              <span className="flex items-center gap-2">
                <CreditCard className="size-4 text-primary" />
                Citizen Identity Card (National ID)
              </span>
            }
          >
            <div className="space-y-4">
              <div>
                <span className="text-xs text-zinc-400">
                  Citizen ID Number:
                </span>
                <p className="mt-0.5 font-mono text-sm font-bold text-white tracking-wider">
                  {data.identityNumber || (
                    <span className="text-amber-400 font-sans text-xs italic">
                      ID number not updated
                    </span>
                  )}
                </p>
              </div>

              {/* Front & Back Photos */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-400">
                    Front side:
                  </span>
                  {data.identityCardFront ? (
                    <div
                      onClick={() =>
                        setLightboxImage({
                          url: data.identityCardFront!,
                          title: "Citizen ID Front Photo",
                        })
                      }
                      className="group relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 cursor-pointer transition-all hover:border-primary/50"
                    >
                      <img
                        src={data.identityCardFront}
                        alt="Citizen ID Front"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn className="size-5 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border border-dashed border-red-500/40 bg-red-500/5 p-2 text-center text-[11px] text-red-400">
                      <AlertCircle className="size-4 mb-1 text-red-400" />
                      <span>Front missing</span>
                    </div>
                  )}
                </div>

                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-400">
                    Back side:
                  </span>
                  {data.identityCardBack ? (
                    <div
                      onClick={() =>
                        setLightboxImage({
                          url: data.identityCardBack!,
                          title: "Citizen ID Back Photo",
                        })
                      }
                      className="group relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 cursor-pointer transition-all hover:border-primary/50"
                    >
                      <img
                        src={data.identityCardBack}
                        alt="Citizen ID Back"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn className="size-5 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border border-dashed border-red-500/40 bg-red-500/5 p-2 text-center text-[11px] text-red-400">
                      <AlertCircle className="size-4 mb-1 text-red-400" />
                      <span>Back missing</span>
                    </div>
                  )}
                </div>
              </div>

              {(!data.identityCardFront || !data.identityCardBack) && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/25 p-2.5 text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0 text-red-400" />
                  <span>
                    Please upload both front and back photos of your Citizen ID for review.
                  </span>
                </div>
              )}
            </div>
          </Panel>
        </div>

        {/* Right Column */}
        <div className="space-y-6 lg:col-span-2">
          {/* Personal Information & Credentials */}
          <Panel title="Personal Information & Credentials">
            <InfoList
              items={[
                { label: "Email", value: data.email },
                {
                  label: "Phone Number",
                  value: (
                    <span className="font-mono font-semibold text-zinc-100">
                      {data.phone}
                    </span>
                  ),
                },
                {
                  label: "Trainer Tier",
                  value:
                    data.trainerTier === "MASTER"
                      ? "Master"
                      : data.trainerTier === "SENIOR"
                      ? "Senior"
                      : "Junior",
                },
                {
                  label: "Submission Date",
                  value: formatDate(data.joinedDate),
                },
                {
                  label: "Current Clients",
                  value: `${data.activeClients} clients`,
                },
                {
                  label: "Completed Sessions",
                  value: `${data.completedSessions} sessions`,
                },
              ]}
            />

            <div className="mt-5 space-y-4 border-t border-zinc-800/80 pt-5">
              <div>
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Primary Specialization:
                </span>
                <p className="mt-1 text-sm font-medium text-emerald-400">
                  {data.specialization || "Specialization not updated"}
                </p>
              </div>
              <div className="border-t border-zinc-800/60 pt-4">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Biography & Coaching Philosophy:
                </span>
                <p className="mt-1 text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
                  {data.bio || "No personal biography provided yet."}
                </p>
              </div>
            </div>
          </Panel>

          {/* Diplomas & Certifications */}
          <section className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl">
            <header className="mb-4 flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-800/40">
              <h2 className="font-bold text-white text-base flex items-center gap-2">
                <Award className="size-4 text-primary" />
                Professional Diplomas & Certifications ({data.certificates.length})
              </h2>
              <Button
                type="button"
                size="sm"
                onClick={handleOpenUploadModal}
                className="gap-1.5"
              >
                <Plus className="size-3.5" />
                Upload Certificate
              </Button>
            </header>
            {data.certificates.length === 0 ? (
              <div className="py-6 text-center text-sm text-zinc-400">
                <Award className="size-8 mx-auto mb-2 text-zinc-600" />
                <p className="text-zinc-300 font-medium">
                  No certifications added yet.
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Certifications and diplomas are verified by gym management.
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleOpenUploadModal}
                  className="mt-4 gap-1.5"
                >
                  <Plus className="size-3.5" />
                  Upload Certificate Now
                </Button>
              </div>
            ) : (
              <ul className="space-y-3">
                {data.certificates.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 transition-colors hover:border-zinc-700/80"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        {c.certificateUrl ? (
                          <div
                            onClick={() =>
                              setLightboxImage({
                                url: c.certificateUrl!,
                                title: `Certificate: ${c.name}`,
                              })
                            }
                            className="group relative size-16 shrink-0 overflow-hidden rounded-xl border border-zinc-700/80 bg-zinc-950 cursor-pointer shadow-sm hover:border-primary transition-all"
                            title="Click to view full image"
                          >
                            <img
                              src={c.certificateUrl}
                              alt={c.name}
                              className="size-full object-cover transition-transform group-hover:scale-105"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                              <ZoomIn className="size-4 text-white" />
                            </div>
                          </div>
                        ) : (
                          <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
                            <Award className="size-6" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">
                            {c.name}
                          </h4>
                          <div className="mt-1.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedCert(c)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                            >
                              View Details
                            </button>
                            <span className="text-zinc-600 text-xs">·</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCertToDelete(c);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                            >
                              <Trash2 className="size-3" />
                              Delete
                            </button>
                            {c.certificateUrl && (
                              <>
                                <span className="text-zinc-600 text-xs">·</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLightboxImage({
                                      url: c.certificateUrl!,
                                      title: `Certificate: ${c.name}`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 cursor-pointer"
                                >
                                  <ZoomIn className="size-3" />
                                  Zoom
                                </button>
                                <span className="text-zinc-600 text-xs">·</span>
                                <a
                                  href={c.certificateUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors"
                                >
                                  <ExternalLink className="size-3" />
                                  Open in new tab
                                </a>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Approval Status */}
                      <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                        {c.status === "APPROVED" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                            <ShieldCheck className="size-3.5" />
                            Verified
                          </span>
                        )}
                        {c.status === "PENDING" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-400">
                            <Clock className="size-3.5" />
                            Under Review
                          </span>
                        )}
                        {c.status === "REJECTED" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
                            <AlertCircle className="size-3.5" />
                            Rejected
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

          {/* PT Packages */}
          {data.packages.length > 0 && (
            <Panel title="PT Packages Available for Sale">
              <div className="grid gap-3 sm:grid-cols-2">
                {data.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-4 transition-colors hover:border-zinc-700/60"
                  >
                    <div>
                      <h4 className="font-semibold text-white text-sm">
                        {pkg.name}
                      </h4>
                      <p className="mt-1 text-xs text-zinc-400">
                        {pkg.totalSessions
                          ? `${pkg.totalSessions} sessions · `
                          : ""}
                        Validity: {pkg.durationDays} days
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-zinc-800/40 pt-2.5">
                      <span className="text-xs text-zinc-400">Unit Price</span>
                      <span className="text-sm font-bold text-primary">
                        {formatCurrency(pkg.price)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>
      </div>

      {/* Lightbox Modal */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="font-bold text-sm text-zinc-200">
                {lightboxImage.title}
              </h3>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-center max-h-[75vh] overflow-auto rounded-xl bg-black/60 p-2">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.title}
                className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
              />
            </div>
            <div className="mt-3 flex justify-end">
              <a
                href={lightboxImage.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
              >
                <ExternalLink className="size-3.5" />
                Open original image in new tab
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Certificate Detail Modal */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Award className="size-5 text-primary" />
                Diploma & Certificate Details
              </h3>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {/* Left Column: Image scan */}
              <div>
                <span className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Certificate Scan
                </span>
                {selectedCert.certificateUrl ? (
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 flex items-center justify-center">
                    <img
                      src={selectedCert.certificateUrl}
                      alt={selectedCert.name}
                      className="size-full object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            url: selectedCert.certificateUrl!,
                            title: `Certificate: ${selectedCert.name}`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900/90 border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                      >
                        <ZoomIn className="size-3.5" /> Zoom
                      </button>
                      <a
                        href={selectedCert.certificateUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-black hover:bg-primary/90"
                      >
                        <ExternalLink className="size-3.5" /> Open original
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 flex flex-col items-center justify-center text-zinc-600 text-xs gap-2">
                    <Award className="size-8" />
                    <span>No image attached</span>
                  </div>
                )}
              </div>

              {/* Right Column: Info */}
              <div className="space-y-4">
                <div>
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Certificate / Diploma Name
                  </span>
                  <p className="mt-1 text-sm font-bold text-white leading-snug">
                    {selectedCert.name}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Issuing Organization
                  </span>
                  <p className="mt-0.5 text-xs text-zinc-300">
                    {selectedCert.issuer}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800/60">
                  <div>
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Issue Date
                    </span>
                    <p className="mt-0.5 text-xs font-mono font-medium text-zinc-200">
                      {formatDate(selectedCert.issueDate)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Expiry Date
                    </span>
                    <p className="mt-0.5 text-xs font-mono font-medium text-zinc-200">
                      {selectedCert.expiryDate
                        ? formatDate(selectedCert.expiryDate)
                        : "Permanent / No Expiry"}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Verification Status
                  </span>
                  {selectedCert.status === "APPROVED" && (
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                        <ShieldCheck className="size-4" />
                        Verified & Endorsed
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                        This certificate has been verified by gym administrators and is publicly displayed on your profile.
                      </p>
                      {selectedCert.reviewedBy && (
                        <p className="mt-1.5 text-[11px] font-semibold text-emerald-300">
                          Reviewer: {selectedCert.reviewedBy}
                        </p>
                      )}
                    </div>
                  )}
                  {selectedCert.status === "PENDING" && (
                    <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                        <Clock className="size-4" />
                        Pending Approval
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                        This certificate is currently undergoing credentials verification by gym management.
                      </p>
                    </div>
                  )}
                  {selectedCert.status === "REJECTED" && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-red-400">
                        <AlertCircle className="size-4" />
                        Requirements Not Met
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                        This certificate does not meet gym verification standards or the scanned image is unclear.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-zinc-800 pt-4">
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Upload Certificate Modal */}
      {isUploadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() =>
            !isSubmittingCert && !isCheckingOcr && setIsUploadModalOpen(false)
          }
        >
          <div
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div>
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <UploadCloud className="size-5 text-primary" />
                  Upload Professional Certificate
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Certificates are automatically scanned (Sharp + Google Vision OCR) before submitting for manager approval.
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmittingCert || isCheckingOcr}
                onClick={() => setIsUploadModalOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              onSubmit={handleUploadCertificateSubmit}
              className="mt-5 space-y-4"
            >
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Certificate / Diploma Name{" "}
                  <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. NASM Certified Personal Trainer"
                  value={uploadFormData.name}
                  onChange={(e) =>
                    setUploadFormData({
                      ...uploadFormData,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Issuing Organization <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. National Academy of Sports Medicine (NASM)"
                  value={uploadFormData.issuer}
                  onChange={(e) =>
                    setUploadFormData({
                      ...uploadFormData,
                      issuer: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Issue Date <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().split("T")[0]}
                    value={uploadFormData.issueDate}
                    onChange={(e) =>
                      setUploadFormData({
                        ...uploadFormData,
                        issueDate: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Expiry Date (Optional)
                  </label>
                  <input
                    type="date"
                    min={uploadFormData.issueDate || undefined}
                    value={uploadFormData.expiryDate}
                    onChange={(e) =>
                      setUploadFormData({
                        ...uploadFormData,
                        expiryDate: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              <div className="pt-2">
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Certificate Scanned Image <span className="text-red-400">*</span>
                </label>

                <div className="relative">
                  <input
                    type="file"
                    id="trainer-cert-upload-input"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    disabled={isCheckingOcr || isSubmittingCert}
                    onChange={handleCertFileSelect}
                    className="hidden"
                  />
                  <label
                    htmlFor="trainer-cert-upload-input"
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-all ${
                      ocrError
                        ? "border-red-500/50 bg-red-500/5 hover:border-red-500"
                        : ocrSuccess
                          ? "border-emerald-500/50 bg-emerald-500/5 hover:border-emerald-500"
                          : "border-zinc-700 bg-zinc-950/50 hover:border-primary/60 hover:bg-zinc-900/40"
                    } ${isCheckingOcr ? "pointer-events-none opacity-60" : ""}`}
                  >
                    {isCheckingOcr ? (
                      <div className="flex flex-col items-center py-3">
                        <Loader2 className="size-8 animate-spin text-primary mb-2" />
                        <span className="text-sm font-semibold text-primary">
                          Inspecting certificate image...
                        </span>
                        <span className="text-xs text-zinc-400 mt-1 max-w-xs">
                          Sharp verifies resolution & color; Google Vision OCR parses text characters.
                        </span>
                      </div>
                    ) : certFilePreview ? (
                      <div className="flex flex-col items-center gap-3 w-full">
                        <div className="relative max-h-44 max-w-full overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900">
                          <img
                            src={certFilePreview}
                            alt="Certificate Preview"
                            className="max-h-44 w-auto object-contain"
                          />
                        </div>
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <span>{certFile?.name}</span>
                          <span>·</span>
                          <span>
                            {certFile
                              ? (certFile.size / (1024 * 1024)).toFixed(2) +
                                " MB"
                              : ""}
                          </span>
                          <span className="text-primary hover:underline ml-2">
                            Click to change image
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center py-2">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-2.5">
                          <UploadCloud className="size-6" />
                        </div>
                        <span className="text-sm font-bold text-white">
                          Click to select certificate image
                        </span>
                        <span className="text-xs text-zinc-400 mt-1">
                          Supports JPG, PNG, WEBP up to 10MB
                        </span>
                        <span className="text-[11px] text-zinc-500 mt-1">
                          Requirements: High resolution (min 1200x800px), full color, at least 100 characters detected by OCR
                        </span>
                      </div>
                    )}
                  </label>
                </div>

                {ocrSuccess && (
                  <div className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-300">
                    <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <span className="font-bold">Valid certificate image!</span>{" "}
                      Passed resolution, color, and character OCR inspection.
                    </div>
                  </div>
                )}

                {ocrError && (
                  <div className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-red-300">
                    <AlertCircle className="size-4 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <span className="font-bold">Does not meet requirements:</span>{" "}
                      {ocrError}
                    </div>
                  </div>
                )}
              </div>

              <div className="mt-6 flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmittingCert || isCheckingOcr}
                  onClick={() => setIsUploadModalOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={
                    isSubmittingCert ||
                    isCheckingOcr ||
                    !uploadedCertUrl ||
                    !ocrSuccess
                  }
                  className="gap-2"
                >
                  {isSubmittingCert ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Saving certificate...
                    </>
                  ) : (
                    <>
                      <FileCheck className="size-4" />
                      Submit for Approval
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Certificate Confirmation Modal */}
      {certToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => !isDeletingCert && setCertToDelete(null)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-red-400">
              <div className="flex size-10 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/20">
                <Trash2 className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  Confirm Certificate Deletion
                </h3>
                <p className="text-xs text-zinc-400">
                  This action cannot be undone
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5 text-xs text-zinc-300">
              <p>Are you sure you want to delete certificate:</p>
              <p className="font-bold text-white mt-1 text-sm">
                {certToDelete.name}
              </p>
              {certToDelete.status === "APPROVED" && (
                <p className="mt-2 text-amber-400 text-[11px] leading-relaxed">
                  Note: This certificate was verified by management. Deleting it will remove it from your public profile.
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={isDeletingCert}
                onClick={() => setCertToDelete(null)}
              >
                Cancel
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeletingCert}
                onClick={handleDeleteCertificate}
                className="gap-2"
              >
                {isDeletingCert ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  <>
                    <Trash2 className="size-4" />
                    Confirm Delete
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </OPage>
  );
}
