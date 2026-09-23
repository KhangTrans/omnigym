"use client";

import React from "react";
import { Dumbbell } from "lucide-react";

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
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#0d1527] border border-[#1a2438] rounded-3xl p-6 lg:p-8 space-y-6">
        <div>
          <h2 className="text-xl font-black text-white tracking-tight flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" /> Hệ Thống Trang Thiết Bị Chuẩn Thi Đấu Olympic
          </h2>
          <p className="text-xs text-zinc-400 mt-1">
            Tất cả máy móc tại OmniGym đều được nhập khẩu nguyên kiện chính hãng, bảo trì định kỳ hàng tuần.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {equipments.map((eq, idx) => (
            <div key={idx} className="bg-[#070b13] border border-[#1a2438] rounded-2xl p-5 space-y-3">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[10px] font-black text-emerald-400 uppercase tracking-widest">
                    {eq.brand}
                  </span>
                  <h3 className="text-sm font-extrabold text-white mt-0.5">{eq.category}</h3>
                </div>
                <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 rounded text-[9px] font-bold">
                  Chính hãng
                </span>
              </div>

              <p className="text-xs text-zinc-400 leading-relaxed">{eq.feature}</p>

              <div className="pt-2 border-t border-zinc-850 space-y-1">
                <span className="text-[9px] text-zinc-500 font-bold uppercase tracking-wider block">
                  Thiết bị tiêu biểu:
                </span>
                <div className="flex flex-wrap gap-1">
                  {eq.models.map((m, i) => (
                    <span
                      key={i}
                      className="text-[10px] bg-[#0d1527] px-2 py-0.5 rounded text-zinc-300 border border-zinc-800"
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
