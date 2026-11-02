"use client";

import React from "react";
import useSWR from "swr";
import { Award, Plus, Loader2 } from "lucide-react";

import {
  FormDrawer,
  Grid,
  OPage,
  TextLink,
} from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface TrainerCertificateItem {
  id: string;
  name: string;
  issuer: string;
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

export function TrainerCertificates() {
  const { data: certs = [], isLoading } = useSWR<TrainerCertificateItem[]>(
    "/api/trainers/certificates"
  );

  const counts: Record<string, number> = {
    APPROVED: 0,
    PENDING: 0,
    REJECTED: 0,
    EXPIRED: 0,
  };
  certs.forEach((c) => {
    const s = (c.status || "PENDING").toUpperCase();
    if (counts[s] !== undefined) counts[s]++;
  });

  return (
    <OPage
      area="trainer"
      title="Certifications"
      description="Certificates are verified by management before appearing on your public profile."
      actions={
        <FormDrawer
          trigger={
            <Button>
              <Plus className="size-4" /> Upload Certificate
            </Button>
          }
          title="Upload New Certificate"
          description="Certificates are reviewed by management within 1–3 business days."
          fields={certFields}
          submitLabel="Submit for Review"
        />
      }
    >
      <Grid cols={4}>
        {[
          { key: "APPROVED", status: "approved" },
          { key: "PENDING", status: "pending" },
          { key: "REJECTED", status: "rejected" },
          { key: "EXPIRED", status: "expired" },
        ].map((item) => (
          <div
            key={item.key}
            className="card-surface p-4 bg-[#111622] border border-white/[0.08] rounded-xl shadow-xs"
          >
            <StatusBadge status={item.status} />
            <p className="mt-3 font-display text-3xl font-bold text-white">
              {counts[item.key] || 0}
            </p>
          </div>
        ))}
      </Grid>

      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-zinc-400 text-sm">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span>Loading certifications...</span>
        </div>
      ) : certs.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 rounded-2xl border border-white/[0.08] bg-[#111622] text-zinc-400 text-sm text-center px-4">
          <Award className="w-10 h-10 text-zinc-600" />
          <p className="font-semibold text-white">No certifications added</p>
          <p className="text-xs text-zinc-500 max-w-sm">
            You have not uploaded any professional certifications yet. Click &quot;Upload Certificate&quot; to submit credentials for review.
          </p>
        </div>
      ) : (
        <Grid cols={3}>
          {certs.map((c) => {
            const normalizedStatus = (c.status || "PENDING").toLowerCase();
            return (
              <div
                key={c.id}
                className={cn(
                  "card-surface flex flex-col p-5 bg-[#111622] border border-white/[0.08] rounded-xl shadow-xs",
                  normalizedStatus === "rejected" && "border-rose-500/40"
                )}
              >
                <div className="flex items-start justify-between gap-2">
                  <Award className="size-6 text-emerald-400" />
                  <StatusBadge status={normalizedStatus} />
                </div>
                <h3 className="mt-3 font-bold text-white text-sm">{c.name}</h3>
                <p className="text-xs text-zinc-400">{c.issuer}</p>
                <p className="mt-2 text-xs text-zinc-500">
                  Issued {c.issueDate ? formatDate(c.issueDate) : "—"} · Expires{" "}
                  {c.expiryDate ? formatDate(c.expiryDate) : "No Expiry"}
                </p>
                {c.verificationNotes ? (
                  <p className="mt-2 text-xs text-rose-400">{c.verificationNotes}</p>
                ) : null}
                <div className="mt-auto pt-4">
                  <TextLink to="/trainer/certificates/$id" params={{ id: c.id }}>
                    View Details
                  </TextLink>
                </div>
              </div>
            );
          })}
        </Grid>
      )}
    </OPage>
  );
}
