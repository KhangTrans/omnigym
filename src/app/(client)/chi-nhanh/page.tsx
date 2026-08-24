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
  Star,
  Award,
  Calendar,
  CheckCircle2
} from "lucide-react";

export default function BranchesPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedBranch, setSelectedBranch] = useState<any | null>(null);
  const [selectedCoach, setSelectedCoach] = useState<any | null>(null);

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
        {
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
          ratingBreakdown: { r5: 90, r4: 7, r3: 2 },
          reviewsList: [
            { user: "Lê Minh Quân", rating: 5, comment: "Coach Tú kèm rất sát, sửa tư thế squat rất chi tiết và có tâm. Buổi tập lúc nào cũng chất lượng." },
            { user: "Hồng Hạnh", rating: 5, comment: "Nhờ giáo án tăng cơ của anh Tú mà mình đã đạt được cân nặng mục tiêu sau 3 tháng." }
          ]
        },
        {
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
          ratingBreakdown: { r5: 82, r4: 12, r3: 4 },
          reviewsList: [
            { user: "Đức Trung", rating: 5, comment: "Giáo án HIIT của Bảo đốt mỡ khủng khiếp, mệt nhưng hiệu quả giảm cân rất rõ rệt." },
            { user: "Thanh Tùng", rating: 5, comment: "Bảo rất chuyên nghiệp, đúng giờ và nghiêm khắc trong tập luyện. Khuyên các bạn nên chọn Bảo." }
          ]
        }
      ],
      facilities: [
        { name: "Phòng tắm & Xông hơi đá muối", type: "Tiện ích", desc: "Không gian xông hơi thư giãn chuẩn spa 5 sao sau tập luyện.", image: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=400&auto=format&fit=crop&q=80" },
        { name: "Quầy Bar Protein & Juice", type: "Tiện ích", desc: "Đồ uống whey protein và nước ép dinh dưỡng phục hồi cơ.", image: "https://images.unsplash.com/photo-1579613832125-5d34a13fe2a1?w=400&auto=format&fit=crop&q=80" },
        { name: "Dàn Tạ Đôi Technogym (Ý)", type: "Thiết bị", desc: "Tạ đơn cao cấp từ 2kg đến 50kg, thép không gỉ bọc cao su.", image: "https://images.unsplash.com/photo-1638536532686-d610adfc8e5c?w=400&auto=format&fit=crop&q=80" },
        { name: "Máy Chạy Bộ Cardio Pro", type: "Thiết bị", desc: "Màn hình giải trí thông minh, cảm biến nhịp tim tự động.", image: "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=400&auto=format&fit=crop&q=80" }
      ],
      reviews: [
        { user: "Lê Minh Quân", rating: 5, comment: "Phòng gym cực kỳ xịn, máy móc thiết bị Technogym hiện đại, sạch sẽ. PT Minh Tú hỗ trợ siêu nhiệt tình!" },
        { user: "Nguyễn Lan", rating: 5, comment: "Thích nhất khu xông hơi hơi đá nóng sau giờ tập. Dịch vụ chuẩn 5 sao rất chuyên nghiệp." },
        { user: "Hoàng Hải", rating: 4, comment: "Địa điểm trung tâm Quận 1 dễ di chuyển, tuy nhiên hơi đông vào khung giờ cao điểm 18:00." }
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
        {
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
          ratingBreakdown: { r5: 95, r4: 4, r3: 1 },
          reviewsList: [
            { user: "Bích Phượng", rating: 5, comment: "Cô Lan Anh dạy Yoga nhẹ nhàng, dễ chịu, giải tỏa căng thẳng sau giờ làm việc rất tốt." },
            { user: "Mai Vy", rating: 5, comment: "Lớp Pilates sửa dáng của cô siêu thích, mình tập 2 tháng thấy hết đau lưng hẳn." }
          ]
        },
        {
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
          ratingBreakdown: { r5: 82, r4: 12, r3: 4 },
          reviewsList: [
            { user: "Đức Trung", rating: 5, comment: "Giáo án HIIT của Bảo đốt mỡ khủng khiếp, mệt nhưng hiệu quả giảm cân rất rõ rệt." },
            { user: "Thanh Tùng", rating: 5, comment: "Bảo rất chuyên nghiệp, đúng giờ và nghiêm khắc trong tập luyện. Khuyên các bạn nên chọn Bảo." }
          ]
        }
      ],
      facilities: [
        { name: "Bể bơi bốn mùa nước ấm", type: "Tiện ích", desc: "Hồ bơi trong nhà hiện đại duy trì nhiệt độ 28-30 độ C.", image: "https://images.unsplash.com/photo-1576013551627-0cc20b96c2a7?w=400&auto=format&fit=crop&q=80" },
        { name: "InBody Test & Tư vấn Free", type: "Tiện ích", desc: "Đo chỉ số cơ, mỡ, nước cơ thể hàng tháng cùng HLV.", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80" },
        { name: "Khung Gánh Đùi Power Rack", type: "Thiết bị", desc: "Dành cho tập luyện thân dưới cường độ cao an toàn tuyệt đối.", image: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=400&auto=format&fit=crop&q=80" },
        { name: "Máy tập đùi ép ngang Leg Press", type: "Thiết bị", desc: "Tác động sâu vào các nhóm cơ đùi trước và cơ mông.", image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=400&auto=format&fit=crop&q=80" }
      ],
      reviews: [
        { user: "Minh Thu", rating: 5, comment: "Bể bơi bốn mùa nước ấm rất thích. Khu Cardio rộng rãi, view nhìn thẳng ra hồ Bán Nguyệt siêu đẹp." },
        { user: "Khánh Duy", rating: 5, comment: "Đo chỉ số InBody test miễn phí hàng tháng để theo dõi cơ mỡ rất tiện lợi. Nhân viên hướng dẫn nhiệt tình." }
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
        {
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
          ratingBreakdown: { r5: 95, r4: 4, r3: 1 },
          reviewsList: [
            { user: "Bích Phượng", rating: 5, comment: "Cô Lan Anh dạy Yoga nhẹ nhàng, dễ chịu, giải tỏa căng thẳng sau giờ làm việc rất tốt." },
            { user: "Mai Vy", rating: 5, comment: "Lớp Pilates sửa dáng của cô siêu thích, mình tập 2 tháng thấy hết đau lưng hẳn." }
          ]
        }
      ],
      facilities: [
        { name: "Khu tập Yoga & Thiền ngoài trời", type: "Tiện ích", desc: "Không gian thoáng mát, xanh rì nhiều cây cối hòa mình thiên nhiên.", image: "https://images.unsplash.com/photo-1545205597-3d9d02c29597?w=400&auto=format&fit=crop&q=80" },
        { name: "Nước uống thảo mộc Detox", type: "Tiện ích", desc: "Thanh lọc cơ thể, bù điện giải tự nhiên sau buổi tập mệt mỏi.", image: "https://images.unsplash.com/photo-1556881286-fc6915169721?w=400&auto=format&fit=crop&q=80" },
        { name: "Máy Pilates Reformer", type: "Thiết bị", desc: "Hỗ trợ kéo giãn cột sống, cân chỉnh cơ cốt lõi chuyên biệt.", image: "https://images.unsplash.com/photo-1518310383802-640c2de311b2?w=400&auto=format&fit=crop&q=80" },
        { name: "Thảm tập định tuyến cao su Liforme", type: "Thiết bị", desc: "Độ bám hoàn hảo, giúp định hình tư thế chuẩn xác.", image: "https://images.unsplash.com/photo-1599447421416-3414500d18a5?w=400&auto=format&fit=crop&q=80" }
      ],
      reviews: [
        { user: "Thảo Nguyên", rating: 5, comment: "Không khí tập luyện xanh mát, nhiều cây cối, mang lại cảm giác dễ chịu. Lớp Yoga ngoài trời của PT dạy rất hay." },
        { user: "Quốc Huy", rating: 4, comment: "Rất phù hợp cho ai thích nghỉ dưỡng kết hợp tập phục hồi cơ bắp chuyên sâu." }
      ]
    }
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
                  <span className="text-xs font-extrabold text-zinc-555 font-mono">{branch.distance}</span>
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
                <p className="text-xs text-zinc-355 leading-relaxed bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">{selectedBranch.description}</p>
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

              {/* Gym Facilities & Equipment with Images */}
              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Hình ảnh Tiện ích & Thiết bị</h4>
                <div className="grid grid-cols-2 gap-3 pt-1">
                  {selectedBranch.facilities.map((fac: any, key: number) => (
                    <div key={key} className="rounded-xl overflow-hidden border border-zinc-800 bg-[#070b13] space-y-2 pb-2">
                      <div className="relative h-24 w-full bg-zinc-900">
                        <img 
                          src={fac.image} 
                          alt={fac.name} 
                          className="w-full h-full object-cover opacity-80"
                        />
                        <span className="absolute bottom-1.5 left-1.5 px-2 py-0.5 bg-black/75 rounded text-[8px] font-black uppercase text-emerald-400 border border-emerald-500/20">
                          {fac.type}
                        </span>
                      </div>
                      <div className="px-2.5">
                        <p className="font-extrabold text-[11px] text-zinc-200 leading-tight truncate">{fac.name}</p>
                        <p className="text-[9px] text-zinc-500 mt-0.5 truncate">{fac.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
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
                    <span className="text-[10px] text-zinc-550 mt-1 block font-medium">{selectedBranch.reviewCount} nhận xét</span>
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
                  </div>
                </div>
              </div>

              {/* Branch PTs Crew */}
              <div className="space-y-3 bg-[#0d1527] p-4 rounded-xl border border-[#1a2438]">
                <h4 className="text-xs font-bold text-zinc-500 uppercase tracking-wider">Đội ngũ Huấn luyện viên tại chi nhánh (Click để xem)</h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  {selectedBranch.coaches.map((coach: any, key: number) => (
                    <div 
                      key={key} 
                      onClick={() => setSelectedCoach(coach)}
                      className="p-3.5 rounded-xl border border-zinc-800 bg-[#070b13] flex items-center justify-between gap-3 hover:border-emerald-500/30 cursor-pointer transition-all duration-200 group/coach"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className={`w-8 h-8 rounded-full bg-gradient-to-tr ${coach.avatarBg} flex items-center justify-center text-white text-[10px] font-black shrink-0 shadow-sm`}>
                          {coach.avatarInitials}
                        </div>
                        <div className="min-w-0">
                          <p className="font-extrabold text-xs text-zinc-200 group-hover/coach:text-emerald-400 transition-colors truncate">{coach.name}</p>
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
                      <p className="text-zinc-400 leading-relaxed">{rev.comment}</p>
                    </div>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

      {/* Dynamic Coach Detail Drawer (Layered on top) */}
      {selectedCoach && (
        <div className="fixed inset-0 z-[60] flex justify-end">
          {/* Overlay backdrop */}
          <div 
            className="absolute inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSelectedCoach(null)}
          />
          
          {/* Drawer container */}
          <div className="relative w-full max-w-md bg-[#070b13] border-l border-[#1a2438] h-full shadow-2xl flex flex-col justify-between z-10 animate-slide-in-right overflow-y-auto">
            
            {/* Header */}
            <div className="p-6 border-b border-zinc-850 flex justify-between items-center bg-[#0d1527]">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${selectedCoach.avatarBg} flex items-center justify-center text-white text-sm font-black shadow-md`}>
                  {selectedCoach.avatarInitials}
                </div>
                <div>
                  <h2 className="text-sm font-black text-white leading-tight">{selectedCoach.name}</h2>
                  <p className="text-[9px] text-emerald-400 font-extrabold uppercase mt-0.5 tracking-wider">{selectedCoach.role}</p>
                </div>
              </div>
              <button 
                onClick={() => setSelectedCoach(null)}
                className="p-2 rounded-lg bg-zinc-900/60 border border-zinc-800 text-zinc-400 hover:text-white text-xs"
              >
                ✕ Đóng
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
            <div className="p-4 bg-[#0d1527] border-t border-zinc-850">
              <button className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black rounded-xl text-xs uppercase tracking-widest transition-all">
                Đăng ký tập với {selectedCoach.name}
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
