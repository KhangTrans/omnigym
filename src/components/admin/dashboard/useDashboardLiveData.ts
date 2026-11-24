import { useEffect, useState } from "react";
import { api } from "@/lib/api-client";

interface Customer { cus_id: string; fullName: string; createdAt: string }
interface CustomerPage {
  data: Customer[];
  meta: { totalPages: number };
  summaryStats: { total: number };
}
interface TrainerSummary { summary: { activeTrainers: number; pendingTrainers: number } }
interface Transaction {
  pay_id: string;
  invoice_code: string;
  status: string;
  payment_time: string;
}
interface PaymentPage { data: Transaction[] }

export interface ActivityItem { id: string; text: string; time: string }
interface MembersData { total: number; recentCount: number; activities: ActivityItem[] }

async function fetchMembers(): Promise<MembersData> {
  // A rolling seven-day window avoids ambiguity about the start of the week.
  const now = Date.now();
  const cutoff = now - 7 * 24 * 60 * 60 * 1000;
  let page = 1;
  let recentCount = 0;
  let firstPage: CustomerPage | undefined;
  const activities: ActivityItem[] = [];
  while (true) {
    const result = await api.get<CustomerPage>("/api/customers", {
      params: { page, limit: 50, sortBy: "createdAt", sortOrder: "desc" },
    });
    if (!Array.isArray(result.data) || !result.meta || !result.summaryStats ||
        !Number.isFinite(result.summaryStats.total) || !Number.isInteger(result.meta.totalPages) || result.meta.totalPages < 1) {
      throw new Error("Invalid customer response");
    }
    firstPage ??= result;
    let reachedOlder = false;
    for (const customer of result.data) {
      const timestamp = Date.parse(customer.createdAt);
      if (!Number.isFinite(timestamp)) throw new Error("Invalid customer creation date");
      if (timestamp < cutoff) reachedOlder = true;
      else if (timestamp <= now) recentCount++;
      if (page === 1 && activities.length < 4) {
        activities.push({ id: `customer-${customer.cus_id}`, text: `${customer.fullName} registered as a customer`, time: customer.createdAt });
      }
    }
    if (reachedOlder || page >= result.meta.totalPages) break;
    if (result.data.length === 0) throw new Error("Incomplete customer pagination");
    page++;
  }
  return { total: firstPage.summaryStats.total, recentCount, activities };
}

async function fetchTrainers(): Promise<TrainerSummary["summary"]> {
  const result = await api.get<TrainerSummary>("/api/trainers/admin", { params: { page: 1, limit: 1 } });
  if (!Number.isFinite(result.summary?.activeTrainers) || !Number.isFinite(result.summary?.pendingTrainers)) {
    throw new Error("Invalid trainer summary");
  }
  return result.summary;
}

async function fetchTransactions(): Promise<ActivityItem[]> {
  const result = await api.get<PaymentPage>("/api/payments/transactions", { params: { page: 1, limit: 4 } });
  if (!Array.isArray(result.data)) throw new Error("Invalid transaction response");
  return result.data.map((tx) => ({
    id: `payment-${tx.pay_id}`,
    text: `Transaction ${tx.invoice_code} — ${tx.status}`,
    time: tx.payment_time,
  }));
}

export function useDashboardLiveData(enabled: boolean) {
  const [members, setMembers] = useState<MembersData | null>(null);
  const [trainers, setTrainers] = useState<TrainerSummary["summary"] | null>(null);
  const [transactions, setTransactions] = useState<ActivityItem[] | null>(null);
  const [memberError, setMemberError] = useState(false);
  const [trainerError, setTrainerError] = useState(false);
  const [transactionError, setTransactionError] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    let active = true;
    fetchMembers().then((data) => { if (active) setMembers(data); }).catch(() => { if (active) setMemberError(true); });
    fetchTrainers().then((data) => { if (active) setTrainers(data); }).catch(() => { if (active) setTrainerError(true); });
    fetchTransactions().then((data) => { if (active) setTransactions(data); }).catch(() => { if (active) setTransactionError(true); });
    return () => { active = false; };
  }, [enabled]);

  return { members, trainers, transactions, memberError, trainerError, transactionError };
}
