"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Zap, 
  Calendar, 
  MapPin, 
  Star, 
  BookOpen, 
  Smartphone, 
  Clock, 
  Wifi, 
  Bell, 
  Send,
  ChevronRight,
  X,
  CheckCircle2,
  ThumbsUp,
  Share2
} from "lucide-react";

// Custom Mock QR Code SVG Component with centered OMNIGYM lightning brand logo
const MockQRCode = () => (
  <div className="relative p-3 bg-white rounded-2xl shadow-inner inline-block">
    <svg className="w-36 h-36" viewBox="0 0 100 100">
      {/* Outer corner finders */}
      <rect x="2" y="2" width="22" height="22" fill="none" stroke="black" strokeWidth="3" />
      <rect x="6" y="6" width="14" height="14" fill="black" />
      
      <rect x="76" y="2" width="22" height="22" fill="none" stroke="black" strokeWidth="3" />
      <rect x="80" y="6" width="14" height="14" fill="black" />
      
      <rect x="2" y="76" width="22" height="22" fill="none" stroke="black" strokeWidth="3" />
      <rect x="6" y="80" width="14" height="14" fill="black" />
      
      {/* QR code mock pixel layout pattern */}
      <rect x="30" y="2" width="4" height="4" fill="black" />
      <rect x="38" y="2" width="8" height="4" fill="black" />
      <rect x="50" y="6" width="4" height="4" fill="black" />
      <rect x="58" y="2" width="12" height="4" fill="black" />
      <rect x="30" y="10" width="12" height="4" fill="black" />
      <rect x="46" y="14" width="8" height="4" fill="black" />
      <rect x="58" y="10" width="4" height="12" fill="black" />
      
      <rect x="2" y="30" width="4" height="8" fill="black" />
      <rect x="10" y="38" width="8" height="4" fill="black" />
      <rect x="30" y="30" width="16" height="12" fill="black" />
      <rect x="50" y="30" width="4" height="4" fill="black" />
      <rect x="58" y="30" width="12" height="4" fill="black" />
      <rect x="74" y="30" width="4" height="12" fill="black" />
      
      <rect x="30" y="50" width="8" height="4" fill="black" />
      <rect x="42" y="58" width="12" height="12" fill="black" />
      <rect x="58" y="50" width="4" height="8" fill="black" />
      <rect x="74" y="50" width="4" height="4" fill="black" />
      
      <rect x="30" y="76" width="8" height="8" fill="black" />
      <rect x="42" y="76" width="4" height="12" fill="black" />
      <rect x="50" y="84" width="20" height="4" fill="black" />
      <rect x="76" y="76" width="4" height="4" fill="black" />
      <rect x="84" y="80" width="12" height="8" fill="black" />
      <rect x="80" y="92" width="8" height="4" fill="black" />
      
      {/* Central Brand Badge */}
      <rect x="38" y="38" width="24" height="24" rx="5" fill="white" stroke="#10B981" strokeWidth="2" />
      <path d="M50 42 L43 51 L48 51 L47 58 L57 49 L52 49 Z" fill="#10B981" />
    </svg>
  </div>
);

