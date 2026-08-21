"use client";

import React, { useState } from "react";
import { 
  ChevronLeft, 
  Eye, 
  Heart, 
  MessageSquare, 
  Plus, 
  Star, 
  Calendar, 
  Check, 
  X, 
  PenTool, 
  ThumbsUp, 
  FileText,
  AlertCircle,
  Share2,
  Trash2,
  Settings,
  DollarSign,
  User,
  MapPin,
  Briefcase,
  ChevronRight,
  TrendingUp,
  Activity,
  Award,
  Globe
} from "lucide-react";

interface Post {
  id: string;
  title: string;
  image?: string;
  status: "published" | "pending";
  statusText: string;
  date: string;
  views: number;
  likes: number;
  desc?: string;
}

interface Review {
  id: string;
  clientName: string;
  clientAvatar: string;
  packageName: string;
  rating: number;
  rpe: string;
  text: string;
  reply: string | null;
  date: string;
}

export default function TrainerProfilePage() {
  // Navigation states: 'profile' (main profile menu on mobile) | 'community' | 'settings' | 'earnings'
  const [activeSection, setActiveSection] = useState<"profile" | "community" | "settings" | "earnings">("profile");
  
  // Mobile community sub-tab toggle
  const [activeSubTab, setActiveSubTab] = useState<"posts" | "reviews">("posts");
  
  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [isCreatePostOpen, setIsCreatePostOpen] = useState(false);
  const [isReplyModalOpen, setIsReplyModalOpen] = useState(false);
  const [selectedReviewId, setSelectedReviewId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState("");

  // Post form fields
  const [newPostTitle, setNewPostTitle] = useState("");
  const [newPostDesc, setNewPostDesc] = useState("");

  // Trainer profile edit states
  const [trainerName, setTrainerName] = useState("Lê Minh Quân");
  const [trainerBio, setTrainerBio] = useState("HLV Cao cấp với hơn 5 năm kinh nghiệm chuyên môn trong giảm mỡ HIIT, tăng cơ Hypertrophy & phục hồi vận động khớp sau chấn thương.");
  const [trainerSpecialties, setTrainerSpecialties] = useState("Tăng cơ, Giảm mỡ, Phục hồi");
  const [trainerPhone, setTrainerPhone] = useState("0912 345 678");

  const [posts, setPosts] = useState<Post[]>([
    {
      id: "1",
      title: "Bí quyết duy trì động lực tập luyện trong mùa hè",
      image: "https://images.unsplash.com/photo-1583454110551-21f2fa2afe61?q=80&w=500&auto=format&fit=crop",
      status: "published",
      statusText: "Đã xuất bản",
      date: "12 Th05, 2024",
      views: 1240,
      likes: 342
    },
    {
      id: "2",
      title: "Chế độ dinh dưỡng 80/20: Có thực sự hiệu quả cho người mới?",
      status: "pending",
      statusText: "Chờ duyệt",
      date: "Hôm nay",
      views: 0,
      likes: 0,
      desc: "Nội dung phân tích lợi ích và cách áp dụng quy tắc 80/20 trong việc ăn uống lành mạnh không kiêng khem."
    }
  ]);

  const [reviews, setReviews] = useState<Review[]>([
    {
      id: "1",
      clientName: "Nguyễn Thu Hà",
      clientAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=100&auto=format&fit=crop",
      packageName: "Gói tập 1:1 • 3 tháng",
      rating: 5,
      rpe: "8/10",
      text: "PT rất nhiệt tình, giáo án được cá nhân hóa kỹ lưỡng. Sau 2 tháng mình đã giảm được 4kg mỡ và thấy cơ thể săn chắc hơn nhiều.",
      reply: "Chúc mừng bạn Hà với những kết quả tuyệt vời! PT Khoa đánh giá rất cao sự kỷ luật của bạn trong quá trình tập luyện.",
      date: "10 Th05, 2024"
    },
    {
      id: "2",
      clientName: "Trần Minh Hoàng",
      clientAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=100&auto=format&fit=crop",
      packageName: "Gói tập 1:1 • 1 tháng",
      rating: 4,
      rpe: "7/10",
      text: "HLV hướng dẫn rất chi tiết các tư thế bench press giúp mình khắc phục đau cổ tay. Chỉ tiếc là phòng tập giờ cao điểm hơi đông máy.",
      reply: null,
      date: "15 Th05, 2024"
    }
  ]);

  const earningsData = [
    { client: "Nguyễn Thị Lan", package: "Gói 1:1 (24 buổi)", amount: "12,000,000đ", status: "Đã tất toán" },
    { client: "Lâm Hoàng", package: "Gói 1:1 (20 buổi)", amount: "10,000,000đ", status: "Đã tất toán" },
    { client: "Phan Anh Tuấn", package: "Gói 1:1 (30 buổi)", amount: "6,500,000đ", status: "Tạm tính (chưa hoàn thành)" }
  ];

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleCreatePost = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPostTitle.trim()) return;

    const newPost: Post = {
      id: Date.now().toString(),
      title: newPostTitle,
      status: "pending",
      statusText: "Chờ duyệt",
      date: "Hôm nay",
      views: 0,
      likes: 0,
      desc: newPostDesc
    };

    setPosts(prev => [newPost, ...prev]);
    setIsCreatePostOpen(false);
    setNewPostTitle("");
    setNewPostDesc("");
    showToast("Đã gửi bài viết chờ Ban quản trị phê duyệt!");
  };

  const handleOpenReplyModal = (reviewId: string) => {
    setSelectedReviewId(reviewId);
    const existing = reviews.find(r => r.id === reviewId);
    setReplyText(existing?.reply || "");
    setIsReplyModalOpen(true);
  };

  const handleSaveReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedReviewId) return;

    setReviews(prev =>
      prev.map(r => (r.id === selectedReviewId ? { ...r, reply: replyText.trim() || null } : r))
    );

    setIsReplyModalOpen(false);
    setSelectedReviewId(null);
    setReplyText("");
    showToast("Đã cập nhật phản hồi đánh giá!");
  };

  const handleDeletePost = (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa bài viết này?")) {
      setPosts(prev => prev.filter(p => p.id !== id));
      showToast("Đã xóa bài viết.");
    }
  };

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    showToast("Đã cập nhật thông tin cá nhân!");
  };

  return (
    <div className="min-h-screen bg-[#070b13] pb-24 text-zinc-100 antialiased relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 font-bold px-6 py-3 rounded-full shadow-lg shadow-emerald-500/20 z-50 flex items-center gap-2 animate-bounce">
          <Check className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================== */}
      {/* DESKTOP INTEGRATED DASHBOARD (lg & above) */}
      {/* ========================================== */}
      <div className="hidden lg:flex flex-col space-y-8 max-w-7xl mx-auto py-6 px-4">
        
        {/* Cover Banner & Personal Profile Header Card */}
        <div className="glass-panel rounded-3xl overflow-hidden border border-[#1a2438] bg-[#0c1424]/40 relative">
          {/* Decorative Cover */}
          <div className="h-32 bg-gradient-to-r from-orange-600/30 via-emerald-500/20 to-cyan-500/30 relative overflow-hidden">
            <div className="absolute inset-0 bg-[#070b13]/40 backdrop-blur-[1px]" />
          </div>

          <div className="px-8 pb-6 flex flex-col md:flex-row justify-between items-start md:items-end -mt-10 relative z-10 gap-6">
            <div className="flex flex-col md:flex-row items-start md:items-end gap-5">
              <img 
                src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=150&auto=format&fit=crop" 
                alt="Trainer Avatar"
                className="w-24 h-24 rounded-2xl object-cover border-4 border-[#0c1424] shadow-2xl bg-[#0a0f1d]"
              />
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-2xl font-black text-white tracking-wide">{trainerName}</h1>
                  <span className="bg-orange-500/10 text-orange-500 border border-orange-500/20 text-[10px] font-bold px-2 py-0.5 rounded-full uppercase">
                    PT Cao cấp (Level 2)
                  </span>
                </div>
                <p className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5">
                  <Briefcase className="w-3.5 h-3.5 text-zinc-550" /> Chuyên môn: {trainerSpecialties}
                </p>
                <p className="text-xs text-zinc-400 font-semibold flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-zinc-550" /> Chi nhánh: OmniGym Quận 1, Tp. HCM
                </p>
              </div>
            </div>

            {/* Quick Metrics columns */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 w-full md:w-auto bg-[#070b13]/55 border border-[#1a2b4b]/60 rounded-2xl p-4 shrink-0">
              <div className="text-center px-3 border-r border-zinc-800/60 last:border-r-0">
                <span className="text-[9px] text-zinc-500 block uppercase font-bold tracking-tight">Thu nhập tháng</span>
                <span className="text-sm font-black text-white block mt-0.5">28.5 Tr</span>
              </div>
              <div className="text-center px-3 border-r border-zinc-800/60 last:border-r-0">
                <span className="text-[9px] text-zinc-500 block uppercase font-bold tracking-tight">Học viên</span>
                <span className="text-sm font-black text-emerald-400 block mt-0.5">3</span>
              </div>
              <div className="text-center px-3 border-r border-zinc-800/60 last:border-r-0">
                <span className="text-[9px] text-zinc-500 block uppercase font-bold tracking-tight">Đánh giá</span>
                <span className="text-sm font-black text-amber-500 block mt-0.5">4.8 ★</span>
              </div>
              <div className="text-center px-3 last:border-r-0">
                <span className="text-[9px] text-zinc-500 block uppercase font-bold tracking-tight">Lượt xem</span>
                <span className="text-sm font-black text-blue-400 block mt-0.5">1,240</span>
              </div>
            </div>
          </div>
        </div>

        {/* Desktop Split Sections (Sidebar tabs + panel content) */}
        <div className="grid grid-cols-12 gap-8 items-start">
          
          {/* Sidebar Menu Panel (3 cols) */}
          <div className="col-span-3 glass-panel rounded-2xl p-4 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col space-y-1">
            <button 
              onClick={() => setActiveSection("profile")}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeSection === "profile" 
                  ? "bg-orange-500/10 text-orange-500 font-bold" 
                  : "text-zinc-400 hover:bg-[#121c32]/50 hover:text-white"
              }`}
            >
              <User className="w-4.5 h-4.5" />
              Tổng quan thông tin
            </button>

            <button 
              onClick={() => {
                setActiveSection("community");
                setActiveSubTab("posts");
              }}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeSection === "community" 
                  ? "bg-orange-500/10 text-orange-500 font-bold" 
                  : "text-zinc-400 hover:bg-[#121c32]/50 hover:text-white"
              }`}
            >
              <FileText className="w-4.5 h-4.5" />
              Cộng đồng & Đánh giá
            </button>

            <button 
              onClick={() => setActiveSection("settings")}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeSection === "settings" 
                  ? "bg-orange-500/10 text-orange-500 font-bold" 
                  : "text-zinc-400 hover:bg-[#121c32]/50 hover:text-white"
              }`}
            >
              <Settings className="w-4.5 h-4.5" />
              Thiết lập tài khoản
            </button>

            <button 
              onClick={() => setActiveSection("earnings")}
              className={`w-full text-left px-3 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2.5 cursor-pointer ${
                activeSection === "earnings" 
                  ? "bg-orange-500/10 text-orange-500 font-bold" 
                  : "text-zinc-400 hover:bg-[#121c32]/50 hover:text-white"
              }`}
            >
              <DollarSign className="w-4.5 h-4.5" />
              Báo cáo thu nhập
            </button>
          </div>

          {/* Right Panel Main Workspace (9 cols) */}
          <div className="col-span-9">
            
            {/* Panel: Profile Overview */}
            {activeSection === "profile" && (
              <div className="glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white mb-2">Giới thiệu bản thân</h2>
                  <p className="text-sm text-zinc-350 leading-relaxed bg-[#070b13]/40 border border-[#1a2b4b]/60 rounded-2xl p-4">{trainerBio}</p>
                </div>

                <div className="grid grid-cols-2 gap-6">
                  <div className="bg-[#121c32]/40 border border-[#1a2b4b]/60 rounded-2xl p-4 space-y-3">
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Award className="w-4 h-4 text-orange-500" /> Bằng cấp & Chứng chỉ
                    </h3>
                    <ul className="text-xs text-zinc-400 space-y-2 list-disc pl-4">
                      <li>Bằng Master Trainer chứng nhận bởi AASFP</li>
                      <li>Chứng chỉ đào tạo chấn thương và phục hồi vận động</li>
                      <li>Chứng chỉ Chuyên gia dinh dưỡng thể chất (NASM-FNS)</li>
                    </ul>
                  </div>

                  <div className="bg-[#121c32]/40 border border-[#1a2b4b]/60 rounded-2xl p-4 space-y-3">
                    <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                      <Globe className="w-4 h-4 text-emerald-400" /> Kênh xã hội
                    </h3>
                    <div className="space-y-2 text-xs text-zinc-300">
                      <p>🌐 Website cá nhân: <span className="text-emerald-400 cursor-pointer hover:underline">leminhquanpt.com</span></p>
                      <p>👥 Cộng đồng PT: <span className="text-emerald-400 cursor-pointer hover:underline">fb.com/omnigymPTquan</span></p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Panel: Community & Reviews (Uses layout similar to user request screenshot) */}
            {activeSection === "community" && (
              <div className="grid grid-cols-2 gap-6 items-start">
                
                {/* Posts sub-list */}
                <div className="space-y-5">
                  <div className="flex justify-between items-center bg-[#070b13]/20 p-2 rounded-xl">
                    <h3 className="font-extrabold text-white text-base">Bài viết ({posts.length})</h3>
                    <button 
                      onClick={() => setIsCreatePostOpen(true)}
                      className="px-2.5 py-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 font-bold text-[10px] rounded-lg transition-all border border-orange-500/20"
                    >
                      + Tạo bài viết
                    </button>
                  </div>
                  
                  {posts.map((post) => (
                    <div 
                      key={post.id}
                      className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-2xl overflow-hidden shadow-sm"
                    >
                      {post.image && (
                        <img 
                          src={post.image} 
                          alt={post.title}
                          className="w-full h-32 object-cover border-b border-[#1a2b4b]"
                        />
                      )}
                      <div className="p-4 space-y-2.5">
                        <div className="flex justify-between items-center text-[10px] text-zinc-500">
                          <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                            post.status === "published" ? "bg-emerald-500/10 text-emerald-400" : "bg-amber-500/10 text-amber-400"
                          }`}>
                            {post.statusText}
                          </span>
                          <span>{post.date}</span>
                        </div>
                        <h4 className="font-bold text-white text-sm leading-snug">{post.title}</h4>
                        <div className="flex justify-between items-center pt-2.5 border-t border-zinc-800/40 text-[10px] text-zinc-550">
                          <div className="flex gap-3">
                            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {post.views}</span>
                            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {post.likes}</span>
                          </div>
                          <button onClick={() => handleDeletePost(post.id)} className="text-rose-400">Xóa</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Reviews sub-feed */}
                <div className="space-y-5">
                  <h3 className="font-extrabold text-white text-base p-2">Đánh giá mới nhất</h3>
                  
                  {reviews.map((rev) => (
                    <div 
                      key={rev.id}
                      className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-2xl p-4 space-y-3.5 shadow-sm"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex gap-2.5 items-center">
                          <img 
                            src={rev.clientAvatar} 
                            alt={rev.clientName} 
                            className="w-10 h-10 rounded-full object-cover border border-zinc-700"
                          />
                          <div>
                            <h4 className="font-bold text-white text-xs leading-none">{rev.clientName}</h4>
                            <span className="text-[9px] text-zinc-400 block mt-1">{rev.packageName}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex gap-0.5">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-3 h-3 ${i < rev.rating ? "text-amber-500 fill-amber-500" : "text-zinc-700"}`} 
                              />
                            ))}
                          </div>
                          <span className="inline-block mt-1 text-[8px] bg-zinc-900 border border-zinc-800 text-zinc-450 font-bold px-1.5 py-0.5 rounded">
                            RPE: {rev.rpe}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-300 leading-relaxed italic bg-[#0a0f1d]/30 p-3 rounded-xl">
                        "{rev.text}"
                      </p>

                      {rev.reply ? (
                        <div className="bg-[#0c101d] border-l-2 border-orange-500 rounded-r-xl p-3 space-y-1">
                          <div className="flex justify-between items-center">
                            <span className="text-[9px] font-bold text-orange-500">Phản hồi từ HLV</span>
                            <button onClick={() => handleOpenReplyModal(rev.id)} className="text-[9px] text-zinc-550 font-bold">Sửa</button>
                          </div>
                          <p className="text-xs text-zinc-400 leading-relaxed">{rev.reply}</p>
                        </div>
                      ) : (
                        <button 
                          onClick={() => handleOpenReplyModal(rev.id)}
                          className="w-full py-2 border border-dashed border-[#1a2b4b] text-zinc-400 hover:text-orange-500 text-[11px] font-bold rounded-xl bg-[#0a0f1d]/20 transition-all cursor-pointer"
                        >
                          Phản hồi đánh giá
                        </button>
                      )}
                    </div>
                  ))}
                </div>

              </div>
            )}

            {/* Panel: Account Settings */}
            {activeSection === "settings" && (
              <div className="glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40">
                <h2 className="text-xl font-bold text-white mb-4">Cấu hình thông tin cá nhân</h2>
                <form onSubmit={handleSaveSettings} className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-zinc-450 uppercase mb-1.5">Họ và Tên</label>
                      <input 
                        type="text" 
                        value={trainerName}
                        onChange={(e) => setTrainerName(e.target.value)}
                        className="w-full bg-[#0a0f1d] border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500/50"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-zinc-450 uppercase mb-1.5">Số điện thoại</label>
                      <input 
                        type="text" 
                        value={trainerPhone}
                        onChange={(e) => setTrainerPhone(e.target.value)}
                        className="w-full bg-[#0a0f1d] border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500/50"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-450 uppercase mb-1.5">Lĩnh vực chuyên môn</label>
                    <input 
                      type="text" 
                      value={trainerSpecialties}
                      onChange={(e) => setTrainerSpecialties(e.target.value)}
                      className="w-full bg-[#0a0f1d] border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500/50"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-zinc-450 uppercase mb-1.5">Bio giới thiệu</label>
                    <textarea 
                      value={trainerBio}
                      onChange={(e) => setTrainerBio(e.target.value)}
                      className="w-full bg-[#0a0f1d] border border-zinc-800 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500/50 min-h-[100px] resize-none"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="px-6 py-2.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl cursor-pointer"
                  >
                    Lưu cấu hình
                  </button>
                </form>
              </div>
            )}

            {/* Panel: Earnings report */}
            {activeSection === "earnings" && (
              <div className="glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 space-y-6">
                <div>
                  <h2 className="text-xl font-bold text-white mb-1">Thu nhập cá nhân</h2>
                  <p className="text-xs text-zinc-400">Doanh số hoa hồng hoa hồng thực nhận từ các lớp PT dạy kèm 1:1</p>
                </div>

                <div className="space-y-3">
                  {earningsData.map((earning, idx) => (
                    <div key={idx} className="bg-[#121c32]/50 border border-[#1a2b4b]/60 rounded-xl p-4 flex justify-between items-center">
                      <div>
                        <h4 className="font-bold text-sm text-white">{earning.client}</h4>
                        <span className="text-[10px] text-zinc-450 block mt-1">{earning.package}</span>
                      </div>
                      <div className="text-right">
                        <span className="font-black text-emerald-400 text-base block">{earning.amount}</span>
                        <span className="text-[9px] text-zinc-500 block mt-0.5">{earning.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

          </div>

        </div>

      </div>

      {/* =================================================== */}
      {/* MOBILE APPLICATION VIEW INTERFACE (below lg screen) */}
      {/* =================================================== */}
      {/* 1. Mobile profile main options menu screen */}
      {activeSection === "profile" && (
        <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
          
          {/* Header */}
          <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between">
            <h1 className="text-xl font-bold text-white tracking-wide">Cá nhân</h1>
            <Settings className="w-5 h-5 text-zinc-400" />
          </div>

          <div className="flex-1 px-5 py-4 space-y-6 pb-28">
            
            {/* HLV Avatar cover card */}
            <div className="bg-[#121c32] border border-[#1a2b4a] rounded-3xl p-5 flex items-center gap-4 shadow-md">
              <img 
                src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=120&auto=format&fit=crop" 
                alt="Trainer Avatar"
                className="w-16 h-16 rounded-full object-cover border-2 border-orange-500 shadow-lg"
              />
              <div className="space-y-1 min-w-0">
                <h3 className="font-bold text-white text-base truncate">{trainerName}</h3>
                <span className="bg-orange-500/10 text-orange-500 text-[9px] font-bold px-2 py-0.5 rounded-full inline-block uppercase">
                  PT Cao cấp
                </span>
                <p className="text-[10px] text-zinc-400 truncate">{trainerSpecialties}</p>
              </div>
            </div>

            {/* Quick stats columns */}
            <div className="grid grid-cols-3 gap-3 bg-[#0a0f1d] border border-[#121c32] rounded-2xl p-3.5 text-center">
              <div>
                <span className="text-[9px] text-zinc-550 block font-bold uppercase">Học viên</span>
                <span className="text-sm font-black text-white block mt-0.5">3</span>
              </div>
              <div className="border-x border-zinc-800/80">
                <span className="text-[9px] text-zinc-550 block font-bold uppercase">Thu nhập</span>
                <span className="text-sm font-black text-emerald-400 block mt-0.5">28.5 Tr</span>
              </div>
              <div>
                <span className="text-[9px] text-zinc-550 block font-bold uppercase">Đánh giá</span>
                <span className="text-sm font-black text-amber-500 block mt-0.5">4.8 ★</span>
              </div>
            </div>

            {/* Navigation Lists option link menus */}
            <div className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-3xl overflow-hidden divide-y divide-[#1a2b4b]/60">
              
              <div 
                onClick={() => {
                  setActiveSection("community");
                  setActiveSubTab("posts");
                }}
                className="px-5 py-4 flex justify-between items-center cursor-pointer hover:bg-[#1a2b4b]/30"
              >
                <div className="flex items-center gap-3 text-sm font-bold text-zinc-200">
                  <FileText className="w-5 h-5 text-orange-500" />
                  <span>Cộng đồng & Đánh giá</span>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-550" />
              </div>

              <div 
                onClick={() => setActiveSection("settings")}
                className="px-5 py-4 flex justify-between items-center cursor-pointer hover:bg-[#1a2b4b]/30"
              >
                <div className="flex items-center gap-3 text-sm font-bold text-zinc-200">
                  <Settings className="w-5 h-5 text-orange-500" />
                  <span>Thiết lập tài khoản</span>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-550" />
              </div>

              <div 
                onClick={() => setActiveSection("earnings")}
                className="px-5 py-4 flex justify-between items-center cursor-pointer hover:bg-[#1a2b4b]/30"
              >
                <div className="flex items-center gap-3 text-sm font-bold text-zinc-200">
                  <DollarSign className="w-5 h-5 text-orange-500" />
                  <span>Báo cáo thu nhập</span>
                </div>
                <ChevronRight className="w-4 h-4 text-zinc-550" />
              </div>

            </div>

          </div>
        </div>
      )}

      {/* 2. Mobile Community sub-section (matches user image layout precisely) */}
      {activeSection === "community" && (
        <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
          
          {/* Mobile sub Header */}
          <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between z-30">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setActiveSection("profile")}
                className="w-10 h-10 rounded-full bg-[#121c32] flex items-center justify-center hover:bg-[#1a2846] border border-[#1a2438] cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 text-zinc-300" />
              </button>
              <h1 className="text-xl font-bold text-white tracking-wide">Cộng Đồng & Đánh Giá</h1>
            </div>
            
            <img 
              src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=100&auto=format&fit=crop" 
              alt="Trainer Avatar"
              className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 shadow-md"
            />
          </div>

          {/* Content */}
          <div className="flex-1 px-5 py-4 space-y-5 pb-32">
            
            {/* Toggle tabs */}
            <div className="bg-[#121c32] border border-[#1a2b4a] rounded-2xl p-1 flex select-none">
              <button 
                onClick={() => setActiveSubTab("posts")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                  activeSubTab === "posts"
                    ? "bg-orange-500 text-zinc-950 font-black shadow-md"
                    : "text-zinc-400"
                }`}
              >
                Bài Viết Của Tôi
              </button>
              <button 
                onClick={() => setActiveSubTab("reviews")}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all text-center cursor-pointer ${
                  activeSubTab === "reviews"
                    ? "bg-orange-500 text-zinc-950 font-black shadow-md"
                    : "text-zinc-400"
                }`}
              >
                Đánh Giá Của Tôi
              </button>
            </div>

            {activeSubTab === "posts" ? (
              <div className="space-y-5">
                {/* SECTION: BÀI VIẾT GẦN ĐÂY */}
                <div className="space-y-4">
                  <h3 className="text-xs font-bold text-zinc-550 uppercase tracking-widest pl-1">Bài viết gần đây</h3>
                  
                  {posts.map((post) => (
                    <div 
                      key={post.id}
                      className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-3xl overflow-hidden shadow-sm"
                    >
                      {post.image && (
                        <img 
                          src={post.image} 
                          alt={post.title}
                          className="w-full h-40 object-cover border-b border-[#1a2b4b]"
                        />
                      )}
                      
                      <div className="p-4 space-y-3">
                        <div className="flex justify-between items-center">
                          <span className={`inline-flex items-center gap-1 text-[9px] font-extrabold px-2 py-0.5 rounded-full select-none ${
                            post.status === "published"
                              ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                              : "bg-amber-500/10 border border-amber-500/20 text-amber-400"
                          }`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${post.status === "published" ? "bg-emerald-400" : "bg-amber-400"}`} />
                            {post.statusText}
                          </span>
                          <span className="text-[9px] text-zinc-500 font-bold">{post.date}</span>
                        </div>

                        <h4 className="font-extrabold text-white text-sm leading-snug">{post.title}</h4>
                        {post.desc && <p className="text-xs text-zinc-400 leading-normal line-clamp-2">{post.desc}</p>}

                        <div className="flex justify-between items-center pt-2.5 border-t border-zinc-800/40 text-[10px] text-zinc-550 font-bold">
                          <div className="flex gap-3">
                            <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {post.views}</span>
                            <span className="flex items-center gap-1"><Heart className="w-3.5 h-3.5" /> {post.likes}</span>
                          </div>
                          <button onClick={() => handleDeletePost(post.id)} className="text-rose-400">Xóa</button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* SECTION: ĐÁNH GIÁ MỚI NHẤT */}
                <div className="space-y-4 pt-1">
                  <div className="flex justify-between items-center px-1">
                    <h3 className="text-xs font-bold text-zinc-550 uppercase tracking-widest">Đánh giá mới nhất</h3>
                    <button 
                      onClick={() => setActiveSubTab("reviews")}
                      className="text-[11px] font-bold text-orange-500"
                    >
                      Xem tất cả
                    </button>
                  </div>

                  {reviews.slice(0, 1).map((rev) => (
                    <div 
                      key={rev.id}
                      className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-3xl p-5 space-y-4 shadow-sm"
                    >
                      <div className="flex justify-between items-start">
                        <div className="flex gap-3 items-center">
                          <img 
                            src={rev.clientAvatar} 
                            alt={rev.clientName} 
                            className="w-11 h-11 rounded-full object-cover border border-zinc-700"
                          />
                          <div>
                            <h4 className="font-bold text-white text-sm leading-none">{rev.clientName}</h4>
                            <span className="text-[10px] text-zinc-400 block mt-1.5">{rev.packageName}</span>
                          </div>
                        </div>
                        
                        <div className="text-right">
                          <div className="flex gap-0.5 justify-end">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star 
                                key={i} 
                                className={`w-3 h-3 ${i < rev.rating ? "text-amber-500 fill-amber-500" : "text-zinc-700"}`} 
                              />
                            ))}
                          </div>
                          <span className="inline-block mt-1.5 text-[9px] bg-zinc-900 border border-zinc-800 text-zinc-400 font-bold px-2 py-0.5 rounded">
                            RPE: {rev.rpe}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-zinc-300 leading-relaxed italic bg-[#0a0f1d]/30 p-3 rounded-xl border border-zinc-900/60">
                        "{rev.text}"
                      </p>

                      {rev.reply && (
                        <div className="bg-[#0c101d] border-l-2 border-orange-500 rounded-r-xl p-3.5 space-y-1.5">
                          <span className="text-[9px] font-bold text-orange-500 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5" /> Phản hồi từ OmniGym
                          </span>
                          <p className="text-xs text-zinc-400 leading-relaxed">{rev.reply}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h3 className="text-xs font-bold text-zinc-550 uppercase tracking-widest pl-1">Phản hồi của học viên ({reviews.length})</h3>
                {reviews.map((rev) => (
                  <div 
                    key={rev.id}
                    className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-3xl p-5 space-y-4 shadow-sm"
                  >
                    <div className="flex justify-between items-start">
                      <div className="flex gap-3 items-center">
                        <img 
                          src={rev.clientAvatar} 
                          alt={rev.clientName} 
                          className="w-11 h-11 rounded-full object-cover border border-zinc-700"
                        />
                        <div>
                          <h4 className="font-bold text-white text-sm leading-none">{rev.clientName}</h4>
                          <span className="text-[10px] text-zinc-400 block mt-1.5">{rev.packageName}</span>
                        </div>
                      </div>
                      
                      <div className="text-right">
                        <div className="flex gap-0.5 justify-end">
                          {Array.from({ length: 5 }).map((_, i) => (
                            <Star 
                              key={i} 
                              className={`w-3 h-3 ${i < rev.rating ? "text-amber-500 fill-amber-500" : "text-zinc-700"}`} 
                            />
                          ))}
                        </div>
                        <span className="inline-block mt-1.5 text-[9px] bg-zinc-900 border border-zinc-800 text-zinc-400 font-bold px-2 py-0.5 rounded">
                          RPE: {rev.rpe}
                        </span>
                      </div>
                    </div>

                    <p className="text-xs text-zinc-300 leading-relaxed italic bg-[#0a0f1d]/30 p-3 rounded-xl border border-zinc-900/60">
                      "{rev.text}"
                    </p>

                    {rev.reply ? (
                      <div className="bg-[#0c101d] border-l-2 border-orange-500 rounded-r-xl p-3.5 space-y-1.5">
                        <div className="flex justify-between items-center">
                          <span className="text-[9px] font-bold text-orange-500 flex items-center gap-1.5">
                            <MessageSquare className="w-3.5 h-3.5" /> Phản hồi từ HLV
                          </span>
                          <button onClick={() => handleOpenReplyModal(rev.id)} className="text-[9px] text-zinc-550 font-bold">Sửa</button>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed">{rev.reply}</p>
                      </div>
                    ) : (
                      <button 
                        onClick={() => handleOpenReplyModal(rev.id)}
                        className="w-full py-2.5 border border-dashed border-[#1a2b4b] text-zinc-400 text-xs font-bold rounded-xl flex items-center justify-center gap-1.5 cursor-pointer bg-[#0a0f1d]/20"
                      >
                        <MessageSquare className="w-4 h-4" /> Phản hồi đánh giá này
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}

          </div>

          {/* Floating plus button */}
          <button 
            onClick={() => {
              if (activeSubTab === "posts") {
                setIsCreatePostOpen(true);
              } else {
                showToast("Tính năng này chỉ dành cho bài viết");
              }
            }}
            className="fixed bottom-20 right-6 w-14 h-14 bg-[#ff7300] text-white rounded-full flex items-center justify-center shadow-lg shadow-orange-500/20 active:scale-95 z-30 cursor-pointer animate-scale-up"
          >
            <Plus className="w-7 h-7 stroke-[3]" />
          </button>
        </div>
      )}

      {/* 3. Mobile Settings section */}
      {activeSection === "settings" && (
        <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
          <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setActiveSection("profile")}
                className="w-10 h-10 rounded-full bg-[#121c32] flex items-center justify-center border border-[#1a2438]"
              >
                <ChevronLeft className="w-5 h-5 text-zinc-300" />
              </button>
              <h1 className="text-xl font-bold text-white tracking-wide">Thiết lập</h1>
            </div>
          </div>

          <div className="px-5 py-4">
            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-zinc-450 uppercase mb-1">Họ và Tên</label>
                <input 
                  type="text" 
                  value={trainerName}
                  onChange={(e) => setTrainerName(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-450 uppercase mb-1">Số điện thoại</label>
                <input 
                  type="text" 
                  value={trainerPhone}
                  onChange={(e) => setTrainerPhone(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-zinc-450 uppercase mb-1">Bio</label>
                <textarea 
                  value={trainerBio}
                  onChange={(e) => setTrainerBio(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2 text-sm text-white focus:outline-none focus:border-orange-500/50 min-h-[100px] resize-none"
                />
              </div>
              <button 
                type="submit"
                className="w-full py-3 bg-orange-600 text-white font-bold text-xs rounded-xl cursor-pointer"
              >
                Lưu cấu hình
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 4. Mobile Earnings section */}
      {activeSection === "earnings" && (
        <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
          <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between">
            <div className="flex items-center gap-3">
              <button 
                onClick={() => setActiveSection("profile")}
                className="w-10 h-10 rounded-full bg-[#121c32] flex items-center justify-center border border-[#1a2438]"
              >
                <ChevronLeft className="w-5 h-5 text-zinc-300" />
              </button>
              <h1 className="text-xl font-bold text-white tracking-wide">Thu nhập</h1>
            </div>
          </div>

          <div className="px-5 py-4 space-y-4">
            {earningsData.map((earning, idx) => (
              <div key={idx} className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-2xl p-4 flex justify-between items-center">
                <div>
                  <h4 className="font-bold text-sm text-white">{earning.client}</h4>
                  <span className="text-[10px] text-zinc-450 block mt-1">{earning.package}</span>
                </div>
                <div className="text-right">
                  <span className="font-black text-emerald-400 text-sm block">{earning.amount}</span>
                  <span className="text-[9px] text-zinc-550 block mt-0.5">{earning.status.split(" ")[0]}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* =================================================== */}
      {/* MODAL: CREATE POST (Global) */}
      {/* =================================================== */}
      {isCreatePostOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="bg-[#131d31] border border-zinc-850 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl relative animate-in zoom-in-95 duration-250"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setIsCreatePostOpen(false)}
              className="absolute right-4 top-4 text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <PenTool className="w-5 h-5 text-orange-500" />
              Viết Bài Viết Mới
            </h2>
            
            <form onSubmit={handleCreatePost} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Tiêu đề bài viết</label>
                <input 
                  type="text" 
                  required
                  placeholder="Nhập tiêu đề..."
                  value={newPostTitle}
                  onChange={(e) => setNewPostTitle(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Tóm tắt / Nội dung chính</label>
                <textarea 
                  placeholder="Nhập nội dung tóm tắt..."
                  value={newPostDesc}
                  onChange={(e) => setNewPostDesc(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50 min-h-[120px] resize-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsCreatePostOpen(false)}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 rounded-xl font-bold text-xs transition-all cursor-pointer"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-xs transition-all cursor-pointer"
                >
                  Đăng bài viết
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================== */}
      {/* MODAL: REPLY TO REVIEW (Global) */}
      {/* =================================================== */}
      {isReplyModalOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="bg-[#131d31] border border-zinc-850 rounded-3xl w-full max-w-md p-6 space-y-4 shadow-2xl relative animate-in zoom-in-95 duration-250"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => {
                setIsReplyModalOpen(false);
                setSelectedReviewId(null);
              }}
              className="absolute right-4 top-4 text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-black text-white flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-orange-500" />
              Phản hồi đánh giá
            </h2>
            
            <form onSubmit={handleSaveReply} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Nội dung phản hồi</label>
                <textarea 
                  required
                  placeholder="Nhập nội dung phản hồi của bạn..."
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50 min-h-[140px] resize-none"
                />
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="button"
                  onClick={() => {
                    setIsReplyModalOpen(false);
                    setSelectedReviewId(null);
                  }}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 rounded-xl font-bold text-xs transition-all cursor-pointer"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-xs transition-all cursor-pointer"
                >
                  Gửi phản hồi
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
