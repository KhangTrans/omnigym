"use client";

import React from "react";
import {
  Award,
  Plus,
  ZoomIn,
  Trash2,
  ExternalLink,
  ShieldCheck,
  Clock,
  AlertCircle,
} from "lucide-react";
import { InfoList, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { formatDate } from "@/lib/format";
import { formatSpecialization } from "@/lib/trainer-specializations";
import { CertificateItem, TrainerProfileData } from "./types";

interface TrainerInfoPanelProps {
  data: TrainerProfileData;
  onOpenUploadModal: () => void;
  onSelectCert: (cert: CertificateItem) => void;
  onConfirmDeleteCert: (cert: CertificateItem) => void;
  onOpenLightbox: (url: string, title: string) => void;
}

export function TrainerInfoPanel({
  data,
  onOpenUploadModal,
  onSelectCert,
  onConfirmDeleteCert,
  onOpenLightbox,
}: TrainerInfoPanelProps) {
  return (
    <>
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
              {formatSpecialization(data.specialization) || data.specialization || "Specialization not updated"}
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
            onClick={onOpenUploadModal}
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
              onClick={onOpenUploadModal}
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
                          onOpenLightbox(
                            c.certificateUrl!,
                            `Certificate: ${c.name}`
                          )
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
                    <div className="min-w-0 flex-1">
                      <h4 className="text-sm font-bold text-white truncate">
                        {c.name}
                      </h4>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-2.5 gap-y-1.5">
                        <button
                          type="button"
                          onClick={() => onSelectCert(c)}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer whitespace-nowrap"
                        >
                          View Details
                        </button>
                        <span className="hidden sm:inline text-zinc-600 text-xs">·</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onConfirmDeleteCert(c);
                          }}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-red-400 hover:text-red-300 transition-colors cursor-pointer whitespace-nowrap"
                        >
                          <Trash2 className="size-3 shrink-0" />
                          Delete
                        </button>
                        {c.certificateUrl && (
                          <>
                            <span className="hidden sm:inline text-zinc-600 text-xs">·</span>
                            <button
                              type="button"
                              onClick={() =>
                                onOpenLightbox(
                                  c.certificateUrl!,
                                  `Certificate: ${c.name}`
                                )
                              }
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 cursor-pointer whitespace-nowrap"
                            >
                              <ZoomIn className="size-3 shrink-0" />
                              Zoom
                            </button>
                            <span className="hidden sm:inline text-zinc-600 text-xs">·</span>
                            <a
                              href={c.certificateUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors whitespace-nowrap"
                            >
                              <ExternalLink className="size-3 shrink-0" />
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
    </>
  );
}
