"use client";

import React from "react";
import { Panel } from "@/components/ops/kit";
import { formatCurrency } from "@/lib/format";
import { PackageItem } from "./types";

interface TrainerPackagesPanelProps {
  packages: PackageItem[];
}

export function TrainerPackagesPanel({ packages }: TrainerPackagesPanelProps) {
  if (!packages || packages.length === 0) return null;

  return (
    <Panel title="PT Packages Available for Sale">
      <div className="grid gap-3 sm:grid-cols-2">
        {packages.map((pkg) => (
          <div
            key={pkg.id}
            className="flex flex-col justify-between rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-4 transition-colors hover:border-zinc-700/60"
          >
            <div>
              <h4 className="font-semibold text-white text-sm">{pkg.name}</h4>
              <p className="mt-1 text-xs text-zinc-400">
                {pkg.totalSessions ? `${pkg.totalSessions} sessions · ` : ""}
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
  );
}
