"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import {
  Star,
  Search,
  Award,
  CheckCircle2,
  Calendar,
  MessageSquare,
  ArrowRight,
  RefreshCw,
  AlertCircle,
  Sparkles,
  SlidersHorizontal,
  Users,
} from "lucide-react";

export interface VerifiedCertificate {
  name: string;
  issuingOrg: string;
}

export interface TrainerItem {
  id: string;
  fullName: string;
  avatarUrl: string | null;
  specialization: string;
  experienceYears: number;
  ratingAvg: number;
  totalReviews: number;
  bio: string | null;
  verifiedCertificates: VerifiedCertificate[];
}

export default function CoachesPage() {
  const [trainers, setTrainers] = useState<TrainerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bộ lọc và tìm kiếm tương tác
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSpecialization, setActiveSpecialization] = useState("all");
  const [sortBy, setSortBy] = useState<"rating" | "experience_years">("rating");

  // Drawer chi tiết huấn luyện viên nhanh
  const [selectedTrainer, setSelectedTrainer] = useState<TrainerItem | null>(null);

  // Danh mục chuyên môn chuẩn
  const specializationFilters = [
    { id: "all", label: "Tất cả chuyên môn" },
    { id: "Tăng Cơ", label: "Tăng Cơ & Sức Mạnh" },
    { id: "Giảm Mỡ", label: "Giảm Mỡ & Siết Nét" },
    { id: "Pilates", label: "Pilates & Vóc Dáng Nữ" },
    { id: "Yoga", label: "Yoga & Phục Hồi" },
    { id: "Kickboxing", label: "Kickboxing & HIIT" },
    { id: "Powerlifting", label: "Powerlifting" },
  ];

  const fetchTrainers = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (searchQuery.trim()) {
        params.append("search", searchQuery.trim());
      }
      if (activeSpecialization !== "all") {
        params.append("specialization", activeSpecialization);
      }
      params.append("sortBy", sortBy);
      params.append("sortOrder", "desc");

      const res = await fetch(`/api/trainers?${params.toString()}`, {
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Máy chủ phản hồi mã lỗi ${res.status}`);
      }

      const data: TrainerItem[] = await res.json();
      setTrainers(data);
    } catch (err: any) {
      console.error("Lỗi khi tải danh sách huấn luyện viên:", err.message);
      setError("Không thể tải danh sách huấn luyện viên từ máy chủ.");
      setTrainers([]);
    } finally {
      setLoading(false);
    }
  };

  // Tự động gọi API khi filter/sort thay đổi hoặc debounce tìm kiếm
  useEffect(() => {
    const timer = setTimeout(() => {
      fetchTrainers();
    }, 250);

    return () => clearTimeout(timer);
  }, [searchQuery, activeSpecialization, sortBy]);

  // Tạo avatar viết tắt nếu không có ảnh
  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-6xl mx-auto pb-16 relative">
      {/* 1. Header Banner */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-zinc-800/60 pb-6">
        <div>
          <div className="flex items-center gap-2 text-xs font-black uppercase text-emerald-400 tracking-wider mb-1">
            <Sparkles className="w-3.5 h-3.5" />
            <span>Đội Ngũ Huấn Luyện Viên Cá Nhân Chuyên Nghiệp</span>
          </div>
          <h1 className="text-3xl font-black text-white tracking-tight leading-tight">
            Chuyên Gia Đồng Hành Cùng Mục Tiêu Hình Thể
          </h1>
          <p className="text-xs text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            100% Huấn luyện viên (PT) tại OmniGym đều đạt chứng chỉ thể hình quốc tế (NASM, ACE, CSCS, ISSA),
            được phê duyệt bằng cấp chính thức và dày dặn kinh nghiệm thực chiến.
          </p>
        </div>

        {/* Thanh tìm kiếm nhanh */}
        <div className="relative w-full md:w-72">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm theo tên HLV, chuyên môn..."
            className="w-full pl-9 pr-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-colors shadow-inner"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
        </div>
      </div>

      {/* 2. Thanh lọc chuyên môn & Sắp xếp */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Nút lọc chuyên môn */}
        <div className="flex gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {specializationFilters.map((filter) => {
            const isActive = activeSpecialization === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => setActiveSpecialization(filter.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all border whitespace-nowrap ${
                  isActive
                    ? "bg-emerald-500 text-zinc-950 border-emerald-500 shadow-md shadow-emerald-500/20"
                    : "bg-[#0d1527] text-zinc-400 border-[#1a2438] hover:text-zinc-200 hover:border-zinc-700"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Sắp xếp */}
        <div className="flex items-center gap-2 shrink-0 text-xs">
          <span className="text-zinc-500 flex items-center gap-1 font-semibold">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Sắp xếp:
          </span>
          <button
            onClick={() => setSortBy("rating")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all border ${
              sortBy === "rating"
                ? "bg-[#101c30] text-emerald-400 border-emerald-500/40"
                : "bg-[#070b13] text-zinc-400 border-zinc-800 hover:text-white"
            }`}
          >
            Đánh giá sao cao nhất
          </button>
          <button
            onClick={() => setSortBy("experience_years")}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all border ${
              sortBy === "experience_years"
                ? "bg-[#101c30] text-emerald-400 border-emerald-500/40"
                : "bg-[#070b13] text-zinc-400 border-zinc-800 hover:text-white"
            }`}
          >
            Kinh nghiệm nhiều nhất
          </button>
        </div>
      </div>

      {/* 3. Lỗi mạng (EX-02) */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-2xl border border-red-500/20 bg-red-500/10 text-red-300 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-red-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchTrainers}
            className="px-3 py-1 rounded-lg bg-red-500/20 hover:bg-red-500/30 text-red-200 font-bold flex items-center gap-1 transition-all"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Thử lại
          </button>
        </div>
      )}

      {/* 4. Skeleton Loading */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-2xl border border-zinc-800 bg-[#0d1527] p-5 space-y-4 animate-pulse"
            >
              <div className="h-48 bg-zinc-800/80 rounded-xl" />
              <div className="h-4 bg-zinc-800 rounded w-2/3" />
              <div className="h-3 bg-zinc-800 rounded w-1/2" />
              <div className="h-16 bg-zinc-800/60 rounded" />
              <div className="h-10 bg-zinc-800/80 rounded-xl" />
            </div>
          ))}
        </div>
      ) : trainers.length === 0 ? (
        /* 5. Empty State (EX-01) */
        <div className="max-w-md mx-auto py-16 px-4 text-center space-y-4">
          <div className="w-16 h-16 rounded-2xl bg-zinc-800/80 border border-zinc-700/60 text-zinc-400 flex items-center justify-center mx-auto shadow-lg">
            <Users className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="text-lg font-black text-white">Không tìm thấy huấn luyện viên phù hợp</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Không có Huấn luyện viên nào khớp với từ khóa tìm kiếm hoặc bộ lọc hiện tại.
              Vui lòng thử lại với từ khóa khác.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveSpecialization("all");
            }}
            className="px-4 py-2 rounded-xl bg-emerald-500 text-zinc-950 font-bold text-xs hover:bg-emerald-600 transition-all shadow-md shadow-emerald-500/20"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        /* 6. Danh sách Huấn luyện viên Grid (Dữ liệu thật 100% từ Database) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trainers.map((coach) => (
            <div
              key={coach.id}
              className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#0d1527] p-5 flex flex-col justify-between space-y-5 hover:border-emerald-500/40 hover:shadow-xl hover:shadow-emerald-500/5 transition-all duration-300"
            >
              <div className="space-y-4">
                {/* Khung ảnh đại diện */}
                <div className="relative h-52 rounded-xl overflow-hidden bg-gradient-to-tr from-[#0e1628] to-[#172545] border border-zinc-800/40 flex items-center justify-center">
                  {coach.avatarUrl ? (
                    <img
                      src={coach.avatarUrl}
                      alt={coach.fullName}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-emerald-500/20 to-teal-600/30 flex items-center justify-center text-white text-2xl font-black shadow-md ring-4 ring-white/5">
                      {getInitials(coach.fullName)}
                    </div>
                  )}

                  {/* Gradient overlay nhẹ chân ảnh */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#070b13] via-transparent to-transparent opacity-80" />

                  {/* Đánh giá sao (Rating Badge) */}
                  <div className="absolute top-2.5 left-2.5 px-2.5 py-1 bg-black/70 backdrop-blur-md rounded-full text-[10px] font-black text-amber-400 flex items-center gap-1 border border-zinc-800 shadow-md">
                    <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                    <span>{coach.ratingAvg.toFixed(1)}</span>
                    <span className="text-zinc-500 font-normal">({coach.totalReviews})</span>
                  </div>

                  {/* Huy hiệu xác thực bằng cấp chuẩn BR-009 */}
                  <div className="absolute top-2.5 right-2.5 px-2.5 py-1 bg-emerald-500/20 backdrop-blur-md text-emerald-400 border border-emerald-500/30 rounded-full text-[10px] font-black uppercase flex items-center gap-1 shadow-md">
                    <CheckCircle2 className="w-3 h-3 fill-emerald-500 text-zinc-950" />
                    <span>Đã duyệt bằng cấp</span>
                  </div>

                  {/* Thâm niên kinh nghiệm */}
                  <div className="absolute bottom-2.5 left-2.5 px-2 py-0.5 rounded-lg bg-zinc-900/80 backdrop-blur-sm border border-zinc-800 text-[10px] font-bold text-zinc-300">
                    {coach.experienceYears} năm kinh nghiệm
                  </div>
                </div>

                {/* Thông tin HLV */}
                <div className="space-y-1.5">
                  <h3 className="text-base font-black text-white group-hover:text-emerald-400 transition-colors leading-tight">
                    {coach.fullName}
                  </h3>
                  <p className="text-[11px] text-emerald-400 font-black uppercase tracking-wider line-clamp-1">
                    {coach.specialization}
                  </p>
                </div>

                {/* Tiểu sử tóm tắt */}
                <p className="text-xs text-zinc-400 leading-relaxed min-h-[48px] line-clamp-3">
                  {coach.bio ||
                    "Huấn luyện viên tận tâm, thiết kế lộ trình tập luyện cá nhân hóa theo thể trạng và mục tiêu của từng học viên."}
                </p>

                {/* Danh sách chứng chỉ nổi bật (tối đa 2 chứng chỉ) */}
                <div className="space-y-1.5 pt-2 border-t border-zinc-800/60">
                  <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 flex items-center gap-1">
                    <Award className="w-3 h-3 text-emerald-400" />
                    <span>Chứng chỉ chuyên môn ({coach.verifiedCertificates.length})</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {coach.verifiedCertificates.slice(0, 2).map((cert, certIdx) => (
                      <div
                        key={certIdx}
                        className="text-[11px] text-zinc-300 truncate flex items-center gap-1.5 bg-[#070b13]/60 px-2 py-1 rounded-lg border border-zinc-800/80"
                        title={`${cert.name} - ${cert.issuingOrg}`}
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 shrink-0" />
                        <span className="truncate">{cert.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Nút thao tác tương tác */}
              <div className="flex items-center gap-2 pt-3 border-t border-zinc-800/60">
                <button
                  onClick={() => setSelectedTrainer(coach)}
                  className="flex-1 py-2.5 bg-[#070b13] border border-zinc-800 hover:border-emerald-500/40 text-xs font-bold text-zinc-200 hover:text-white rounded-xl transition-all flex items-center justify-center gap-1"
                >
                  <span>Xem hồ sơ</span>
                  <ArrowRight className="w-3 h-3" />
                </button>

                <Link
                  href={`/tin-nhan?coach=${coach.id}`}
                  className="p-2.5 bg-[#070b13] border border-zinc-800 hover:border-zinc-700 text-zinc-300 hover:text-emerald-400 rounded-xl flex items-center justify-center transition-all"
                  title="Nhắn tin tư vấn"
                >
                  <MessageSquare className="w-4 h-4" />
                </Link>

                <Link
                  href={`/luyen-tap?trainerId=${coach.id}`}
                  className="p-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/20 transition-all"
                  title="Đặt lịch tập cùng HLV"
                >
                  <Calendar className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 7. Modal Drawer Xem Nhanh Hồ Sơ Huấn Luyện Viên */}
      {selectedTrainer && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Backdrop */}
          <div
            className="absolute inset-0 bg-black/70 backdrop-blur-xs"
            onClick={() => setSelectedTrainer(null)}
          />

          {/* Drawer Panel */}
          <div className="relative w-full max-w-lg bg-[#070b13] border-l border-[#1a2438] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
            {/* Drawer Header */}
            <div className="p-6 border-b border-zinc-800/80 flex justify-between items-center bg-[#0d1527]">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-full overflow-hidden border border-emerald-500/40 bg-zinc-800 flex items-center justify-center shrink-0">
                  {selectedTrainer.avatarUrl ? (
                    <img
                      src={selectedTrainer.avatarUrl}
                      alt={selectedTrainer.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-white text-base font-black">
                      {getInitials(selectedTrainer.fullName)}
                    </span>
                  )}
                </div>
                <div>
                  <h2 className="text-base font-black text-white leading-tight">
                    {selectedTrainer.fullName}
                  </h2>
                  <p className="text-[10px] text-emerald-400 font-extrabold uppercase mt-0.5 tracking-wider">
                    {selectedTrainer.specialization}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedTrainer(null)}
                className="w-8 h-8 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                ✕
              </button>
            </div>

            {/* Drawer Content */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto">
              {/* Thống kê nhanh */}
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-xl bg-[#0d1527] border border-zinc-800/80 text-center space-y-0.5">
                  <div className="text-[10px] text-zinc-500 uppercase font-bold">Đánh giá</div>
                  <div className="text-base font-black text-amber-400 flex items-center justify-center gap-1">
                    <Star className="w-3.5 h-3.5 fill-amber-400" />
                    <span>{selectedTrainer.ratingAvg.toFixed(1)}</span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0d1527] border border-zinc-800/80 text-center space-y-0.5">
                  <div className="text-[10px] text-zinc-500 uppercase font-bold">Kinh nghiệm</div>
                  <div className="text-base font-black text-white">
                    {selectedTrainer.experienceYears} năm
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#0d1527] border border-zinc-800/80 text-center space-y-0.5">
                  <div className="text-[10px] text-zinc-500 uppercase font-bold">Học viên đánh giá</div>
                  <div className="text-base font-black text-emerald-400">
                    {selectedTrainer.totalReviews} lượt
                  </div>
                </div>
              </div>

              {/* Tiểu sử chi tiết */}
              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400">
                  Giới thiệu & Triết lý huấn luyện
                </h3>
                <p className="text-xs text-zinc-300 leading-relaxed bg-[#0d1527] p-4 rounded-2xl border border-zinc-800/80">
                  {selectedTrainer.bio ||
                    "Huấn luyện viên cam kết đồng hành cùng hội viên xây dựng thói quen vận động lành mạnh và chế độ dinh dưỡng tối ưu."}
                </p>
              </div>

              {/* Toàn bộ bằng cấp đã xác thực */}
              <div className="space-y-2">
                <h3 className="text-xs font-black uppercase tracking-wider text-zinc-400 flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Chứng chỉ quốc tế đã kiểm duyệt</span>
                </h3>
                <div className="space-y-2">
                  {selectedTrainer.verifiedCertificates.map((cert, cIdx) => (
                    <div
                      key={cIdx}
                      className="p-3.5 rounded-xl bg-[#0d1527] border border-zinc-800/80 space-y-1"
                    >
                      <div className="flex items-center gap-2 text-xs font-bold text-white">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                        <span>{cert.name}</span>
                      </div>
                      <div className="text-[11px] text-zinc-400 pl-5">
                        Cấp bởi: {cert.issuingOrg}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Drawer Footer Actions */}
            <div className="p-6 border-t border-zinc-800/80 bg-[#0d1527] flex gap-3">
              <Link
                href={`/tin-nhan?coach=${selectedTrainer.id}`}
                className="flex-1 py-3 rounded-xl border border-zinc-800 hover:border-zinc-700 bg-[#070b13] text-zinc-200 hover:text-white font-bold text-xs text-center transition-all flex items-center justify-center gap-1.5"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400" />
                <span>Nhắn tin tư vấn</span>
              </Link>
              <Link
                href={`/luyen-tap?trainerId=${selectedTrainer.id}`}
                className="flex-1 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs text-center transition-all shadow-md shadow-emerald-500/20 flex items-center justify-center gap-1.5"
              >
                <Calendar className="w-4 h-4" />
                <span>Đặt lịch tập ngay</span>
              </Link>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
