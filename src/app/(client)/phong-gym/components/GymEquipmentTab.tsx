"use client";

import React from "react";
import { Dumbbell, ShieldCheck } from "lucide-react";

export default function GymEquipmentTab() {
  const equipments = [
    {
      brand: "Technogym (Italy)",
      category: "Cardio & Smart Treadmills",
      models: ["Skillrun TX", "Excite Live Synchro", "Skillbike Pro"],
      feature: "Màn hình cảm ứng 21 inch mô phỏng cung đường chạy thực tế, cảm biến nhịp tim Polar.",
    },
    {
      brand: "Eleiko (Sweden)",
      category: "Olympic Powerlifting & Barbells",
      models: ["IPF Competition Bar 20kg", "IWF Training Bar", "Bumper Plates"],
      feature: "Thép Thụy Điển chịu tải 1,500kg, độ nhám Knurl chuẩn thi đấu quốc tế không trơn trượt.",
    },
    {
      brand: "Rogue Fitness (USA)",
      category: "Squat Racks & Rig Systems",
      models: ["Monster Lite Rigs", "Monster Squat Stand", "Safety Spotter Arms"],
      feature: "Thép hộp 3x3 inch siêu vững chãi, chốt an toàn khóa tải trọng nặng tuyệt đối.",
    },
    {
      brand: "Life Fitness (USA)",
      category: "Selectorized Pin-loaded Machines",
      models: ["Signature Series Chest Press", "Lat Pulldown Pro", "Leg Extension"],
      feature: "Đường chuyển động công thái học mô phỏng chính xác trục khớp xương tự nhiên.",
    },
    {
      brand: "InBody (Korea)",
      category: "Medical Body Composition Analyzer",
      models: ["InBody 770 Clinical Grade"],
      feature: "Đo lường 6 tần số dòng điện sinh học, phân tích nước nội bào/ngoại bào và mỡ nội tạng.",
    },
    {
      brand: "Concept2 (USA)",
      category: "Indoor Rowing & SkiErg",
      models: ["Model D Rower PM5", "SkiErg Stand"],
      feature: "Bánh đà kháng lực gió tự nhiên, tiêu chuẩn rèn luyện thể lực của các vận động viên Olympic.",
    },
  ];

  return (
    <div className="space-y-6">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 lg:p-8 space-y-6">
        <div>
          <h2 className="text-lg font-semibold text-white tracking-tight flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" /> Hệ thống trang thiết bị chuẩn Olympic
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Tất cả máy móc tại OmniGym đều được nhập khẩu nguyên kiện chính hãng, bảo trì định kỳ hàng tuần.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {equipments.map((eq, idx) => (
            <div key={idx} className="bg-[#090d14] border border-white/[0.07] rounded-xl p-4 sm:p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-semibold text-emerald-400 uppercase tracking-wider">
                    {eq.brand}
                  </span>
                  <h3 className="text-sm font-semibold text-white mt-0.5">{eq.category}</h3>
                </div>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded-full text-[10px] font-medium border border-emerald-500/20">
                  <ShieldCheck className="w-3 h-3" /> Chính hãng
                </span>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">{eq.feature}</p>

              <div className="pt-2 border-t border-white/[0.07] space-y-1">
                <span className="text-[10px] text-zinc-500 font-medium uppercase tracking-wider block">
                  Thiết bị tiêu biểu:
                </span>
                <div className="flex flex-wrap gap-1">
                  {eq.models.map((m, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-[#111622] px-2 py-0.5 rounded text-zinc-300 border border-white/[0.07]"
                    >
                      {m}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
