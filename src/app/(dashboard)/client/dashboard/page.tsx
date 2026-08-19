import React from "react";
import Link from "next/link";
import { Zap, Calendar, CreditCard, Activity, CheckCircle2, Smartphone } from "lucide-react";

export default function ClientDashboardPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Welcome Banner Card */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-emerald-500 via-emerald-600 to-cyan-600 p-8 text-white shadow-lg shadow-emerald-500/10">
        <div className="absolute right-0 bottom-0 opacity-10 translate-y-6 translate-x-6 text-[150px] font-extrabold select-none">
          GYM
        </div>
        <div className="relative z-10 space-y-2 max-w-xl">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-white/20 backdrop-blur-md rounded-full text-xs font-semibold tracking-wider uppercase">
            <Zap className="w-3 h-3 text-white fill-white" /> Lộ trình hôm nay
          </span>
          <h1 className="text-3xl lg:text-4xl font-extrabold tracking-tight">
            Chào Khang, hôm nay là Leg Day!
          </h1>
          <p className="text-emerald-100/90 text-sm lg:text-base">
            Huấn luyện viên của bạn đã xếp lịch buổi tập đùi trước và cơ mông lúc 18:00 tối nay. Hãy nạp năng lượng đầy đủ nhé!
          </p>
        </div>
      </div>

      {/* Grid widgets */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Next Session widget */}
        <div className="glass-panel p-6 rounded-2xl transition-all duration-300 hover:translate-y-[-4px] hover:shadow-md flex flex-col justify-between h-48">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Lịch tập tiếp theo</p>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">Thứ Năm, 18:00</h3>
            </div>
            <span className="w-10 h-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 shadow-sm">
              <Calendar className="w-5 h-5" />
            </span>
          </div>
          <div className="border-t border-zinc-200/50 dark:border-zinc-800/40 pt-4 flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-zinc-200 dark:bg-zinc-800 flex items-center justify-center font-bold text-xs">
              VA
            </div>
            <div>
              <p className="text-xs font-semibold text-zinc-800 dark:text-zinc-200">PT Nguyễn Văn A</p>
              <p className="text-[10px] text-zinc-450 dark:text-zinc-500">Giáo án: Lower Body Focus</p>
            </div>
          </div>
        </div>

        {/* Membership Progress Widget */}
        <div className="glass-panel p-6 rounded-2xl transition-all duration-300 hover:translate-y-[-4px] hover:shadow-md flex flex-col justify-between h-48">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Gói tập cá nhân</p>
              <h3 className="text-xl font-bold text-zinc-900 dark:text-zinc-50 mt-1">PT 1-1 (24 buổi)</h3>
            </div>
            <span className="w-10 h-10 rounded-xl bg-cyan-500/10 flex items-center justify-center text-cyan-500 shadow-sm">
              <CreditCard className="w-5 h-5" />
            </span>
          </div>
          <div>
            <div className="flex justify-between text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
              <span>Tiến độ gói tập</span>
              <span>18 / 24 buổi còn lại</span>
            </div>
            <div className="w-full h-2 bg-zinc-200 dark:bg-zinc-800 rounded-full overflow-hidden">
              <div className="h-full bg-gradient-to-r from-emerald-500 to-cyan-500 rounded-full" style={{ width: "75%" }} />
            </div>
          </div>
        </div>

        {/* Weight tracker widget */}
        <div className="glass-panel p-6 rounded-2xl transition-all duration-300 hover:translate-y-[-4px] hover:shadow-md flex flex-col justify-between h-48">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-zinc-400 dark:text-zinc-500 uppercase tracking-widest">Cân nặng gần nhất</p>
              <h3 className="text-2xl font-black text-zinc-900 dark:text-zinc-50 mt-1">72.5 kg</h3>
            </div>
            <span className="w-10 h-10 rounded-xl bg-purple-500/10 flex items-center justify-center text-purple-500 shadow-sm">
              <Activity className="w-5 h-5" />
            </span>
          </div>
          <div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-zinc-500">Mục tiêu: 70.0 kg</span>
              <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 font-semibold rounded">
                -1.2 kg tuần này
              </span>
            </div>
            {/* Mock weight trend bar line */}
            <div className="flex items-end gap-1.5 h-8 mt-2 justify-between">
              <div className="bg-zinc-200 dark:bg-zinc-800 h-6 w-full rounded" />
              <div className="bg-zinc-200 dark:bg-zinc-800 h-8 w-full rounded" />
              <div className="bg-zinc-200 dark:bg-zinc-800 h-7 w-full rounded" />
              <div className="bg-zinc-200 dark:bg-zinc-800 h-5 w-full rounded" />
              <div className="bg-gradient-to-t from-emerald-500 to-cyan-500 h-4 w-full rounded" />
            </div>
          </div>
        </div>

      </div>

      {/* Grid bottom section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Recent activity list */}
        <div className="glass-panel p-6 rounded-2xl lg:col-span-2 space-y-4">
          <h3 className="font-bold text-lg text-zinc-900 dark:text-zinc-50">Lịch sử check-in & Hoạt động</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-3 border-b border-zinc-200/50 dark:border-zinc-800/40">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Hoàn thành buổi tập: Leg Day</p>
                  <p className="text-[10px] text-zinc-500">Thứ Hai, 17/08/2026 - PT Nguyễn Văn A</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">90 phút</span>
            </div>

            <div className="flex items-center justify-between py-3 border-b border-zinc-200/50 dark:border-zinc-800/40">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-cyan-500/15 flex items-center justify-center text-cyan-500">
                  <Zap className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Tự động check-in tại quầy</p>
                  <p className="text-[10px] text-zinc-500">Thứ Hai, 17/08/2026 - Quét mã QR Pass</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">17:45</span>
            </div>

            <div className="flex items-center justify-between py-3">
              <div className="flex items-center gap-3">
                <span className="w-8 h-8 rounded-full bg-emerald-500/15 flex items-center justify-center text-emerald-500">
                  <CheckCircle2 className="w-4 h-4" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-zinc-800 dark:text-zinc-200">Hoàn thành buổi tập: Upper Body Focus</p>
                  <p className="text-[10px] text-zinc-500">Thứ Bảy, 15/08/2026 - PT Nguyễn Văn A</p>
                </div>
              </div>
              <span className="text-xs font-semibold text-zinc-600 dark:text-zinc-400">75 phút</span>
            </div>
          </div>
        </div>

        {/* Small checkin card */}
        <div className="glass-panel p-6 rounded-2xl flex flex-col items-center justify-center text-center space-y-4 bg-gradient-to-b from-zinc-50/50 to-white dark:from-zinc-900/20 dark:to-[#0b0f19]/30">
          <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-400 to-cyan-400 flex items-center justify-center text-white shadow-md shadow-emerald-500/10">
            <Smartphone className="w-6 h-6" />
          </div>
          <div>
            <h4 className="font-bold text-zinc-900 dark:text-zinc-50 text-base">Check-in Nhanh</h4>
            <p className="text-xs text-zinc-400 mt-1 max-w-[200px]">Sử dụng mã QR Pass cá nhân của bạn để mở cổng phòng tập tự động.</p>
          </div>
          <Link href="/client/membership" className="w-full py-2 bg-zinc-900 hover:bg-zinc-850 dark:bg-zinc-50 dark:text-zinc-950 dark:hover:bg-zinc-200 text-xs font-semibold rounded-lg transition-colors text-center">
            Mở thẻ QR Pass
          </Link>
        </div>

      </div>
    </div>
  );
}

