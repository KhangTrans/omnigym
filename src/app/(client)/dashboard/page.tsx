"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { latestArticles } from "../kien-thuc/articlesData";
import {
  Zap,
  Calendar,
  MapPin,
  Star,
  Clock,
  ChevronRight,
  Phone,
  Mail,
  Sparkles,
  Send,
  Dumbbell,
  Flame,
  HeartPulse,
  Lock,
  Car,
  Coffee,
  Wifi,
  Users,
  Building2,
} from "lucide-react";
import CheckInQrCard from "@/components/customer/CheckInQrCard";
import { useAuth } from "@/app/AuthProvider";

export default function ClientDashboardPage() {
  const router = useRouter();
  const { isSignedIn, user } = useAuth();
  const [gymData, setGymData] = useState<any>(null);
  const [loadingGym, setLoadingGym] = useState(true);

  // Lấy dữ liệu thông tin phòng gym động từ API / Database
  useEffect(() => {
    const fetchGym = async () => {
      try {
        const res = await fetch("/api/gym-info");
        if (res.ok) {
          const json = await res.json();
          if (json?.data) {
            setGymData(json.data);
          }
        }
      } catch (err) {
        console.warn("Không thể tải thông tin phòng gym:", err);
      } finally {
        setLoadingGym(false);
      }
    };
    fetchGym();
  }, []);

  // Tính toán trạng thái mở cửa thực tế theo thời gian thực
  const isGymOpenNow = () => {
    if (!gymData?.operatingHours) return true;
    const now = new Date();
    const day = now.getDay(); // 0: Chủ nhật, 6: Thứ bảy
    const isWeekend = day === 0 || day === 6;
    const openTimeStr = isWeekend
      ? gymData.operatingHours.weekendOpen || "06:00"
      : gymData.operatingHours.weekdayOpen || "05:30";
    const closeTimeStr = isWeekend
      ? gymData.operatingHours.weekendClose || "21:30"
      : gymData.operatingHours.weekdayClose || "22:00";

    const currentMinutes = now.getHours() * 60 + now.getMinutes();
    const [openH, openM] = openTimeStr.split(":").map(Number);
    const [closeH, closeM] = closeTimeStr.split(":").map(Number);
    const openMinutes = openH * 60 + (openM || 0);
    const closeMinutes = closeH * 60 + (closeM || 0);

    return currentMinutes >= openMinutes && currentMinutes <= closeMinutes;
  };

  const isOpen = isGymOpenNow();

  // Ảnh nền phòng gym: Lấy từ gallery/workoutZones của cơ sở hoặc ảnh chất lượng cao mặc định
  const gymBgImage =
    gymData?.gallery?.[1]?.url ||
    gymData?.gallery?.[0]?.url ||
    gymData?.workoutZones?.[1]?.image ||
    gymData?.workoutZones?.[0]?.image ||
    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=1600&auto=format&fit=crop&q=80";

  // Dữ liệu hiển thị từ API với fallback an toàn
  const gymInfo = {
    name: gymData?.name || "OmniGym Fitness & Yoga Center",
    slogan: gymData?.slogan || "Nâng tầm thể lực - Bứt phá mọi giới hạn",
    address:
      gymData?.address ||
      "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ",
    hotline: gymData?.hotline || "1900 8899",
    phone: gymData?.phone || "0292 388 9988",
    email: gymData?.email || "contact@omnigym.vn",
    status: isOpen ? "Đang mở cửa" : "Đã đóng cửa",
    weekdayHours: `${gymData?.operatingHours?.weekdayOpen || "05:30"} - ${
      gymData?.operatingHours?.weekdayClose || "22:00"
    }`,
    weekendHours: `${gymData?.operatingHours?.weekendOpen || "06:00"} - ${
      gymData?.operatingHours?.weekendClose || "21:30"
    }`,
    rating: gymData?.rating || "4.9",
    totalReviews: gymData?.reviews?.length || 128,
    occupancy: 86,
    maxCapacity: gymData?.capacity || 350,
    totalArea: gymData?.totalArea || "2,500 m²",
  };

  // Lọc tiện ích được kích hoạt từ cơ sở dữ liệu
  const activeAmenities = Array.isArray(gymData?.amenities)
    ? gymData.amenities.filter((a: any) => a.enabled !== false).slice(0, 6)
    : [
        { name: "Khu tạ tự do (Free Weights)", icon: "dumbbell" },
        { name: "Khu Cardio Panoramic", icon: "flame" },
        { name: "Xông hơi Đá muối Himalaya & Khô/Ướt", icon: "flame" },
        { name: "Máy đo chỉ số InBody 770 cao cấp", icon: "heartPulse" },
        { name: "Tủ Locker FaceID & Mã PIN thông minh", icon: "lock" },
        { name: "Bãi đỗ xe ô tô & xe máy miễn phí", icon: "car" },
      ];

  const renderAmenityIcon = (iconName?: string) => {
    switch (iconName) {
      case "dumbbell":
        return <Dumbbell className="w-3 h-3 text-emerald-400" />;
      case "flame":
        return <Flame className="w-3 h-3 text-orange-400" />;
      case "heartPulse":
        return <HeartPulse className="w-3 h-3 text-rose-400" />;
      case "lock":
        return <Lock className="w-3 h-3 text-indigo-400" />;
      case "car":
        return <Car className="w-3 h-3 text-blue-400" />;
      case "coffee":
        return <Coffee className="w-3 h-3 text-amber-400" />;
      case "wifi":
        return <Wifi className="w-3 h-3 text-teal-400" />;
      default:
        return <Sparkles className="w-3 h-3 text-emerald-400" />;
    }
  };

  // Danh sách HLV từ API thực tế hoặc fallback
  const coachesList =
    Array.isArray(gymData?.trainers) && gymData.trainers.length > 0
      ? gymData.trainers.slice(0, 3)
      : [
          {
            name: "Master PT Lê Minh Tú",
            role: "Hypertrophy Tăng Cơ & Sức Mạnh",
            rating: "5.0",
            exp: "9 năm kinh nghiệm",
            avatarUrl:
              "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=600&auto=format&fit=crop&q=80",
          },
          {
            name: "HLV Nguyễn Thảo Linh",
            role: "Yoga Trị Liệu & Phục Hồi Cơ Khớp",
            rating: "5.0",
            exp: "7 năm kinh nghiệm",
            avatarUrl:
              "https://images.unsplash.com/photo-1571019613454-1cb2f99b2d8b?w=600&auto=format&fit=crop&q=80",
          },
          {
            name: "HLV Vũ Khải Hoàn",
            role: "Kickboxing & Thể Lực Cường Độ Cao",
            rating: "4.8",
            exp: "6 năm kinh nghiệm",
            avatarUrl:
              "https://images.unsplash.com/photo-1549476464-37392f717541?w=600&auto=format&fit=crop&q=80",
          },
        ];

  const news = latestArticles.slice(0, 3);

  return (
    <div className="space-y-6 sm:space-y-8 animate-fade-in text-zinc-300 w-full">
      {/* Top section: Check-in QR & Gym Center Info - Responsive Grid */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-stretch w-full">
        {/* Left Column: CHECK-IN QR CARD (Customer) hoặc GUEST WELCOME HERO (Guest) */}
        <div className="w-full xl:col-span-5 2xl:col-span-4 flex">
          {isSignedIn ? (
            <div className="w-full flex flex-col gap-3">
              <CheckInQrCard
                onOpenHistory={() => router.push("/check-in-history")}
              />
              {/* Phím tắt nhanh dành riêng cho Hội viên đã đăng nhập */}
              <div className="grid grid-cols-3 gap-2">
                <Link
                  href="/luyen-tap"
                  className="p-2.5 rounded-xl bg-[#0c1220] border border-[#1a2438] hover:border-emerald-500/40 hover:bg-[#10182b] transition-all text-center flex flex-col items-center justify-center gap-1 group"
                >
                  <Dumbbell className="w-4 h-4 text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white">Lịch tập</span>
                </Link>
                <Link
                  href="/tin-nhan"
                  className="p-2.5 rounded-xl bg-[#0c1220] border border-[#1a2438] hover:border-emerald-500/40 hover:bg-[#10182b] transition-all text-center flex flex-col items-center justify-center gap-1 group"
                >
                  <Send className="w-4 h-4 text-teal-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white">Chat HLV</span>
                </Link>
                <Link
                  href="/lich-su-giao-dich"
                  className="p-2.5 rounded-xl bg-[#0c1220] border border-[#1a2438] hover:border-emerald-500/40 hover:bg-[#10182b] transition-all text-center flex flex-col items-center justify-center gap-1 group"
                >
                  <Sparkles className="w-4 h-4 text-amber-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-bold text-zinc-300 group-hover:text-white">Gói tập</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="w-full rounded-2xl bg-gradient-to-br from-[#0c1424] via-[#080d19] to-[#050811] border border-emerald-500/25 p-5 sm:p-6 shadow-2xl flex flex-col justify-between relative overflow-hidden group">
              {/* Hiệu ứng ánh sáng nền */}
              <div className="absolute top-0 right-0 w-44 h-44 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-teal-500/10 rounded-full blur-2xl pointer-events-none" />

              <div className="relative z-10 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                    Khách vãng lai • Trải nghiệm 5 sao
                  </span>
                  <span className="text-[10px] font-bold text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                    <Star className="w-2.5 h-2.5 fill-amber-400" /> Ưu đãi mới
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-black text-white leading-snug">
                    Bắt Đầu Tập Luyện Cùng OmniGym
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Hệ thống phòng tập 2,500m² chuẩn Olympic với đội ngũ HLV cá nhân 1-1 chuyên nghiệp sẵn sàng đồng hành cùng bạn.
                  </p>
                </div>

                {/* Danh sách quyền lợi hấp dẫn cho Guest */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-start gap-2.5 p-2 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-200">Tập thử 01 buổi miễn phí</p>
                      <p className="text-[10px] text-zinc-400">Trải nghiệm thiết bị & hướng dẫn tư thế cùng HLV</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="w-6 h-6 rounded-lg bg-blue-500/20 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <HeartPulse className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-200">Đo chỉ số InBody 770 miễn phí</p>
                      <p className="text-[10px] text-zinc-400">Phân tích mỡ, cơ xương & tư vấn dinh dưỡng</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2 rounded-xl bg-white/[0.03] border border-white/5">
                    <div className="w-6 h-6 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Flame className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-bold text-zinc-200">Ưu đãi giảm đến 20%</p>
                      <p className="text-[10px] text-zinc-400">Dành cho hội viên mới khi đăng ký gói tập online</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Nút hành động CTA cho Guest */}
              <div className="relative z-10 pt-4 space-y-2 border-t border-white/10 mt-4">
                <Link
                  href="/register"
                  className="w-full py-2.5 bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 hover:from-emerald-600 hover:to-teal-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <span>ĐĂNG KÝ HỘI VIÊN NGAY</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                  <Link
                    href="/goi-tap"
                    className="text-emerald-400 hover:text-emerald-300 font-bold transition-colors"
                  >
                    Xem bảng giá gói tập &rarr;
                  </Link>
                  <Link
                    href="/login"
                    className="text-zinc-400 hover:text-white transition-colors"
                  >
                    Đã có tài khoản? <strong className="text-zinc-200 underline">Đăng nhập</strong>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: GYM CENTER INFO OVERVIEW với Nền Ảnh Gym Sang Trọng */}
        <div className="relative rounded-2xl xl:col-span-7 2xl:col-span-8 overflow-hidden border border-[#1a2438] shadow-2xl flex flex-col justify-between group min-h-[380px]">
          {/* Lớp hình ảnh nền phòng gym sắc nét với hiệu ứng zoom nhẹ khi hover */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <img
              src={gymBgImage}
              alt="OmniGym Facility Background"
              className="w-full h-full object-cover object-center scale-105 group-hover:scale-110 transition-transform duration-700 filter brightness-[0.55] contrast-[1.1]"
            />
            {/* Lớp gradient tối cao cấp bảo vệ độ sắc nét của chữ */}
            <div className="absolute inset-0 bg-gradient-to-t from-[#070b13] via-[#070b13]/85 to-[#070b13]/70 backdrop-blur-[1px]" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#070b13]/95 via-[#070b13]/80 to-emerald-950/30" />
            {/* Đốm sáng xanh ngọc nhẹ */}
            <div className="absolute top-0 right-0 w-80 h-80 bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
          </div>

          {/* Nội dung bên trên lớp nền (z-10) */}
          <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-between space-y-4 sm:space-y-5 h-full">
            {/* Header Thông tin phòng tập */}
            <div className="flex flex-wrap justify-between items-center border-b border-white/10 pb-4 gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <h3 className="font-extrabold text-sm sm:text-base text-white tracking-wide uppercase drop-shadow-sm">
                  Thông tin phòng tập OmniGym
                </h3>
                <span className="px-2 py-0.5 rounded-full text-[9px] font-black uppercase bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  Trực tiếp
                </span>
              </div>
              <Link
                href="/phong-gym"
                className="px-3 py-1.5 bg-emerald-500/15 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-300 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all flex items-center gap-1 shrink-0 backdrop-blur-md"
              >
                <span>Xem chi tiết</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Chi tiết phòng tập */}
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div className="flex gap-3 items-start min-w-0 flex-1">
                  <div className="p-2.5 rounded-2xl bg-[#0a101f]/90 border border-white/10 text-emerald-400 shrink-0 backdrop-blur-md shadow-md">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-extrabold text-base sm:text-lg text-white hover:text-emerald-400 transition-colors truncate drop-shadow-md">
                      {gymInfo.name}
                    </h4>
                    <p className="text-xs text-zinc-300 mt-0.5 line-clamp-2 drop-shadow-sm">
                      {gymInfo.address}
                    </p>
                    <p className="text-[11px] text-emerald-400 font-medium italic mt-0.5 drop-shadow-sm">
                      &ldquo;{gymInfo.slogan}&rdquo;
                    </p>
                  </div>
                </div>

                {/* Badges trạng thái & đánh giá */}
                <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                  <span
                    className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase border backdrop-blur-md shadow-sm ${
                      isOpen
                        ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                        : "bg-amber-500/20 text-amber-300 border-amber-500/40"
                    }`}
                  >
                    <Zap className="w-3 h-3 fill-current" /> {gymInfo.status}
                  </span>
                  <span className="text-xs font-black text-amber-400 flex items-center gap-1 bg-amber-500/20 px-2.5 py-1 rounded-full border border-amber-500/40 backdrop-blur-md shadow-sm">
                    <Star className="w-3 h-3 fill-amber-400 stroke-none" />{" "}
                    {gymInfo.rating}
                  </span>
                </div>
              </div>

              {/* Live stats - 3 cột thông số trực quan với kính mờ cao cấp */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-[#070b13]/85 backdrop-blur-md border border-white/10 rounded-xl space-y-1 hover:border-emerald-500/30 transition-all shadow-md">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-400" /> Giờ mở cửa:
                  </span>
                  <p className="font-mono font-bold text-xs text-white">
                    T2 - T6: {gymInfo.weekdayHours}
                  </p>
                  <p className="font-mono text-[10px] text-zinc-400">
                    T7 - CN: {gymInfo.weekendHours}
                  </p>
                </div>

                <div className="p-3 bg-[#070b13]/85 backdrop-blur-md border border-white/10 rounded-xl space-y-1 hover:border-emerald-500/30 transition-all shadow-md">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <Users className="w-3 h-3 text-emerald-400" /> Sức chứa:
                  </span>
                  <p className="font-mono font-bold text-xs text-emerald-400">
                    {gymInfo.occupancy} / {gymInfo.maxCapacity} người
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Mật độ hiện tại ~24% (Thoáng)
                  </p>
                </div>

                <div className="p-3 bg-[#070b13]/85 backdrop-blur-md border border-white/10 rounded-xl space-y-1 hover:border-emerald-500/30 transition-all shadow-md">
                  <span className="text-[10px] text-zinc-400 font-bold uppercase flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-emerald-400" /> Diện tích sàn:
                  </span>
                  <p className="font-bold text-xs text-white">
                    {gymInfo.totalArea}
                  </p>
                  <p className="text-[10px] text-zinc-400 truncate">
                    Tiêu chuẩn Olympic Gym
                  </p>
                </div>
              </div>

              {/* Thông tin liên hệ nhanh: Hotline & Email */}
              <div className="flex flex-wrap items-center gap-3 pt-1 text-xs text-zinc-300">
                <a
                  href={`tel:${gymInfo.hotline.replace(/\s+/g, "")}`}
                  className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors drop-shadow-sm"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Hotline: <strong className="text-white">{gymInfo.hotline}</strong></span>
                </a>
                <span className="text-zinc-600 hidden sm:inline">•</span>
                <a
                  href={`mailto:${gymInfo.email}`}
                  className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors truncate drop-shadow-sm"
                >
                  <Mail className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="truncate">{gymInfo.email}</span>
                </a>
              </div>
            </div>

            {/* Danh mục tiện ích thực tế từ cơ sở dữ liệu */}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block drop-shadow-sm">
                Tiện ích nổi bật tại cơ sở:
              </span>
              <div className="flex flex-wrap gap-2">
                {activeAmenities.map((item: any, idx: number) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 bg-[#070b13]/85 backdrop-blur-md border border-white/10 rounded-lg text-[10px] text-zinc-200 flex items-center gap-1.5 hover:border-emerald-500/40 transition-colors shadow-sm"
                  >
                    {renderAmenityIcon(item.icon)}
                    <span>{item.name}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom section: PT grid list & Knowledge widgets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: MEET THE PTS (2/3 width) */}
        <div className="glass-panel p-5 sm:p-6 rounded-2xl lg:col-span-2 space-y-6 bg-[#0d1527] border border-[#1a2438]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-zinc-800/40 pb-4 gap-3">
            <div>
              <h3 className="font-extrabold text-base text-white tracking-wide uppercase">
                Gặp gỡ Huấn luyện viên
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Đội ngũ HLV có chứng chỉ quốc tế sẵn sàng đồng hành cùng bạn
              </p>
            </div>
            <Link
              href="/huan-luyen-vien"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition self-start sm:self-center"
            >
              <span>Xem tất cả HLV</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {coachesList.map((coach: any, index: number) => (
              <div
                key={coach.id || index}
                className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#070b13] hover:border-emerald-500/30 transition-all duration-300 p-4 space-y-3.5 flex flex-col justify-between"
              >
                {/* Ảnh HLV */}
                <div className="relative h-40 rounded-xl overflow-hidden bg-[#0e1628] flex items-center justify-center border border-zinc-800/30">
                  {coach.avatarUrl ? (
                    <img
                      src={coach.avatarUrl}
                      alt={coach.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-500/20 to-teal-600/30 flex items-center justify-center text-white text-xl font-black">
                      {coach.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute top-2.5 left-2.5 px-2 py-0.5 bg-black/70 backdrop-blur-md rounded-full text-[10px] font-black text-amber-400 flex items-center gap-1 border border-zinc-800/50">
                    <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" />{" "}
                    {coach.rating || "5.0"}
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-zinc-100 group-hover:text-emerald-400 transition-colors truncate">
                    {coach.name}
                  </h4>
                  <p className="text-[10px] text-emerald-400 font-extrabold uppercase tracking-wider line-clamp-1">
                    {coach.role || coach.specs?.[0] || "Huấn Luyện Viên"}
                  </p>
                  <p className="text-xs text-zinc-400 mt-1">{coach.exp || "Chuyên gia thể hình"}</p>
                </div>

                {/* Nút xem lịch / hồ sơ */}
                <Link
                  href={`/huan-luyen-vien/${coach.id || ""}`}
                  className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500 hover:text-zinc-950 text-emerald-400 border border-emerald-500/20 rounded-xl text-xs font-bold transition-all text-center flex items-center justify-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5" />
                  <span>Xem hồ sơ</span>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: KNOWLEDGE & NEWSLETTER (1/3 width) */}
        <div className="space-y-6">
          {/* KIẾN THỨC MỚI CARD */}
          <div className="glass-panel p-5 sm:p-6 rounded-2xl space-y-4 bg-[#0d1527] border border-[#1a2438]">
            <div className="flex justify-between items-center border-b border-zinc-800/40 pb-3">
              <h3 className="font-extrabold text-xs text-white tracking-widest uppercase">
                Kiến thức mới
              </h3>
              <Link
                href="/kien-thuc"
                className="text-[10px] font-bold text-zinc-400 hover:text-white transition-colors flex items-center uppercase tracking-widest gap-0.5"
              >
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
                    <span className="text-emerald-400 tracking-wider uppercase">
                      {item.category}
                    </span>
                    <span className="text-zinc-500">{item.readTime}</span>
                  </div>
                  <h4 className="font-bold text-xs text-zinc-200 mt-1.5 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-relaxed">
                    {item.title}
                  </h4>
                </Link>
              ))}
            </div>
          </div>

          {/* NEWSLETTER SUBSCRIBE CARD */}
          <div className="glass-panel p-5 sm:p-6 rounded-2xl bg-[#0d1527] border border-[#1a2438] space-y-3 shadow-md relative overflow-hidden">
            <div>
              <h3 className="font-black text-sm text-white tracking-wide">
                OmniGym Newsletter
              </h3>
              <p className="text-[11px] text-zinc-400 mt-1 leading-relaxed">
                Nhận thực đơn dinh dưỡng và bí quyết luyện tập từ chuyên gia hàng
                tuần.
              </p>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center mt-2"
            >
              <input
                type="email"
                required
                placeholder="Email của bạn..."
                className="w-full pl-4 pr-12 py-2 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1.5 top-1.5 bottom-1.5 px-3 bg-emerald-500 hover:bg-emerald-600 text-white rounded-lg flex items-center justify-center shadow-md shadow-emerald-500/20 transition-all cursor-pointer"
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
