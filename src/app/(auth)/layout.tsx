import React from "react";
import Image from "next/image";
import { QrCode, Activity, Dumbbell, Star, Sparkles } from "lucide-react";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen relative flex bg-[#07090e] text-zinc-100 font-sans selection:bg-emerald-500/30 selection:text-emerald-300 overflow-x-hidden">
      {/* Fullscreen Atmospheric Gym Background Image */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <Image
          src="/gym_auth_bg.png"
          alt="Gym Background"
          fill
          sizes="100vw"
          className="object-cover object-center filter brightness-[0.38] contrast-[1.12] select-none"
          priority
        />
        {/* Cinematic dark gradients to guarantee optimal legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#07090e]/95 via-[#07090e]/80 to-[#07090e]/90" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#07090e] via-transparent to-[#07090e]/80" />
        {/* Neon Emerald Ambient Glows */}
        <div className="absolute -top-32 -left-32 w-[500px] h-[500px] bg-emerald-500/15 rounded-full blur-[140px]" />
        <div className="absolute bottom-0 right-0 w-[500px] h-[500px] bg-teal-500/10 rounded-full blur-[140px]" />
      </div>

      {/* Left Panel - Hero Showcase (Hidden on Mobile) */}
      <div className="hidden lg:flex w-1/2 relative flex-col justify-between p-12 xl:p-14 z-10 border-r border-white/[0.08] backdrop-blur-[1px]">
        {/* Brand Header */}
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl overflow-hidden flex items-center justify-center bg-black/60 border border-emerald-500/30 shadow-lg shadow-emerald-500/10 shrink-0 p-1 backdrop-blur-md">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-contain" />
            </div>
            <div>
              <span className="font-extrabold text-xl text-white tracking-wider flex items-center gap-1.5">
                OMNIGYM
                <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
              </span>
              <p className="text-[11px] text-zinc-400 font-medium">Smart Fitness & Wellness Platform</p>
            </div>
          </div>

          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-medium backdrop-blur-md">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            Hệ thống đang hoạt động
          </div>
        </div>

        {/* Main Marketing Pitch */}
        <div className="relative z-10 my-auto max-w-lg space-y-7">
          <div className="space-y-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-white/[0.05] border border-white/[0.1] text-zinc-300 text-xs font-medium backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
              <span>Số hóa phòng tập tiêu chuẩn thế hệ mới</span>
            </div>
            <h2 className="text-3xl xl:text-4xl font-extrabold tracking-tight text-white leading-tight">
              Kiến tạo thể chất. <br />
              <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-emerald-200 bg-clip-text text-transparent">
                Bứt phá mọi giới hạn.
              </span>
            </h2>
            <p className="text-zinc-300/90 text-sm leading-relaxed">
              Trải nghiệm tập luyện đồng bộ giữa Hội viên, Huấn luyện viên và Ban quản lý với sự hỗ trợ toàn diện từ công nghệ AI.
            </p>
          </div>

          {/* Features cards */}
          <div className="space-y-3">
            <div className="p-3.5 rounded-xl bg-black/40 hover:bg-black/60 border border-white/[0.08] hover:border-emerald-500/30 backdrop-blur-md transition-all flex gap-3.5 items-center shadow-sm">
              <span className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
                <QrCode className="w-5 h-5" />
              </span>
              <div>
                <h4 className="font-semibold text-sm text-zinc-100">Check-in một chạm qua mã QR</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Điểm danh tức thì tại cổng xoay tự động hoặc lễ tân phòng gym</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-black/40 hover:bg-black/60 border border-white/[0.08] hover:border-emerald-500/30 backdrop-blur-md transition-all flex gap-3.5 items-center shadow-sm">
              <span className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
                <Activity className="w-5 h-5" />
              </span>
              <div>
                <h4 className="font-semibold text-sm text-zinc-100">Theo dõi chỉ số & AI Lộ trình</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Tự động phân tích InBody, calo tiêu thụ và gợi ý giáo án bài bản</p>
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-black/40 hover:bg-black/60 border border-white/[0.08] hover:border-emerald-500/30 backdrop-blur-md transition-all flex gap-3.5 items-center shadow-sm">
              <span className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center text-emerald-400 shrink-0">
                <Dumbbell className="w-5 h-5" />
              </span>
              <div>
                <h4 className="font-semibold text-sm text-zinc-100">Huấn luyện viên cá nhân 1-1</h4>
                <p className="text-xs text-zinc-400 mt-0.5">Đặt lịch trực tiếp, trao đổi tin nhắn và giáo án mục tiêu cá nhân</p>
              </div>
            </div>
          </div>

          {/* Testimonial Card */}
          <div className="p-4 rounded-xl bg-black/45 border border-white/[0.09] backdrop-blur-md space-y-2.5 shadow-sm">
            <div className="flex justify-between items-center">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-emerald-400 to-teal-600 flex items-center justify-center text-black font-bold text-xs shadow-sm">
                  TL
                </div>
                <div>
                  <h5 className="font-semibold text-xs text-zinc-200">Trần Thị Linh</h5>
                  <p className="text-[10px] text-zinc-400">Hội viên VIP • 2 năm gắn bó</p>
                </div>
              </div>
              <div className="flex gap-0.5 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-3 h-3 fill-amber-400 stroke-none" />
                ))}
              </div>
            </div>
            <p className="text-xs text-zinc-300 italic leading-relaxed">
              &ldquo;Check-in bằng mã QR tiện lợi, giáo án tập luyện và lịch hẹn với HLV luôn được cập nhật rõ ràng trên điện thoại!&rdquo;
            </p>
          </div>
        </div>

        {/* Stats footer */}
        <div className="relative z-10 grid grid-cols-3 gap-4 border-t border-white/[0.08] pt-6">
          <div>
            <p className="text-xl font-black text-white tabular-nums tracking-tight">1.200+</p>
            <p className="text-[11px] text-zinc-400 font-medium mt-0.5">Hội viên tích cực</p>
          </div>
          <div>
            <p className="text-xl font-black text-emerald-400 tabular-nums tracking-tight">98.5%</p>
            <p className="text-[11px] text-zinc-400 font-medium mt-0.5">Hài lòng dịch vụ</p>
          </div>
          <div>
            <p className="text-xl font-black text-white tabular-nums tracking-tight">24/7</p>
            <p className="text-[11px] text-zinc-400 font-medium mt-0.5">Hỗ trợ & Quản lý</p>
          </div>
        </div>
      </div>

      {/* Right Panel - Form Container with Frosted Glass Card */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-4 sm:p-8 md:p-12 z-10 relative">
        <div className="w-full max-w-[450px] relative z-10 bg-[#090d15]/85 backdrop-blur-2xl border border-white/[0.12] rounded-3xl p-6 sm:p-9 shadow-2xl shadow-black/90">
          {/* Mobile Branded Logo Header */}
          <div className="lg:hidden flex flex-col items-center justify-center gap-2 mb-6 text-center">
            <div className="w-12 h-12 rounded-2xl overflow-hidden flex items-center justify-center bg-black/60 border border-emerald-500/30 shadow-lg shadow-emerald-500/10 shrink-0 p-1.5">
              <img src="/logo.png" alt="OmniGym Logo" className="w-full h-full object-contain" />
            </div>
            <span className="font-extrabold text-2xl text-white tracking-wider flex items-center gap-1.5">
              OMNIGYM
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            </span>
            <p className="text-xs text-zinc-400">Hệ thống quản lý & tập luyện thể hình thông minh</p>
          </div>

          {children}
        </div>
      </div>
    </div>
  );
}
