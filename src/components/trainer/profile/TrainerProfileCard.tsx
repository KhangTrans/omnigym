"use client";

import React from "react";
import Link from "next/link";
import { Dumbbell, Edit3 } from "lucide-react";
import { Avatar, Panel, Stars } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TrainerProfileData } from "./types";
import { formatSpecialization } from "@/lib/trainer-specializations";

interface TrainerProfileCardProps {
  data: TrainerProfileData;
}

export function TrainerProfileCard({ data }: TrainerProfileCardProps) {
  return (
    <Panel>
      <div className="flex flex-col items-center text-center">
        <Avatar name={data.fullName} className="size-24 text-2xl" />
        <h2 className="mt-4 font-display text-2xl font-bold text-white">
          {data.fullName}
        </h2>
        <p className="mt-1 text-sm text-zinc-400">
          {formatSpecialization(data.specialization) || data.specialization || "Personal Trainer"}
        </p>

        <div className="mt-3 flex items-center gap-2">
          <Stars value={data.ratingAvg} />{" "}
          <span className="text-sm font-semibold text-zinc-300">
            {data.ratingAvg > 0 ? `${data.ratingAvg} / 5.0` : "Unrated"}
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
  );
}
