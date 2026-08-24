"use client";

import React, { useState } from "react";
import {
  BookOpen,
  Star,
  CheckCircle,
  XCircle,
  Eye,
  MessageSquare,
  X,
  User,
  Building,
  Calendar,
  Send,
  Sparkles,
  Bookmark
} from "lucide-react";

// Mock data structures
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
  targetType: "Chi nhánh" | "Huấn luyện viên";
  targetName: string;
  rating: number;
  comment: string;
  replyText?: string;
  status: "Chưa trả lời" | "Đã trả lời";
}

export default function AdminBlogReviewsPage() {
  const [activeTab, setActiveTab] = useState<"blog" | "review">("blog");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [selectedBlog, setSelectedBlog] = useState<BlogPost | null>(null);
  const [selectedReview, setSelectedReview] = useState<ReviewFeed | null>(null);
  const [replyInput, setReplyInput] = useState("");

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Blog Posts State
  const [blogs, setBlogs] = useState<BlogPost[]>([
    {
      id: "blog-1",
      title: "Chế Độ Ăn Keto: Lợi Ích Và Những Sai Lầm Phổ Biến Cần Tránh",
      coverImage: "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?q=80&w=300&auto=format&fit=crop",
      authorName: "HLV Lê Văn Tiến",
      authorAvatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
      category: "Dinh dưỡng",
      submittedDate: "21/08/2026",
      status: "Chờ duyệt",
      content: "Chế độ ăn kiêng Ketogenic (Keto) là chế độ ăn ít carbohydrate, nhiều chất béo giúp cơ thể đốt cháy năng lượng hiệu quả. Tuy nhiên, nhiều người mới bắt đầu thường gặp sai lầm cắt giảm carb quá đột ngột dẫn đến mệt mỏi, hay không bổ sung đủ lượng nước và muối khoáng cần thiết..."
    },
    {
      id: "blog-2",
      title: "5 Bài Tập Giúp Cải Thiện Tư Thế Đứng Cho Dân Văn Phòng",
      coverImage: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=300&auto=format&fit=crop",
      authorName: "HLV Nguyễn Thị Mai",
      authorAvatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
      category: "Kiến thức tập luyện",
      submittedDate: "22/08/2026",
      status: "Chờ duyệt",
      content: "Tư thế gù lưng và đau vai gáy là vấn đề nan giải của 90% dân công sở. Bằng việc thực hiện các bài tập giãn cơ lưng ngực đơn giản như Cat-Cow, Child's Pose và bài tập cường cơ lưng giữa (Face pull, Band pull-apart), bạn hoàn toàn có thể khôi phục đường cong sinh lý cột sống..."
    },
    {
      id: "blog-3",
      title: "Hướng Dẫn Tập Squat Chuẩn Form Cho Người Mới Bắt Đầu",
      coverImage: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=300&auto=format&fit=crop",
      authorName: "HLV Đỗ Hoàng Long",
      authorAvatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=150&auto=format&fit=crop",
      category: "Bài tập cơ bản",
      submittedDate: "20/08/2026",
      status: "Chờ duyệt",
      content: "Squat là vua của các bài tập thân dưới, nhưng tập sai form sẽ gây áp lực cực lớn lên khớp gối và cột sống thắt lưng. Hãy chắc chắn rằng bạn mở rộng chân bằng vai, hướng mũi chân ra ngoài 15-30 độ, và luôn giữ thẳng lưng trong suốt quá trình hạ hông..."
    }
  ]);

  // 2. Reviews Feed State
  const [reviews, setReviews] = useState<ReviewFeed[]>([
    { id: "rev-1", memberName: "Trần Duy Khang", targetType: "Huấn luyện viên", targetName: "Lê Văn Tiến", rating: 5, comment: "PT Tiến dạy cực kỳ có tâm, hướng dẫn chi tiết từng động tác và lên giáo án dinh dưỡng rất khoa học giúp tôi giảm 4kg mỡ sau 1 tháng.", status: "Chưa trả lời" },
    { id: "rev-2", memberName: "Nguyễn Văn Hùng", targetType: "Chi nhánh", targetName: "Chi nhánh Quận 1", rating: 4, comment: "Phòng tập sạch sẽ, máy móc hiện đại và đầy đủ. Chỉ có điểm trừ là giờ cao điểm hơi đông máy chạy bộ.", status: "Chưa trả lời" },
    { id: "rev-3", memberName: "Phạm Hải Đăng", targetType: "Huấn luyện viên", targetName: "Phạm Quốc Bảo", rating: 5, comment: "HLV Bảo có chuyên môn rất vững về tạ nặng, hỗ trợ tôi sửa form squat và deadlift cực chuẩn.", status: "Chưa trả lời" },
    { id: "rev-4", memberName: "Nguyễn Lan Anh", targetType: "Chi nhánh", targetName: "Chi nhánh Cần Thơ", rating: 5, comment: "Không gian tập thoáng mát, âm nhạc tạo nhiều động lực. Nhân viên lễ tân rất nhiệt tình hỗ trợ check-in.", status: "Chưa trả lời" },
    { id: "rev-5", memberName: "Lê Quang Minh", targetType: "Huấn luyện viên", targetName: "Hoàng Thanh Hà", rating: 2, comment: "PT Hà thỉnh thoảng đi trễ ca dạy hẹn trước của tôi và bấm điện thoại hơi nhiều trong buổi tập.", status: "Chưa trả lời" }
  ]);

  // Actions
  const approveBlog = (id: string, title: string) => {
    setBlogs(blogs.map(b => b.id === id ? { ...b, status: "Đã duyệt" } : b));
    setSelectedBlog(null);
    triggerToast(`Đã duyệt và xuất bản bài viết "${title}"!`);
  };

  const rejectBlog = (id: string, title: string) => {
    setBlogs(blogs.map(b => b.id === id ? { ...b, status: "Từ chối" } : b));
    setSelectedBlog(null);
    triggerToast(`Đã từ chối phê duyệt bài viết "${title}".`);
  };

  const submitReviewReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyInput.trim() || !selectedReview) return;

    setReviews(reviews.map(r => {
      if (r.id === selectedReview.id) {
        return {
          ...r,
          status: "Đã trả lời",
          replyText: replyInput.trim()
        };
      }
      return r;
    }));

    setSelectedReview(null);
    setReplyInput("");
    triggerToast(`Đã gửi phản hồi thành công cho hội viên ${selectedReview.memberName}!`);
  };

  const pendingBlogs = blogs.filter(b => b.status === "Chờ duyệt");
  const unrepliedReviews = reviews.filter(r => r.status === "Chưa trả lời");

  return (
    <div className="space-y-6 animate-fade-in text-zinc-100">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-[#1e293b] border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl shadow-2xl animate-slide-in">
          <CheckCircle className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* HEADER SECTION */}
      <div>
        <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
          <BookOpen className="w-7 h-7 text-emerald-400" />
          Kiểm Duyệt Blog & Đánh Giá
        </h1>
        <p className="text-xs text-zinc-400 mt-1">Quản lý các bài viết kiến thức từ PT và phản hồi các đánh giá của hội viên</p>
      </div>

      {/* STATS OVERVIEW CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-5 shadow-md flex items-center justify-between">
          <div className="space-y-1 text-left">
            <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-widest">Blog Đã Xuất Bản</p>
            <p className="text-xl font-black text-white">42 bài viết</p>
          </div>
          <span className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <BookOpen className="w-5 h-5" />
          </span>
        </div>

        <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-5 shadow-md flex items-center justify-between">
          <div className="space-y-1 text-left">
            <p className="text-[10px] text-zinc-550 font-bold uppercase tracking-widest">Rating Hệ Thống</p>
            <p className="text-xl font-black text-white">⭐ 4.8 / 5.0</p>
          </div>
          <span className="p-3 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl">
            <Star className="w-5 h-5 fill-emerald-400" />
          </span>
        </div>
      </div>

      {/* TAB CONTROL BAR */}
      <div className="flex gap-2.5 border-b border-zinc-800/60 pb-4">
        <button
          onClick={() => setActiveTab("blog")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
            activeTab === "blog"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          ✍️ Bài Viết Chờ Duyệt ({pendingBlogs.length})
        </button>
        <button
          onClick={() => setActiveTab("review")}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
            activeTab === "review"
              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
              : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
          }`}
        >
          ⭐ Đánh Giá & Phản Hồi ({unrepliedReviews.length})
        </button>
      </div>

      {/* TAB 1: BLOG MODERATION */}
      {activeTab === "blog" && (
        <div className="bg-[#1e293b] border border-zinc-850 rounded-2xl overflow-hidden shadow-md">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-800/80 bg-slate-900/30">
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Ảnh bìa & Tiêu đề</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Tác giả</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Danh mục</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Ngày nộp</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Trạng thái</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">Kiểm duyệt</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {pendingBlogs.length > 0 ? (
                  pendingBlogs.map((b) => (
                    <tr key={b.id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="p-4 flex items-center gap-4 max-w-sm">
                        <img src={b.coverImage} alt={b.title} className="w-14 h-10 rounded-lg object-cover border border-zinc-850 shrink-0" />
                        <span className="font-extrabold text-white text-xs leading-snug line-clamp-2">{b.title}</span>
                      </td>
                      <td className="p-4 flex items-center gap-2">
                        <img src={b.authorAvatar} alt={b.authorName} className="w-7 h-7 rounded-full object-cover border border-zinc-800" />
                        <span className="font-semibold text-zinc-300">{b.authorName}</span>
                      </td>
                      <td className="p-4 font-bold text-emerald-400">{b.category}</td>
                      <td className="p-4 text-zinc-450 font-bold">{b.submittedDate}</td>
                      <td className="p-4">
                        <span className="px-2 py-0.5 bg-orange-500/10 border border-orange-500/20 text-orange-400 text-[8px] font-black rounded uppercase">Chờ duyệt</span>
                      </td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedBlog(b)}
                          className="px-3 py-1.5 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 hover:text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1 ml-auto"
                        >
                          <Eye className="w-3.5 h-3.5 text-zinc-550" /> Xem & Duyệt
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={6} className="text-center py-16 text-zinc-550 font-bold">
                      Không có bài viết nào đang chờ duyệt.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: REVIEWS & FEEDBACK */}
      {activeTab === "review" && (
        <div className="bg-[#1e293b] border border-zinc-850 rounded-2xl overflow-hidden shadow-md">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-800/80 bg-slate-900/30">
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Hội viên</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Đánh giá về</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Số sao</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Nội dung nhận xét</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">Phản hồi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {unrepliedReviews.length > 0 ? (
                  unrepliedReviews.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-900/20 transition-colors">
                      <td className="p-4 font-extrabold text-white">{r.memberName}</td>
                      <td className="p-4 text-zinc-350">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${r.targetType === "Chi nhánh" ? "bg-emerald-500/10 text-emerald-400" : "bg-blue-500/10 text-blue-400"}`}>
                          {r.targetName}
                        </span>
                      </td>
                      <td className="p-4 text-emerald-400 font-extrabold flex items-center">
                        {Array.from({ length: r.rating }).map((_, i) => (
                          <Star key={i} className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500 shrink-0" />
                        ))}
                      </td>
                      <td className="p-4 text-zinc-300 max-w-sm leading-relaxed">{r.comment}</td>
                      <td className="p-4 text-right">
                        <button
                          onClick={() => setSelectedReview(r)}
                          className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 hover:bg-emerald-500/20 text-emerald-400 text-[10px] font-bold rounded-lg transition-colors cursor-pointer flex items-center gap-1.5 ml-auto"
                        >
                          <MessageSquare className="w-3.5 h-3.5" /> Phản hồi
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={5} className="text-center py-16 text-zinc-550 font-bold">
                      Không có đánh giá nào chưa trả lời.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: XEM & DUYỆT BÀI VIẾT */}
      {selectedBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800 rounded-2xl w-full max-w-[640px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-emerald-400" />
                Kiểm duyệt bài viết PT
              </h3>
              <button onClick={() => setSelectedBlog(null)} className="text-zinc-550 hover:text-white">✕</button>
            </div>

            <div className="p-6 space-y-5 max-h-[70vh] overflow-y-auto">
              <div className="border border-zinc-800 rounded-xl overflow-hidden h-44 bg-zinc-900">
                <img src={selectedBlog.coverImage} alt={selectedBlog.title} className="w-full h-full object-cover" />
              </div>

              <div className="space-y-1">
                <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-black rounded uppercase tracking-wider">{selectedBlog.category}</span>
                <h4 className="text-lg font-black text-white leading-snug">{selectedBlog.title}</h4>
              </div>

              <div className="flex items-center gap-2.5 pb-4 border-b border-zinc-850">
                <img src={selectedBlog.authorAvatar} alt={selectedBlog.authorName} className="w-8 h-8 rounded-full object-cover border border-zinc-800" />
                <div className="text-left">
                  <p className="text-xs font-bold text-white">Tác giả: {selectedBlog.authorName}</p>
                  <p className="text-[9px] text-zinc-500">Ngày gửi: {selectedBlog.submittedDate}</p>
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-widest">Nội dung bài viết</p>
                <p className="text-xs text-zinc-300 leading-relaxed bg-[#0c101d]/60 p-4 border border-zinc-850 rounded-xl whitespace-pre-line">{selectedBlog.content}</p>
              </div>
            </div>

            <div className="p-4 bg-slate-900/40 border-t border-zinc-850 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => rejectBlog(selectedBlog.id, selectedBlog.title)}
                className="px-4 py-2.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500/25 text-red-400 font-bold text-xs rounded-xl transition-colors"
              >
                Từ chối duyệt
              </button>
              <button
                type="button"
                onClick={() => approveBlog(selectedBlog.id, selectedBlog.title)}
                className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/10 transition-colors"
              >
                Duyệt & Xuất Bản
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: PHẢN HỒI ĐÁNH GIÁ */}
      {selectedReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800 rounded-2xl w-full max-w-[440px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                Phản hồi đánh giá
              </h3>
              <button onClick={() => setSelectedReview(null)} className="text-zinc-550 hover:text-white">✕</button>
            </div>

            <form onSubmit={submitReviewReply}>
              <div className="p-6 space-y-4">
                <div className="bg-[#0c101d]/60 border border-zinc-850 p-4 rounded-xl space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="font-extrabold text-white text-xs">{selectedReview.memberName}</span>
                    <span className="text-emerald-400 font-extrabold text-[10px] flex items-center">
                      {"★".repeat(selectedReview.rating)}
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-400">Đánh giá về: <span className="font-bold text-emerald-400">{selectedReview.targetName}</span></p>
                  <p className="text-xs text-zinc-350 italic">"{selectedReview.comment}"</p>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Nội dung phản hồi chính thức của Admin</label>
                  <textarea
                    required
                    rows={4}
                    value={replyInput}
                    onChange={(e) => setReplyInput(e.target.value)}
                    placeholder="Nhập nội dung phản hồi của bạn..."
                    className="w-full px-4 py-3 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none resize-none"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-900/40 border-t border-zinc-850 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setSelectedReview(null)}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg transition-colors flex items-center gap-1"
                >
                  <Send className="w-3.5 h-3.5" /> Gửi phản hồi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
