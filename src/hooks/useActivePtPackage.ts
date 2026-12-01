"use client";

import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/api-client";

export interface ActivePtPackageInfo {
  id: string;
  packageName: string;
  remainingSessions: number;
  endDate: string;
  trainerId?: string;
  trainerName?: string;
}

/**
 * Checks whether the current signed-in customer already holds an active 1:1 PT package
 * with remaining sessions and valid expiry date.
 */
export function useActivePtPackage(enabled: boolean) {
  const [activePtPackage, setActivePtPackage] = useState<ActivePtPackageInfo | null>(null);
  const [checkingPtPackage, setCheckingPtPackage] = useState(false);
  const [refreshTick, setRefreshTick] = useState(0);

  const refetch = useCallback(() => {
    setRefreshTick((t) => t + 1);
  }, []);

  useEffect(() => {
    if (!enabled) {
      setActivePtPackage(null);
      return;
    }

    let cancelled = false;
    setCheckingPtPackage(true);

    api
      .get<{ data?: { packages?: any[] } | any[] }>("/api/payments/my-purchased-packages")
      .then((res) => {
        if (cancelled) return;
        const rawData = res?.data;
        const list = Array.isArray(rawData)
          ? rawData
          : Array.isArray(rawData?.packages)
            ? rawData.packages
            : [];
        const active = list.find(
          (p) =>
            p.packageType === "PT" &&
            p.status === "ACTIVE" &&
            !p.isExpired &&
            Number(p.remainingSessions ?? 0) > 0
        );
        if (active) {
          setActivePtPackage({
            id: active.id,
            packageName: active.packageName || "1:1 PT Package",
            remainingSessions: Number(active.remainingSessions ?? 0),
            endDate: active.endDate,
            trainerId: active.trainer?.id,
            trainerName: active.trainer?.fullName,
          });
        } else {
          setActivePtPackage(null);
        }
      })
      .catch(() => {
        if (!cancelled) setActivePtPackage(null);
      })
      .finally(() => {
        if (!cancelled) setCheckingPtPackage(false);
      });

    return () => {
      cancelled = true;
    };
  }, [enabled, refreshTick]);

  return { activePtPackage, checkingPtPackage, refetch };
}
