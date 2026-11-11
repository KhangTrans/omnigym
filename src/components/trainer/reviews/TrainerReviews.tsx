"use client";

import { Pencil } from "lucide-react";
import React, { useState, useEffect, useCallback } from "react";
import { OPage, Panel, Stars } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { api } from "@/lib/api-client";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "@/lib/toast";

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

interface ReviewDetailData {
  id: string;
  rating: number;
  comment: string | null;
  replyComment: string | null;
  hasReply: boolean;
  status: string;
  createdAt: string;
  formattedDate: string;
  client: {
    id: string;
    fullName: string;
    customerCode: string;
    avatarUrl: string | null;
    phone: string | null;
    email: string | null;
  };
  sessionInfo: {
    packageName: string | null;
    sessionTime: string | null;
    sessionStatus: string | null;
    sessionNotes: string | null;
  };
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
  const [selectedReview, setSelectedReview] = useState<ReviewItem | null>(null);
  const [replyText, setReplyText] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [isEditingReply, setIsEditingReply] = useState(false);
  const [selectedDetail, setSelectedDetail] = useState<ReviewDetailData | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);

  const handleOpenDetail = async (reviewId: string) => {
    setIsLoadingDetail(true);
    try {
      const res = await api.get<{
        statusCode: number;
        message: string;
        data: ReviewDetailData;
      }>(`/api/trainers/me/reviews/${reviewId}`);
      if (res?.data) {
        setSelectedDetail(res.data);
      }
    } catch (err: any) {
      toast.error(err?.message || "Failed to load review details.");
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleReplySubmit = async () => {
    if (!selectedReview) return;
    const trimmed = replyText.trim();
    if (trimmed.length < 5) {
      toast.error("Response must be at least 5 characters.");
      return;
    }
    if (trimmed.length > 1000) {
      toast.error("Response cannot exceed 1000 characters.");
      return;
    }

    setSubmitting(true);
    try {
      if (isEditingReply) {
        await api.put(`/api/trainers/me/reviews/${selectedReview.id}/reply`, {
          replyComment: trimmed,
        });
        toast.success("Response updated successfully.");
      } else {
        await api.post(`/api/trainers/me/reviews/${selectedReview.id}/reply`, {
          replyComment: trimmed,
        });
        toast.success("Response sent successfully.");
      }
      setReviews((prev) =>
        prev.map((r) =>
          r.id === selectedReview.id
            ? { ...r, hasReply: true, replyComment: trimmed }
            : r
        )
      );
      setSelectedReview(null);
      setReplyText("");
      setIsEditingReply(false);
      fetchReviews();
    } catch (err: any) {
      toast.error(err?.message || (isEditingReply ? "Failed to update response." : "Failed to send response."));
    } finally {
      setSubmitting(false);
    }
  };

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
      header: "Action",
      cell: (r) => (
        <div className="flex items-center gap-2">
          {!r.hasReply ? (
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2.5 text-xs border-emerald-500/40 text-emerald-400 hover:bg-emerald-500/10 hover:text-emerald-300 font-medium"
              onClick={() => {
                setSelectedReview(r);
                setReplyText("");
                setIsEditingReply(false);
              }}
            >
              Reply
            </Button>
          ) : (
            <Button
              size="sm"
              variant="outline"
              className="h-7 px-2.5 text-xs border-zinc-700 text-zinc-300 hover:bg-white/[0.06] hover:text-white font-medium flex items-center gap-1"
              title="Edit Response"
              onClick={() => {
                setSelectedReview(r);
                setReplyText(r.replyComment || "");
                setIsEditingReply(true);
              }}
            >
              <Pencil className="w-3 h-3 text-emerald-400" />
              Edit Reply
            </Button>
          )}
          <Button
            size="sm"
            variant="ghost"
            className="h-7 px-2.5 text-xs text-zinc-400 hover:text-white font-medium"
            onClick={() => handleOpenDetail(r.id)}
          >
            Details
          </Button>
        </div>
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

      <Dialog
        open={Boolean(selectedReview)}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedReview(null);
            setReplyText("");
          }
        }}
      >
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{isEditingReply ? "Edit Your Response" : "Reply to Client Review"}</DialogTitle>
          </DialogHeader>

          {selectedReview && (
            <div className="space-y-4 pt-1">
              <div className="rounded-lg bg-zinc-900/80 border border-white/[0.08] p-3.5 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="font-semibold text-white text-xs">
                      {selectedReview.clientName}
                    </span>
                    <span className="text-[10px] text-zinc-400 font-mono">
                      {selectedReview.clientCode}
                    </span>
                  </div>
                  <div className="flex items-center gap-1">
                    <Stars value={selectedReview.rating} size={14} />
                    <span className="text-xs font-bold text-zinc-400">
                      ({selectedReview.rating}/5)
                    </span>
                  </div>
                </div>
                <p className="text-xs text-zinc-300 italic leading-relaxed">
                  “{selectedReview.comment || "(No written feedback provided)"}”
                </p>
                {selectedReview.packageName && (
                  <span className="inline-block px-1.5 py-0.5 rounded text-[9px] font-medium bg-white/[0.04] text-zinc-400 border border-white/[0.06]">
                    {selectedReview.packageName}
                  </span>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Your Response
                </label>
                <Textarea
                  rows={4}
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a courteous response, thank the client, and address any feedback..."
                  className="text-xs resize-none"
                  maxLength={1000}
                />
                <div className="flex justify-between items-center text-[10px] text-zinc-500">
                  <span>Minimum 5 characters</span>
                  <span>{replyText.length} / 1000 characters</span>
                </div>
              </div>

              <DialogFooter className="pt-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setSelectedReview(null);
                    setReplyText("");
                    setIsEditingReply(false);
                  }}
                  disabled={submitting}
                >
                  Cancel
                </Button>
                <Button
                  size="sm"
                  onClick={handleReplySubmit}
                  disabled={submitting || replyText.trim().length < 5}
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
                >
                  {submitting ? (isEditingReply ? "Updating..." : "Sending...") : (isEditingReply ? "Update Response" : "Send Response")}
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* POP-UP MODAL: VIEW REVIEW DETAILS (UC-46.1) */}
      <Dialog
        open={Boolean(selectedDetail)}
        onOpenChange={(open) => {
          if (!open) setSelectedDetail(null);
        }}
      >
        <DialogContent className="max-w-xl max-h-[85vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2.5">
              <span>Review Details</span>
              {selectedDetail && (
                <StatusBadge
                  tone={selectedDetail.hasReply ? "success" : "warning"}
                  label={selectedDetail.hasReply ? "Replied" : "Pending Reply"}
                />
              )}
            </DialogTitle>
          </DialogHeader>

          {selectedDetail && (
            <div className="space-y-4 pt-1">
              {/* Member Card */}
              <div className="rounded-xl bg-zinc-900/80 border border-white/[0.08] p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
                    {selectedDetail.client.avatarUrl ? (
                      <img
                        src={selectedDetail.client.avatarUrl}
                        alt={selectedDetail.client.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      selectedDetail.client.fullName[0].toUpperCase()
                    )}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white text-sm">
                        {selectedDetail.client.fullName}
                      </span>
                      {selectedDetail.client.customerCode && (
                        <span className="text-[10px] font-mono px-2 py-0.5 bg-white/[0.06] text-zinc-300 rounded border border-white/[0.08]">
                          {selectedDetail.client.customerCode}
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-400">
                      {selectedDetail.client.phone && (
                        <span>{selectedDetail.client.phone}</span>
                      )}
                      {selectedDetail.client.phone && selectedDetail.client.email && (
                        <span className="text-zinc-600">·</span>
                      )}
                      {selectedDetail.client.email && (
                        <span>{selectedDetail.client.email}</span>
                      )}
                    </div>
                  </div>
                </div>

                {selectedDetail.sessionInfo?.packageName && (
                  <span className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] text-zinc-300 border border-white/[0.08] text-right max-w-[220px] truncate" title={selectedDetail.sessionInfo.packageName}>
                    {selectedDetail.sessionInfo.packageName}
                  </span>
                )}
              </div>

              {/* Overall Score */}
              <div className="flex items-center justify-between bg-white/[0.02] border border-white/[0.06] px-4 py-3 rounded-xl text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-zinc-400 text-xs">Rating Score:</span>
                  <div className="flex items-center gap-1.5">
                    <Stars value={selectedDetail.rating} size={16} />
                    <span className="font-bold text-xs text-white ml-1 tabular-nums">
                      {selectedDetail.rating}.0 / 5.0
                    </span>
                  </div>
                </div>
                <span className="text-zinc-500 text-[11px]">
                  {selectedDetail.formattedDate}
                </span>
              </div>

              {/* Client Feedback Comment */}
              <div className="space-y-1.5 text-xs">
                <label className="font-medium text-[11px] text-zinc-400">
                  Client Qualitative Feedback
                </label>
                <div className="p-3.5 rounded-xl bg-zinc-900 border border-white/[0.08] text-zinc-200 leading-relaxed italic text-xs">
                  “{selectedDetail.comment || "(No written feedback provided)"}”
                </div>
              </div>

              {/* Official Response */}
              {selectedDetail.replyComment ? (
                <div className="space-y-1.5 text-xs">
                  <span className="font-medium text-[11px] text-emerald-400">
                    Your Official Response
                  </span>
                  <div className="p-3.5 rounded-xl bg-emerald-500/5 border border-emerald-500/20 text-zinc-200 leading-relaxed text-xs">
                    {selectedDetail.replyComment}
                  </div>
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-amber-500/30 bg-amber-500/5 p-3 flex items-center justify-between text-xs">
                  <span className="text-amber-400 text-[11px]">
                    Awaiting your official response to this client review.
                  </span>
                  <Button
                    size="sm"
                    className="h-7 text-xs bg-emerald-600 hover:bg-emerald-500 text-white font-medium"
                    onClick={() => {
                      const item = reviews.find((r) => r.id === selectedDetail.id);
                      setSelectedDetail(null);
                      if (item) {
                        setSelectedReview(item);
                        setReplyText("");
                      }
                    }}
                  >
                    Compose Reply
                  </Button>
                </div>
              )}

              <DialogFooter className="pt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedDetail(null)}
                >
                  Close
                </Button>
              </DialogFooter>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </OPage>
  );
}
