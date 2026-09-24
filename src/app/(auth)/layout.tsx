import React from "react";
import Image from "next/image";
import { Dumbbell, Smartphone, Camera, Users, Star } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#060910] text-zinc-100 font-sans">
      {/* Left Panel - Hero Content (Hidden on Mobile) */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-12 overflow-hidden border-r border-zinc-800/40">
        {/* Background Image with overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/gym_auth_bg.png"
            alt="Gym Background"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover opacity-35 filter brightness-75 select-none"
            priority
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#060910] via-transparent to-black/50" />
          <div className="absolute inset-0 bg-gradient-to-r from-transparent to-[#060910]/95" />
        </div>

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shadow-md shadow-emerald-500/25 bg-black shrink-0">
            <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-extrabold text-xl text-white tracking-wide">OmniGym</span>
              <span className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[9px] font-black rounded tracking-wider uppercase">
                V4.0
              </span>
            </div>
          </div>
        </div>

        {/* Main Marketing Pitch */}
        <div className="relative z-10 my-auto max-w-lg space-y-8">
          <div className="space-y-4">
            <span className="text-xs font-bold text-emerald-500 tracking-widest uppercase block">
              HỆ THỐNG QUẢN LÝ PHÒNG TẬP
            </span>
            <h2 className="text-4xl font-extrabold tracking-tight text-white leading-tight">
              Hệ Thống Phòng Tập <br />
              <span className="bg-gradient-to-r from-emerald-400 to-cyan-400 bg-clip-text text-transparent">
                Thông Minh 4.0
              </span>
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Nền tảng quản lý toàn diện — từ hội viên, PT đến thiết bị — tất cả trong một màn hình.
            </p>
          </div>

          {/* Features bullet list */}
          <div className="space-y-6">
            <div className="flex gap-4 items-start">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0">
                <Smartphone className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-bold text-sm text-zinc-200">QR Check-in 1 chạm</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Vào/ra cổng tức thì, không cần nhân viên</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <span className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400 shrink-0">
                <Camera className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-bold text-sm text-zinc-200">AI Sửa tư thế & Calo 24/7</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Camera AI theo dõi kỹ thuật và tính calo tự động</p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <span className="w-8 h-8 rounded-lg bg-purple-500/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                <Users className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-bold text-sm text-zinc-200">Kết nối PT 1:1</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Đặt lịch và chat trực tiếp với HLV cá nhân</p>
              </div>
            </div>
          </div>

          {/* Frosted Testimonial Card */}
          <div className="p-5 rounded-2xl bg-[#0d1424]/65 border border-zinc-850 backdrop-blur-md space-y-3">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 flex items-center justify-center text-white font-bold text-xs">
                  TL
                </div>
                <div>
                  <h5 className="font-bold text-xs text-zinc-100">Trần Thị Linh</h5>
                  <p className="text-[10px] text-zinc-400">Hội viên VIP • 2 năm</p>
                </div>
              </div>
              <div className="flex gap-0.5 text-amber-400">
                <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
                <Star className="w-3.5 h-3.5 fill-amber-400 stroke-amber-400" />
              </div>
            </div>
            <p className="text-xs text-zinc-300 italic leading-relaxed">
              "Check-in bằng QR siêu nhanh, PT online theo dõi tiến độ từng ngày. Chưa bao giờ tập gym lại có công nghệ xịn đến thế!"
            </p>
          </div>
        </div>

        {/* Stats footer */}
        <div className="relative z-10 flex justify-between border-t border-zinc-800/40 pt-6">
          <div>
            <p className="text-xl font-black text-white">1,200+</p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Hội viên</p>
          </div>
          <div>
            <p className="text-xl font-black text-white">98%</p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Hài lòng</p>
          </div>
          <div>
            <p className="text-xl font-black text-white">24/7</p>
            <p className="text-[10px] text-zinc-500 uppercase tracking-widest font-semibold">Hỗ trợ</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Form children */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-20 z-10 bg-[#080c14]">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Branded Logo Header */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-6">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center shadow-lg shadow-emerald-500/20 bg-black shrink-0">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-extrabold text-2xl text-white tracking-wider">OMNIGYM</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
