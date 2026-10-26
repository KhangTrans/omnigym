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
            className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors border flex items-center gap-2 cursor-pointer ${
              isActive
                ? "bg-emerald-500 text-zinc-950 border-emerald-500 font-semibold"
                : "bg-[#12151b] text-zinc-400 border-[#1f232b] hover:text-zinc-200 hover:border-[#2e3440]"
            }`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <span>{tab.label}</span>
            {tab.count !== undefined && (
              <span
                className={`ml-1 px-1.5 py-0.5 rounded text-[10px] font-semibold tabular-nums ${
                  isActive
                    ? "bg-zinc-950/20 text-zinc-950"
                    : "bg-[#171b22] text-zinc-400"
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
