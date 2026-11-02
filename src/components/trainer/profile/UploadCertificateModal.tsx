"use client";

import React, { useState } from "react";
import {
  UploadCloud,
  X,
  Loader2,
  CheckCircle2,
  AlertCircle,
  FileCheck,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "@/lib/toast";
import { api } from "@/lib/api-client";
import { UploadCertificateFormData } from "./types";

interface UploadCertificateModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => Promise<void> | void;
}

export function UploadCertificateModal({
  isOpen,
  onClose,
  onSuccess,
}: UploadCertificateModalProps) {
  const [formData, setFormData] = useState<UploadCertificateFormData>({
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

  if (!isOpen) return null;

  // File selection & OCR inspection
  const handleCertFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>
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
      const checkRes = await fetch("/api/trainers/certificates/pre-check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ file: base64String }),
      });

      const checkData = await checkRes.json().catch(() => ({}));

      if (!checkRes.ok || !checkData.valid) {
        let msg = checkData.reason;
        if (!msg) {
          const rawMsg =
            typeof checkData.message === "string" ? checkData.message : "";
          if (
            rawMsg &&
            !rawMsg.includes("Cannot ") &&
            !rawMsg.includes("POST /")
          ) {
            msg = rawMsg;
          } else {
            msg = "Certificate document does not meet validation standards.";
          }
        }
        setOcrError(msg);
        toast.error(msg);
        setIsCheckingOcr(false);
        return;
      }

      setOcrSuccess(true);
      toast.success("Certificate image valid! Passed OCR inspection.");

      // Upload image to Cloudinary storage via /api/trainers/upload
      const uploadRes = await fetch("/api/trainers/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file: base64String,
          folder: "omnigym/trainers/certificates",
        }),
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
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Server connection error during certificate inspection. Please try again.";
      setOcrError(msg);
      toast.error(msg);
    } finally {
      setIsCheckingOcr(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.name.trim()) {
      toast.error("Please enter the certificate name.");
      return;
    }
    if (!formData.issuer.trim()) {
      toast.error("Please enter the issuing organization.");
      return;
    }
    if (!formData.issueDate) {
      toast.error("Please select the certificate issue date.");
      return;
    }

    const today = new Date().toISOString().split("T")[0];
    if (formData.issueDate > today) {
      toast.error("Invalid issue date (cannot be in the future).");
      return;
    }

    if (formData.expiryDate && formData.expiryDate <= formData.issueDate) {
      toast.error("Invalid expiry date (must be after issue date).");
      return;
    }

    if (!uploadedCertUrl || !ocrSuccess) {
      toast.error("Please upload certificate image and complete OCR inspection.");
      return;
    }

    setIsSubmittingCert(true);
    try {
      await api.post("/api/trainers/certificates", {
        name: formData.name.trim(),
        issuer: formData.issuer.trim(),
        issueDate: formData.issueDate,
        expiryDate: formData.expiryDate || undefined,
        certificateUrl: uploadedCertUrl,
      });

      toast.success(
        "Certificate uploaded successfully! Awaiting manager verification."
      );
      onClose();
      await onSuccess();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Failed to save certificate.";
      toast.error(msg);
    } finally {
      setIsSubmittingCert(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
      onClick={() => !isSubmittingCert && !isCheckingOcr && onClose()}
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
            onClick={onClose}
            className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="size-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
              Certificate / Diploma Name <span className="text-red-400">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. NASM Certified Personal Trainer"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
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
              value={formData.issuer}
              onChange={(e) =>
                setFormData({ ...formData, issuer: e.target.value })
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
                value={formData.issueDate}
                onChange={(e) =>
                  setFormData({ ...formData, issueDate: e.target.value })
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
                min={formData.issueDate || undefined}
                value={formData.expiryDate}
                onChange={(e) =>
                  setFormData({ ...formData, expiryDate: e.target.value })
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
                          ? (certFile.size / (1024 * 1024)).toFixed(2) + " MB"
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
                  <span className="font-bold">Valid certificate image!</span> Passed resolution, color, and character OCR inspection.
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
              onClick={onClose}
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
  );
}