export default function ClientDashboardPage() {
  const branches = [
    {
      name: "OmniGym - Quận 1 (Flagship)",
      address: "85 Lê Lợi, Phường Bến Thành, Quận 1, TP. HCM",
      status: "Đang mở cửa",
      distance: "1.2 km",
      isOpen: true,
    },
    {
      name: "OmniGym - Quận 7 (Elite)",
      address: "Tầng 4, Crescent Mall, Quận 7, TP. HCM",
      status: "Đang mở cửa",
      distance: "5.8 km",
      isOpen: true,
    },
    {
      name: "OmniGym - Thảo Điền (Wellness)",
      address: "24 Xuân Thủy, Thảo Điền, TP. Thủ Đức",
      status: "Sắp đóng (22:00)",
      distance: "8.4 km",
      isOpen: false,
    },
  ];

  const coaches = [
    {
      name: "Coach Minh Tú",
      role: "MASTER PT • TĂNG CƠ",
      rating: "4.9",
      reviews: "120",
      exp: "8 năm kinh nghiệm",
      avatarBg: "from-amber-500/20 to-orange-600/30",
      avatarInitials: "MT",
    },
    {
      name: "Coach Lan Anh",
      role: "WELLNESS • YOGA",
      rating: "5.0",
      reviews: "88",
      exp: "6 năm kinh nghiệm",
      avatarBg: "from-pink-500/20 to-rose-600/30",
      avatarInitials: "LA",
    },
    {
      name: "Coach Quốc Bảo",
      role: "SENIOR • GIẢM MỠ",
      rating: "4.8",
      reviews: "156",
      exp: "10 năm kinh nghiệm",
      avatarBg: "from-blue-500/20 to-cyan-600/30",
      avatarInitials: "QB",
    },
  ];

  const news = [
    {
      id: "featured-1",
      category: "DINH DƯỠNG",
      readTime: "8 phút đọc",
      title: "Top 5 thực phẩm giúp phục hồi cơ bắp thần tốc",
      author: "Coach Minh Tú",
      authorAvatar: "MT",
      avatarBg: "from-emerald-500 to-teal-500",
      categoryColor: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
      date: "Hôm nay",
      content: [
        "Dinh dưỡng sau tập đóng vai trò quyết định đến 70% kết quả tăng cơ giảm mỡ của bạn. Khi tập luyện nặng, các sợi cơ sẽ bị rách siêu vi (micro-tears) và lượng glycogen tích trữ cạn kiệt.",
        "Dưới đây là 5 thực phẩm vàng giúp bù đắp năng lượng và tái tạo tế bào cơ bắp nhanh nhất:",
        "1. Whey Protein: Cung cấp nguồn amino acid tinh khiết hấp thu siêu nhanh, kích hoạt quá trình tổng hợp protein (muscle protein synthesis) tức thì.",
        "2. Chuối tiêu chín: Chứa carbohydrate hấp thu nhanh giúp nạp lại lượng Glycogen thiếu hụt, đồng thời bổ sung Kali phòng ngừa co thắt và chuột rút cơ.",
        "3. Trứng gà toàn phần: Lòng đỏ trứng giàu cholesterol tốt, Vitamin D và chất béo bão hòa giúp thúc đẩy tổng hợp hormone testosterone tự nhiên cực kỳ có lợi cho cơ bắp.",
        "4. Ức gà kết hợp Khoai lang: Sự kết hợp kinh điển của giới thể hình giữa carbohydrate phức hợp hấp thu chậm và nguồn protein nạc dồi dào.",
        "5. Quả việt quất: Chứa hàm lượng chất chống oxy hóa anthocyanin cực cao giúp giảm mức độ viêm nhiễm, giảm các cơn đau nhức cơ sau tập (DOMS) hiệu quả."
      ]
    },
    {
      id: "art-1",
      category: "TẬP LUYỆN",
      readTime: "12 phút đọc",
      title: "Lịch tập Push-Pull-Leg cho người bận rộn",
      author: "PT. Hoàng Nam",
      authorAvatar: "HN",
      avatarBg: "from-blue-500 to-indigo-500",
      categoryColor: "text-cyan-400 border-cyan-500/20 bg-cyan-500/5",
      date: "12 Th05",
      content: [
        "Lịch tập PPL (Đẩy - Kéo - Chân) là phương án phân chia nhóm cơ tối ưu nhất để cân bằng khả năng phục hồi giữa các nhóm cơ đối kháng.",
        "Lịch tập dưới đây được rút gọn chỉ còn 3 buổi/tuần, mỗi buổi kéo dài từ 45-60 phút lý tưởng cho người đi làm bận rộn:",
        "• Buổi 1 (Push - Đẩy): Tập trung các nhóm cơ Ngực, Vai và Tay sau. Bài tập chủ đạo: Bench Press, Overhead Press, Dumbbell Tricep Extension.",
        "• Buổi 2 (Pull - Kéo): Tập trung các nhóm cơ Lưng, Xô và Tay trước. Bài tập chủ đạo: Lat Pulldown, Barbell Row, Bicep Hammer Curl.",
        "• Buổi 3 (Legs - Chân/Mông): Tập trung Đùi trước, Đùi sau và Bắp chân. Bài tập chủ đạo: Barbell Back Squat, Romanian Deadlift, Standing Calf Raise.",
        "Lưu ý: Hãy ưu tiên chất lượng bài tập (Intensity) thay vì thể tích bài tập (Volume) để đạt hiệu quả kích thích cơ bắp tối ưu trong thời gian ngắn."
      ]
    },
    {
      id: "art-3",
      category: "DINH DƯỠNG",
      readTime: "5 phút đọc",
      title: "Sự thật về Whey Protein và Creatine",
      author: "PT. Quốc Bảo",
      authorAvatar: "QB",
      avatarBg: "from-emerald-500 to-teal-500",
      categoryColor: "text-emerald-400 border-emerald-500/20 bg-emerald-500/5",
      date: "08 Th05",
      content: [
        "Rất nhiều bạn mới gia nhập bộ môn thể hình thường thần thánh hóa whey protein hoặc ngược lại, lo sợ các tác dụng phụ của creatine. Dưới đây là góc nhìn khoa học thực tế:",
        "1. Whey Protein không phải là thuốc tăng cơ thần kỳ: Whey bản chất chỉ là đạm sữa tách béo, giúp bạn bổ sung đạm nhanh và tiện lợi. Nó không có khả năng thay thế đạm tự nhiên từ thịt, cá, trứng.",
        "2. Creatine giúp tăng sức mạnh bộc phát: Creatine tăng tích trữ phân tử năng lượng ATP giúp cơ bắp có thêm lực bộc phát trong các hiệp tập nặng. Nó vô hại nếu bạn uống đủ nước mỗi ngày (khoảng 3 lít).",
        "3. Sử dụng đúng liều lượng không gây hại thận: Ở những người có chức năng gan thận bình thường, việc nạp 2-3 scoop whey và 5g creatine hàng ngày hoàn toàn không ảnh hưởng tiêu cực đến sức khỏe."
      ]
    }
  ];

  return (
    <div className="space-y-8 animate-fade-in text-zinc-300">
      
      {/* Top section: Check-in QR & Branch list */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: CHECK-IN ID CARD */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col justify-between items-center text-center space-y-4 bg-[#0d1527] border border-[#1a2438] relative overflow-hidden">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none select-none">
            <Zap className="w-32 h-32 fill-emerald-500 stroke-none" />
          </div>
          
          <div className="w-full flex justify-between items-center text-zinc-550 text-[10px] font-extrabold uppercase tracking-widest px-2">
            <span className="flex items-center gap-1"><Smartphone className="w-3 h-3 text-zinc-500" /> Check-in ID</span>
            <Wifi className="w-3.5 h-3.5 text-zinc-500" />
          </div>

          <div className="my-auto py-2">
            <MockQRCode />
          </div>

          <div className="space-y-1">
            <h3 className="text-xl font-black text-white tracking-widest font-mono">D0492-9182</h3>
            <p className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider">Quét mã tại quầy lễ tân để bắt đầu</p>
          </div>
        </div>

        {/* Right Columns: BRANCH SYSTEM LIST */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 flex flex-col justify-between space-y-4 bg-[#0d1527] border border-[#1a2438]">
          <div className="flex justify-between items-center border-b border-zinc-800/40 pb-4">
            <h3 className="font-extrabold text-base text-white tracking-wide uppercase">Hệ thống phòng tập</h3>
            <div className="flex gap-1.5 p-1 bg-zinc-950/60 border border-zinc-850 rounded-lg text-[10px] font-bold">
              <button className="px-2.5 py-1 text-zinc-400 hover:text-zinc-200 rounded-md transition-colors">Xem bản đồ</button>
              <button className="px-2.5 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-md">Danh sách</button>
            </div>
          </div>

          <div className="space-y-4 divide-y divide-zinc-850/50">
            {branches.map((branch, index) => (
              <div key={index} className={`flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 ${index !== 0 ? "pt-4" : ""}`}>
                <div className="flex gap-3 items-start">
                  <div className="p-2 rounded-xl bg-zinc-900/60 border border-zinc-800/40 text-emerald-500 shrink-0">
                    <MapPin className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-sm text-zinc-200">{branch.name}</h4>
                    <p className="text-xs text-zinc-450 dark:text-zinc-550 mt-0.5">{branch.address}</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0 sm:self-center">
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                    branch.isOpen 
                      ? "bg-emerald-500/5 text-emerald-400 border-emerald-500/20" 
                      : "bg-amber-500/5 text-amber-400 border-amber-500/20"
                  }`}>
                    <Zap className="w-2.5 h-2.5 fill-current" /> {branch.status}
                  </span>
                  <span className="text-xs font-black text-zinc-400 font-mono tracking-tight">{branch.distance}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>

      {/* Bottom section: PT grid list & Knowledge widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: MEET THE PTS (2/3 width) */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-6 bg-[#0d1527] border border-[#1a2438]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800/40 pb-4 gap-3">
            <h3 className="font-extrabold text-base text-white tracking-wide uppercase">Gặp gỡ Huấn luyện viên</h3>
            <div className="flex items-center gap-4 text-[10px] font-extrabold">
              <span className="text-zinc-500 uppercase tracking-widest">Chuyên môn: All</span>
              <button className="text-emerald-400 border-b-2 border-emerald-500 pb-1 uppercase tracking-widest">Tất cả</button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {coaches.map((coach, index) => (
              <div key={index} className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#070b13] hover:border-emerald-500/30 transition-all duration-300 p-4 space-y-4">
                
                {/* Image Placeholder with Rating */}
                <div className="relative h-36 rounded-xl overflow-hidden bg-gradient-to-tr from-[#0e1628] to-[#172545] flex items-center justify-center border border-zinc-800/30">
                  <div className={`w-16 h-16 rounded-full bg-gradient-to-tr ${coach.avatarBg} flex items-center justify-center text-white text-xl font-black shadow-md`}>
                    {coach.avatarInitials}
                  </div>
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/60 backdrop-blur-md rounded-full text-[10px] font-black text-amber-400 flex items-center gap-1 border border-zinc-800/50">
                    <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" /> {coach.rating} ({coach.reviews})
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-zinc-100 group-hover:text-emerald-400 transition-colors">{coach.name}</h4>
                  <p className="text-[10px] text-emerald-500 font-extrabold uppercase tracking-wider">{coach.role}</p>
                  <p className="text-xs text-zinc-550 mt-1">{coach.exp}</p>
                </div>

                {/* Calendar Button */}
                <button className="absolute bottom-4 right-4 p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 hover:bg-emerald-500 hover:text-white transition-all shadow-md">
                  <Calendar className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: KNOWLEDGE & NEWSLETTER (1/3 width) */}
        <div className="space-y-6">
          
          {/* KIẾN THỨC MỚI CARD */}
          <div className="glass-panel p-6 rounded-2xl space-y-4 bg-[#0d1527] border border-[#1a2438]">
            <div className="flex justify-between items-center border-b border-zinc-800/40 pb-3">
              <h3 className="font-extrabold text-xs text-white tracking-widest uppercase">Kiến thức mới</h3>
              <Link href="/kien-thuc" className="text-[10px] font-bold text-zinc-400 hover:text-white transition-colors flex items-center uppercase tracking-widest gap-0.5">
                Xem thêm <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-3">
              {news.map((item, index) => (
                <Link 
                  key={index} 
                  href={`/kien-thuc/${item.slug}`}
                  className="block group p-3 rounded-xl border border-zinc-800 bg-[#070b13] hover:border-zinc-700 hover:bg-zinc-950/40 transition-all cursor-pointer"
                >
                  <div className="flex items-center gap-2 text-[9px] font-extrabold">
                    <span className="text-emerald-400 tracking-wider uppercase">{item.category}</span>
                    <span className="text-zinc-550 dark:text-zinc-500">{item.readTime}</span>
                  </div>
                  <h4 className="font-bold text-xs text-zinc-200 mt-1.5 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-relaxed">
                    {item.title}
                  </h4>
                </Link>
              ))}
            </div>
          </div>

          {/* NEWSLETTER SUBSCRIBE CARD */}
          <div className="glass-panel p-6 rounded-2xl bg-[#0d1527] border border-[#1a2438] space-y-3 shadow-md relative overflow-hidden">
            <div>
              <h3 className="font-black text-sm text-white tracking-wide">OmniGym Newsletter</h3>
              <p className="text-[11px] text-zinc-450 mt-1 leading-relaxed">Nhận thực đơn dinh dưỡng và bí quyết luyện tập từ chuyên gia hàng tuần.</p>
            </div>
            
            <form onSubmit={(e) => e.preventDefault()} className="relative flex items-center mt-2">
              <input
                type="email"
                required
                placeholder="Email của bạn..."
                className="w-full pl-4 pr-12 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
              />
              <button 
                type="submit" 
                className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/20 transition-all"
              >
                <Send className="w-3 h-3" />
              </button>
            </form>
          </div>

        </div>

      </div>

    </div>
  );
}
