import React from "react";
import Image from "next/image";
import { Smartphone, Camera, Users, Star } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex bg-[#0b0d11] text-zinc-100 font-sans">
      {/* Left Panel - Hero Content (Hidden on Mobile) */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-12 overflow-hidden border-r border-[#1f232b]">
        {/* Background Image with overlay */}
        <div className="absolute inset-0 z-0">
          <Image
            src="/gym_auth_bg.png"
            alt="Gym Background"
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover opacity-25 filter brightness-75 select-none"
            priority
          />
          <div className="absolute inset-0 bg-[#0b0d11]/85" />
        </div>

        {/* Brand Header */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg overflow-hidden flex items-center justify-center bg-black border border-[#1f232b] shrink-0">
            <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
          </div>
          <div>
            <span className="font-bold text-lg text-white tracking-wide">OmniGym</span>
          </div>
        </div>

        {/* Main Marketing Pitch */}
        <div className="relative z-10 my-auto max-w-lg space-y-6">
          <div className="space-y-3">
            <h2 className="text-3xl font-bold tracking-tight text-white leading-tight">
              Hệ thống quản lý & tập luyện thể hình
            </h2>
            <p className="text-zinc-400 text-sm leading-relaxed">
              Nền tảng thể hình hiện đại kết nối hội viên, huấn luyện viên và hệ thống phòng tập trong một trải nghiệm đồng bộ.
            </p>
          </div>

          {/* Features bullet list */}
          <div className="space-y-4">
            <div className="flex gap-3.5 items-start">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <Smartphone className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-semibold text-sm text-zinc-200">Mã QR check-in vào cửa</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Điểm danh tức thì qua cổng tự động hoặc quầy lễ tân</p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <Camera className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-semibold text-sm text-zinc-200">Đo lường & hỗ trợ kỹ thuật</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Theo dõi lịch sử bài tập, calo tiêu thụ và phân tích chỉ số</p>
              </div>
            </div>

            <div className="flex gap-3.5 items-start">
              <span className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 shrink-0 mt-0.5">
                <Users className="w-4 h-4" />
              </span>
              <div>
                <h4 className="font-semibold text-sm text-zinc-200">Huấn luyện viên cá nhân 1-1</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Đặt lịch trực tiếp và trao đổi cùng HLV chuyên môn</p>
              </div>
            </div>
          </div>

          {/* Testimonial Card */}
          <div className="p-4 rounded-xl bg-[#12151b] border border-[#1f232b] space-y-2.5">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 font-semibold text-xs">
                  TL
                </div>
                <div>
                  <h5 className="font-semibold text-xs text-zinc-200">Trần Thị Linh</h5>
                  <p className="text-[10px] text-zinc-400">Hội viên 2 năm</p>
                </div>
              </div>
              <div className="flex gap-0.5 text-amber-400">
                <Star className="w-3 h-3 fill-amber-400 stroke-none" />
                <Star className="w-3 h-3 fill-amber-400 stroke-none" />
                <Star className="w-3 h-3 fill-amber-400 stroke-none" />
                <Star className="w-3 h-3 fill-amber-400 stroke-none" />
                <Star className="w-3 h-3 fill-amber-400 stroke-none" />
              </div>
            </div>
            <p className="text-xs text-zinc-400 leading-relaxed">
              &ldquo;Check-in bằng mã QR nhanh chóng, xem lịch và giáo án với HLV rõ ràng trên điện thoại.&rdquo;
            </p>
          </div>
        </div>

        {/* Stats footer */}
        <div className="relative z-10 flex justify-between border-t border-[#1f232b] pt-5">
          <div>
            <p className="text-lg font-bold text-white tabular-nums">1.200+</p>
            <p className="text-[11px] text-zinc-500 font-medium">Hội viên</p>
          </div>
          <div>
            <p className="text-lg font-bold text-white tabular-nums">98%</p>
            <p className="text-[11px] text-zinc-500 font-medium">Hài lòng</p>
          </div>
          <div>
            <p className="text-lg font-bold text-white tabular-nums">24/7</p>
            <p className="text-[11px] text-zinc-500 font-medium">Hỗ trợ</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Form children */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12 md:p-16 z-10 bg-[#0e1015]">
        <div className="w-full max-w-md space-y-6">
          {/* Mobile Branded Logo Header */}
          <div className="lg:hidden flex items-center justify-center gap-2.5 mb-6">
            <div className="w-8 h-8 rounded-lg overflow-hidden flex items-center justify-center bg-black border border-[#1f232b] shrink-0">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-xl text-white tracking-wider">OMNIGYM</span>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}
