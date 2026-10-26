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
                  className="p-2.5 rounded-lg bg-[#12151b] border border-[#1f232b] hover:border-[#2e3440] hover:bg-[#171b22] transition-colors text-center flex flex-col items-center justify-center gap-1.5 group"
                >
                  <Dumbbell className="w-4 h-4 text-emerald-400 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-medium text-zinc-300 group-hover:text-white">Lịch tập</span>
                </Link>
                <Link
                  href="/tin-nhan"
                  className="p-2.5 rounded-lg bg-[#12151b] border border-[#1f232b] hover:border-[#2e3440] hover:bg-[#171b22] transition-colors text-center flex flex-col items-center justify-center gap-1.5 group"
                >
                  <Send className="w-4 h-4 text-teal-400 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-medium text-zinc-300 group-hover:text-white">Chat HLV</span>
                </Link>
                <Link
                  href="/lich-su-giao-dich"
                  className="p-2.5 rounded-lg bg-[#12151b] border border-[#1f232b] hover:border-[#2e3440] hover:bg-[#171b22] transition-colors text-center flex flex-col items-center justify-center gap-1.5 group"
                >
                  <Sparkles className="w-4 h-4 text-amber-400 group-hover:scale-105 transition-transform" />
                  <span className="text-xs font-medium text-zinc-300 group-hover:text-white">Gói tập</span>
                </Link>
              </div>
            </div>
          ) : (
            <div className="w-full rounded-xl bg-[#12151b] border border-[#1f232b] p-5 sm:p-6 flex flex-col justify-between relative">
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="px-2.5 py-0.5 rounded text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    Hội viên mới
                  </span>
                  <span className="text-[11px] font-medium text-amber-400 flex items-center gap-1 bg-amber-500/10 px-2 py-0.5 rounded border border-amber-500/20">
                    <Star className="w-3 h-3 fill-amber-400" /> Ưu đãi
                  </span>
                </div>

                <div className="space-y-1.5">
                  <h3 className="text-base sm:text-lg font-semibold text-white leading-snug">
                    Trải nghiệm luyện tập tại OmniGym
                  </h3>
                  <p className="text-xs text-zinc-400 leading-relaxed">
                    Không gian thể hình 2.500m² với trang thiết bị chuẩn quốc tế và đội ngũ huấn luyện viên 1-1 chuyên sâu.
                  </p>
                </div>

                {/* Danh sách quyền lợi cho Guest */}
                <div className="space-y-2 pt-1">
                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#171b22] border border-[#232833]">
                    <div className="w-6 h-6 rounded-md bg-emerald-500/15 text-emerald-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Sparkles className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">Tập thử 01 buổi miễn phí</p>
                      <p className="text-[11px] text-zinc-400">Trải nghiệm không gian & tư vấn tư thế cùng HLV</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#171b22] border border-[#232833]">
                    <div className="w-6 h-6 rounded-md bg-blue-500/15 text-blue-400 flex items-center justify-center shrink-0 mt-0.5">
                      <HeartPulse className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">Đo chỉ số InBody 770 miễn phí</p>
                      <p className="text-[11px] text-zinc-400">Phân tích mỡ, cơ xương & tư vấn mục tiêu</p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5 p-2.5 rounded-lg bg-[#171b22] border border-[#232833]">
                    <div className="w-6 h-6 rounded-md bg-amber-500/15 text-amber-400 flex items-center justify-center shrink-0 mt-0.5">
                      <Flame className="w-3.5 h-3.5" />
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-zinc-200">Ưu đãi giảm đến 20%</p>
                      <p className="text-[11px] text-zinc-400">Dành cho học viên mới khi đăng ký trực tuyến</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Nút hành động CTA cho Guest */}
              <div className="pt-4 space-y-2.5 border-t border-[#1f232b] mt-4">
                <Link
                  href="/register"
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-all flex items-center justify-center gap-1.5 cursor-pointer active:scale-[0.98]"
                >
                  <span>Đăng ký hội viên ngay</span>
                  <ChevronRight className="w-4 h-4" />
                </Link>

                <div className="flex items-center justify-between gap-2 pt-1 text-[11px]">
                  <Link
                    href="/goi-tap"
                    className="text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
                  >
                    Xem bảng giá gói tập
                  </Link>
                  <Link
                    href="/login"
                    className="text-zinc-400 hover:text-white transition-colors"
                  >
                    Đã có tài khoản? <span className="text-zinc-200 underline">Đăng nhập</span>
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Column: GYM CENTER INFO OVERVIEW */}
        <div className="relative rounded-xl xl:col-span-7 2xl:col-span-8 overflow-hidden border border-[#1f232b] bg-[#12151b] flex flex-col justify-between min-h-[380px]">
          {/* Lớp hình ảnh nền phòng gym với lớp phủ tối dịu mắt */}
          <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
            <img
              src={gymBgImage}
              alt="OmniGym Facility Background"
              className="w-full h-full object-cover object-center filter brightness-[0.4] contrast-[1.05]"
            />
            <div className="absolute inset-0 bg-[#0b0d11]/80" />
          </div>

          {/* Nội dung bên trên lớp nền (z-10) */}
          <div className="relative z-10 p-5 sm:p-6 flex flex-col justify-between space-y-4 sm:space-y-5 h-full">
            {/* Header Thông tin phòng tập */}
            <div className="flex flex-wrap justify-between items-center border-b border-[#232833] pb-4 gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-emerald-400" />
                <h3 className="font-semibold text-sm sm:text-base text-white">
                  Cơ sở tập luyện OmniGym
                </h3>
              </div>
              <Link
                href="/phong-gym"
                className="px-3 py-1.5 bg-[#171b22] hover:bg-[#202530] text-zinc-200 border border-[#2a2f3a] rounded-lg text-xs font-medium transition-colors flex items-center gap-1 shrink-0"
              >
                <span>Xem chi tiết</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Chi tiết phòng tập */}
            <div className="space-y-4">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
                <div className="flex gap-3 items-start min-w-0 flex-1">
                  <div className="p-2.5 rounded-lg bg-[#171b22] border border-[#2a2f3a] text-emerald-400 shrink-0">
                    <MapPin className="w-5 h-5" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <h4 className="font-semibold text-base sm:text-lg text-white truncate">
                      {gymInfo.name}
                    </h4>
                    <p className="text-xs text-zinc-300 mt-0.5 line-clamp-2">
                      {gymInfo.address}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {gymInfo.slogan}
                    </p>
                  </div>
                </div>

                {/* Badges trạng thái & đánh giá */}
                <div className="flex items-center gap-2 shrink-0 self-start md:self-center">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-[11px] font-medium border ${
                      isOpen
                        ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                        : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                    }`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isOpen ? "bg-emerald-400" : "bg-amber-400"}`} />
                    {gymInfo.status}
                  </span>
                  <span className="text-xs font-medium text-amber-400 flex items-center gap-1 bg-[#171b22] px-2.5 py-1 rounded-md border border-[#2a2f3a]">
                    <Star className="w-3.5 h-3.5 fill-amber-400 stroke-none" />{" "}
                    {gymInfo.rating}
                  </span>
                </div>
              </div>

              {/* Live stats - 3 cột thông số trực quan */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
                <div className="p-3 bg-[#12151b]/90 border border-[#232833] rounded-lg space-y-1">
                  <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
                    <Clock className="w-3 h-3 text-emerald-400" /> Giờ mở cửa
                  </span>
                  <p className="font-medium text-xs text-white tabular-nums">
                    T2 - T6: {gymInfo.weekdayHours}
                  </p>
                  <p className="text-[11px] text-zinc-400 tabular-nums">
                    T7 - CN: {gymInfo.weekendHours}
                  </p>
                </div>

                <div className="p-3 bg-[#12151b]/90 border border-[#232833] rounded-lg space-y-1">
                  <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
                    <Users className="w-3 h-3 text-emerald-400" /> Sức chứa
                  </span>
                  <p className="font-medium text-xs text-emerald-400 tabular-nums">
                    {gymInfo.occupancy} / {gymInfo.maxCapacity} người
                  </p>
                  <p className="text-[11px] text-zinc-400">
                    Mật độ hiện tại ~24%
                  </p>
                </div>

                <div className="p-3 bg-[#12151b]/90 border border-[#232833] rounded-lg space-y-1">
                  <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
                    <Building2 className="w-3 h-3 text-emerald-400" /> Diện tích sàn
                  </span>
                  <p className="font-medium text-xs text-white">
                    {gymInfo.totalArea}
                  </p>
                  <p className="text-[11px] text-zinc-400 truncate">
                    Tiêu chuẩn thể hình hiện đại
                  </p>
                </div>
              </div>

              {/* Thông tin liên hệ nhanh: Hotline & Email */}
              <div className="flex flex-wrap items-center gap-4 pt-1 text-xs text-zinc-300">
                <a
                  href={`tel:${gymInfo.hotline.replace(/\s+/g, "")}`}
                  className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors"
                >
                  <Phone className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Hotline: <strong className="text-white font-medium">{gymInfo.hotline}</strong></span>
                </a>
                <span className="text-zinc-600 hidden sm:inline">•</span>
                <a
                  href={`mailto:${gymInfo.email}`}
                  className="flex items-center gap-1.5 hover:text-emerald-400 transition-colors truncate"
                >
                  <Mail className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="truncate">{gymInfo.email}</span>
                </a>
              </div>
            </div>

            {/* Danh mục tiện ích thực tế */}
            <div className="pt-3 border-t border-[#232833] space-y-2">
              <span className="text-[11px] font-medium text-zinc-400 block">
                Tiện ích tại cơ sở:
              </span>
              <div className="flex flex-wrap gap-2">
                {activeAmenities.map((item: any, idx: number) => (
                  <span
                    key={idx}
                    className="px-2.5 py-1 bg-[#171b22] border border-[#232833] rounded-md text-xs text-zinc-300 flex items-center gap-1.5"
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
        <div className="p-5 sm:p-6 rounded-xl lg:col-span-2 space-y-5 bg-[#12151b] border border-[#1f232b]">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#232833] pb-4 gap-3">
            <div>
              <h3 className="font-semibold text-base text-white">
                Huấn luyện viên cá nhân
              </h3>
              <p className="text-xs text-zinc-400 mt-0.5">
                Đội ngũ HLV có chứng chỉ quốc tế đồng hành trong từng buổi tập
              </p>
            </div>
            <Link
              href="/huan-luyen-vien"
              className="text-xs text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition self-start sm:self-center"
            >
              <span>Xem tất cả HLV</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {coachesList.map((coach: any, index: number) => (
              <div
                key={coach.id || index}
                className="group relative rounded-xl border border-[#1f232b] bg-[#171b22] hover:border-[#2e3440] transition-colors p-3.5 space-y-3 flex flex-col justify-between"
              >
                {/* Ảnh HLV */}
                <div className="relative h-40 rounded-lg overflow-hidden bg-[#12151b] flex items-center justify-center border border-[#232833]">
                  {coach.avatarUrl ? (
                    <img
                      src={coach.avatarUrl}
                      alt={coach.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-14 h-14 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-lg font-bold">
                      {coach.name?.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="absolute top-2 left-2 px-2 py-0.5 bg-[#0b0d11]/80 rounded-md text-[10px] font-medium text-amber-400 flex items-center gap-1 border border-[#232833]">
                    <Star className="w-2.5 h-2.5 fill-amber-400 stroke-amber-400" />{" "}
                    {coach.rating || "5.0"}
                  </div>
                </div>

                <div className="space-y-1">
                  <h4 className="font-semibold text-sm text-zinc-100 group-hover:text-emerald-400 transition-colors truncate">
                    {coach.name}
                  </h4>
                  <p className="text-xs text-emerald-400 font-medium line-clamp-1">
                    {coach.role || coach.specs?.[0] || "Huấn Luyện Viên"}
                  </p>
                  <p className="text-xs text-zinc-400">{coach.exp || "Chuyên gia thể hình"}</p>
                </div>

                {/* Nút xem lịch / hồ sơ */}
                <Link
                  href={`/huan-luyen-vien/${coach.id || ""}`}
                  className="w-full py-1.5 bg-[#12151b] hover:bg-[#202530] text-zinc-200 border border-[#232833] rounded-lg text-xs font-medium transition-colors text-center flex items-center justify-center gap-1.5"
                >
                  <Calendar className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Xem hồ sơ</span>
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: KNOWLEDGE & NEWSLETTER (1/3 width) */}
        <div className="space-y-6">
          {/* KIẾN THỨC MỚI CARD */}
          <div className="p-5 sm:p-6 rounded-xl space-y-4 bg-[#12151b] border border-[#1f232b]">
            <div className="flex justify-between items-center border-b border-[#232833] pb-3">
              <h3 className="font-semibold text-xs text-white">
                Kiến thức tập luyện
              </h3>
              <Link
                href="/kien-thuc"
                className="text-[11px] font-medium text-zinc-400 hover:text-white transition-colors flex items-center gap-0.5"
              >
                Xem thêm <ChevronRight className="w-3 h-3" />
              </Link>
            </div>

            <div className="space-y-2.5">
              {news.map((item, index) => (
                <Link
                  key={index}
                  href={`/kien-thuc/${item.slug}`}
                  className="block group p-3 rounded-lg border border-[#232833] bg-[#171b22] hover:border-[#2e3440] hover:bg-[#1a1e27] transition-colors"
                >
                  <div className="flex items-center gap-2 text-[10px]">
                    <span className="text-emerald-400 font-medium">
                      {item.category}
                    </span>
                    <span className="text-zinc-500">•</span>
                    <span className="text-zinc-500">{item.readTime}</span>
                  </div>
                  <h4 className="font-medium text-xs text-zinc-200 mt-1 group-hover:text-emerald-400 transition-colors line-clamp-2 leading-relaxed">
                    {item.title}
                  </h4>
                </Link>
              ))}
            </div>
          </div>

          {/* NEWSLETTER SUBSCRIBE CARD */}
          <div className="p-5 sm:p-6 rounded-xl bg-[#12151b] border border-[#1f232b] space-y-3">
            <div>
              <h3 className="font-semibold text-sm text-white">
                Bản tin OmniGym
              </h3>
              <p className="text-xs text-zinc-400 mt-1 leading-relaxed">
                Nhận kiến thức dinh dưỡng và phương pháp luyện tập từ huấn luyện viên hàng tuần.
              </p>
            </div>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="relative flex items-center mt-2"
            >
              <input
                type="email"
                required
                placeholder="Nhập email của bạn..."
                className="w-full pl-3 pr-10 py-2 bg-[#171b22] border border-[#232833] focus:border-emerald-500/50 rounded-lg text-xs text-white focus:outline-none transition-colors"
              />
              <button
                type="submit"
                className="absolute right-1 top-1 bottom-1 px-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold rounded-md flex items-center justify-center transition-colors cursor-pointer"
                title="Gửi email"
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
