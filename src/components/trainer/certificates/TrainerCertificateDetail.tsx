"use client";

import React from "react";
import useSWR from "swr";
import { Award, Loader2 } from "lucide-react";

import {
  FormDrawer,
  InfoList,
  OPage,
  Panel,
  Timeline,
} from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { useId } from "../useId";

export interface TrainerCertificateDetailData {
  id: string;
  name: string;
  issuer: string;
  code?: string;
  certificateUrl?: string;
  issueDate: string;
  expiryDate?: string;
  status: "APPROVED" | "PENDING" | "REJECTED" | "EXPIRED" | string;
  verificationNotes?: string;
}

const certFields = [
  {
    name: "name",
    label: "Certificate Name",
    placeholder: "e.g. NASM Certified Personal Trainer",
  },
  { name: "issuer", label: "Issuing Organization" },
  { name: "code", label: "Certificate Code" },
  { name: "issued", label: "Issue Date", type: "date" as const },
  { name: "expires", label: "Expiry Date", type: "date" as const },
  { name: "file", label: "Certificate File", type: "file" as const },
];

export function TrainerCertificateDetail() {
  const id = useId();
  const { data: cert, isLoading } = useSWR<TrainerCertificateDetailData>(
    id ? `/api/trainers/certificates/${id}` : null
  );

  if (isLoading) {
    return (
      <OPage
        area="trainer"
        title="Certificate Details"
        parent={{ label: "Certificates", to: "/trainer/certificates" }}
      >
        <div className="flex flex-col items-center justify-center py-24 gap-3 text-zinc-400 text-sm">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span>Loading certificate details...</span>
        </div>
      </OPage>
    );
  }

  if (!cert) {
    return (
      <OPage
        area="trainer"
        title="Certificate Not Found"
        parent={{ label: "Certificates", to: "/trainer/certificates" }}
      >
        <div className="flex flex-col items-center justify-center py-16 gap-3 rounded-2xl border border-white/[0.08] bg-[#111622] text-zinc-400 text-sm text-center px-4">
          <Award className="w-10 h-10 text-zinc-600" />
          <p className="font-semibold text-white">Certificate does not exist or was removed</p>
        </div>
      </OPage>
    );
  }

  const normalizedStatus = (cert.status || "PENDING").toLowerCase();

  const steps = [
    {
      title: "Uploaded to system",
      time: cert.issueDate ? formatDate(cert.issueDate) : "—",
      tone: "info" as const,
      description: cert.certificateUrl ? "Digital certificate file attached" : undefined,
    },
    ...(normalizedStatus === "pending"
      ? [
          {
            title: "Pending manager verification",
            time: "Estimated 1–3 business days",
            tone: "warning" as const,
          },
        ]
      : []),
    ...(normalizedStatus === "approved"
      ? [
          {
            title: "Verified and approved",
            time: cert.issueDate ? formatDate(cert.issueDate) : "—",
            tone: "success" as const,
          },
        ]
      : []),
    ...(normalizedStatus === "rejected"
      ? [
          {
            title: "Verification rejected",
            time: "—",
            tone: "danger" as const,
            description: cert.verificationNotes || "Does not meet OmniGym accreditation standards.",
          },
        ]
      : []),
    ...(normalizedStatus === "expired"
      ? [
          {
            title: "Expired",
            time: cert.expiryDate ? formatDate(cert.expiryDate) : "—",
            tone: "neutral" as const,
          },
        ]
      : []),
  ];

  return (
    <OPage
      area="trainer"
      title={cert.name}
      parent={{ label: "Certificates", to: "/trainer/certificates" }}
      actions={<StatusBadge status={normalizedStatus} />}
    >
      <div className="grid gap-6 lg:grid-cols-3">
        <Panel title="Certificate Information" className="lg:col-span-2">
          <InfoList
            items={[
              { label: "Issuing Organization", value: cert.issuer },
              { label: "Certificate Code", value: cert.code || "—" },
              { label: "Issue Date", value: cert.issueDate ? formatDate(cert.issueDate) : "—" },
              { label: "Expiry Date", value: cert.expiryDate ? formatDate(cert.expiryDate) : "No Expiry" },
            ]}
          />
          <div className="mt-4 grid aspect-[16/9] place-items-center rounded-xl border border-dashed border-zinc-700 bg-zinc-900/40 text-sm text-zinc-400">
            <div className="text-center">
              <Award className="mx-auto mb-2 size-10 text-emerald-400" />
              {cert.certificateUrl ? (
                <a
                  href={cert.certificateUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="text-emerald-400 hover:underline"
                >
                  View attached certificate file
                </a>
              ) : (
                <span>No attachment</span>
              )}
            </div>
          </div>
          {normalizedStatus === "rejected" || normalizedStatus === "expired" ? (
            <div className="mt-4">
              <FormDrawer
                trigger={<Button>Re-upload Certificate</Button>}
                title="Re-upload Certificate"
                fields={certFields.map((f) => ({
                  ...f,
                  defaultValue:
                    f.name === "name"
                      ? cert.name
                      : f.name === "issuer"
                      ? cert.issuer
                      : f.name === "code"
                      ? cert.code
                      : undefined,
                }))}
                submitLabel="Resubmit for Review"
              />
            </div>
          ) : null}
        </Panel>
        <Panel title="Verification Timeline">
          <Timeline items={steps} />
        </Panel>
      </div>
    </OPage>
  );
}
