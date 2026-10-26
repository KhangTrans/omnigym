"use client";

import React, { useState, useEffect, useCallback } from "react";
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
  User,
  Phone,
  Mail,
  Package,
  Image as ImageIcon,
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
  status: "Chờ duyệt" | "Đã duyệt" | "Từ chối";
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
  status: "Chưa trả lời" | "Đã trả lời";
  createdAt?: string;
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
  const [activeTab, setActiveTab] = useState<"blog" | "review">("blog");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [selectedReview, setSelectedReview] = useState<ReviewFeed | null>(null);
  const [selectedReviewDetail, setSelectedReviewDetail] =
    useState<ReviewDetailData | null>(null);
  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [replyInput, setReplyInput] = useState("");

  // Review list state from API
  const [reviews, setReviews] = useState<ReviewFeed[]>([]);
  const [isLoadingReviews, setIsLoadingReviews] = useState(false);
  const [reviewSearch, setReviewSearch] = useState("");
  const [ratingFilter, setRatingFilter] = useState<number | null>(null);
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
      title: "Chế Độ Ăn Keto: Lợi Ích Và Những Sai Lầm Phổ Biến Cần Tránh",
      coverImage:
        "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300&auto=format&fit=crop",
      authorName: "HLV Lê Văn Tiến",
      authorAvatar:
        "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
      category: "Dinh dưỡng",
      submittedDate: "21/08/2026",
      status: "Chờ duyệt",
      content:
        "Chế độ ăn kiêng Ketogenic (Keto) là chế độ ăn ít carbohydrate, nhiều chất béo giúp cơ thể đốt cháy năng lượng hiệu quả. Tuy nhiên, nhiều người mới bắt đầu thường gặp sai lầm cắt giảm carb quá đột ngột dẫn đến mệt mỏi, hay không bổ sung đủ lượng nước và muối khoáng cần thiết...",
    },
    {
      id: "blog-2",
      title: "5 Bài Tập Giúp Cải Thiện Tư Thế Đứng Cho Dân Văn Phòng",
      coverImage:
        "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=300&auto=format&fit=crop",
      authorName: "HLV Nguyễn Thị Mai",
      authorAvatar:
        "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
      category: "Kiến thức tập luyện",
      submittedDate: "22/08/2026",
      status: "Chờ duyệt",
      content:
        "Tư thế gù lưng và đau vai gáy là vấn đề nan giải của 90% dân công sở. Bằng việc thực hiện các bài tập giãn cơ lưng ngực đơn giản như Cat-Cow, Child's Pose và bài tập cường cơ lưng giữa (Face pull, Band pull-apart), bạn hoàn toàn có thể khôi phục đường cong sinh lý cột sống...",
    },
    {
      id: "blog-3",
      title: "Hướng Dẫn Tập Squat Chuẩn Form Cho Người Mới Bắt Đầu",
      coverImage:
        "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=300&auto=format&fit=crop",
      authorName: "HLV Đỗ Hoàng Long",
      authorAvatar:
        "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=150&auto=format&fit=crop",
      category: "Bài tập cơ bản",
      submittedDate: "20/08/2026",
      status: "Chờ duyệt",
      content:
        "Squat là vua của các bài tập thân dưới, nhưng tập sai form sẽ gây áp lực cực lớn lên khớp gối và cột sống thắt lưng. Hãy chắc chắn rằng bạn mở rộng chân bằng vai, hướng mũi chân ra ngoài 15-30 độ, và luôn giữ thẳng lưng trong suốt quá trình hạ hông...",
    },
  ]);

  // Tải danh sách đánh giá phòng gym thực tế từ API (UC-52.1)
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
        "Không thể tải danh sách đánh giá từ API, sử dụng dữ liệu dự phòng:",
        err,
      );
    } finally {
      setIsLoadingReviews(false);
    }
  }, [ratingFilter, reviewSearch]);

  // Tải chi tiết một đánh giá phòng gym (UC-52.2)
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
      console.error("Lỗi khi tải chi tiết đánh giá:", err);
      triggerToast("Không thể tải chi tiết đánh giá phòng gym.");
    } finally {
      setIsLoadingDetail(false);
    }
  };

  useEffect(() => {
    if (activeTab === "review") {
      fetchGymReviews();
    }
  }, [activeTab, fetchGymReviews]);

  // Actions
  const approveBlog = (id: string, title: string) => {
    setBlogs(
      blogs.map((b) => (b.id === id ? { ...b, status: "Đã duyệt" } : b)),
    );
    setSelectedBlog(null);
    triggerToast(`Đã duyệt và xuất bản bài viết "${title}"!`);
  };

  const rejectBlog = (id: string, title: string) => {
    setBlogs(blogs.map((b) => (b.id === id ? { ...b, status: "Từ chối" } : b)));
    setSelectedBlog(null);
    triggerToast(`Đã từ chối phê duyệt bài viết "${title}".`);
  };

  const submitReviewReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim() || !selectedReview) return;

    setReviews(
      reviews.map((r) => {
        if (r.id === selectedReview.id) {
          return {
            ...r,
            status: "Đã trả lời",
            replyText: replyInput.trim(),
          };
        }
        return r;
      }),
    );

    setSelectedReview(null);
    setReplyInput("");
    triggerToast(`Đã lưu phản hồi cho hội viên ${selectedReview.memberName}!`);
  };

  const pendingBlogs = blogs.filter((b) => b.status === "Chờ duyệt");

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
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <BookOpen className="w-6 h-6 text-emerald-400" />
          Kiểm duyệt Blog & Đánh giá
        </h1>
        <p className="text-xs text-zinc-400 mt-1">
          Quản lý các bài viết kiến thức và tra cứu danh sách đánh giá thực tế của hội viên
        </p>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5 text-left">
            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
              Blog đã xuất bản
            </p>
            <p className="text-xl font-bold text-white tabular-nums">42 bài viết</p>
          </div>
          <span className="p-2.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-lg">
            <BookOpen className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 shadow-xs flex items-center justify-between">
          <div className="space-y-0.5 text-left">
            <p className="text-[10px] text-zinc-400 font-medium uppercase tracking-wider">
              Điểm đánh giá trung bình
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
              Tổng lượt đánh giá phòng tập
            </p>
            <p className="text-xl font-bold text-white tabular-nums">
              {reviewStats.totalReviews} lượt đánh giá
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
          Bài Viết Chờ Duyệt ({pendingBlogs.length})
        </button>
        <button
          onClick={() => setActiveTab("review")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
            activeTab === "review"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          Đánh Giá Phòng Gym ({reviews.length})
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
                    Ảnh bìa & Tiêu đề
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Tác giả
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Danh mục
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Ngày nộp
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                    Trạng thái
                  </th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">
                    Kiểm duyệt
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
                      <td className="p-4 text-zinc-450 font-bold">
                        {b.submittedDate}
                      </td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[8px] font-black rounded uppercase">
                          Chờ duyệt
                        </span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedBlog(b)}
                          className="px-3 py-1.5 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 hover:text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 ml-auto"
                        >
                          <Eye className="w-3.5 h-3.5 text-zinc-550" /> Xem &
                          Duyệt
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td
                      colSpan={6}
                      className="text-center py-16 text-zinc-550 font-bold"
                    >
                      Không có bài viết nào đang chờ duyệt.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REVIEWS & FEEDBACK (UC-52.1: View Gym Reviews List - Staff) */}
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
                placeholder="Tìm tên hội viên, nội dung..."
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25"
              />
            </div>

            <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap">
              <span className="text-xs font-bold text-zinc-400 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Lọc sao:
              </span>
              <button
                onClick={() => setRatingFilter(null)}
                className={`px-2.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  ratingFilter === null
                    ? "bg-emerald-500 text-zinc-950 font-black"
                    : "bg-zinc-900 text-zinc-400 hover:text-white"
                }`}
              >
                Tất cả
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
                title="Làm mới"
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
                      Hội viên
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Ngày đánh giá
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Số sao
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Nội dung phản ánh (Cơ sở vật chất / Vệ sinh)
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                      Trạng thái
                    </th>
                    <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">
                      Thao tác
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
                        Đang tải danh sách đánh giá từ hệ thống...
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
                              {r.memberName ? r.memberName[0] : "H"}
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
                          <p className="line-clamp-2">{r.comment}</p>
                          {r.replyText && (
                            <p className="text-[11px] text-emerald-400 mt-1 pl-2 border-l-2 border-emerald-500/40">
                              Phản hồi: {r.replyText}
                            </p>
                          )}
                        </td>
                        <td className="p-4">
                          <span
                            className={`px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider ${
                              r.status === "Đã trả lời"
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
                              title="Xem chi tiết (UC-52.2)"
                            >
                              <Eye className="w-3.5 h-3.5 text-zinc-400" /> Chi
                              tiết
                            </button>
                            <button
                              onClick={() => setSelectedReview(r)}
                              className="px-2.5 py-1.5 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                              title="Phản hồi đánh giá"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> Phản hồi
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan={6}
                        className="text-center py-16 text-zinc-550 font-bold"
                      >
                        Không có đánh giá nào phù hợp với bộ lọc hiện tại.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 1: XEM & DUYỆT BÀI VIẾT */}
      {selectedBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-[640px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase text-white tracking-wider flex items-center gap-2">
                <BookOpen className="w-4 h-4 text-emerald-400" />
                Kiểm duyệt bài viết PT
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
                    Tác giả: {selectedBlog.authorName}
                  </p>
                  <p className="text-[10px] text-zinc-500">
                    Ngày gửi: {selectedBlog.submittedDate}
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[11px] font-medium text-zinc-400">
                  Nội dung bài viết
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
                Từ chối duyệt
              </button>
              <button
                type="button"
                onClick={() => approveBlog(selectedBlog.id, selectedBlog.title)}
                className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Duyệt & xuất bản
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PHẢN HỒI ĐÁNH GIÁ */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-[440px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-white/[0.06] flex items-center justify-between">
              <h3 className="text-xs font-semibold uppercase text-white tracking-wider flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Phản hồi đánh giá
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
                    Ngày đánh giá:{" "}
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
                    Nội dung phản hồi chính thức của phòng gym
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    placeholder="Nhập nội dung phản hồi của phòng gym..."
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
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Gửi phản hồi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 3: XEM CHI TIẾT ĐÁNH GIÁ (UC-52.2: View Gym Reviews Detail - Staff) */}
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
                    Chi tiết đánh giá phòng gym
                  </h3>
                  <p className="text-[10px] text-zinc-400 font-mono">
                    Mã đánh giá: {selectedReviewDetail.id}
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
                    {selectedReviewDetail.customer?.fullName?.[0] || "H"}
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
                    Số sao đánh giá:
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
                      {selectedReviewDetail.rating} / 5 sao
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
                  Nội dung phản ánh (Cơ sở vật chất & vệ sinh)
                </label>
                <div className="p-4 bg-[#090d14] border border-white/[0.08] rounded-xl text-zinc-200 leading-relaxed whitespace-pre-line text-xs font-normal">
                  {selectedReviewDetail.comment}
                </div>
              </div>

              {/* Attached Images */}
              <div className="space-y-1.5 text-xs text-left">
                <label className="font-medium text-zinc-400 text-[11px] flex items-center gap-1">
                  <ImageIcon className="w-3 h-3 text-zinc-500" /> Hình ảnh đính kèm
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
                    Hội viên không đính kèm hình ảnh cho lượt đánh giá này.
                  </div>
                )}
              </div>

              {/* Official Response */}
              {selectedReviewDetail.replyComment && (
                <div className="space-y-1.5 text-xs text-left">
                  <label className="font-medium text-emerald-400 text-[11px]">
                    Phản hồi chính thức từ phòng gym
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
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  const targetRev: ReviewFeed = {
                    id: selectedReviewDetail.id,
                    memberName:
                      selectedReviewDetail.customer?.fullName || "Hội viên",
                    targetType: "Phòng gym",
                    targetName: "OmniGym Fitness Center",
                    rating: selectedReviewDetail.rating,
                    comment: selectedReviewDetail.comment,
                    replyText: selectedReviewDetail.replyComment || null,
                    status: selectedReviewDetail.replyComment
                      ? "Đã trả lời"
                      : "Chưa trả lời",
                    formattedDate: selectedReviewDetail.formattedDate,
                  };
                  setSelectedReviewDetail(null);
                  setSelectedReview(targetRev);
                }}
                className="px-4 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
              >
                <MessageSquare className="w-3.5 h-3.5" /> Soạn phản hồi
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
