"use client";

import React, { useState } from "react";
import {
  Layers,
  Dumbbell,
  Sparkles,
  HeartPulse,
  Camera,
  ChevronRight,
  ArrowRight,
  Phone,
  MapPin,
  Navigation,
  Car,
  Flame,
  Lock,
  Coffee,
  Wifi,
  CheckCircle2,
} from "lucide-react";

import GymImageCarousel from "./GymImageCarousel";

interface GymOverviewTabProps {
  gymInfo: {
    name: string;
    slogan: string;
    address: string;
    hotline: string;
    phone: string;
    email: string;
    totalArea: string;
    established: string;
  };
  workoutZones: any[];
  gallery: any[];
  amenities?: any[];
  onSelectZone: (zone: any) => void;
  onOpenBooking: () => void;
}

export default function GymOverviewTab({
  gymInfo,
  workoutZones,
  gallery,
  amenities = [],
  onSelectZone,
  onOpenBooking,
}: GymOverviewTabProps) {
  const [galleryFilter, setGalleryFilter] = useState("all");

  // Dynamic tags from workout zones
  const filterTags = [
    { id: "all", label: "Tất cả" },
    ...Array.from(new Set(workoutZones.map(z => z.tag).filter(Boolean))).map(tag => {
      const labels: Record<string, string> = {
        weights: "Khu tạ tự do",
        cardio: "Cardio View",
        studio: "Yoga Studio",
        recovery: "Xông hơi & Spa",
        "ai-lab": "InBody & AI",
        lounge: "Lounge Bar",
      };
      return { id: tag, label: labels[tag] || tag };
    }),
  ];

  const displayedZones = workoutZones.filter(
    (z) => galleryFilter === "all" || z.tag === galleryFilter
  );

  const renderAmenityIcon = (iconName: string) => {
    switch (iconName) {
      case "dumbbell":
        return <Dumbbell className="w-4 h-4 text-emerald-400" />;
      case "flame":
        return <Flame className="w-4 h-4 text-orange-400" />;
      case "heartPulse":
        return <HeartPulse className="w-4 h-4 text-rose-400" />;
      case "lock":
        return <Lock className="w-4 h-4 text-amber-400" />;
      case "car":
        return <Car className="w-4 h-4 text-blue-400" />;
      case "coffee":
        return <Coffee className="w-4 h-4 text-amber-400" />;
      case "wifi":
        return <Wifi className="w-4 h-4 text-cyan-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-emerald-400" />;
    }
  };

  const defaultAmenitiesList = [
    { id: "1", name: "Bãi đỗ xe ô tô & xe máy miễn phí", description: "Bảo vệ túc trực 24/7, có mái che và camera giám sát an ninh", icon: "car" },
    { id: "2", name: "Tủ Locker FaceID & PIN thông minh", description: "Bảo mật tuyệt đối, trang bị ổ khóa từ điện tử riêng", icon: "lock" },
    { id: "3", name: "Xông hơi Đá muối Himalaya & Khô/Ướt", description: "Hỗ trợ phục hồi cơ bắp, thư giãn và thải độc sau buổi tập", icon: "flame" },
    { id: "4", name: "Máy đo InBody 770 y khoa cao cấp", description: "Đo mỡ, cơ, nước miễn phí định kỳ hàng tháng cho hội viên", icon: "heartPulse" },
    { id: "5", name: "Khăn tập & Nước ion kiềm miễn phí", description: "Khăn mềm vô trùng phát tại quầy lễ tân mỗi buổi tập", icon: "coffee" },
    { id: "6", name: "Wifi tốc độ cao 500Mbps toàn sàn", description: "Kết nối mạng ổn định, nghe nhạc và cập nhật bài tập mượt mà", icon: "wifi" },
  ];

  const displayAmenities =
    amenities && amenities.length > 0
      ? amenities.filter((a: any) => a.enabled !== false).slice(0, 6)
      : defaultAmenitiesList;

  return (
    <div className="space-y-8 animate-fade-in">
      {/* 4 Feature Highlights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          {
            title: `${gymInfo.totalArea || "2,500m²"} Không Gian Đẳng Cấp`,
            desc: "Sàn tập rộng rãi không gian mở, trần cao 6m đối lưu không khí tươi 100%.",
            icon: <Layers className="w-5 h-5 text-emerald-400" />,
            badge: "Không gian",
          },
          {
            title: "100% Máy Nhập Chuẩn Olympic",
            desc: "Thiết bị chính hãng Technogym (Ý), Eleiko và Life Fitness nhập khẩu nguyên chiếc.",
            icon: <Dumbbell className="w-5 h-5 text-blue-400" />,
            badge: "Trang thiết bị",
          },
          {
            title: "Hệ Sinh Thái AI Độc Quyền",
            desc: "Check-in FaceID, quét chỉ số InBody 770 và camera AI gợi ý bài tập thông minh.",
            icon: <Sparkles className="w-5 h-5 text-amber-400" />,
            badge: "Công nghệ",
          },
          {
            title: "Trị Liệu & Xông Hơi 5 Sao",
            desc: "Sauna đá muối Himalaya, bồn ngâm lạnh Ice Bath, phòng tắm sang trọng.",
            icon: <HeartPulse className="w-5 h-5 text-rose-400" />,
            badge: "Phục hồi",
          },
        ].map((feat, idx) => (
          <div
            key={idx}
            className="bg-[#0d1527] border border-[#1a2438] hover:border-emerald-500/30 rounded-2xl p-5 space-y-3 transition-all group"
          >
            <div className="flex items-center justify-between">
              <div className="p-3 bg-[#070b13] border border-zinc-800 rounded-xl group-hover:scale-105 transition-transform">
                {feat.icon}
              </div>
              <span className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest px-2 py-0.5 bg-zinc-900 rounded border border-zinc-800">
                {feat.badge}
              </span>
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-white group-hover:text-emerald-400 transition-colors">
                {feat.title}
              </h3>
              <p className="text-xs text-zinc-400 mt-1.5 leading-relaxed">{feat.desc}</p>
            </div>
          </div>
        ))}
      </div>

      {/* 2. Top Image Carousel */}
      <GymImageCarousel gallery={gallery} workoutZones={workoutZones} />

      {/* 3. Photo Gallery & Real Spaces from Database */}
      <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <Camera className="w-5 h-5 text-emerald-400" /> Không Gian Tập Luyện Thực Tế
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Hình ảnh và không gian trải nghiệm thực tế tại {gymInfo.name}
            </p>
          </div>

          {filterTags.length > 1 && (
            <div className="flex flex-wrap gap-1.5 bg-[#070b13] p-1 rounded-xl border border-zinc-800 text-xs font-bold">
              {filterTags.map((flt) => (
                <button
                  key={flt.id}
                  onClick={() => setGalleryFilter(flt.id)}
                  className={`px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                    galleryFilter === flt.id
                      ? "bg-emerald-500 text-zinc-950 font-black"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  {flt.label}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Gallery Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayedZones.map((zone) => (
            <div
              key={zone.id}
              onClick={() => onSelectZone(zone)}
              className="group relative rounded-2xl overflow-hidden border border-[#1a2438] bg-[#070b13] cursor-pointer hover:border-emerald-500/40 transition-all duration-300 shadow-lg"
            >
              <div className="relative h-56 w-full overflow-hidden bg-zinc-900">
                <img
                  src={zone.image || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"}
                  alt={zone.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/30 to-transparent" />
                {zone.area && (
                  <span className="absolute top-3 left-3 px-2.5 py-1 bg-black/70 backdrop-blur-md border border-emerald-500/30 text-emerald-400 rounded-lg text-[10px] font-black uppercase">
                    {zone.area}
                  </span>
                )}
              </div>

              <div className="p-5 space-y-2">
                <h3 className="font-extrabold text-sm text-white group-hover:text-emerald-400 transition-colors">
                  {zone.name}
                </h3>
                <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                  {zone.description}
                </p>
                <div className="pt-2 flex items-center justify-between text-xs font-bold text-emerald-400">
                  <span>Khám phá khu vực này</span>
                  <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Services & Amenities Showcase (Replaces former promo banner) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 sm:p-8 flex flex-col justify-between space-y-5 shadow-xl">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-black uppercase tracking-widest text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                ✦ Tiêu chuẩn dịch vụ 5 sao
              </span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white leading-snug flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-emerald-400" /> Hệ Thống Dịch Vụ & Tiện Ích Phòng Tập
            </h3>
            <p className="text-xs text-zinc-400 max-w-xl leading-relaxed">
              Tất cả các dịch vụ và tiện ích dưới đây được phục vụ miễn phí và không giới hạn trong suốt quá trình tập luyện của bạn tại {gymInfo.name}.
            </p>
          </div>

          {/* Grid of Amenities */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {displayAmenities.map((item: any, idx: number) => (
              <div
                key={item.id || idx}
                className="flex items-start gap-3 p-3.5 bg-[#070b13] rounded-2xl border border-zinc-800/80 hover:border-emerald-500/30 transition-all"
              >
                <div className="p-2.5 bg-[#0d1527] rounded-xl border border-zinc-750 shrink-0">
                  {renderAmenityIcon(item.icon)}
                </div>
                <div className="space-y-0.5">
                  <h4 className="text-xs font-black text-white">{item.name}</h4>
                  <p className="text-[11px] text-zinc-400 leading-relaxed line-clamp-2">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2 flex flex-wrap items-center justify-between gap-3 border-t border-zinc-800/60 text-xs">
            <span className="text-[11px] text-zinc-500 font-medium">
              ✦ Tiện ích được trang bị đồng bộ và bảo trì kiểm tra định kỳ mỗi ngày.
            </span>
            <button
              onClick={onOpenBooking}
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-wider cursor-pointer transition-all inline-flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4" /> Đăng Ký Trải Nghiệm Ngay
            </button>
          </div>
        </div>

        {/* Quick Contact Box */}
        <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 space-y-4 flex flex-col justify-between">
          <div className="space-y-3">
            <h4 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Phone className="w-4 h-4 text-emerald-400" /> Kênh Hỗ Trợ 24/7
            </h4>
            <div className="space-y-2.5 text-xs text-zinc-300">
              <p className="flex items-center justify-between p-2.5 bg-[#070b13] rounded-xl border border-zinc-800">
                <span className="text-zinc-400">Hotline tư vấn:</span>
                <strong className="text-emerald-400 font-mono text-sm">{gymInfo.hotline}</strong>
              </p>
              <p className="flex items-center justify-between p-2.5 bg-[#070b13] rounded-xl border border-zinc-800">
                <span className="text-zinc-400">Bàn lễ tân:</span>
                <strong className="text-white font-mono">{gymInfo.phone}</strong>
              </p>
              <p className="flex items-center justify-between p-2.5 bg-[#070b13] rounded-xl border border-zinc-800">
                <span className="text-zinc-400">Email hỗ trợ:</span>
                <strong className="text-white truncate max-w-[180px]">{gymInfo.email}</strong>
              </p>
            </div>
          </div>

          <a
            href={`tel:${gymInfo.hotline}`}
            className="w-full py-3 bg-[#131b2e] hover:bg-[#1a253d] border border-[#223150] text-zinc-200 hover:text-white font-bold text-xs rounded-xl text-center block transition-all"
          >
            📞 Gọi Hotline Ngay
          </a>
        </div>
      </div>

      {/* Inline Interactive Google Maps Section in Overview */}
      <div id="gym-map" className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div>
            <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
              <MapPin className="w-5 h-5 text-emerald-400" /> Bản Đồ Vị Trí Phòng Tập
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Bản đồ Google Maps vệ tinh và chỉ đường trực tiếp tới trung tâm {gymInfo.name}
            </p>
          </div>

          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(
              gymInfo.address || "OmniGym Cần Thơ"
            )}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all uppercase tracking-wider shrink-0"
          >
            <Navigation className="w-4 h-4" /> Chỉ Đường Google Maps
          </a>
        </div>

        {/* Embedded Live Map */}
        <div className="relative h-80 sm:h-96 rounded-2xl overflow-hidden border border-zinc-800 bg-[#070b13]">
          <iframe
            title="Google Maps Location Overview"
            width="100%"
            height="100%"
            style={{ border: 0 }}
            loading="lazy"
            allowFullScreen
            referrerPolicy="no-referrer-when-downgrade"
            src={`https://maps.google.com/maps?q=${encodeURIComponent(
              gymInfo.address || "OmniGym Cần Thơ"
            )}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
          />
        </div>

        {/* Quick Location Points */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-1">
            <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Địa chỉ chính thức
            </span>
            <p className="font-bold text-white leading-relaxed">{gymInfo.address}</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-1">
            <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-400" /> Hotline tiếp đón
            </span>
            <p className="font-mono font-bold text-emerald-400 text-sm">{gymInfo.hotline}</p>
            <p className="text-[10px] text-zinc-500">Hỗ trợ chỉ đường & đặt chỗ gửi xe</p>
          </div>

          <div className="p-4 rounded-2xl bg-[#070b13] border border-zinc-800 space-y-1">
            <span className="text-[10px] font-bold uppercase text-zinc-500 flex items-center gap-1.5">
              <Car className="w-3.5 h-3.5 text-emerald-400" /> Tiện ích bãi đỗ xe
            </span>
            <p className="font-bold text-white">Miễn phí ô tô & xe máy</p>
            <p className="text-[10px] text-zinc-500">Camera AI & bảo vệ trực 24/24</p>
          </div>
        </div>
      </div>
    </div>
  );
}
