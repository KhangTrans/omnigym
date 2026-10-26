"use client";

import React from "react";
import { Clock, Flame, CheckCircle2, Info } from "lucide-react";

interface GymScheduleTabProps {
  operatingHours?: {
    weekdayOpen?: string;
    weekdayClose?: string;
    weekendOpen?: string;
    weekendClose?: string;
    holidayNote?: string;
  };
}

export default function GymScheduleTab({ operatingHours }: GymScheduleTabProps) {
  const weekdayOpen = operatingHours?.weekdayOpen || "05:30";
  const weekdayClose = operatingHours?.weekdayClose || "22:00";
  const weekendOpen = operatingHours?.weekendOpen || "06:00";
  const weekendClose = operatingHours?.weekendClose || "21:30";
  const holidayNote =
    operatingHours?.holidayNote ||
    "OmniGym mở cửa phục vụ hội viên tất cả các ngày lễ trong năm (30/4, 1/5, 2/9, Tết Dương Lịch). Riêng Tết Âm Lịch đóng cửa 03 ngày từ 30 tháng Chạp đến hết Mùng 2 Tết.";

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left: Schedule Table & Traffic */}
        <div className="lg:col-span-2 bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
          <div>
            <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
              <Clock className="w-5 h-5 text-emerald-400" /> Thời gian hoạt động & Khung giờ tập
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              OmniGym mở cửa xuyên suốt 7 ngày trong tuần, kể cả ngày lễ để đảm bảo chuỗi ngày tập luyện không bị gián đoạn.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="p-4 sm:p-5 bg-[#090d14] border border-white/[0.07] rounded-xl space-y-2.5">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-sm text-white">Thứ 2 - Thứ 6</h3>
                <span className="text-[10px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded-full font-medium border border-emerald-500/20">
                  Ngày thường
                </span>
              </div>
              <div className="space-y-0.5">
                <p className="text-2xl font-bold text-emerald-400 font-mono tabular-nums">
                  {weekdayOpen} - {weekdayClose}
                </p>
                <p className="text-xs text-zinc-400">Thời gian mở cửa liên tục phục vụ hội viên</p>
              </div>
            </div>

            <div className="p-4 sm:p-5 bg-[#090d14] border border-white/[0.07] rounded-xl space-y-2.5">
              <div className="flex justify-between items-center">
                <h3 className="font-semibold text-sm text-white">Thứ 7 & Chủ Nhật</h3>
                <span className="text-[10px] bg-amber-500/10 text-amber-400 px-2 py-0.5 rounded-full font-medium border border-amber-500/20">
                  Cuối tuần
                </span>
              </div>
              <div className="space-y-0.5">
                <p className="text-2xl font-bold text-amber-400 font-mono tabular-nums">
                  {weekendOpen} - {weekendClose}
                </p>
                <p className="text-xs text-zinc-400">Phục vụ các lớp Yoga & GroupX đặc biệt</p>
              </div>
            </div>
          </div>

          {/* Traffic Density Chart */}
          <div className="space-y-3.5 pt-4 border-t border-white/[0.07]">
            <h3 className="font-semibold text-sm text-white flex items-center gap-2">
              <Flame className="w-4 h-4 text-orange-400" /> Mật độ sàn tập theo khung giờ trong ngày
            </h3>

            <div className="space-y-2">
              {[
                { time: "05:30 - 07:00", label: "Sáng sớm (Khởi động ngày mới)", density: 25, status: "Thoáng đãng", color: "bg-emerald-500" },
                { time: "07:00 - 08:30", label: "Cao điểm sáng", density: 55, status: "Vừa phải", color: "bg-teal-500" },
                { time: "08:30 - 11:30", label: "Khung giờ vàng sáng (Rất thoải mái)", density: 20, status: "Rất vắng", color: "bg-emerald-400" },
                { time: "11:30 - 14:00", label: "Buổi trưa (Nghỉ trưa công sở)", density: 35, status: "Thoáng", color: "bg-emerald-500" },
                { time: "14:00 - 16:30", label: "Khung giờ vàng chiều", density: 30, status: "Thoáng", color: "bg-emerald-400" },
                { time: "17:00 - 19:30", label: "Cao điểm tối (Sau giờ làm)", density: 85, status: "Đông vui", color: "bg-orange-500" },
                { time: "19:30 - 22:00", label: "Buổi tối muộn (Thư giãn nhẹ nhàng)", density: 40, status: "Dễ chịu", color: "bg-teal-400" },
              ].map((row, i) => (
                <div
                  key={i}
                  className="p-3 bg-[#090d14] rounded-lg border border-white/[0.07] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="w-40 shrink-0">
                    <p className="font-mono font-medium text-white tabular-nums">{row.time}</p>
                    <p className="text-[10px] text-zinc-500 truncate">{row.label}</p>
                  </div>
                  <div className="flex-1 flex items-center gap-3">
                    <div className="flex-1 h-2 bg-zinc-800 rounded-full overflow-hidden">
                      <div className={`h-full ${row.color}`} style={{ width: `${row.density}%` }} />
                    </div>
                    <span className="w-16 text-right font-mono font-medium text-zinc-400 text-[11px] tabular-nums">
                      {row.density}%
                    </span>
                  </div>
                  <span className="w-24 text-right text-[10px] font-medium text-zinc-400 shrink-0">
                    {row.status}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right: Holiday Notes & Amenities */}
        <div className="space-y-6">
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 space-y-3.5">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" /> Dịch vụ miễn phí đi kèm
            </h3>
            <div className="space-y-2 text-xs text-zinc-300">
              {[
                "Khăn tập mềm vô trùng phát tại quầy lễ tân",
                "Nước ion kiềm & trà thảo mộc miễn phí",
                "Phòng xông hơi đá muối & xông hơi ướt",
                "Tủ Locker điện tử FaceID riêng biệt",
                "Bãi đỗ xe ô tô & xe máy an ninh 24/7",
                "Wifi tốc độ cao 500Mbps toàn sàn",
              ].map((item, idx) => (
                <div key={idx} className="flex items-center gap-2.5 p-2 rounded-lg bg-[#090d14] border border-white/[0.05]">
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 space-y-2.5">
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Info className="w-4 h-4 text-amber-400" /> Ghi chú ngày lễ
            </h3>
            <p className="text-xs text-zinc-400 leading-relaxed">{holidayNote}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
