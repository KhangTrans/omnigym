"use client";

import React, { useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  MapPin,
  Phone,
  Clock,
  Star,
  Zap,
  Sparkles,
  ArrowLeft,
  Navigation,
  ExternalLink,
  Award,
  CheckCircle2,
  Calendar,
  Share2,
  ShieldCheck,
} from "lucide-react";
import GoogleBranchMap from "@/components/GoogleBranchMap";
import { getBranchById, Coach, Facility } from "@/lib/branchesData";

export default function BranchDetailPage() {
  const params = useParams();
  const router = useRouter();
  const branchId = params?.id as string;
  const branch = getBranchById(branchId);

  const [selectedCoach, setSelectedCoach] = useState<Coach | null>(null);
  const [copied, setCopied] = useState(false);

  if (!branch) {
    return (
      <div className="min-h-[60vh] flex flex-col items-center justify-center text-center space-y-4 text-zinc-300">
        <div className="w-16 h-16 rounded-2xl bg-zinc-900 border border-zinc-800 flex items-center justify-center text-zinc-500">
          <MapPin className="w-8 h-8" />
        </div>
        <h1 className="text-xl font-bold text-white">Không tìm thấy chi nhánh</h1>
        <p className="text-xs text-zinc-400 max-w-sm">
          Chi nhánh này có thể không tồn tại hoặc đã ngừng hoạt động. Vui lòng quay lại danh sách để chọn chi nhánh khác.
        </p>
        <Link
          href="/chi-nhanh"
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 text-zinc-950 text-xs font-bold rounded-xl hover:bg-emerald-400 transition-colors shadow-lg shadow-emerald-500/20"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Quay lại danh sách chi nhánh</span>
        </Link>
      </div>
    );
  }

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  return (
    <div className="space-y-6 animate-fade-in text-zinc-300 max-w-5xl mx-auto pb-16">
      {/* Top Back Navigation Bar */}
      <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
        <Link
          href="/chi-nhanh"
          className="inline-flex items-center gap-2 text-xs font-medium text-zinc-400 hover:text-emerald-400 transition-colors group"
        >
          <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
          <span>Hệ thống chi nhánh</span>
        </Link>

        <div className="flex items-center gap-2">
          <button
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#111622] hover:bg-white/[0.06] border border-white/[0.08] text-xs font-medium text-zinc-300 rounded-lg transition-colors cursor-pointer"
          >
            <Share2 className="w-3.5 h-3.5 text-emerald-400" />
            <span>{copied ? "Đã sao chép" : "Chia sẻ"}</span>
          </button>
          <a
            href={`https://www.google.com/maps/dir/?api=1&destination=${branch.lat},${branch.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold rounded-lg transition-all shadow-xs"
          >
            <Navigation className="w-3.5 h-3.5" />
            <span>Chỉ đường</span>
          </a>
        </div>
      </div>

      {/* Hero Header Section */}
      <div className="relative rounded-xl overflow-hidden border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-5">
        <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium uppercase tracking-wider rounded-full">
                {branch.tag}
              </span>
              <span
                className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-medium border ${
                  branch.isOpen
                    ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20"
                    : "bg-amber-500/10 text-amber-400 border-amber-500/20"
                }`}
              >
                <Zap className="w-2.5 h-2.5 fill-current" /> {branch.status}
              </span>
            </div>
            <h1 className="text-xl sm:text-3xl font-semibold text-white tracking-tight">
              {branch.name}
            </h1>
            <p className="text-xs sm:text-sm text-zinc-400 flex items-start gap-2 max-w-2xl">
              <MapPin className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
              <span>{branch.address}</span>
            </p>
          </div>

          {/* Quick Rating Badge */}
          <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto bg-[#090d14] sm:bg-transparent p-3 sm:p-0 rounded-lg border border-white/[0.08] sm:border-none">
            <div className="flex items-center gap-1.5">
              <Star className="w-4 h-4 fill-amber-400 text-amber-400" />
              <span className="text-xl font-semibold text-white tabular-nums">{branch.rating}</span>
            </div>
            <span className="text-[11px] text-zinc-500 tabular-nums">({branch.reviewCount} đánh giá)</span>
          </div>
        </div>

        {/* Contact info cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
          <div className="p-3.5 rounded-lg border border-white/[0.08] bg-[#090d14] flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
              <Phone className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-medium block">Hotline</span>
              <span className="text-xs font-medium text-zinc-200 tabular-nums">{branch.phone}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg border border-white/[0.08] bg-[#090d14] flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
              <Clock className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-medium block">Giờ mở cửa</span>
              <span className="text-xs font-medium text-zinc-200">{branch.hours}</span>
            </div>
          </div>

          <div className="p-3.5 rounded-lg border border-white/[0.08] bg-[#090d14] flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] text-zinc-500 uppercase font-medium block">Cơ sở vật chất</span>
              <span className="text-xs font-medium text-emerald-400">Tiêu chuẩn quốc tế</span>
            </div>
          </div>
        </div>
      </div>

      {/* Grid: Google Maps Section & About Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column (7 cols): Google Maps & Location */}
        <div className="lg:col-span-7 space-y-6">
          {/* Google Maps Card */}
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-white flex items-center gap-2">
                  <MapPin className="w-4 h-4 text-emerald-400" />
                  Vị trí trên Google Maps
                </h3>
                <p className="text-[11px] text-zinc-400 mt-0.5 tabular-nums">
                  Tọa độ: {branch.lat}, {branch.lng}
                </p>
              </div>
              <a
                href={`https://www.google.com/maps/dir/?api=1&destination=${branch.lat},${branch.lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white font-medium text-xs rounded-lg transition-all"
              >
                <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                <span>Chỉ đường</span>
              </a>
            </div>

            {/* Interactive Google Maps Component */}
            <div className="w-full rounded-lg overflow-hidden border border-white/[0.08]">
              <GoogleBranchMap
                branches={[branch]}
                selectedBranch={branch}
                mode="single"
                height="320px"
              />
            </div>

            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2 pt-1 text-[11px] text-zinc-400">
              <span>{branch.address}</span>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  branch.name + " " + branch.address
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-emerald-400 hover:underline inline-flex items-center gap-1 font-medium shrink-0"
              >
                <span>Mở app Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          {/* About Description */}
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 space-y-3">
            <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Giới thiệu chi nhánh</h3>
            <p className="text-xs text-zinc-300 leading-relaxed bg-[#090d14] p-4 rounded-lg border border-white/[0.08]">
              {branch.description}
            </p>

            {/* Amenities tags */}
            <div className="pt-2">
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider block mb-2">
                Đặc quyền tiện ích tại cơ sở này:
              </span>
              <div className="flex flex-wrap gap-2">
                {branch.amenities.map((item, idx) => (
                  <span
                    key={idx}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-[#090d14] border border-white/[0.08] text-xs font-medium text-zinc-300 rounded-lg"
                  >
                    <Sparkles className="w-3 h-3 text-emerald-400" />
                    <span>{item}</span>
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Right Column (5 cols): Facilities & Ratings Summary */}
        <div className="lg:col-span-5 space-y-6">
          {/* Ratings & Reviews Breakdown */}
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 space-y-4">
            <h3 className="text-xs font-semibold text-zinc-300 uppercase tracking-wider">Đánh giá chung</h3>

            <div className="flex items-center gap-5">
              <div className="text-center">
                <span className="text-3xl font-semibold text-white tabular-nums">{branch.rating}</span>
                <div className="flex justify-center text-amber-400 mt-1">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 fill-amber-400 stroke-none" />
                  ))}
                </div>
                <span className="text-[10px] text-zinc-500 mt-1 block font-medium tabular-nums">
                  {branch.reviewCount} lượt đánh giá
                </span>
              </div>

              <div className="flex-1 space-y-2 text-[11px] text-zinc-400">
                <div className="flex items-center gap-2">
                  <span className="w-8 font-medium">5 sao</span>
                  <div className="flex-1 h-2 bg-[#090d14] rounded-full overflow-hidden border border-white/[0.04]">
                    <div
                      className="h-full bg-emerald-500 rounded-full"
                      style={{ width: `${branch.ratingBreakdown.r5}%` }}
                    />
                  </div>
                  <span className="w-7 text-right font-medium text-zinc-300 tabular-nums">{branch.ratingBreakdown.r5}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-8 font-medium">4 sao</span>
                  <div className="flex-1 h-2 bg-[#090d14] rounded-full overflow-hidden border border-white/[0.04]">
                    <div
                      className="h-full bg-emerald-500/80 rounded-full"
                      style={{ width: `${branch.ratingBreakdown.r4}%` }}
                    />
                  </div>
                  <span className="w-7 text-right font-medium text-zinc-300 tabular-nums">{branch.ratingBreakdown.r4}%</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-8 font-medium">3 sao</span>
                  <div className="flex-1 h-2 bg-[#090d14] rounded-full overflow-hidden border border-white/[0.04]">
                    <div
                      className="h-full bg-emerald-500/60 rounded-full"
                      style={{ width: `${branch.ratingBreakdown.r3}%` }}
                    />
                  </div>
                  <span className="w-7 text-right font-medium text-zinc-300 tabular-nums">{branch.ratingBreakdown.r3}%</span>
                </div>
              </div>
            </div>

            {/* Member Reviews */}
            <div className="space-y-2.5 pt-2 border-t border-white/[0.06]">
              <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider block">
                Nhận xét gần đây:
              </span>
              {branch.reviews.slice(0, 2).map((rev, i) => (
                <div key={i} className="p-3 bg-[#090d14] border border-white/[0.08] rounded-lg space-y-1 text-xs">
                  <div className="flex justify-between items-center">
                    <span className="font-semibold text-zinc-200">{rev.user}</span>
                    <div className="flex text-amber-400">
                      {[...Array(rev.rating)].map((_, idx) => (
                        <Star key={idx} className="w-2.5 h-2.5 fill-current" />
                      ))}
                    </div>
                  </div>
                  <p className="text-[11px] text-zinc-400 leading-relaxed italic">"{rev.comment}"</p>
                </div>
              ))}
            </div>
          </div>

          {/* Quick CTA Box */}
          <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 space-y-4">
            <h4 className="font-semibold text-white text-base">Đăng ký tập luyện tại cơ sở này</h4>
            <p className="text-xs text-zinc-300">
              Trải nghiệm cơ sở vật chất chuẩn quốc tế và nhận ngay 01 buổi đo InBody & tư vấn lộ trình cùng Master PT.
            </p>
            <div className="space-y-2">
              <Link
                href="/goi-hoi-vien"
                className="w-full py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg flex items-center justify-center gap-2 transition-all shadow-xs"
              >
                <span>Xem các gói thẻ hội viên</span>
                <span>→</span>
              </Link>
              <a
                href={`tel:${branch.phone.replace(/[^0-9]/g, "")}`}
                className="w-full py-2.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white font-medium text-xs rounded-lg flex items-center justify-center gap-2 transition-all"
              >
                <Phone className="w-3.5 h-3.5 text-emerald-400" />
                <span>Gọi hotline tư vấn: {branch.phone}</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Facilities & Equipment Section */}
      <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Không gian tiện ích & Trang thiết bị</h3>
          <p className="text-xs text-zinc-400 mt-1">
            Hình ảnh thực tế các khu vực tập luyện và tiện nghi tại {branch.name}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {branch.facilities.map((fac, idx) => (
            <div
              key={idx}
              className="rounded-lg overflow-hidden border border-white/[0.08] bg-[#090d14] flex flex-col group hover:border-white/20 transition-all duration-200"
            >
              <div className="relative h-40 w-full overflow-hidden bg-[#090d14]">
                <img
                  src={fac.image}
                  alt={fac.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-90"
                />
                <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-black/80 rounded text-[9px] font-medium uppercase text-emerald-400 border border-emerald-500/20 backdrop-blur-xs">
                  {fac.type}
                </span>
              </div>
              <div className="p-3.5 flex-1 flex flex-col justify-between space-y-1">
                <h4 className="font-semibold text-xs text-white leading-snug">{fac.name}</h4>
                <p className="text-[11px] text-zinc-400 line-clamp-2">{fac.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coaches / PT Crew Section */}
      <div className="rounded-xl border border-white/[0.07] bg-[#111622] p-5 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white">Đội ngũ Huấn luyện viên phụ trách</h3>
          <p className="text-xs text-zinc-400 mt-1">
            Các chuyên gia thể hình và Master PT thường trực giảng dạy tại cơ sở này
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {branch.coaches.map((coach, idx) => (
            <div
              key={idx}
              onClick={() => setSelectedCoach(coach)}
              className="p-4 rounded-xl border border-white/[0.08] bg-[#090d14] flex items-center justify-between gap-4 hover:border-white/20 cursor-pointer transition-all duration-200 group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <div
                  className={`w-11 h-11 rounded-lg bg-[#111622] border border-white/[0.1] flex items-center justify-center font-semibold text-white text-sm shrink-0`}
                >
                  {coach.avatarInitials}
                </div>
                <div className="min-w-0">
                  <h4 className="text-xs sm:text-sm font-semibold text-white group-hover:text-emerald-400 transition-colors truncate">
                    {coach.name}
                  </h4>
                  <span className="text-[10px] text-emerald-400 font-medium block">{coach.role}</span>
                  <span className="text-[10px] text-zinc-500 font-medium">{coach.exp}</span>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-xs font-semibold text-amber-400 flex items-center justify-end gap-1 tabular-nums">
                  <Star className="w-3 h-3 fill-current" />
                  {coach.rating}
                </span>
                <span className="text-[10px] text-zinc-500 block mt-0.5 tabular-nums">{coach.reviewsCount} học viên</span>
                <span className="text-[10px] text-emerald-400 font-medium mt-1 inline-block group-hover:translate-x-0.5 transition-transform">
                  Hồ sơ →
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Coach Detail Modal (when clicked) */}
      {selectedCoach && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-xs"
            onClick={() => setSelectedCoach(null)}
          />
          <div className="relative w-full max-w-lg bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 space-y-5 shadow-2xl z-10 animate-fade-in max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-3">
                <div
                  className={`w-12 h-12 rounded-lg bg-[#090d14] border border-white/[0.1] flex items-center justify-center font-semibold text-white text-base`}
                >
                  {selectedCoach.avatarInitials}
                </div>
                <div>
                  <span className="text-[10px] font-medium uppercase text-emerald-400 tracking-wider">
                    {selectedCoach.role}
                  </span>
                  <h3 className="text-base font-semibold text-white">{selectedCoach.name}</h3>
                  <span className="text-xs text-zinc-400">{selectedCoach.exp}</span>
                </div>
              </div>
              <button
                onClick={() => setSelectedCoach(null)}
                className="p-1.5 rounded-lg bg-[#090d14] border border-white/[0.08] text-zinc-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed bg-[#090d14] p-3.5 rounded-lg border border-white/[0.08]">
              {selectedCoach.description}
            </p>

            {/* Certifications */}
            <div className="space-y-2">
              <h5 className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">
                Chứng chỉ chuyên môn
              </h5>
              <div className="space-y-1.5">
                {selectedCoach.certs.map((c, i) => (
                  <div key={i} className="flex items-center gap-2 text-xs text-zinc-200">
                    <Award className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    <span>{c}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Specialties */}
            <div className="space-y-2">
              <h5 className="text-[10px] font-medium text-zinc-500 uppercase tracking-wider">Thế mạnh giảng dạy</h5>
              <div className="flex flex-wrap gap-1.5">
                {selectedCoach.specs.map((s, i) => (
                  <span
                    key={i}
                    className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-medium rounded-full uppercase"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>

            <Link
              href="/huan-luyen-vien"
              className="w-full py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg flex items-center justify-center gap-2 transition-all shadow-xs block text-center"
            >
              <span>Xem danh sách tất cả HLV</span>
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
