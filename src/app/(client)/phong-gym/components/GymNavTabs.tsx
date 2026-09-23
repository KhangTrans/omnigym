"use client";

import React from "react";
import {
  Info,
  Layers,
  Dumbbell,
  Clock,
  Users,
  ShieldCheck,
  MapPin,
  Star,
} from "lucide-react";

export type ClientGymTabType =
  | "overview"
  | "zones"
  | "equipment"
  | "schedule"
  | "coaches"
  | "rules"
  | "location"
  | "reviews";

interface GymNavTabsProps {
  activeTab: ClientGymTabType;
  setActiveTab: (tab: ClientGymTabType) => void;
  reviewsCount: number;
}

export default function GymNavTabs({
  activeTab,
  setActiveTab,
  reviewsCount,
}: GymNavTabsProps) {
  const tabs = [
    { id: "overview", label: "Tổng Quan & Không Gian", icon: <Info className="w-4 h-4" /> },
    { id: "zones", label: "Khu Vực & Tiện Ích", icon: <Layers className="w-4 h-4" /> },
    { id: "equipment", label: "Trang Thiết Bị Olympic", icon: <Dumbbell className="w-4 h-4" /> },
    { id: "schedule", label: "Lịch Mở Cửa & Giờ Vàng", icon: <Clock className="w-4 h-4" /> },
    { id: "coaches", label: "Đội Ngũ HLV / PT", icon: <Users className="w-4 h-4" /> },
    { id: "rules", label: "Nội Quy Sàn Tập", icon: <ShieldCheck className="w-4 h-4" /> },
    { id: "location", label: "Vị Trí & Đỗ Xe", icon: <MapPin className="w-4 h-4" /> },
    { id: "reviews", label: `Đánh Giá (${reviewsCount})`, icon: <Star className="w-4 h-4" /> },
  ];

  return (
    <div className="flex gap-2 overflow-x-auto pb-1 border-b border-zinc-800 text-xs font-bold scrollbar-none">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => setActiveTab(tab.id as ClientGymTabType)}
          className={`flex items-center gap-2 px-4 py-3 rounded-xl whitespace-nowrap transition-all cursor-pointer border ${
            activeTab === tab.id
              ? "bg-emerald-500 text-zinc-950 font-black border-emerald-500 shadow-md shadow-emerald-500/10"
              : "bg-[#0d1527] text-zinc-400 border-[#1a2438] hover:text-white hover:border-zinc-700"
          }`}
        >
          {tab.icon}
          {tab.label}
        </button>
      ))}
    </div>
  );
}
