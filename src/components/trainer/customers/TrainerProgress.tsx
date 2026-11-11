"use client";

import React from "react";
import useSWR from "swr";
import { Loader2, Users } from "lucide-react";
import { Avatar, Grid, OPage, Panel, TextLink } from "@/components/ops/kit";
import { ProgressBar } from "@/components/customer/common";
import { SimpleBarChart } from "@/components/shared/charts";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { TrainerPlateauAlertsSection } from "./TrainerPlateauAlertsSection";
import type { MyTrainerCustomer } from "./types";

const kg = (n: number | null | undefined) =>
  n != null ? `${n.toFixed(1)} kg` : "None";

export function TrainerProgress() {
  const { data: customers = [], isLoading } = useSWR<MyTrainerCustomer[]>(
    "/api/trainers/me/customers"
  );

  return (
    <OPage
      area="trainer"
      title="Client Training Progress"
      description={`${customers.length} clients currently in training tracking.`}
    >
      {isLoading ? (
        <div className="flex flex-col items-center justify-center py-20 gap-3 text-zinc-400 text-sm">
          <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
          <span>Loading client progress...</span>
        </div>
      ) : customers.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-16 gap-3 rounded-2xl border border-white/[0.08] bg-[#111622] text-zinc-400 text-sm text-center px-4">
          <Users className="w-10 h-10 text-zinc-600" />
          <p className="font-semibold text-white">No clients assigned</p>
          <p className="text-xs text-zinc-500 max-w-sm">
            You do not currently manage any clients to track training progress.
          </p>
        </div>
      ) : (
        <>
          {/* UC-61: Training Plateau Alerts Section for Trainer */}
          <TrainerPlateauAlertsSection />

          <Grid cols={3}>
            {customers.map((c) => {
              const pct = c.progressPercentage ?? (c.totalSessions > 0 ? (c.completedSessions / c.totalSessions) * 100 : 0);
              return (
                <div
                  key={c.customerId}
                  className="card-surface p-5 bg-[#111622] border border-white/[0.08] rounded-xl"
                >
                  <div className="flex items-center gap-3">
                    <Avatar name={c.fullName} />
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-white text-sm truncate">
                        {c.fullName}
                      </p>
                      <p className="text-xs text-zinc-400 truncate">{c.packageName}</p>
                    </div>
                    <StatusBadge
                      status={c.status.toLowerCase()}
                      label={c.status === "ACTIVE" ? "Active" : c.status}
                    />
                  </div>
                  <div className="mt-4 grid grid-cols-2 gap-2 text-center text-xs tabular-nums">
                    <div className="bg-[#090d14] p-2 rounded-lg border border-white/[0.08]">
                      <p className="text-zinc-500 text-[10px] font-medium">
                        Current Weight
                      </p>
                      <p className="font-semibold text-white text-sm mt-0.5">
                        {kg(c.latestWeight)}
                      </p>
                    </div>
                    <div className="bg-[#090d14] p-2 rounded-lg border border-white/[0.08]">
                      <p className="text-zinc-500 text-[10px] font-medium">
                        Remaining Sessions
                      </p>
                      <p className="font-semibold text-emerald-400 text-sm mt-0.5">
                        {c.remainingSessions}/{c.totalSessions}
                      </p>
                    </div>
                  </div>
                  <p className="mt-4 text-xs text-zinc-400 tabular-nums">
                    Sessions {c.completedSessions}/{c.totalSessions} ({Math.round(pct)}%)
                  </p>
                  <ProgressBar value={pct} className="mt-1" />
                  <div className="mt-3">
                    <TextLink
                      to="/trainer/customers/$id"
                      params={{ id: c.customerId }}
                    >
                      View Details
                    </TextLink>
                  </div>
                </div>
              );
            })}
          </Grid>
          <Panel title="Completed Sessions by Client">
            <SimpleBarChart
              data={customers.map((c) => ({
                name: c.fullName.split(" ").pop() || c.fullName,
                done: c.completedSessions,
                left: Math.max(0, c.totalSessions - c.completedSessions),
              }))}
              xKey="name"
              series={[
                { key: "done", name: "Completed" },
                { key: "left", name: "Remaining", color: "#06b6d4" },
              ]}
            />
          </Panel>
        </>
      )}
    </OPage>
  );
}
