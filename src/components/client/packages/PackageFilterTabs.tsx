"use client";

import { Dumbbell, UserCheck, LayoutGrid } from "lucide-react";

export type PackageTabType = "all" | "gym" | "pt";

interface PackageFilterTabsProps {
  activeTab: PackageTabType;
  onTabChange: (tab: PackageTabType) => void;
  membershipCount?: number;
  ptCount?: number;
}

export default function PackageFilterTabs({
  activeTab,
  onTabChange,
  membershipCount,
  ptCount,
}: PackageFilterTabsProps) {
  const totalCount =
    (membershipCount !== undefined ? membershipCount : 0) +
    (ptCount !== undefined ? ptCount : 0);

  const tabs: {
    id: PackageTabType;
    label: string;
    icon: typeof LayoutGrid;
    count?: number;
    colorActive: string;
  }[] = [
    {
      id: "all",
      label: "Tất cả gói tập",
      icon: LayoutGrid,
      count: totalCount > 0 ? totalCount : undefined,
      colorActive: "bg-emerald-500 text-zinc-950 border-emerald-500 shadow-emerald-500/20",
    },
    {
      id: "gym",
      label: "Gói hội viên Gym",
      icon: Dumbbell,
      count: membershipCount,
      colorActive: "bg-emerald-500 text-zinc-950 border-emerald-500 shadow-emerald-500/20",
    },
    {
      id: "pt",
      label: "Gói luyện PT",
      icon: UserCheck,
      count: ptCount,
      colorActive: "bg-emerald-500 text-zinc-950 border-emerald-500 shadow-emerald-500/20",
    },
  ];

  return (
    <div className="flex flex-wrap justify-center items-center gap-2 border-b border-zinc-800/40 pb-5">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            type="button"
            onClick={() => onTabChange(tab.id)}
            className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all duration-200 border flex items-center gap-2 uppercase tracking-wider cursor-pointer ${
              isActive
                ? `${tab.colorActive} shadow-lg font-black`
                : "bg-[#0d1527] text-zinc-400 border-[#1a2438] hover:text-zinc-200 hover:border-zinc-700/80"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`ml-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
                  isActive
                    ? "bg-zinc-950/20 text-zinc-950"
                    : "bg-zinc-800 text-zinc-400"
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}
