"use client";

import React, { useRef, useEffect } from "react";
import {
  Info,
  Layers,
  Dumbbell,
  Clock,
  Users,
  ShieldCheck,
  MapPin,
  Star,
  ChevronDown,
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
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const activeBtnRef = useRef<HTMLButtonElement>(null);

  const tabs = [
    {
      id: "overview",
      label: "Tổng Quan & Không Gian",
      shortLabel: "Tổng quan",
      icon: <Info className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />,
    },
    {
      id: "zones",
      label: "Khu Vực & Tiện Ích",
      shortLabel: "Khu vực & Tiện ích",
      icon: <Layers className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />,
    },
    {
      id: "equipment",
      label: "Trang Thiết Bị Olympic",
      shortLabel: "Thiết bị",
      icon: <Dumbbell className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />,
    },
    {
      id: "schedule",
      label: "Lịch Mở Cửa & Giờ Vàng",
      shortLabel: "Lịch mở cửa",
      icon: <Clock className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />,
    },
    {
      id: "coaches",
      label: "Đội Ngũ HLV / PT",
      shortLabel: "HLV / PT",
      icon: <Users className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />,
    },
    {
      id: "rules",
      label: "Nội Quy Sàn Tập",
      shortLabel: "Nội quy",
      icon: <ShieldCheck className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />,
    },
    {
      id: "location",
      label: "Vị Trí & Đỗ Xe",
      shortLabel: "Vị trí & Bản đồ",
      icon: <MapPin className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />,
    },
    {
      id: "reviews",
      label: `Đánh Giá (${reviewsCount})`,
      shortLabel: `Đánh giá (${reviewsCount})`,
      icon: <Star className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />,
    },
  ];

  // Auto scroll active tab into view when selected
  useEffect(() => {
    if (activeBtnRef.current) {
      activeBtnRef.current.scrollIntoView({
        behavior: "smooth",
        inline: "center",
        block: "nearest",
      });
    }
  }, [activeTab]);

  return (
    <div className="space-y-2">
      {/* 1. Mobile Quick Dropdown Selector (< 640px) */}
      <div className="sm:hidden relative">
        <label className="text-[10px] font-bold text-zinc-500 uppercase tracking-wider block mb-1">
          Chuyên mục đang xem:
        </label>
        <div className="relative">
          <select
            value={activeTab}
            onChange={(e) => setActiveTab(e.target.value as ClientGymTabType)}
            className="w-full appearance-none bg-[#0e1628] border border-emerald-500/40 rounded-xl px-4 py-3 text-xs font-bold text-white pr-10 focus:outline-none focus:ring-1 focus:ring-emerald-500 shadow-lg"
          >
            {tabs.map((tab) => (
              <option key={tab.id} value={tab.id} className="bg-[#0b101d] text-white">
                {tab.label}
              </option>
            ))}
          </select>
          <div className="absolute right-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-emerald-400">
            <ChevronDown className="w-4 h-4" />
          </div>
        </div>
      </div>

      {/* 2. Responsive Scrollable Pill Tabs */}
      <div className="relative">
        <div
          ref={scrollContainerRef}
          className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1.5 pt-0.5 border-b border-zinc-800 text-[11px] sm:text-xs font-bold scrollbar-none snap-x snap-mandatory"
          style={{ WebkitOverflowScrolling: "touch" }}
        >
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                ref={isActive ? activeBtnRef : null}
                onClick={() => setActiveTab(tab.id as ClientGymTabType)}
                className={`flex items-center gap-1.5 sm:gap-2 px-3 sm:px-4 py-2 sm:py-2.5 rounded-xl whitespace-nowrap transition-all cursor-pointer border shrink-0 snap-center ${
                  isActive
                    ? "bg-emerald-500 text-zinc-950 font-black border-emerald-500 shadow-md shadow-emerald-500/20 scale-[1.02]"
                    : "bg-[#0d1527] text-zinc-400 border-[#1a2438] hover:text-white hover:border-zinc-700 active:scale-95"
                }`}
              >
                {tab.icon}
                <span className="sm:hidden">{tab.shortLabel}</span>
                <span className="hidden sm:inline">{tab.label}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
