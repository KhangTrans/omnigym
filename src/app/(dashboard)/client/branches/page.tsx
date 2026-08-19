"use client";

import React, { useState } from "react";
import { 
  MapPin, 
  Zap, 
  Phone, 
  Clock, 
  Search, 
  Sparkles, 
  ShieldCheck, 
  ChevronRight,
  Star
} from "lucide-react";

export default function BranchesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedBranch, setSelectedBranch] = useState<any | null>(null);

  const branches = [
    {
      id: "b1",
      name: "OmniGym - Quận 1 (Flagship)",
      address: "85 Lê Lợi, Phường Bến Thành, Quận 1, TP. HCM",
      phone: "1900 1234 (Ext 1)",
      hours: "06:00 - 22:00",
      status: "Đang mở cửa",
      isOpen: true,
      distance: "1.2 km",
      rating: "4.9",
      reviewCount: 340,
      description: "OmniGym Quận 1 là chi nhánh Flagship hàng đầu của chúng tôi, sở hữu không gian tập luyện rộng hơn 2000m² với các máy tập Technogym nhập khẩu trực tiếp từ Ý. Nơi đây quy tụ trang thiết bị tiên tiến cùng khu trị liệu xông hơi sang trọng bậc nhất.",
      amenities: ["Phòng tắm xông hơi", "Khăn tập miễn phí", "Protein Bar", "Chỗ đậu xe ô tô"],
      tag: "flagship",
      ratingBreakdown: { r5: 85, r4: 10, r3: 4, r2: 1, r1: 0 },
      coaches: [
        { name: "Coach Minh Tú", role: "MASTER PT • TĂNG CƠ", rating: "4.9", avatarBg: "from-amber-500/20 to-orange-600/30", avatarInitials: "MT" },
        { name: "Coach Quốc Bảo", role: "SENIOR • GIẢM MỠ", rating: "4.8", avatarBg: "from-blue-500/20 to-cyan-600/30", avatarInitials: "QB" },
      ],
      reviews: [
        { user: "Lê Minh Quân", rating: 5, comment: "Phòng gym cực kỳ xịn, máy móc thiết bị Technogym hiện đại, sạch sẽ. PT Minh Tú hỗ trợ siêu nhiệt tình!" },
        { user: "Nguyễn Lan", rating: 5, comment: "Thích nhất khu xông hơi hơi đá nóng sau giờ tập. Dịch vụ chuẩn 5 sao rất chuyên nghiệp." },
        { user: "Hoàng Hải", rating: 4, comment: "Địa điểm trung tâm Quận 1 dễ di chuyển, tuy nhiên hơi đông vào khung giờ cao điểm 18:00." },
      ]
    },
    {
      id: "b2",
      name: "OmniGym - Quận 7 (Elite)",
      address: "Tầng 4, Crescent Mall, Quận 7, TP. HCM",
      phone: "1900 1234 (Ext 2)",
      hours: "06:00 - 22:00",
      status: "Đang mở cửa",
      isOpen: true,
      distance: "5.8 km",
      rating: "4.8",
      reviewCount: 210,
      description: "Chi nhánh Elite Quận 7 tọa lạc tại trung tâm Crescent Mall sầm uất. Phòng tập nổi bật với hồ bơi bốn mùa nước ấm trong nhà, khu Cardio hướng trực tiếp ra hồ Bán Nguyệt, đem lại trải nghiệm tập luyện đẳng cấp tuyệt đối.",
      amenities: ["Hồ bơi bốn mùa", "Khu tập Cardio biệt lập", "InBody Test miễn phí"],
      tag: "elite",
      ratingBreakdown: { r5: 80, r4: 15, r3: 3, r2: 2, r1: 0 },
      coaches: [
        { name: "Coach Lan Anh", role: "WELLNESS • YOGA", rating: "5.0", avatarBg: "from-pink-500/20 to-rose-600/30", avatarInitials: "LA" },
        { name: "Coach Quốc Bảo", role: "SENIOR • GIẢM MỠ", rating: "4.8", avatarBg: "from-blue-500/20 to-cyan-600/30", avatarInitials: "QB" },
      ],
      reviews: [
        { user: "Minh Thu", rating: 5, comment: "Bể bơi bốn mùa nước ấm rất thích. Khu Cardio rộng rãi, view nhìn thẳng ra hồ Bán Nguyệt siêu đẹp." },
        { user: "Khánh Duy", rating: 5, comment: "Đo chỉ số InBody test miễn phí hàng tháng để theo dõi cơ mỡ rất tiện lợi. Nhân viên hướng dẫn nhiệt tình." },
      ]
    },
    {
      id: "b3",
      name: "OmniGym - Thảo Điền (Wellness)",
      address: "24 Xuân Thủy, Thảo Điền, TP. Thủ Đức",
      phone: "1900 1234 (Ext 3)",
      hours: "06:00 - 22:00",
      status: "Sắp đóng (22:00)",
      isOpen: false,
      distance: "8.4 km",
      rating: "4.7",
      reviewCount: 150,
      description: "OmniGym Thảo Điền được thiết kế theo mô hình Wellness mang cảm hứng xanh ngập tràn. Nơi đây tối ưu hóa cho các hoạt động phục hồi cơ thể, tập luyện Yoga ngoài trời giúp bạn tái tạo năng lượng thể chất lẫn tâm trí.",
      amenities: ["Khu tập Yoga ngoài trời", "Trị liệu & Phục hồi cơ", "Nước uống thảo mộc"],
      tag: "wellness",
      ratingBreakdown: { r5: 75, r4: 18, r3: 5, r2: 2, r1: 0 },
      coaches: [
        { name: "Coach Lan Anh", role: "WELLNESS • YOGA", rating: "5.0", avatarBg: "from-pink-500/20 to-rose-600/30", avatarInitials: "LA" },
      ],
      reviews: [
        { user: "Thảo Nguyên", rating: 5, comment: "Không khí tập luyện xanh mát, nhiều cây cối, mang lại cảm giác dễ chịu. Lớp Yoga ngoài trời của PT dạy rất hay." },
        { user: "Quốc Huy", rating: 4, comment: "Rất phù hợp cho ai thích nghỉ dưỡng kết hợp tập phục hồi cơ bắp chuyên sâu." },
      ]
    },
  ];

  const filteredBranches = branches.filter((branch) => {
    const matchesSearch = branch.name.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          branch.address.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesFilter = activeFilter === "all" || branch.tag === activeFilter;
    return matchesSearch && matchesFilter;
  });

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-12 relative">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-zinc-800/40 pb-5">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Hệ thống chi nhánh</h1>
          <p className="text-sm text-zinc-400 mt-1">Không gian tập luyện hiện đại, đạt chuẩn quốc tế gần bạn nhất</p>
        </div>
        
        {/* Search */}
        <div className="relative w-full sm:w-64">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm chi nhánh..."
            className="w-full pl-9 pr-4 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
          />
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-zinc-550" />
        </div>
      </div>

      {/* Tags Filters */}
      <div className="flex gap-2 pb-1 overflow-x-auto">
        {["all", "flagship", "elite", "wellness"].map((filter) => (
          <button 
            key={filter}
            onClick={() => setActiveFilter(filter)}
            className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all border uppercase tracking-wider ${
              activeFilter === filter
                ? "bg-emerald-500 text-zinc-950 border-emerald-500"
                : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
            }`}
          >
            {filter === "all" ? "Tất cả" : filter}
          </button>
        ))}
      </div>

      {/* Branches List */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredBranches.map((branch, index) => (
          <div 
            key={index}
            className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#0d1527] p-6 flex flex-col justify-between space-y-6 hover:border-emerald-500/20 transition-all duration-300 shadow-lg"
          >
            {/* Top row */}
            <div className="space-y-3">
              <div className="flex justify-between items-start gap-4">
                <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[9px] font-black uppercase border ${
                  branch.isOpen 
                    ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20" 
                    : "bg-amber-500/5 text-amber-400 border-amber-500/20"
                }`}>
                  <Zap className="w-2.5 h-2.5 fill-current" /> {branch.status}
                </span>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-black text-amber-400 flex items-center gap-0.5">
                    <Star className="w-3 h-3 fill-amber-400" /> {branch.rating}
                  </span>
                  <span className="text-xs font-extrabold text-zinc-550 font-mono">{branch.distance}</span>
                </div>
              </div>

              <div>
                <h3 className="text-lg font-black text-white group-hover:text-emerald-400 transition-colors leading-tight">
                  {branch.name}
                </h3>
                <p className="text-xs text-zinc-400 mt-2 flex items-start gap-2">
                  <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0 mt-0.5" />
                  <span>{branch.address}</span>
                </p>
              </div>
            </div>

            {/* Info lists */}
            <div className="space-y-2.5 border-t border-zinc-800/40 pt-4 text-xs text-zinc-400">
              <p className="flex items-center gap-2">
                <Phone className="w-3.5 h-3.5 text-zinc-500" />
                <span>Hotline: <strong className="text-zinc-200">{branch.phone}</strong></span>
              </p>
              <p className="flex items-center gap-2">
                <Clock className="w-3.5 h-3.5 text-zinc-500" />
                <span>Giờ mở cửa: <strong className="text-zinc-200">{branch.hours}</strong></span>
              </p>
            </div>

            {/* Amenities badges */}
            <div className="space-y-2 border-t border-zinc-800/40 pt-4">
              <span className="text-[10px] text-zinc-500 font-bold uppercase tracking-wider block">Tiện ích đẳng cấp:</span>
              <div className="flex flex-wrap gap-1.5 pt-1">
                {branch.amenities.map((amenity, key) => (
                  <span 
                    key={key} 
                    className="inline-flex items-center gap-1 px-2 py-0.5 bg-[#070b13] border border-[#1a2438] text-[10px] text-zinc-400 rounded-md"
                  >
                    <Sparkles className="w-2.5 h-2.5 text-emerald-400" />
                    <span>{amenity}</span>
                  </span>
                ))}
              </div>
            </div>

            {/* CTA Action button */}
            <button 
              onClick={() => setSelectedBranch(branch)}
              className="w-full py-2.5 bg-[#070b13] border border-[#1a2438] hover:border-emerald-500/20 text-xs font-bold text-zinc-200 hover:text-white rounded-xl flex items-center justify-center gap-1 transition-all"
            >
              <span>Xem phòng tập này & Đánh giá</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>

          </div>
        ))}
      </div>

      {/* Dynamic Detail Overlay Drawer */}
      {selectedBranch && (
        <div className="fixed inset-0 z-50 flex justify-end">
          {/* Overlay backdrop */}
          <div 
            className="absolute inset-0 bg-black/60 backdrop-blur-sm"
            onClick={() => setSelectedBranch(null)}
          />
          
          {/* Drawer container */}
          <div className="relative w-full max-w-lg bg-[#070b13] border-l border-[#1a2438] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
            
            {/* Header */}
            <div className="p-6 border-b border-zinc-850 flex justify-between items-center bg-[#0d1527]">
              <div>
                <span className="text-[9px] text-emerald-400 font-extrabold uppercase tracking-widest">Chi tiết chi nhánh</span>
                <h2 className="text-lg font-black text-white mt-1 leading-snug">{selectedBranch.name}</h2>
              </div>
              <button 
                onClick={() => setSelectedBranch(null)}
                className="p-2 rounded-lg bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            </div>

            {/* Content Body */}
            <div className="flex-1 p-6 space-y-6 overflow-y-auto">
              
              {/* Introduction */}
              <div className="space-y-2">
                <h4 className="text-xs font-bold text-zinc-550 uppercase tracking-wider">Giới thiệu</h4>
                <p className="text-xs text-zinc-350 leading-relaxed bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">{selectedBranch.description}</p>
              </div>

              {/* Contact and address */}
              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-[#1a2438] text-xs text-zinc-350">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider pb-1">Thông tin liên hệ</h4>
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 text-emerald-500 shrink-0" />
                  <span>Địa chỉ: <strong className="text-zinc-200">{selectedBranch.address}</strong></span>
                </p>
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 text-emerald-500" />
                  <span>Hotline: <strong className="text-zinc-200">{selectedBranch.phone}</strong></span>
                </p>
                <p className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-500" />
                  <span>Giờ hoạt động: <strong className="text-zinc-200">{selectedBranch.hours}</strong></span>
                </p>
              </div>

              {/* Ratings Summary (Progress bars) */}
              <div className="space-y-4 bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Đánh giá chung</h4>
                
                <div className="flex items-center gap-4">
                  <div className="text-center">
                    <span className="text-3xl font-black text-white font-mono">{selectedBranch.rating}</span>
                    <div className="flex justify-center text-amber-400 mt-1">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-amber-400 stroke-none" />
                      ))}
                    </div>
                    <span className="text-[10px] text-zinc-500 mt-1 block font-medium">{selectedBranch.reviewCount} nhận xét</span>
                  </div>

                  <div className="flex-1 space-y-1.5 text-[10px] text-zinc-400">
                    <div className="flex items-center gap-2">
                      <span className="w-8">5 sao</span>
                      <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500" style={{ width: `${selectedBranch.ratingBreakdown.r5}%` }} />
                      </div>
                      <span className="w-6 text-right">{selectedBranch.ratingBreakdown.r5}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-8">4 sao</span>
                      <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500/80" style={{ width: `${selectedBranch.ratingBreakdown.r4}%` }} />
                      </div>
                      <span className="w-6 text-right">{selectedBranch.ratingBreakdown.r4}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-8">3 sao</span>
                      <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500/60" style={{ width: `${selectedBranch.ratingBreakdown.r3}%` }} />
                      </div>
                      <span className="w-6 text-right">{selectedBranch.ratingBreakdown.r3}%</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-8">2 sao</span>
                      <div className="flex-1 h-1.5 bg-zinc-900 rounded-full overflow-hidden">
                        <div className="h-full bg-emerald-500/40" style={{ width: `${selectedBranch.ratingBreakdown.r2}%` }} />
                      </div>
                      <span className="w-6 text-right">{selectedBranch.ratingBreakdown.r2}%</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Branch PTs Crew */}
              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Đội ngũ Huấn luyện viên tại chi nhánh</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {selectedBranch.coaches.map((coach: any, key: number) => (
                    <div key={key} className="p-3.5 rounded-xl border border-zinc-800 bg-[#070b13] flex items-center justify-between gap-3 group/coach">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${coach.avatarBg} flex items-center justify-center text-white text-[10px] font-black shrink-0 shadow-sm`}>
                          {coach.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-extrabold text-xs text-zinc-200 truncate">{coach.name}</p>
                          <p className="text-[9px] text-emerald-400 font-bold uppercase truncate">{coach.role}</p>
                        </div>
                      </div>
                      <span className="text-[10px] text-zinc-550 font-extrabold shrink-0 flex items-center gap-0.5">
                        <Star className="w-2.5 h-2.5 fill-amber-400 stroke-none" /> {coach.rating}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reviews List */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Nhận xét khách hàng</h4>
                
                <div className="space-y-3">
                  {selectedBranch.reviews.map((rev: any, key: number) => (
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
                      <p className="text-zinc-400 leading-relaxed leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
