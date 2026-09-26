"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Star, 
  Calendar, 
  Search, 
  Award, 
  Users, 
  Zap, 
  CheckCircle2, 
  ChevronRight,
  MessageSquare,
  UserPlus,
  Sparkles,
} from "lucide-react";

export default function CoachesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedCoach, setSelectedCoach] = useState<any | null>(null);

  const coaches = [
    {
      id: "c1",
      name: "Coach Minh Tú",
      role: "MASTER PT • TĂNG CƠ",
      rating: "4.9",
      reviewsCount: 120,
      exp: "8 năm kinh nghiệm",
      avatarBg: "from-amber-500/20 to-orange-600/30",
      avatarInitials: "MT",
      description: "Chuyên gia thiết kế giáo án tăng cơ, phục hồi chuyển động khớp và lập chế độ dinh dưỡng thể hình nâng cao. Anh đã giúp hơn 500 học viên thay đổi thể hình thành công.",
      certs: ["NASM Certified Personal Trainer", "IFBB Bodybuilding Coach", "Chuyên gia Dinh dưỡng Thể hình"],
      specs: ["Tăng cơ", "Phục hồi", "Dinh dưỡng"],
      tag: "muscle",
      ratingBreakdown: { r5: 90, r4: 7, r3: 2, r2: 1, r1: 0 },
      reviewsList: [
        { user: "Lê Minh Quân", rating: 5, comment: "Coach Tú kèm rất sát, sửa tư thế squat rất chi tiết và có tâm. Buổi tập lúc nào cũng chất lượng." },
        { user: "Hồng Hạnh", rating: 5, comment: "Nhờ giáo án tăng cơ của anh Tú mà mình đã đạt được cân nặng mục tiêu sau 3 tháng." },
      ]
    },
    {
      id: "c2",
      name: "Coach Lan Anh",
      role: "WELLNESS • YOGA",
      rating: "5.0",
      reviewsCount: 88,
      exp: "6 năm kinh nghiệm",
      avatarBg: "from-pink-500/20 to-rose-600/30",
      avatarInitials: "LA",
      description: "Huấn luyện viên Yoga Hatha & Vinyasa quốc tế. Tập trung cải thiện độ dẻo dai toàn thân, điều hòa hơi thở và giải tỏa căng thẳng tâm trí.",
      certs: ["RYT-500 Yoga Alliance", "Pilates Master Trainer", "Trị liệu tâm lý hành vi"],
      specs: ["Yoga", "Dẻo dai", "Thiền"],
      tag: "yoga",
      ratingBreakdown: { r5: 95, r4: 4, r3: 1, r2: 0, r1: 0 },
      reviewsList: [
        { user: "Bích Phượng", rating: 5, comment: "Cô Lan Anh dạy Yoga nhẹ nhàng, dễ chịu, giải tỏa căng thẳng sau giờ làm việc rất tốt." },
        { user: "Mai Vy", rating: 5, comment: "Lớp Pilates sửa dáng của cô siêu thích, mình tập 2 tháng thấy hết đau lưng hẳn." },
      ]
    },
    {
      id: "c3",
      name: "Coach Quốc Bảo",
      role: "SENIOR • GIẢM MỠ",
      rating: "4.8",
      reviewsCount: 156,
      exp: "10 năm kinh nghiệm",
      avatarBg: "from-blue-500/20 to-cyan-600/30",
      avatarInitials: "QB",
      description: "Chuyên gia giảm béo cấp tốc thông qua các giáo án cường độ cao HIIT/Tabata, cải thiện sức bền tim mạch và thiết kế thói quen sinh hoạt lành mạnh.",
      certs: ["ACE Certified Health Coach", "HIIT Performance Trainer", "Trọng tài thể hình quốc gia"],
      specs: ["Giảm mỡ", "HIIT", "Tabata"],
      tag: "fatloss",
      ratingBreakdown: { r5: 82, r4: 12, r3: 4, r2: 2, r1: 0 },
      reviewsList: [
        { user: "Đức Trung", rating: 5, comment: "Giáo án HIIT của Bảo đốt mỡ khủng khiếp, mệt nhưng hiệu quả giảm cân rất rõ rệt." },
        { user: "Thanh Tùng", rating: 5, comment: "Bảo rất chuyên nghiệp, đúng giờ và nghiêm khắc trong tập luyện. Khuyên các bạn nên chọn Bảo." },
      ]
    },
  ];

  const filteredCoaches = coaches.filter((coach) => {
    const matchesSearch = coach.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          coach.role.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "all" || coach.tag === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-12 relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Đội ngũ Huấn luyện viên</h1>
          <p className="text-sm text-zinc-400 mt-1">Đạt chứng chỉ quốc tế, đồng hành cùng bạn đạt mục tiêu hình thể tối ưu</p>
        </div>
        
        <div className="flex items-center gap-3 w-full sm:w-auto">
          {/* Recruitment CTA Button */}
          <Link
            href="/dang-ky-pt"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-semibold transition shrink-0 shadow-sm"
          >
            <UserPlus className="w-3.5 h-3.5" /> Ứng tuyển HLV
          </Link>

          {/* Search */}
          <div className="relative w-full sm:w-56">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm kiếm PT..."
              className="w-full pl-9 pr-4 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-550" />
          </div>
        </div>
      </div>

      {/* Tabs Filters */}
      <div className="flex gap-2 pb-1 overflow-x-auto">
        {["all", "muscle", "yoga", "fatloss"].map((filter) => (
          <button 
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
              activeFilter === filter
                ? "bg-emerald-500 text-zinc-950 border-emerald-500"
                : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
            }`}
          >
            {filter === "all" ? "Tất cả" : filter === "muscle" ? "Tăng cơ" : filter === "yoga" ? "Yoga" : "Giảm mỡ"}
          </button>
        ))}
      </div>

      {/* Coaches List Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {filteredCoaches.map((coach, index) => (
          <div 
            key={index}
            className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#0d1527] p-5 flex flex-col justify-between space-y-5 hover:border-emerald-500/20 transition-all duration-300 shadow-lg"
          >
            
            {/* Top avatar box */}
            <div className="space-y-4">
              <div className="relative h-44 rounded-xl overflow-hidden bg-gradient-to-tr from-[#0e1628] to-[#172545] flex items-center justify-center border border-zinc-800/30">
                <div className={`w-20 h-20 rounded-full bg-gradient-to-tr ${coach.avatarBg} flex items-center justify-center text-white text-2xl font-black shadow-md ring-4 ring-white/5`}>
                  {coach.avatarInitials}
                </div>
                <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-amber-400 flex items-center gap-1 border border-zinc-850">
                  <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" /> {coach.rating} ({coach.reviewsCount})
                </div>
                <div className="absolute top-2.5 right-2.5 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-[9px] font-extrabold uppercase flex items-center gap-0.5">
                  <CheckCircle2 className="w-2.5 h-2.5 fill-zinc-950" /> Verified
                </div>
              </div>

              {/* PT details */}
              <div className="space-y-1">
                <h3 className="text-base font-black text-white group-hover:text-emerald-400 transition-colors leading-tight">
                  {coach.name}
                </h3>
                <p className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-wider">
                  {coach.role}
                </p>
                <p className="text-xs text-zinc-500 font-medium pt-0.5">{coach.exp}</p>
              </div>

              {/* Description */}
              <p className="text-xs text-zinc-400 leading-relaxed min-h-[50px] line-clamp-3">
                {coach.description}
              </p>
            </div>

            {/* Specialties & Booking & Details */}
            <div className="space-y-4 border-t border-zinc-800/40 pt-4">
              <div className="flex flex-wrap gap-1">
                {coach.specs.map((spec, specIdx) => (
                  <span 
                    key={specIdx}
                    className="px-2.5 py-0.5 bg-[#070b13] border border-[#1a2438] text-[9px] text-zinc-400 font-bold rounded-md"
                  >
                    {spec}
                  </span>
                ))}
              </div>

              {/* Booking & Details */}
              <div className="flex gap-2">
                <button 
                  onClick={() => setSelectedCoach(coach)}
                  className="flex-1 py-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-750 text-xs font-bold text-zinc-200 hover:text-white rounded-xl transition-all"
                >
                  Chi tiết
                </button>
                <a
                  href={`/tin-nhan?coach=${coach.id}`}
                  className="px-3.5 py-2 bg-zinc-900 border border-zinc-800 hover:border-zinc-750 text-zinc-300 hover:text-white rounded-xl flex items-center justify-center transition-all"
                  title="Nhắn tin trò chuyện"
                >
                  <MessageSquare className="w-4 h-4" />
                </a>
                <button className="px-3.5 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 rounded-xl flex items-center justify-center shadow-md shadow-emerald-500/20 transition-all">
                  <Calendar className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

          </div>
        ))}
      </div>

      {/* Recruitment CTA Banner */}
      <div className="rounded-2xl p-6 sm:p-8 bg-gradient-to-r from-emerald-950/40 via-zinc-900/60 to-teal-950/30 border border-emerald-500/20 backdrop-blur-md flex flex-col sm:flex-row items-center justify-between gap-6 shadow-xl">
        <div className="space-y-2 text-center sm:text-left">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            <Sparkles className="w-3 h-3" /> Cơ hội nghề nghiệp Huấn luyện viên
          </div>
          <h3 className="text-xl font-bold text-white">Bạn là Huấn luyện viên thể hình tài năng?</h3>
          <p className="text-xs sm:text-sm text-zinc-400 max-w-xl">
            Gia nhập cộng đồng OmniGym để phát triển thương hiệu cá nhân, tiếp cận hàng nghìn học viên tiềm năng và nhận chế độ thu nhập hấp dẫn.
          </p>
        </div>
        <Link
          href="/dang-ky-pt"
          className="px-6 py-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider transition shrink-0 shadow-lg shadow-emerald-600/20 flex items-center gap-2"
        >
          <UserPlus className="w-4 h-4" /> Đăng ký gia nhập ngay
        </Link>
      </div>

      {/* Dynamic Coach Detail Drawer */}
      {selectedCoach && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Overlay backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedCoach(null)}
          />
          
          {/* Drawer container */}
          <div className="relative w-full max-w-lg bg-[#070b13] border-l border-[#1a2438] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
            
            {/* Header */}
            <div className="p-6 border-b border-zinc-850 flex justify-between items-center bg-[#0d1527]">
              <div className="flex items-center gap-3">
                <div className={`w-12 h-12 rounded-full bg-gradient-to-tr ${selectedCoach.avatarBg} flex items-center justify-center text-white text-base font-black shadow-md`}>
                  {selectedCoach.avatarInitials}
                </div>
                <div>
                  <h2 className="text-base font-black text-white leading-tight">{selectedCoach.name}</h2>
                  <p className="text-[9px] text-emerald-400 font-extrabold uppercase mt-0.5 tracking-wider">{selectedCoach.role}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCoach(null)}
                className="p-2 rounded-lg bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto">
              
              {/* Bio description */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-550 uppercase tracking-wider">Tiểu sử & Kinh nghiệm</h4>
                <p className="text-xs text-zinc-355 leading-relaxed bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">{selectedCoach.description}</p>
              </div>

              {/* Certifications list */}
              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Chứng chỉ chuyên môn</h4>
                <div className="space-y-2">
                  {selectedCoach.certs.map((cert: string, key: number) => (
                    <div key={key} className="flex items-center gap-2 text-xs text-zinc-300">
                      <Award className="w-4 h-4 text-emerald-400 shrink-0" />
                      <span>{cert}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rating Summary progress bar */}
              <div className="space-y-4 bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Đánh giá chung của Học viên</h4>
                
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <span className="text-3xl font-black text-white font-mono">{selectedCoach.rating}</span>
                    <div className="flex justify-center text-amber-400 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 stroke-none" />
                      ))}
                    </div>
                    <span className="text-[10px] text-zinc-500 mt-1 block font-medium">{selectedCoach.reviewsCount} nhận xét</span>
                  </div>

                  <div className="flex-1 space-y-1.5 text-[10px] text-zinc-400">
                    <div className="flex items-center gap-2">
                      <span className="w-8">5 sao</span>
                      <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${selectedCoach.ratingBreakdown.r5}%` }} />
                      </div>
                      <span className="w-6 text-right">{selectedCoach.ratingBreakdown.r5}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-8">4 sao</span>
                      <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500/80" style={{ width: `${selectedCoach.ratingBreakdown.r4}%` }} />
                      </div>
                      <span className="w-6 text-right">{selectedCoach.ratingBreakdown.r4}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-8">3 sao</span>
                      <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500/60" style={{ width: `${selectedCoach.ratingBreakdown.r3}%` }} />
                      </div>
                      <span className="w-6 text-right">{selectedCoach.ratingBreakdown.r3}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Nhận xét từ Học viên thực tế</h4>
                
                <div className="space-y-3">
                  {selectedCoach.reviewsList.map((rev: any, key: number) => (
                    <div key={key} className="p-3.5 rounded-xl border border-[#1a2438] bg-[#0d1527] space-y-2 text-xs">
                      <div className="flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <div className="w-6 h-6 rounded-full bg-zinc-800 flex items-center justify-center font-bold text-[9px] text-zinc-300">
                            {rev.user[0]}
                          </div>
                          <span className="font-bold text-zinc-200">{rev.user}</span>
                        </div>
                        <div className="flex text-amber-400">
                          {[...Array(rev.rating)].map((_, i) => (
                            <Star key={i} className="w-2.5 h-2.5 fill-amber-400 stroke-none" />
                          ))}
                        </div>
                      </div>
                      <p className="text-zinc-400 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

            {/* Book schedule action footer */}
            <div className="p-4 bg-[#0d1527] border-t border-zinc-850 flex gap-3">
              <a
                href={`/tin-nhan?coach=${selectedCoach.id}`}
                className="flex-1 py-3 bg-zinc-900 border border-zinc-800 hover:border-zinc-700/60 text-zinc-200 hover:text-white font-bold rounded-xl text-xs uppercase tracking-widest text-center transition-all flex items-center justify-center gap-1.5"
              >
                Trò chuyện
              </a>
              <button className="flex-[2] py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all">
                Đăng ký tập với HLV
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
