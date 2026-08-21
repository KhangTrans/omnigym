"use client";

import React, { useState } from "react";
import Link from "next/link";
import { 
  Sparkles, 
  Check, 
  Zap, 
  Flame, 
  ShoppingBag, 
  ChevronRight, 
  Star, 
  Heart, 
  ArrowRight,
  TrendingUp,
  UserCheck
} from "lucide-react";

export default function GymStorePage() {
  const [activeTab, setActiveTab] = useState("all");

  const gymPackages = [
    {
      id: "gym-silver",
      name: "Gói Hội viên Bạc (Silver)",
      price: "399.000",
      period: "tháng",
      popular: false,
      desc: "Lựa chọn tiết kiệm cho nhu cầu rèn luyện cơ bản hàng ngày.",
      benefits: [
        "Tập luyện tại cơ sở đã đăng ký",
        "Đầy đủ trang thiết bị gym tiêu chuẩn",
        "Tủ đồ cá nhân an toàn",
        "1 buổi Hướng dẫn cùng PT ban đầu"
      ]
    },
    {
      id: "gym-gold",
      name: "Gói Hội viên Vàng (Gold)",
      price: "699.000",
      period: "tháng",
      popular: false,
      desc: "Trải nghiệm tập luyện không giới hạn tiện ích và dịch vụ xông hơi.",
      benefits: [
        "Tập luyện tại mọi chi nhánh hệ thống",
        "Truy cập phòng tắm, phòng xông hơi đá muối",
        "Khăn tập và nước uống detox miễn phí",
        "Đo chỉ số InBody định kỳ hàng tháng"
      ]
    },
    {
      id: "gym-platinum",
      name: "Gói Bạch kim (Platinum)",
      price: "1.199.000",
      period: "tháng",
      popular: true,
      badge: "MUA NHIỀU NHẤT",
      desc: "Đặc quyền VIP tối thượng giúp tối ưu hóa kết quả tập luyện toàn diện.",
      benefits: [
        "Mọi đặc quyền của gói Vàng",
        "Tặng 5 buổi tập PT 1-kèm-1 mỗi tháng",
        "Lối đi VIP check-in không chờ đợi",
        "1 thẻ mời người thân đi kèm miễn phí",
        "Truy cập bể bơi bốn mùa nước ấm"
      ]
    }
  ];

  const ptPackages = [
    {
      id: "pt-trial",
      name: "Gói PT Trải Nghiệm",
      price: "299.000",
      period: "3 buổi",
      popular: false,
      desc: "Khởi động và làm quen với phương pháp tập luyện bài bản cùng huấn luyện viên.",
      benefits: [
        "Thiết lập mục tiêu hình thể chi tiết",
        "3 buổi tập kèm trực tiếp chỉnh tư thế",
        "Lập kế hoạch dinh dưỡng cơ bản"
      ]
    },
    {
      id: "pt-basic",
      name: "Gói PT Cơ Bản (12 buổi)",
      price: "2.400.000",
      period: "khóa",
      popular: false,
      desc: "Khóa tập 1 tháng giúp định hình thói quen và kỹ thuật tập luyện chuẩn xác.",
      benefits: [
        "Giáo án thiết kế riêng theo thể trạng",
        "12 buổi tập kèm 1-1 chuyên sâu",
        "Theo dõi và điều chỉnh calo hàng ngày",
        "Cam kết tiến độ thay đổi ban đầu"
      ]
    },
    {
      id: "pt-elite",
      name: "Gói PT Chuyên Sâu (36 buổi)",
      price: "6.480.000",
      period: "khóa",
      popular: true,
      badge: "MUA NHIỀU NHẤT",
      desc: "Khóa huấn luyện toàn diện 3 tháng lột xác vóc dáng hoàn hảo.",
      benefits: [
        "Giáo án nâng cấp liên tục hàng tuần",
        "36 buổi tập kèm 1-1 không giới hạn giờ",
        "Tư vấn thực đơn dinh dưỡng chuẩn y khoa",
        "Hỗ trợ online 24/7 giải đáp thắc mắc",
        "Cam kết hoàn tiền nếu không đạt kết quả"
      ]
    }
  ];

  const experts = [
    {
      name: "Tuấn Anh Lê",
      role: "CERTIFIED NASM-CPT",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
      verified: true
    },
    {
      name: "Thanh Hằng",
      role: "ACE SPECIALIST",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1548690312-e3b507d8c110?w=150&auto=format&fit=crop&q=80",
      verified: true
    },
    {
      name: "Minh Tú",
      role: "IFBB MASTER PT",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
      verified: true
    },
    {
      name: "Lan Anh",
      role: "WELLNESS YOGA PT",
      rating: 5,
      avatar: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
      verified: false
    }
  ];

  return (
    <div className="space-y-10 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-16">
      
      {/* Banner */}
      <div className="relative rounded-3xl overflow-hidden bg-gradient-to-r from-emerald-500/10 via-[#0d1527] to-[#070b13] border border-[#1a2438] p-8 md:p-12 flex flex-col md:flex-row justify-between items-center gap-8 shadow-2xl">
        <div className="space-y-4 max-w-lg text-center md:text-left">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-full text-xs font-black uppercase tracking-wider">
            <ShoppingBag className="w-3.5 h-3.5" /> OMNIGYM STORE
          </div>
          <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight leading-tight">
            Nâng tầm vóc dáng cùng <br className="hidden md:inline" />
            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">Đặc quyền hội viên cao cấp</span>
          </h1>
          <p className="text-xs text-zinc-400 leading-relaxed">
            Đăng ký gói tập linh hoạt, huấn luyện viên cá nhân 1-kèm-1 chất lượng cao giúp bạn bứt phá giới hạn nhanh chóng.
          </p>
        </div>
        <div className="relative w-44 h-44 md:w-52 md:h-52 bg-gradient-to-tr from-emerald-500/20 to-teal-500/10 rounded-full flex items-center justify-center border border-[#1a2438] shadow-inner shrink-0">
          <Sparkles className="absolute w-6 h-6 text-emerald-400 top-4 right-4 animate-pulse" />
          <Flame className="w-20 h-20 text-emerald-400 fill-emerald-500/10" />
        </div>
      </div>

      {/* HORIZONTAL CAROUSEL OF TRAINING EXPERTS (HLV) */}
      <div className="space-y-4">
        <div className="flex justify-between items-center px-1">
          <div>
            <h2 className="text-lg font-black text-white flex items-center gap-2">
              Chuyên gia đào tạo (PT)
            </h2>
            <p className="text-[11px] text-zinc-500">Đồng hành cùng học viên đạt mục tiêu hình thể hoàn mỹ</p>
          </div>
          <Link 
            href="/huan-luyen-vien" 
            className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-0.5"
          >
            <span>Xem tất cả</span>
            <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {/* Scroll View Carousel */}
        <div className="flex gap-4 overflow-x-auto pb-4 pt-1 snap-x scrollbar-thin scrollbar-thumb-zinc-800">
          {experts.map((exp, idx) => (
            <div 
              key={idx} 
              className="w-48 bg-[#0d1527] border border-[#1a2438] hover:border-emerald-500/25 rounded-2xl p-4 flex flex-col items-center justify-between space-y-4 snap-start shrink-0 transition-all duration-300 shadow-md group"
            >
              <div className="relative">
                <img 
                  src={exp.avatar} 
                  alt={exp.name} 
                  className="w-20 h-20 rounded-2xl object-cover ring-4 ring-emerald-500/15 group-hover:ring-emerald-500/30 transition-all duration-300"
                />
                {exp.verified && (
                  <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-emerald-500 border-2 border-[#0d1527] flex items-center justify-center shadow-sm">
                    <Check className="w-3 h-3 text-zinc-950 stroke-[3px]" />
                  </span>
                )}
              </div>

              <div className="text-center space-y-1">
                <h4 className="font-extrabold text-xs text-white truncate max-w-[140px]">{exp.name}</h4>
                <p className="text-[9px] text-emerald-400 font-extrabold tracking-wider uppercase truncate max-w-[140px]">
                  {exp.role}
                </p>
                <div className="flex justify-center text-amber-400 pt-0.5">
                  {[...Array(exp.rating)].map((_, i) => (
                    <Star key={i} className="w-2.5 h-2.5 fill-amber-400 stroke-none" />
                  ))}
                </div>
              </div>

              <Link 
                href="/huan-luyen-vien" 
                className="w-full py-1.5 bg-[#070b13] border border-[#1a2438] hover:border-emerald-500/20 text-[10px] font-bold text-zinc-300 hover:text-white rounded-lg text-center transition-all"
              >
                Xem Profile
              </Link>
            </div>
          ))}
        </div>
      </div>

      {/* FILTER BUTTONS */}
      <div className="flex justify-center gap-2 border-b border-zinc-800/40 pb-5">
        <button 
          onClick={() => setActiveTab("all")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border uppercase tracking-wider ${
            activeTab === "all"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Tất cả gói tập
        </button>
        <button 
          onClick={() => setActiveTab("gym")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border uppercase tracking-wider ${
            activeTab === "gym"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Gói hội viên Gym
        </button>
        <button 
          onClick={() => setActiveTab("pt")}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border uppercase tracking-wider ${
            activeTab === "pt"
              ? "bg-emerald-500 text-zinc-950 border-emerald-500"
              : "bg-[#0d1527] text-zinc-450 border-[#1a2438] hover:text-zinc-200"
          }`}
        >
          Gói luyện PT
        </button>
      </div>

      {/* 1. MEMBERSHIP PACKAGES SECTION */}
      {(activeTab === "all" || activeTab === "gym") && (
        <div className="space-y-6">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-emerald-400" />
              Gói Hội viên Gym
            </h2>
            <p className="text-xs text-zinc-500 mt-1">Truy cập tập luyện linh hoạt theo nhu cầu của bạn</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {gymPackages.map((pkg) => (
              <div 
                key={pkg.id}
                className={`relative rounded-2xl border p-6 flex flex-col justify-between space-y-6 transition-all duration-300 shadow-xl ${
                  pkg.popular 
                    ? "bg-gradient-to-b from-[#0d1527] via-[#090f1d] to-[#070b13] border-emerald-500/40 ring-1 ring-emerald-500/20" 
                    : "bg-[#0d1527] border-[#1a2438] hover:border-zinc-800"
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-500 text-zinc-950 text-[10px] font-black uppercase rounded-full shadow-lg shadow-emerald-500/20 tracking-wider">
                    {pkg.badge}
                  </span>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-black text-white">{pkg.name}</h3>
                    <p className="text-xs text-zinc-500 mt-1">{pkg.desc}</p>
                  </div>

                  <div className="flex items-baseline gap-1.5 font-mono">
                    <span className="text-3xl font-black text-white">{pkg.price}</span>
                    <span className="text-xs font-bold text-zinc-550">VNĐ / {pkg.period}</span>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {pkg.benefits.map((benefit, key) => (
                      <div key={key} className="flex items-start gap-2 text-xs text-zinc-400">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button className={`w-full py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  pkg.popular 
                    ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950" 
                    : "bg-[#070b13] border border-[#1a2438] hover:border-[#2b3c5c] text-zinc-200 hover:text-white"
                }`}>
                  <span>Đăng ký mua ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. PT PACKAGES SECTION */}
      {(activeTab === "all" || activeTab === "pt") && (
        <div className="space-y-6 pt-6">
          <div>
            <h2 className="text-xl font-black text-white flex items-center gap-2">
              <UserCheck className="w-5 h-5 text-emerald-400" />
              Gói tập huấn luyện viên PT
            </h2>
            <p className="text-xs text-zinc-500 mt-1">Giáo án kèm cặp chuyên biệt giúp tối đa hóa kết quả tập luyện</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {ptPackages.map((pkg) => (
              <div 
                key={pkg.id}
                className={`relative rounded-2xl border p-6 flex flex-col justify-between space-y-6 transition-all duration-300 shadow-xl ${
                  pkg.popular 
                    ? "bg-gradient-to-b from-[#0d1527] via-[#090f1d] to-[#070b13] border-emerald-500/40 ring-1 ring-emerald-500/20" 
                    : "bg-[#0d1527] border-[#1a2438] hover:border-zinc-800"
                }`}
              >
                {pkg.popular && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 bg-emerald-500 text-zinc-950 text-[10px] font-black uppercase rounded-full shadow-lg shadow-emerald-500/20 tracking-wider">
                    {pkg.badge}
                  </span>
                )}

                <div className="space-y-4">
                  <div>
                    <h3 className="text-base font-black text-white">{pkg.name}</h3>
                    <p className="text-xs text-zinc-500 mt-1">{pkg.desc}</p>
                  </div>

                  <div className="flex items-baseline gap-1.5 font-mono">
                    <span className="text-3xl font-black text-white">{pkg.price}</span>
                    <span className="text-xs font-bold text-zinc-550">VNĐ / {pkg.period}</span>
                  </div>

                  <div className="space-y-2.5 pt-2">
                    {pkg.benefits.map((benefit, key) => (
                      <div key={key} className="flex items-start gap-2 text-xs text-zinc-400">
                        <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{benefit}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <button className={`w-full py-2.5 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 ${
                  pkg.popular 
                    ? "bg-emerald-500 hover:bg-emerald-600 text-zinc-950" 
                    : "bg-[#070b13] border border-[#1a2438] hover:border-[#2b3c5c] text-zinc-200 hover:text-white"
                }`}>
                  <span>Đăng ký mua ngay</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
}
