"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  UserPlus,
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
  trainerTier?: string;
  ratingAvg: number;
  totalReviews: number;
  bio: string | null;
  verifiedCertificates: VerifiedCertificate[];
}

export default function CoachesPage() {
  const router = useRouter();
  const [trainers, setTrainers] = useState<TrainerItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Bộ lọc và tìm kiếm tương tác
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSpecialization, setActiveSpecialization] = useState("all");
  const [sortBy, setSortBy] = useState<"rating" | "experience_years" | "tier">("rating");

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
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-[#1f232b] pb-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Đội ngũ huấn luyện viên
          </h1>
          <p className="text-xs sm:text-sm text-zinc-400 mt-1 max-w-2xl leading-relaxed">
            Huấn luyện viên tại OmniGym đạt chứng chỉ quốc tế (NASM, ACE, CSCS, ISSA),
            trực tiếp hướng dẫn kỹ thuật và xây dựng lộ trình cá nhân hóa.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          {/* Recruitment CTA Button (UC-11) */}
          <Link
            href="/dang-ky-pt"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#12151b] hover:bg-[#171b22] border border-[#1f232b] text-zinc-200 text-xs font-medium transition shrink-0"
          >
            <UserPlus className="w-3.5 h-3.5 text-emerald-400" />
            <span>Ứng tuyển HLV</span>
          </Link>

          {/* Thanh tìm kiếm nhanh */}
          <div className="relative w-full md:w-72">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm theo tên HLV, chuyên môn..."
              className="w-full pl-9 pr-4 py-2 bg-[#12151b] border border-[#1f232b] focus:border-emerald-500/50 rounded-lg text-xs text-white placeholder:text-zinc-500 focus:outline-none transition-colors"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-500" />
          </div>
        </div>
      </div>

      {/* 2. Recruitment CTA Banner (UC-11) */}
      <div className="rounded-xl p-5 sm:p-6 bg-[#12151b] border border-[#1f232b] flex flex-col sm:flex-row items-center justify-between gap-5">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="text-base sm:text-lg font-semibold text-white">Bạn là Huấn luyện viên thể hình?</h3>
          <p className="text-xs text-zinc-400 max-w-xl">
            Gia nhập cộng đồng OmniGym để kết nối cùng học viên tiềm năng và nhận chế độ thu nhập cạnh tranh.
          </p>
        </div>
        <Link
          href="/dang-ky-pt"
          className="px-4 py-2.5 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs transition-colors shrink-0 flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Đăng ký gia nhập
        </Link>
      </div>

      {/* 3. Thanh lọc chuyên môn & Sắp xếp */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        {/* Nút lọc chuyên môn */}
        <div className="flex gap-2 overflow-x-auto pb-1 max-w-full no-scrollbar">
          {specializationFilters.map((filter) => {
            const isActive = activeSpecialization === filter.id;
            return (
              <button
                key={filter.id}
                onClick={() => setActiveSpecialization(filter.id)}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border whitespace-nowrap cursor-pointer ${
                  isActive
                    ? "bg-emerald-500 text-zinc-950 border-emerald-500 font-semibold"
                    : "bg-[#12151b] text-zinc-400 border-[#1f232b] hover:text-zinc-200 hover:border-[#2e3440]"
                }`}
              >
                {filter.label}
              </button>
            );
          })}
        </div>

        {/* Sắp xếp */}
        <div className="flex items-center gap-2 shrink-0 text-xs">
          <span className="text-zinc-500 flex items-center gap-1 font-medium">
            <SlidersHorizontal className="w-3.5 h-3.5" /> Sắp xếp:
          </span>
          <button
            onClick={() => setSortBy("rating")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors border cursor-pointer ${
              sortBy === "rating"
                ? "bg-[#171b22] text-emerald-400 border-emerald-500/40"
                : "bg-[#12151b] text-zinc-400 border-[#1f232b] hover:text-white"
            }`}
          >
            Đánh giá cao nhất
          </button>
          <button
            onClick={() => setSortBy("experience_years")}
            className={`px-3 py-1.5 rounded-lg font-medium transition-colors border cursor-pointer ${
              sortBy === "experience_years"
                ? "bg-[#171b22] text-emerald-400 border-emerald-500/40"
                : "bg-[#12151b] text-zinc-400 border-[#1f232b] hover:text-white"
            }`}
          >
            Kinh nghiệm
          </button>
        </div>
      </div>

      {/* 4. Lỗi mạng (EX-02) */}
      {error && (
        <div className="flex items-center justify-between p-4 rounded-xl border border-rose-500/20 bg-rose-500/10 text-rose-300 text-xs">
          <div className="flex items-center gap-2.5">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            onClick={fetchTrainers}
            className="px-3 py-1 rounded-md bg-rose-500/20 hover:bg-rose-500/30 text-rose-200 font-medium flex items-center gap-1 transition-all cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" /> Thử lại
          </button>
        </div>
      )}

      {/* 5. Skeleton Loading */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-xl border border-[#1f232b] bg-[#12151b] p-5 space-y-4 animate-pulse"
            >
              <div className="h-48 bg-[#171b22] rounded-lg" />
              <div className="h-4 bg-[#171b22] rounded w-2/3" />
              <div className="h-3 bg-[#171b22] rounded w-1/2" />
              <div className="h-16 bg-[#171b22]/60 rounded" />
              <div className="h-10 bg-[#171b22] rounded-lg" />
            </div>
          ))}
        </div>
      ) : trainers.length === 0 ? (
        /* 6. Empty State (EX-01) */
        <div className="max-w-md mx-auto py-16 px-4 text-center space-y-4">
          <div className="w-14 h-14 rounded-xl bg-[#12151b] border border-[#1f232b] text-zinc-400 flex items-center justify-center mx-auto">
            <Users className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-semibold text-white">Không tìm thấy huấn luyện viên phù hợp</h3>
            <p className="text-xs text-zinc-400 leading-relaxed">
              Không có Huấn luyện viên nào khớp với bộ lọc hiện tại. Vui lòng thử lại với từ khóa khác.
            </p>
          </div>
          <button
            onClick={() => {
              setSearchQuery("");
              setActiveSpecialization("all");
            }}
            className="px-4 py-2 rounded-lg bg-emerald-500 text-zinc-950 font-semibold text-xs hover:bg-emerald-400 transition-all cursor-pointer"
          >
            Đặt lại bộ lọc
          </button>
        </div>
      ) : (
        /* 7. Danh sách Huấn luyện viên Grid (Dữ liệu thật 100% từ Database) */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {trainers.map((coach) => (
            <div
              key={coach.id}
              onClick={() => {
                router.push(`/huan-luyen-vien/${coach.id}`);
              }}
              className="group relative rounded-xl overflow-hidden border border-[#1f232b] bg-[#12151b] p-4 flex flex-col justify-between space-y-4 hover:border-[#2e3440] transition-colors cursor-pointer"
            >
              <div className="space-y-3.5">
                {/* Khung ảnh đại diện */}
                <div className="relative h-52 rounded-lg overflow-hidden bg-[#171b22] border border-[#232833] flex items-center justify-center">
                  {coach.avatarUrl ? (
                    <img
                      src={coach.avatarUrl}
                      alt={coach.fullName}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-xl font-bold">
                      {getInitials(coach.fullName)}
                    </div>
                  )}

                  {/* Đánh giá sao */}
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-[#0b0d11]/80 rounded-md text-[10px] font-medium text-amber-400 flex items-center gap-1 border border-[#232833]">
                    <Star className="w-3 h-3 fill-amber-400 stroke-amber-400" />
                    <span>{coach.ratingAvg.toFixed(1)}</span>
                    <span className="text-zinc-500 font-normal">({coach.totalReviews})</span>
                  </div>

                  {/* Huy hiệu xác thực bằng cấp */}
                  <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 rounded-md text-[10px] font-medium flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    <span>Đã duyệt</span>
                  </div>
                </div>

                {/* Thông tin HLV */}
                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="text-base font-semibold text-white group-hover:text-emerald-400 transition-colors leading-tight">
                      {coach.fullName}
                    </h3>
                    <span className="text-xs font-medium text-emerald-400 shrink-0">
                      {coach.trainerTier === "MASTER"
                        ? "Master"
                        : coach.trainerTier === "SENIOR"
                        ? "Senior"
                        : "Junior"}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-400 font-medium line-clamp-1">
                    {coach.specialization}
                  </p>
                </div>

                {/* Tiểu sử tóm tắt */}
                <p className="text-xs text-zinc-400 leading-relaxed min-h-[44px] line-clamp-2">
                  {coach.bio ||
                    "Huấn luyện viên tận tâm, thiết kế lộ trình tập luyện cá nhân hóa theo thể trạng và mục tiêu."}
                </p>

                {/* Danh sách chứng chỉ nổi bật */}
                <div className="space-y-1.5 pt-2 border-t border-[#232833]">
                  <div className="text-[11px] font-medium text-zinc-500 flex items-center gap-1">
                    <Award className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Chứng chỉ ({coach.verifiedCertificates.length})</span>
                  </div>
                  <div className="flex flex-col gap-1">
                    {coach.verifiedCertificates.slice(0, 2).map((cert, certIdx) => (
                      <div
                        key={certIdx}
                        className="text-[11px] text-zinc-300 truncate flex items-center gap-1.5 bg-[#171b22] px-2 py-1 rounded-md border border-[#232833]"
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
              <div className="flex items-center gap-2 pt-3 border-t border-[#232833]">
                <Link
                  href={`/huan-luyen-vien/${coach.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="flex-1 py-2 bg-[#171b22] border border-[#232833] hover:border-[#2e3440] text-xs font-medium text-zinc-200 hover:text-white rounded-lg transition-colors flex items-center justify-center gap-1"
                >
                  <span>Xem hồ sơ</span>
                </Link>

                <Link
                  href={`/tin-nhan?coach=${coach.id}`}
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 bg-[#171b22] border border-[#232833] hover:border-[#2e3440] text-zinc-300 hover:text-emerald-400 rounded-lg flex items-center justify-center transition-colors"
                  title="Nhắn tin tư vấn"
                >
                  <MessageSquare className="w-4 h-4" />
                </Link>

                <Link
                  href={`/huan-luyen-vien/${coach.id}#pt-packages`}
                  onClick={(e) => e.stopPropagation()}
                  className="p-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 rounded-lg flex items-center justify-center transition-colors"
                  title="Đặt lịch tập cùng HLV"
                >
                  <Calendar className="w-4 h-4" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
