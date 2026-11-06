"use client";

import React, { useState, useEffect, useCallback } from "react";
import { OPage, Panel, Stars, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api-client";

interface ReviewItem {
  id: string;
  clientName: string;
  clientAvatar: string | null;
  clientCode: string;
  rating: number;
  comment: string | null;
  replyComment: string | null;
  hasReply: boolean;
  packageName: string | null;
  createdAt: string;
  formattedDate: string;
}

interface SummaryData {
  ratingAvg: number;
  totalReviews: number;
  twelveMonthsReviewCount: number;
  unrepliedCount: number;
  starDistribution: {
    star: number;
    count: number;
    percentage: number;
  }[];
}

export function TrainerReviews() {
  const [loading, setLoading] = useState(true);
  const [summary, setSummary] = useState<SummaryData>({
    ratingAvg: 5.0,
    totalReviews: 0,
    twelveMonthsReviewCount: 0,
    unrepliedCount: 0,
    starDistribution: [5, 4, 3, 2, 1].map((s) => ({
      star: s,
      count: 0,
      percentage: 0,
    })),
  });
  const [reviews, setReviews] = useState<ReviewItem[]>([]);

  const fetchReviews = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get<{
        summary: SummaryData;
        reviews: ReviewItem[];
        pagination: any;
      }>("/api/trainers/me/reviews?limit=50");
      const data = res && "data" in res && res.data ? res.data : (res as any);
      if (data?.summary) {
        setSummary(data.summary);
      }
      if (data?.reviews) {
        setReviews(data.reviews);
      }
    } catch (err) {
      console.error("Failed to fetch trainer reviews:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  const cols: Column<ReviewItem>[] = [
    {
      key: "c",
      header: "Client",
      sortable: true,
      value: (r) => r.clientName,
      cell: (r) => (
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
            {r.clientAvatar ? (
              <img
                src={r.clientAvatar}
                alt={r.clientName}
                className="w-full h-full object-cover"
              />
            ) : (
              (r.clientName ? r.clientName[0] : "M").toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <p className="font-medium text-white text-xs truncate">
              {r.clientName}
            </p>
            <p className="text-[10px] text-zinc-500 font-mono">
              {r.clientCode || "OmniGym Member"}
            </p>
          </div>
        </div>
      ),
    },
    {
      key: "r",
      header: "Rating",
      sortable: true,
      value: (r) => r.rating,
      cell: (r) => (
        <div className="flex items-center gap-1">
          <Stars value={r.rating} />
          <span className="text-[11px] font-bold text-zinc-400 ml-1">
            ({r.rating}/5)
          </span>
        </div>
      ),
    },
    {
      key: "t",
      header: "Feedback Content",
      cell: (r) => (
        <div className="max-w-md space-y-1">
          <p
            className="text-zinc-300 text-xs line-clamp-2 leading-relaxed"
            title={r.comment || "(No written feedback provided)"}
          >
            {r.comment || "(No written feedback provided)"}
          </p>
          {r.replyComment && (
            <p
              className="text-[11px] text-emerald-400 line-clamp-1 border-l-2 border-emerald-500/40 pl-1.5"
              title={`Response: ${r.replyComment}`}
            >
              <span className="font-semibold">Response:</span> {r.replyComment}
            </p>
          )}
          {r.packageName && (
            <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-medium bg-white/[0.04] text-zinc-400 border border-white/[0.06]">
              {r.packageName}
            </span>
          )}
        </div>
      ),
    },
    {
      key: "d",
      header: "Date",
      sortable: true,
      value: (r) => r.createdAt,
      cell: (r) => (
        <span className="text-xs text-zinc-400">{r.formattedDate}</span>
      ),
    },
    {
      key: "s",
      header: "Reply Status",
      cell: (r) => (
        <StatusBadge
          tone={r.hasReply ? "success" : "warning"}
          label={r.hasReply ? "Replied" : "Pending Reply"}
        />
      ),
    },
    {
      key: "a",
      header: "",
      cell: (r) => (
        <TextLink to="/trainer/reviews/$id" params={{ id: r.id }}>
          Details
        </TextLink>
      ),
    },
  ];

  return (
    <OPage area="trainer" title="My Reviews">
      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <Panel>
          <div className="flex items-baseline gap-2">
            <p className="font-display text-5xl font-bold text-white">
              {summary.ratingAvg.toFixed(1)}
            </p>
            <span className="text-xs text-zinc-400 font-medium">/ 5.0</span>
          </div>
          <div className="mt-1">
            <Stars value={summary.ratingAvg} size={18} />
          </div>
          <p className="mt-2 text-xs text-zinc-400">
            {summary.totalReviews} total reviews
          </p>

          <div className="mt-5 space-y-2 border-t border-white/[0.06] pt-4">
            {summary.starDistribution.map((item) => (
              <div key={item.star} className="flex items-center gap-2 text-xs">
                <span className="w-5 text-zinc-300 font-bold">
                  {item.star}★
                </span>
                <div className="h-2 flex-1 rounded-full bg-zinc-800 overflow-hidden">
                  <div
                    className="h-2 rounded-full bg-amber-400 transition-all duration-300"
                    style={{ width: `${item.percentage}%` }}
                  />
                </div>
                <span className="w-8 text-right text-zinc-400 text-[11px]">
                  {item.count}
                </span>
              </div>
            ))}
          </div>
        </Panel>

        <DataTable
          data={reviews}
          columns={cols}
          loading={loading}
          searchPlaceholder="Search by client, content..."
          emptyTitle="No reviews yet"
          emptyDescription="When clients complete workout sessions and submit feedback, their reviews will appear here."
          filters={[
            {
              key: "replyStatus",
              label: "Reply Status",
              options: [
                { label: "Pending Reply", value: "unreplied" },
                { label: "Replied", value: "replied" },
              ],
              match: (r, v) => (v === "replied" ? r.hasReply : !r.hasReply),
            },
            {
              key: "rating",
              label: "Star Rating",
              options: [
                { label: "5 Stars", value: "5" },
                { label: "4 Stars", value: "4" },
                { label: "3 Stars", value: "3" },
                { label: "2 Stars", value: "2" },
                { label: "1 Star", value: "1" },
              ],
              match: (r, v) => String(r.rating) === v,
            },
          ]}
        />
      </div>
    </OPage>
  );
}
