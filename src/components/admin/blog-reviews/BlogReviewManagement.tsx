"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  BookOpen,
  Star,
  CheckCircle,
  Eye,
  MessageSquare,
  Search,
  Filter,
  RefreshCw,
  Send,
  Calendar,
  Phone,
  Mail,
  Package,
  Image as ImageIcon,
  Pencil,
  Plus,
  X,
} from "lucide-react";
import { api } from "@/lib/api-client";

// Data structures
interface BlogPost {
  id: string;
  title: string;
  coverImage: string;
  authorName: string;
  authorAvatar: string;
  category: string;
  submittedDate: string;
  status: "Pending" | "Approved" | "Rejected";
  content: string;
}

interface ReviewFeed {
  id: string;
  memberName: string;
  customerCode?: string;
  memberPhone?: string;
  memberEmail?: string;
  memberAvatar?: string | null;
  targetType: string;
  targetName: string;
  rating: number;
  comment: string;
  replyText?: string | null;
  status: "Pending Reply" | "Replied" | "Unanswered";
  createdAt?: string;
  formattedDate: string;
}


interface TrainerSummaryItem {
  trainerId: string;
  trainerName: string;
  trainerAvatar: string | null;
  specialty: string | null;
  ratingAvg: number;
  totalReviews: number;
  twelveMonthsReviewsCount: number;
  unrepliedCount: number;
}

interface StaffTrainerReviewItem {
  id: string;
  trainer: {
    id: string;
    fullName: string;
    avatarUrl: string | null;
    ratingAvg: number;
  };
  client: {
    id: string;
    fullName: string;
    customerCode: string;
    avatarUrl: string | null;
    phone?: string | null;
    email?: string | null;
  };
  packageName: string | null;
  rating: number;
  comment: string;
  replyComment: string | null;
  hasReply: boolean;
  status: string;
  createdAt: string;
  formattedDate: string;
}

interface ReviewDetailData {
  id: string;
  rating: number;
  comment: string;
  replyComment?: string | null;
  createdAt: string;
  formattedDate: string;
  status: string;
  targetType: string;
  targetName: string;
  images: string[];
  customer: {
    id: string;
    fullName: string;
    customerCode: string;
    email: string;
    phone: string;
    avatarUrl?: string | null;
    gender?: string | null;
    packageName: string;
    packageType: string;
  };
}

