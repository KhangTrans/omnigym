"use client";

import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import { OPage } from "@/components/ops/kit";
import { Loader2, AlertCircle } from "lucide-react";
import { toast } from "@/lib/toast";
import {
  CertificateItem,
  LightboxImageData,
  TrainerProfileData,
} from "./types";
import { TrainerStatusBanner } from "./TrainerStatusBanner";
import { TrainerProfileCard } from "./TrainerProfileCard";
import { TrainerIdentityPanel } from "./TrainerIdentityPanel";
import { TrainerInfoPanel } from "./TrainerInfoPanel";
import { TrainerPackagesPanel } from "./TrainerPackagesPanel";
import { LightboxModal } from "./LightboxModal";
import { CertificateDetailModal } from "./CertificateDetailModal";
import { UploadCertificateModal } from "./UploadCertificateModal";
import { DeleteCertificateModal } from "./DeleteCertificateModal";

export function TrainerProfile() {
  const [profile, setProfile] = useState<TrainerProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { user } = useAuth();

  // Modals state
  const [lightboxImage, setLightboxImage] = useState<LightboxImageData | null>(
    null
  );
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(
    null
  );
  const [certToDelete, setCertToDelete] = useState<CertificateItem | null>(
    null
  );
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [isResubmitting, setIsResubmitting] = useState(false);

  const fetchTrainerProfile = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await api.get<TrainerProfileData>("/api/trainers/profile");
      setProfile(data);
    } catch (err: unknown) {
      const errMsg =
        err instanceof Error
          ? err.message
          : "Failed to load trainer profile data.";
      setError(errMsg);
      toast.error(errMsg);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTrainerProfile();
  }, [fetchTrainerProfile, user]);

  const handleResubmit = async () => {
    setIsResubmitting(true);
    try {
      const data = await api.post<{ message?: string }>(
        "/api/trainers/resubmit-application",
        {}
      );
      toast.success(
        data.message ||
          "Application resubmitted successfully! Awaiting review."
      );
      await fetchTrainerProfile();
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Failed to resubmit application. Please try again.";
      toast.error(msg);
    } finally {
      setIsResubmitting(false);
    }
  };

  const handleOpenLightbox = (url: string, title: string) => {
    setLightboxImage({ url, title });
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
      {/* PENDING / REJECTED status banner */}
      <TrainerStatusBanner
        status={data.approvalStatus}
        isResubmitting={isResubmitting}
        onResubmit={handleResubmit}
      />

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Avatar, Status, Citizen ID */}
        <div className="space-y-6">
          <TrainerProfileCard data={data} />
          <TrainerIdentityPanel
            data={data}
            onOpenLightbox={handleOpenLightbox}
          />
        </div>

        {/* Right Column: Bio, Credentials & Certifications, Packages */}
        <div className="space-y-6 lg:col-span-2">
          <TrainerInfoPanel
            data={data}
            onOpenUploadModal={() => setIsUploadModalOpen(true)}
            onSelectCert={(cert) => setSelectedCert(cert)}
            onConfirmDeleteCert={(cert) => setCertToDelete(cert)}
            onOpenLightbox={handleOpenLightbox}
          />
          <TrainerPackagesPanel packages={data.packages} />
        </div>
      </div>

      {/* Modals */}
      <LightboxModal
        image={lightboxImage}
        onClose={() => setLightboxImage(null)}
      />

      <CertificateDetailModal
        cert={selectedCert}
        onClose={() => setSelectedCert(null)}
        onOpenLightbox={handleOpenLightbox}
      />

      <UploadCertificateModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onSuccess={fetchTrainerProfile}
      />

      <DeleteCertificateModal
        cert={certToDelete}
        onClose={() => setCertToDelete(null)}
        onSuccess={fetchTrainerProfile}
      />
    </OPage>
  );
}