export default function AdminBlogReviewsPage() {
  const [activeTab, setActiveTab] = useState<"blog" | "review" | "trainer_review">("blog");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [selectedReview, setSelectedReview] = useState<ReviewFeed | null>(null);
  const [selectedReviewDetail, setSelectedReviewDetail] =
    useState<ReviewDetailData | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [replyInput, setReplyInput] = useState("");
  const [isSubmittingReply, setIsSubmittingReply] = useState(false);

  // Review list state from API
  const [reviews, setReviews] = useState<ReviewFeed[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [reviewSearch, setReviewSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
    // Trainer reviews state (UC-52.4)
  const [trainerReviews, setTrainerReviews] = useState<StaffTrainerReviewItem[]>([]);
  const [trainersSummary, setTrainersSummary] = useState<TrainerSummaryItem[]>([]);
  const [isLoadingTrainerReviews, setIsLoadingTrainerReviews] = useState(false);
  const [trainerSearch, setTrainerSearch] = useState("");
  const [selectedTrainerId, setSelectedTrainerId] = useState<string>("ALL");
  const [trainerRatingFilter, setTrainerRatingFilter] = useState<number | null>(null);
  const [trainerReplyStatusFilter, setTrainerReplyStatusFilter] = useState<string>("ALL");
  const [selectedTrainerReviewDetail, setSelectedTrainerReviewDetail] =
    useState<StaffTrainerReviewItem | null>(null);
  const [trainerReviewStats, setTrainerReviewStats] = useState({
    totalReviews: 0,
    averageSystemRating: 5.0,
    totalTrainers: 0,
    unrepliedCount: 0,
  });

  const fetchTrainerReviews = useCallback(async () => {
    setIsLoadingTrainerReviews(true);
    try {
      const params: Record<string, any> = { limit: 50 };
      if (selectedTrainerId && selectedTrainerId !== "ALL") {
        params.trainerId = selectedTrainerId;
      }
      if (trainerRatingFilter) {
        params.rating = trainerRatingFilter;
      }
      if (trainerReplyStatusFilter && trainerReplyStatusFilter !== "ALL") {
        params.replyStatus = trainerReplyStatusFilter;
      }
      if (trainerSearch.trim()) {
        params.search = trainerSearch.trim();
      }

      const res = await api.get<{
        statusCode: number;
        message: string;
        data: {
          summary: {
            totalReviews: number;
            averageSystemRating: number;
            totalTrainers: number;
            unrepliedCount: number;
            trainersSummary: TrainerSummaryItem[];
          };
          reviews: StaffTrainerReviewItem[];
          pagination: any;
        };
      }>("/api/gym-info/reviews/staff/trainers", { params });

      if (res?.data?.reviews) {
        setTrainerReviews(res.data.reviews);
      }
      if (res?.data?.summary) {
        setTrainerReviewStats({
          totalReviews: res.data.summary.totalReviews,
          averageSystemRating: res.data.summary.averageSystemRating,
          totalTrainers: res.data.summary.totalTrainers,
          unrepliedCount: res.data.summary.unrepliedCount,
        });
        if (res.data.summary.trainersSummary) {
          setTrainersSummary(res.data.summary.trainersSummary);
        }
      }
    } catch (err) {
      console.error("Failed to load trainer reviews for staff:", err);
    } finally {
      setIsLoadingTrainerReviews(false);
    }
  }, [selectedTrainerId, trainerRatingFilter, trainerReplyStatusFilter, trainerSearch]);

  const [reviewStats, setReviewStats] = useState({
    totalReviews: 0,
    averageRating: 5.0,
    unrepliedCount: 0,
  });

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Blog Posts State
  const [blogs, setBlogs] = useState<BlogPost[]>([
    {
      id: "blog-1",
      title: "Keto Diet: Proven Benefits and Common Pitfalls to Avoid",
      coverImage:
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300&auto=format&fit=crop",
      authorName: "Coach Le Van Tien",
      authorAvatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
      category: "Nutrition",
      submittedDate: "08/21/2026",
      status: "Pending",
      content:
        "The Ketogenic (Keto) diet focuses on high fat and low carbohydrate intake to transition the body into ketosis. However, beginners often cut carbs too abruptly leading to keto flu, fatigue, or failing to maintain adequate hydration and electrolyte balance...",
    },
    {
      id: "blog-2",
      title: "5 Exercises to Fix Upper Crossed Syndrome and Posture",
      coverImage:
        "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=300&auto=format&fit=crop",
      authorName: "Coach Nguyen Thi Mai",
      authorAvatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
      category: "Workout Science",
      submittedDate: "08/22/2026",
      status: "Pending",
      content:
        "Rounded shoulders and forward head posture affect over 90% of office workers. By incorporating chest openers like Cat-Cow and Child's Pose with upper-back strengtheners such as Face Pulls and Band Pull-Aparts, you can effectively restore spinal alignment...",
    },
    {
      id: "blog-3",
      title: "Mastering the Barbell Squat: Technique & Form Fundamentals",
      coverImage:
        "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=300&auto=format&fit=crop",
      authorName: "Coach Do Hoang Long",
      authorAvatar:
        "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=150&auto=format&fit=crop",
      category: "Fundamentals",
      submittedDate: "08/20/2026",
      status: "Pending",
      content:
        "The squat is the king of lower body movements, but improper mechanics place undue stress on knees and lumbar spine. Keep feet shoulder-width apart, toes angled 15-30 degrees outward, and maintain a braced neutral spine throughout the descent...",
    },
  ]);

  // Load gym reviews from API (UC-52.1)
  const fetchGymReviews = useCallback(async () => {
    setIsLoadingReviews(true);
    try {
      const params: Record<string, any> = { limit: 50 };
      if (ratingFilter) params.rating = ratingFilter;
      if (reviewSearch.trim()) params.search = reviewSearch.trim();

      const res = await api.get<{
        statusCode: number;
        message: string;
        data: {
          summary: {
            totalReviews: number;
            averageRating: number;
            unrepliedCount: number;
          };
          reviews: ReviewFeed[];
        };
      }>("/api/gym-info/reviews/staff", { params });

      if (res?.data?.reviews) {
        setReviews(res.data.reviews);
      }
      if (res?.data?.summary) {
        setReviewStats(res.data.summary);
      }
    } catch (err) {
      console.warn(
        "Could not load reviews from API, using fallback data:",
        err,
      );
    } finally {
      setIsLoadingReviews(false);
    }
  }, [ratingFilter, reviewSearch]);

  // Load single review details (UC-52.2)
  const handleOpenReviewDetail = async (reviewId: string) => {
    setIsLoadingDetail(true);
    try {
      const res = await api.get<{
        statusCode: number;
        message: string;
        data: ReviewDetailData;
      }>(`/api/gym-info/reviews/staff/${reviewId}`);

      if (res?.data) {
        setSelectedReviewDetail(res.data);
      }
    } catch (err) {
      console.error("Error loading review details:", err);
      triggerToast("Could not load gym review details.");
    } finally {
      setIsLoadingDetail(false);
    }
  };

  useEffect(() => {
    if (activeTab === "review") {
      fetchGymReviews();
    }
    if (activeTab === "trainer_review") {
      fetchTrainerReviews();
    }
  }, [activeTab, fetchGymReviews]);

  // Actions
  const approveBlog = (id: string, title: string) => {
    setBlogs(
      blogs.map((b) => (b.id === id ? { ...b, status: "Approved" } : b)),
    );
    setSelectedBlog(null);
    triggerToast(`Approved and published article "${title}"!`);
  };

  const rejectBlog = (id: string, title: string) => {
    setBlogs(blogs.map((b) => (b.id === id ? { ...b, status: "Rejected" } : b)));
    setSelectedBlog(null);
    triggerToast(`Rejected article "${title}".`);
  };

  const submitReviewReply = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = replyInput.trim();
    if (!trimmed || !selectedReview) return;

    const isEditing = Boolean(
      selectedReview.replyText || selectedReview.status === "Replied"
    );

    setIsSubmittingReply(true);
    try {
      if (isEditing) {
        await api.put(`/api/gym-info/reviews/staff/${selectedReview.id}/reply`, {
          replyComment: trimmed,
        });
      } else {
        await api.post(`/api/gym-info/reviews/staff/${selectedReview.id}/reply`, {
          replyComment: trimmed,
        });
      }

      setReviews((prev) =>
        prev.map((r) => {
          if (r.id === selectedReview.id) {
            return {
              ...r,
              status: "Replied",
              replyText: trimmed,
            };
          }
          return r;
        }),
      );

      if (selectedReview.status === "Unanswered") {
        setReviewStats((prev) => ({
          ...prev,
          unrepliedCount: Math.max(0, prev.unrepliedCount - 1),
        }));
      }

      setSelectedReview(null);
      setReplyInput("");
      triggerToast(
        isEditing
          ? `Đã cập nhật phản hồi thành công cho hội viên ${selectedReview.memberName}!`
          : `Đã gửi phản hồi thành công cho hội viên ${selectedReview.memberName}!`
      );
    } catch (err: unknown) {
      const error = err as Error;
      console.error("Failed to submit gym review reply:", err);
      triggerToast(error?.message || "Không thể gửi phản hồi. Vui lòng thử lại!");
    } finally {
      setIsSubmittingReply(false);
    }
  };

  const pendingBlogs = blogs.filter((b) => b.status === "Pending");

  return (
    <div className="space-y-6 animate-fade-in text-zinc-100">
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-[#111622] border border-emerald-500/30 text-emerald-400 px-4 py-2.5 rounded-lg shadow-xl animate-slide-in">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span className="text-xs font-medium">{toastMessage}</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-400" />
            Blog Moderation & Reviews
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Review community knowledge articles and manage member gym feedback and ratings
          </p>
        </div>
        <Link
          href="/admin/blogs/create"
          className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-semibold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 shadow-md shadow-emerald-950/20 transition cursor-pointer self-start sm:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          Create New Article
        </Link>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5 text-left">
            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
              Published Articles
            </p>
            <p className="text-xl font-bold text-white tabular-nums">42 articles</p>
          </div>
          <span className="p-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg">
            <BookOpen className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5 text-left">
            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
              Average Rating Score
            </p>
            <div className="text-xl font-bold text-white flex items-center gap-1.5 tabular-nums">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0 stroke-none" />
              <span>{reviewStats.averageRating} / 5.0</span>
            </div>
          </div>
          <span className="p-2.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg">
            <Star className="w-5 h-5 fill-amber-400 stroke-none" />
          </span>
        </div>

        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5 text-left">
            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
              Total Facility Reviews
            </p>
            <p className="text-xl font-bold text-white tabular-nums">
              {reviewStats.totalReviews} reviews
            </p>
          </div>
          <span className="p-2.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded-lg">
            <MessageSquare className="w-5 h-5" />
          </span>
        </div>
      </div>

      {/* TAB CONTROL BAR */}
      <div className="flex gap-2.5 border-b border-zinc-800/60 pb-4">
        <button
          onClick={() => setActiveTab("blog")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
            activeTab === "blog"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Pending Articles ({pendingBlogs.length})
        </button>
        <button
          onClick={() => setActiveTab("review")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
            activeTab === "review"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Gym Reviews ({reviews.length})
        </button>
        <button
          onClick={() => setActiveTab("trainer_review")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
            activeTab === "trainer_review"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Trainer Reviews ({trainerReviewStats.totalReviews})
        </button>
      </div>

      {/* TAB 1: BLOG MODERATION */}
      {activeTab === "blog" && (
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl overflow-hidden shadow-xs">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#090d14]">
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Cover & Title
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Author
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Submitted Date
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">
                    Moderation
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {pendingBlogs.length > 0 ? (
                  pendingBlogs.map((b) => (
                    <tr
                      key={b.id}
                      className="hover:bg-slate-900/20 transition-colors"
                    >
                      <td className="p-4 flex items-center gap-4 max-w-sm">
                        <img
                          src={b.coverImage}
                          alt={b.title}
                          className="w-14 h-10 rounded-lg object-cover border border-zinc-850 shrink-0"
                        />
                        <span className="font-extrabold text-white text-xs leading-snug line-clamp-2">
                          {b.title}
                        </span>
                      </td>
                      <td className="p-4 flex items-center gap-2">
                        <img
                          src={b.authorAvatar}
                          alt={b.authorName}
                          className="w-7 h-7 rounded-full object-cover border border-zinc-800"
                        />
                        <span className="font-semibold text-zinc-300">
                          {b.authorName}
                        </span>
                      </td>
                      <td className="p-4 font-bold text-emerald-400">
                        {b.category}
                      </td>
                      <td className="p-4 text-zinc-400 font-bold">
                        {b.submittedDate}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[8px] font-black rounded uppercase">
                          Pending
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedBlog(b)}
                          className="px-3 py-1.5 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 hover:text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 ml-auto"
                        >
                          <Eye className="w-3.5 h-3.5 text-zinc-400" /> Review
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-16 text-zinc-500 font-bold"
                    >
                      No articles currently pending review.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REVIEWS & FEEDBACK  */}
      {activeTab === "review" && (
        <div className="space-y-4">
          {/* Search & Filter Toolbar */}
          <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={reviewSearch}
                onChange={(e) => setReviewSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchGymReviews()}
                placeholder="Search member name, feedback..."
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              <span className="text-xs font-bold text-zinc-400 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Rating:
              </span>
              <button
                onClick={() => setRatingFilter(null)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  ratingFilter === null
                    ? "bg-emerald-500 text-zinc-950 font-black"
                    : "bg-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                All
              </button>
              {[5, 4, 3, 2, 1].map((s) => (
                <button
                  key={s}
                  onClick={() => setRatingFilter(ratingFilter === s ? null : s)}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                    ratingFilter === s
                      ? "bg-amber-500 text-zinc-950 font-black"
                      : "bg-zinc-900 text-zinc-400 hover:text-white"
                  }`}
                >
                  <span>{s}</span>
                  <Star className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0 stroke-none" />
                </button>
              ))}

              <button
                onClick={() => fetchGymReviews()}
                className="p-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer"
                title="Refresh"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${isLoadingReviews ? "animate-spin" : ""}`}
                />
              </button>
            </div>
          </div>

          {/* Table of Gym Reviews */}
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-[#090d14]">
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Member
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Review Date
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Rating
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Feedback (Facilities / Cleanliness)
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-zinc-850">
                  {isLoadingReviews ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-16 text-zinc-500 font-bold"
                      >
                        Loading reviews from system...
                      </td>
                    </tr>
                  ) : reviews.length > 0 ? (
                    reviews.map((r) => (
                      <tr
                        key={r.id}
                        className="hover:bg-slate-900/20 transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0">
                              {r.memberName ? r.memberName[0] : "M"}
                            </div>
                            <div>
                              <div className="font-extrabold text-white">
                                {r.memberName}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-zinc-400 font-medium whitespace-nowrap">
                          <span className="flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                            {r.formattedDate}
                          </span>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-0.5 text-amber-400">
                            {Array.from({ length: r.rating }).map((_, i) => (
                              <Star
                                key={i}
                                className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0 stroke-none"
                              />
                            ))}
                            <span className="text-[11px] font-bold text-zinc-300 ml-1">
                              ({r.rating}/5)
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-zinc-300 max-w-md leading-relaxed">
                          <p className="line-clamp-2" title={r.comment}>{r.comment}</p>
                          {r.replyText && (
                            <p
                              className="text-[11px] text-emerald-400 mt-1 pl-2 border-l-2 border-emerald-500/40 line-clamp-2"
                              title={r.replyText}
                            >
                              Response: {r.replyText}
                            </p>
                          )}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                              r.status === "Replied"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <div className="flex items-center justify-end gap-2">
                            <button
                              onClick={() => handleOpenReviewDetail(r.id)}
                              className="px-2.5 py-1.5 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                              title="View details"
                            >
                              <Eye className="w-3.5 h-3.5 text-zinc-400" /> Details
                            </button>
                            {r.status === "Replied" || r.replyText ? (
                              <button
                                onClick={() => {
                                  setSelectedReview(r);
                                  setReplyInput(r.replyText || "");
                                }}
                                className="px-2.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                                title="Edit response"
                              >
                                <Pencil className="w-3.5 h-3.5" /> Edit Reply
                              </button>
                            ) : (
                              <button
                                onClick={() => {
                                  setSelectedReview(r);
                                  setReplyInput("");
                                }}
                                className="px-2.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                                title="Reply to review"
                              >
                                <MessageSquare className="w-3.5 h-3.5" /> Reply
                              </button>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-16 text-zinc-500 font-bold"
                      >
                        No reviews match the current filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      
      {/* TAB 3: TRAINER REVIEWS & PERFORMANCE (UC-52.4 - BR-054, BR-056) */}
      {activeTab === "trainer_review" && (
        <div className="space-y-6">
          {/* Trainer Performance Cards Carousel / Grid (BR-056) */}
          <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white">
                  Trainer Coaching Quality & Rating Summary
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Rolling 12-month average performance scores computed per BR-056
                </p>
              </div>
              <div className="text-right">
                <span className="text-xs font-bold text-white">
                  {trainerReviewStats.averageSystemRating.toFixed(1)} / 5.0
                </span>
                <span className="text-[10px] text-zinc-500 ml-1.5 font-medium">
                  (System Avg)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {trainersSummary.map((t) => (
                <div
                  key={t.trainerId}
                  onClick={() =>
                    setSelectedTrainerId((prev) =>
                      prev === t.trainerId ? "ALL" : t.trainerId
                    )
                  }
                  className={`p-3.5 rounded-xl border transition-all cursor-pointer ${
                    selectedTrainerId === t.trainerId
                      ? "bg-emerald-500/10 border-emerald-500/40 ring-1 ring-emerald-500/30"
                      : "bg-[#090d14] border-white/[0.06] hover:border-white/[0.15]"
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
                      {t.trainerAvatar ? (
                        <img
                          src={t.trainerAvatar}
                          alt={t.trainerName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        t.trainerName[0].toUpperCase()
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="font-semibold text-xs text-white truncate">
                        {t.trainerName}
                      </p>
                      <p className="text-[10px] text-zinc-400 truncate">
                        {t.specialty || "Personal Trainer"}
                      </p>
                      <div className="flex items-center gap-1.5 mt-1">
                        <span className="text-[11px] font-bold text-amber-400">
                          ★ {t.ratingAvg.toFixed(1)}
                        </span>
                        <span className="text-[10px] text-zinc-500">
                          ({t.totalReviews} reviews)
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Search & Filter Toolbar */}
          <div className="bg-[#111622] border border-white/[0.07] rounded-2xl p-4 flex flex-col sm:flex-row justify-between items-center gap-3">
            <div className="relative w-full sm:w-80">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                value={trainerSearch}
                onChange={(e) => setTrainerSearch(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && fetchTrainerReviews()}
                placeholder="Search by trainer, student, feedback..."
                className="w-full pl-10 pr-4 py-2 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-zinc-200 placeholder:text-zinc-500 focus:outline-hidden focus:border-emerald-500/50"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2.5 w-full sm:w-auto">
              {/* Filter by Trainer */}
              <select
                value={selectedTrainerId}
                onChange={(e) => setSelectedTrainerId(e.target.value)}
                className="px-3 py-2 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-zinc-300 focus:outline-hidden focus:border-emerald-500/50 cursor-pointer"
              >
                <option value="ALL">All Trainers</option>
                {trainersSummary.map((t) => (
                  <option key={t.trainerId} value={t.trainerId}>
                    {t.trainerName} ({t.ratingAvg.toFixed(1)}★)
                  </option>
                ))}
              </select>

              {/* Filter by Star Rating */}
              <select
                value={trainerRatingFilter ? String(trainerRatingFilter) : "ALL"}
                onChange={(e) =>
                  setTrainerRatingFilter(
                    e.target.value === "ALL" ? null : Number(e.target.value)
                  )
                }
                className="px-3 py-2 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-zinc-300 focus:outline-hidden focus:border-emerald-500/50 cursor-pointer"
              >
                <option value="ALL">All Ratings</option>
                <option value="5">5 Stars</option>
                <option value="4">4 Stars</option>
                <option value="3">3 Stars</option>
                <option value="2">2 Stars</option>
                <option value="1">1 Star</option>
              </select>

              {/* Filter by Reply Status */}
              <select
                value={trainerReplyStatusFilter}
                onChange={(e) => setTrainerReplyStatusFilter(e.target.value)}
                className="px-3 py-2 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-zinc-300 focus:outline-hidden focus:border-emerald-500/50 cursor-pointer"
              >
                <option value="ALL">All Status</option>
                <option value="REPLIED">Replied</option>
                <option value="UNREPLIED">Pending Reply</option>
              </select>

              <button
                onClick={fetchTrainerReviews}
                className="px-3.5 py-2 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/20 text-xs font-bold rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 ${
                    isLoadingTrainerReviews ? "animate-spin" : ""
                  }`}
                />
                Refresh
              </button>
            </div>
          </div>

          {/* Trainer Reviews Data Table */}
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl overflow-hidden shadow-xs">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-white/[0.07] bg-[#090d14]">
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Trainer
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Student
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Rating
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Feedback Content
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Date
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.05]">
                  {isLoadingTrainerReviews ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-zinc-500">
                        <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-emerald-400" />
                        Loading trainer reviews...
                      </td>
                    </tr>
                  ) : trainerReviews.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-zinc-500">
                        No trainer reviews found matching your filter criteria.
                      </td>
                    </tr>
                  ) : (
                    trainerReviews.map((r) => (
                      <tr
                        key={r.id}
                        className="hover:bg-white/[0.02] transition-colors"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-2.5">
                            <div className="w-8 h-8 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                              {r.trainer.avatarUrl ? (
                                <img
                                  src={r.trainer.avatarUrl}
                                  alt={r.trainer.fullName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                r.trainer.fullName[0].toUpperCase()
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-semibold text-white text-xs truncate">
                                {r.trainer.fullName}
                              </p>
                              <span className="text-[10px] text-amber-400 font-bold">
                                ★ {r.trainer.ratingAvg.toFixed(1)}
                              </span>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-300 flex items-center justify-center font-bold text-xs shrink-0 overflow-hidden">
                              {r.client.avatarUrl ? (
                                <img
                                  src={r.client.avatarUrl}
                                  alt={r.client.fullName}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                r.client.fullName[0].toUpperCase()
                              )}
                            </div>
                            <div>
                              <p className="font-medium text-white text-xs">
                                {r.client.fullName}
                              </p>
                              <p className="text-[10px] text-zinc-500 font-mono">
                                {r.client.customerCode}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-1 text-amber-400">
                            {Array.from({ length: r.rating }).map((_, i) => (
                              <Star
                                key={i}
                                className="w-3.5 h-3.5 fill-amber-400 stroke-none"
                              />
                            ))}
                            <span className="text-zinc-400 font-bold text-[11px] ml-1">
                              ({r.rating}/5)
                            </span>
                          </div>
                        </td>
                        <td className="p-4 text-zinc-300 max-w-md leading-relaxed">
                          <p className="line-clamp-2" title={r.comment}>
                            {r.comment}
                          </p>
                          {r.replyComment && (
                            <p
                              className="text-[11px] text-emerald-400 mt-1 pl-2 border-l-2 border-emerald-500/40 line-clamp-1"
                              title={`PT Response: ${r.replyComment}`}
                            >
                              <span className="font-semibold">PT Response:</span>{" "}
                              {r.replyComment}
                            </p>
                          )}
                          {r.packageName && (
                            <span className="inline-block mt-1 px-1.5 py-0.5 rounded text-[9px] font-medium bg-white/[0.04] text-zinc-400 border border-white/[0.06]">
                              {r.packageName}
                            </span>
                          )}
                        </td>
                        <td className="p-4 text-zinc-400 whitespace-nowrap">
                          {r.formattedDate}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                              r.status === "Replied"
                                ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                                : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                            }`}
                          >
                            {r.status}
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            onClick={() => setSelectedTrainerReviewDetail(r)}
                            className="px-2.5 py-1.5 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 hover:text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 ml-auto"
                            title="View details"
                          >
                            <Eye className="w-3.5 h-3.5 text-zinc-400" /> Details
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: REVIEW BLOG POST */}
      {selectedBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-[640px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase text-white tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                Trainer Article Moderation
              </h3>
              <button
                onClick={() => setSelectedBlog(null)}
                className="text-zinc-400 hover:text-white cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="border border-white/[0.08] rounded-xl overflow-hidden h-44 bg-[#090d14]">
                <img
                  src={selectedBlog.coverImage}
                  alt={selectedBlog.title}
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="space-y-1">
                <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium rounded uppercase tracking-wider">
                  {selectedBlog.category}
                </span>
                <h4 className="text-base font-semibold text-white leading-snug">
                  {selectedBlog.title}
                </h4>
              </div>

              <div className="flex items-center gap-2.5 pb-4 border-b border-white/[0.06]">
                <img
                  src={selectedBlog.authorAvatar}
                  alt={selectedBlog.authorName}
                  className="w-8 h-8 rounded-full object-cover border border-white/[0.08]"
                />
                <div className="text-left">
                  <p className="text-xs font-medium text-white">
                    Author: {selectedBlog.authorName}
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Submitted: {selectedBlog.submittedDate}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-medium text-zinc-400">
                  Article Content
                </p>
                <p className="text-xs text-zinc-300 leading-relaxed bg-[#090d14] p-4 border border-white/[0.08] rounded-xl whitespace-pre-line">
                  {selectedBlog.content}
                </p>
              </div>
            </div>

            <div className="p-4 bg-[#111622] border-t border-white/[0.06] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => rejectBlog(selectedBlog.id, selectedBlog.title)}
                className="px-4 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-medium text-xs rounded-xl transition-colors cursor-pointer"
              >
                Reject Article
              </button>
              <button
                type="button"
                onClick={() => approveBlog(selectedBlog.id, selectedBlog.title)}
                className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Approve & Publish
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: REPLY TO REVIEW */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-[440px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase text-white tracking-wider flex items-center gap-2">
                {selectedReview.replyText || selectedReview.status === "Replied" ? (
                  <>
                    <Pencil className="w-4 h-4 text-emerald-400" />
                    Edit Customer Service Response
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-4 h-4 text-emerald-400" />
                    Reply to Review
                  </>
                )}
              </h3>
              <button
                onClick={() => setSelectedReview(null)}
                className="text-zinc-400 hover:text-white cursor-pointer p-1"
              >
                ✕
              </button>
            </div>

            <form onSubmit={submitReviewReply}>
              <div className="p-6 space-y-4">
                <div className="bg-[#090d14] border border-white/[0.08] p-4 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-white text-xs">
                      {selectedReview.memberName}
                    </span>
                    <div className="flex items-center gap-0.5 text-amber-400">
                      {Array.from({ length: selectedReview.rating }).map(
                        (_, i) => (
                          <Star
                            key={i}
                            className="w-3.5 h-3.5 fill-amber-400 stroke-none"
                          />
                        ),
                      )}
                    </div>
                  </div>
                  <p className="text-[10px] text-zinc-400">
                    Review Date:{" "}
                    <span className="font-medium text-zinc-300">
                      {selectedReview.formattedDate}
                    </span>
                  </p>
                  <p className="text-xs text-zinc-300 italic">
                    "{selectedReview.comment}"
                  </p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[11px] font-medium text-zinc-400">
                    Official Gym Response Message
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    placeholder="Enter official gym response message..."
                    className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-xl text-xs text-white focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="p-4 bg-[#111622] border-t border-white/[0.06] flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedReview(null)}
                  className="px-4 py-2 border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.05] text-zinc-300 font-medium text-xs rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingReply}
                  className="px-4 py-2 bg-zinc-100 hover:bg-white disabled:opacity-50 text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  {isSubmittingReply ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />{" "}
                      {selectedReview.replyText || selectedReview.status === "Replied"
                        ? "Updating..."
                        : "Sending..."}
                    </>
                  ) : (
                    <>
                      {selectedReview.replyText || selectedReview.status === "Replied" ? (
                        <Pencil className="w-3.5 h-3.5" />
                      ) : (
                        <Send className="w-3.5 h-3.5" />
                      )}{" "}
                      {selectedReview.replyText || selectedReview.status === "Replied"
                        ? "Update Response"
                        : "Send Response"}
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: VIEW REVIEW DETAILS  */}
      {selectedReviewDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            {/* Header */}
            <div className="p-5 border-b border-white/[0.06] flex items-center justify-between bg-[#111622]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Star className="w-4 h-4 fill-amber-400 stroke-none" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">
                    Gym Facility Review Details
                  </h3>
                  <p className="text-[10px] text-zinc-400 font-mono">
                    Review ID: {selectedReviewDetail.id}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedReviewDetail(null)}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              {/* Member Card */}
              <div className="bg-[#090d14] border border-white/[0.08] rounded-xl p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-white/[0.04] border border-white/[0.08] text-zinc-200 flex items-center justify-center font-semibold text-sm">
                    {selectedReviewDetail.customer?.fullName?.[0] || "M"}
                  </div>
                  <div>
                    <h4 className="font-semibold text-sm text-white flex items-center gap-2">
                      {selectedReviewDetail.customer?.fullName}
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-white/[0.04] text-zinc-400 rounded-md border border-white/[0.08]">
                        {selectedReviewDetail.customer?.customerCode}
                      </span>
                    </h4>
                    <div className="flex flex-wrap items-center gap-3 text-[11px] text-zinc-400 mt-1">
                      {selectedReviewDetail.customer?.phone && (
                        <span className="flex items-center gap-1">
                          <Phone className="w-3 h-3 text-zinc-500" />
                          {selectedReviewDetail.customer.phone}
                        </span>
                      )}
                      {selectedReviewDetail.customer?.email && (
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3 text-zinc-500" />
                          {selectedReviewDetail.customer.email}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="text-right">
                  <span className="px-2.5 py-1 bg-white/[0.04] border border-white/[0.08] text-zinc-300 text-[10px] font-medium rounded-lg flex items-center gap-1">
                    <Package className="w-3 h-3 text-emerald-400" />
                    {selectedReviewDetail.customer?.packageName}
                  </span>
                </div>
              </div>

              {/* Review Score & Time */}
              <div className="flex items-center justify-between bg-white/[0.02] border border-white/[0.06] px-4 py-3 rounded-xl text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-zinc-400">
                    Rating Score:
                  </span>
                  <div className="flex items-center gap-0.5 text-amber-400">
                    {Array.from({ length: selectedReviewDetail.rating }).map(
                      (_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-amber-400 stroke-none"
                        />
                      ),
                    )}
                    <span className="font-bold text-xs text-white ml-1.5 tabular-nums">
                      {selectedReviewDetail.rating} / 5 stars
                    </span>
                  </div>
                </div>

                <span className="text-zinc-400 text-[11px] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  {selectedReviewDetail.formattedDate}
                </span>
              </div>

              {/* Qualitative Comment */}
              <div className="space-y-1.5 text-xs text-left">
                <label className="font-medium text-zinc-400 text-[11px]">
                  Feedback Content (Facilities & Cleanliness)
                </label>
                <div className="p-4 bg-[#090d14] border border-white/[0.08] rounded-xl text-zinc-200 leading-relaxed whitespace-pre-line text-xs font-normal">
                  {selectedReviewDetail.comment}
                </div>
              </div>

              {/* Attached Images */}
              <div className="space-y-1.5 text-xs text-left">
                <label className="font-medium text-zinc-400 text-[11px] flex items-center gap-1">
                  <ImageIcon className="w-3 h-3 text-zinc-500" /> Attached Images
                </label>
                {selectedReviewDetail.images &&
                selectedReviewDetail.images.length > 0 ? (
                  <div className="grid grid-cols-3 gap-3">
                    {selectedReviewDetail.images.map((imgUrl, idx) => (
                      <div
                        key={idx}
                        className="h-24 rounded-xl overflow-hidden border border-white/[0.08] bg-[#090d14]"
                      >
                        <img
                          src={imgUrl}
                          alt="Review attachment"
                          className="w-full h-full object-cover"
                        />
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 text-center bg-white/[0.02] rounded-xl border border-white/[0.06] text-zinc-400 text-[11px]">
                    No photos attached by member for this review.
                  </div>
                )}
              </div>

              {/* Official Response */}
              {selectedReviewDetail.replyComment && (
                <div className="space-y-1.5 text-xs text-left">
                  <label className="font-medium text-emerald-400 text-[11px]">
                    Official Response from Gym
                  </label>
                  <div className="p-3.5 bg-white/[0.03] border border-white/[0.08] rounded-xl text-zinc-300 leading-relaxed text-xs">
                    {selectedReviewDetail.replyComment}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#111622] border-t border-white/[0.06] flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setSelectedReviewDetail(null)}
                className="px-4 py-2 border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.05] text-zinc-300 font-medium text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetRev: ReviewFeed = {
                    id: selectedReviewDetail.id,
                    memberName:
                      selectedReviewDetail.customer?.fullName || "Member",
                    targetType: "Gym",
                    targetName: "OmniGym Fitness Center",
                    rating: selectedReviewDetail.rating,
                    comment: selectedReviewDetail.comment,
                    replyText: selectedReviewDetail.replyComment || null,
                    status: selectedReviewDetail.replyComment
                      ? "Replied"
                      : "Pending Reply",
                    formattedDate: selectedReviewDetail.formattedDate,
                  };
                  setSelectedReviewDetail(null);
                  setSelectedReview(targetRev);
                  setReplyInput(targetRev.replyText || "");
                }}
                className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                {selectedReviewDetail.replyComment ? (
                  <>
                    <Pencil className="w-3.5 h-3.5" /> Edit Reply
                  </>
                ) : (
                  <>
                    <MessageSquare className="w-3.5 h-3.5" /> Compose Reply
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 4: VIEW TRAINER REVIEW DETAILS (UC-52.4) */}
      {selectedTrainerReviewDetail && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-xl overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            {/* Header */}
            <div className="p-5 border-b border-white/[0.06] flex items-center justify-between bg-[#111622]">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                  <Star className="w-4 h-4" />
                </div>
                <div className="flex items-center gap-2.5">
                  <h3 className="text-sm font-semibold text-white">
                    Trainer Review Details
                  </h3>
                  <span
                    className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                      selectedTrainerReviewDetail.status === "Replied"
                        ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                    }`}
                  >
                    {selectedTrainerReviewDetail.status}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setSelectedTrainerReviewDetail(null)}
                className="w-8 h-8 rounded-lg hover:bg-white/[0.06] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 space-y-4 max-h-[75vh] overflow-y-auto">
              {/* Trainer Card */}
              <div className="bg-[#090d14] border border-white/[0.08] rounded-xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
                    {selectedTrainerReviewDetail.trainer.avatarUrl ? (
                      <img
                        src={selectedTrainerReviewDetail.trainer.avatarUrl}
                        alt={selectedTrainerReviewDetail.trainer.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      selectedTrainerReviewDetail.trainer.fullName[0].toUpperCase()
                    )}
                  </div>
                  <div>
                    <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-bold">
                      Personal Trainer
                    </span>
                    <h4 className="font-semibold text-sm text-white">
                      {selectedTrainerReviewDetail.trainer.fullName}
                    </h4>
                  </div>
                </div>
                <div className="text-right">
                  <span className="text-amber-400 font-bold text-sm">
                    ★ {selectedTrainerReviewDetail.trainer.ratingAvg.toFixed(1)}
                  </span>
                  <span className="text-zinc-500 text-[10px] block">
                    Quality Score (BR-056)
                  </span>
                </div>
              </div>

              {/* Student Card */}
              <div className="bg-[#090d14] border border-white/[0.08] rounded-xl p-3.5 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-white/[0.04] border border-white/[0.08] text-zinc-300 flex items-center justify-center font-bold text-sm shrink-0 overflow-hidden">
                    {selectedTrainerReviewDetail.client.avatarUrl ? (
                      <img
                        src={selectedTrainerReviewDetail.client.avatarUrl}
                        alt={selectedTrainerReviewDetail.client.fullName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      selectedTrainerReviewDetail.client.fullName[0].toUpperCase()
                    )}
                  </div>
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-white text-xs">
                        {selectedTrainerReviewDetail.client.fullName}
                      </span>
                      <span className="text-[10px] font-mono px-2 py-0.5 bg-white/[0.06] text-zinc-300 rounded border border-white/[0.08]">
                        {selectedTrainerReviewDetail.client.customerCode}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-[11px] text-zinc-400">
                      {selectedTrainerReviewDetail.client.phone && (
                        <span>{selectedTrainerReviewDetail.client.phone}</span>
                      )}
                      {selectedTrainerReviewDetail.client.phone &&
                        selectedTrainerReviewDetail.client.email && (
                          <span className="text-zinc-600">·</span>
                        )}
                      {selectedTrainerReviewDetail.client.email && (
                        <span>{selectedTrainerReviewDetail.client.email}</span>
                      )}
                    </div>
                  </div>
                </div>

                {selectedTrainerReviewDetail.packageName && (
                  <span className="px-2.5 py-1 rounded-lg text-[10px] font-medium bg-white/[0.04] text-zinc-300 border border-white/[0.08] text-right">
                    {selectedTrainerReviewDetail.packageName}
                  </span>
                )}
              </div>

              {/* Review Score & Time */}
              <div className="flex items-center justify-between bg-white/[0.02] border border-white/[0.06] px-4 py-3 rounded-xl text-xs">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-zinc-400">Rating Score:</span>
                  <div className="flex items-center gap-1.5 text-amber-400">
                    {Array.from({ length: selectedTrainerReviewDetail.rating }).map(
                      (_, i) => (
                        <Star
                          key={i}
                          className="w-4 h-4 fill-amber-400 stroke-none"
                        />
                      ),
                    )}
                    <span className="font-bold text-xs text-white ml-1 tabular-nums">
                      {selectedTrainerReviewDetail.rating}.0 / 5.0
                    </span>
                  </div>
                </div>

                <span className="text-zinc-500 text-[11px] flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                  {selectedTrainerReviewDetail.formattedDate}
                </span>
              </div>

              {/* Student Feedback Comment */}
              <div className="space-y-1.5 text-xs text-left">
                <label className="font-medium text-zinc-400 text-[11px]">
                  Student Feedback Comment
                </label>
                <div className="p-4 bg-[#090d14] border border-white/[0.08] rounded-xl text-zinc-200 leading-relaxed italic text-xs">
                  “{selectedTrainerReviewDetail.comment}”
                </div>
              </div>

              {/* Official Trainer Response */}
              {selectedTrainerReviewDetail.replyComment && (
                <div className="space-y-1.5 text-xs text-left">
                  <label className="font-medium text-emerald-400 text-[11px]">
                    Trainer Official Response
                  </label>
                  <div className="p-3.5 bg-emerald-500/5 border border-emerald-500/20 rounded-xl text-zinc-200 leading-relaxed text-xs">
                    {selectedTrainerReviewDetail.replyComment}
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-[#111622] border-t border-white/[0.06] flex justify-end">
              <button
                type="button"
                onClick={() => setSelectedTrainerReviewDetail(null)}
                className="px-4 py-2 border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.05] text-zinc-300 font-medium text-xs rounded-xl cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}