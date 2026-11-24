"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import useSWR from "swr";
import { useAuth } from "@/app/AuthProvider";
import {
  Flame,
  Plus,
  Search,
  RefreshCw,
  LayoutGrid,
  Table as TableIcon,
  Video,
  ChevronLeft,
  ChevronRight,
  Eye,
  Inbox,
  Loader2,
  CheckCircle2,
  Dumbbell,
  Layers,
  ArrowRight,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface ExerciseItem {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  level?: string | null;
  videoUrl: string | null;
  instruction: string | null;
  isCustom: boolean;
  acc_id: string | null;
  accounts?: {
    id: string;
    email: string;
    managers?: {
      fullName: string;
      managerCode?: string;
    } | null;
  } | null;
}

const MUSCLE_GROUPS = [
  { value: "Tất cả", label: "All Muscles" },
  { value: "Ngực", label: "Chest" },
  { value: "Lưng", label: "Back" },
  { value: "Bụng", label: "Abs" },
  { value: "Chân", label: "Legs" },
  { value: "Vai", label: "Shoulders" },
  { value: "Tay trước", label: "Biceps" },
  { value: "Tay sau", label: "Triceps" },
];

const EQUIPMENTS = [
  { value: "Tất cả", label: "All Equipment" },
  { value: "Tạ đơn", label: "Dumbbell" },
  { value: "Tạ đòn", label: "Barbell" },
  { value: "Máy khối", label: "Machine" },
  { value: "Dây cáp", label: "Cable" },
  { value: "Trọng lượng cơ thể", label: "Bodyweight" },
];

const LEVEL_OPTIONS = [
  { value: "Tất cả", label: "All Levels" },
  { value: "Mới bắt đầu", label: "Beginner" },
  { value: "Trung bình", label: "Intermediate" },
  { value: "Nâng cao", label: "Advanced" },
];

function formatMuscleLabel(val: string): string {
  const match = MUSCLE_GROUPS.find((m) => m.value.toLowerCase() === val?.toLowerCase());
  return match ? match.label : val;
}

function formatEquipmentLabel(val: string | null): string {
  if (!val) return "None (Bodyweight)";
  const match = EQUIPMENTS.find((e) => e.value.toLowerCase() === val?.toLowerCase());
  return match ? match.label : val;
}

export default function AdminExercisesPage() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  // Role check: Staff cannot access exercise library
  useEffect(() => {
    if (!authLoading && user) {
      const role = (user.role || "").toUpperCase();
      const roles = (user.roles || []).map((r) => r.toUpperCase());
      const allRoles = Array.from(new Set([role, ...roles]));
      const isAllowed =
        allRoles.includes("MANAGER") ||
        allRoles.includes("ADMIN") ||
        allRoles.includes("SYSTEM_ADMIN");

      if (!isAllowed) {
        toast.error("Access Denied", "You do not have permission to access the exercise library.");
        router.replace("/admin/dashboard");
      }
    }
  }, [authLoading, user, router, toast]);

  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Filters & Search & Pagination
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("Tất cả");
  const [selectedEquipment, setSelectedEquipment] = useState("Tất cả");
  const [selectedLevel, setSelectedLevel] = useState("Tất cả");
  const [currentPage, setCurrentPage] = useState(1);

  // SWR Cache for exercise library
  const swrKey = [
    "/api/exercises",
    {
      search: search.trim() || undefined,
      muscle_group: selectedMuscle !== "Tất cả" ? selectedMuscle : undefined,
      equipment: selectedEquipment !== "Tất cả" ? selectedEquipment : undefined,
      level: selectedLevel !== "Tất cả" ? selectedLevel : undefined,
      isCustom: "false",
      page: currentPage,
      limit: "12",
    },
  ];

  const { data: json, isLoading, isValidating, mutate } = useSWR(swrKey);

  const exercises: ExerciseItem[] = json?.data || [];
  const totalCount: number = json?.total || 0;
  const standardCount: number =
    json?.standardCount !== undefined
      ? json.standardCount
      : (json?.data || []).filter((e: ExerciseItem) => !e.isCustom).length;
  const withVideoCount: number =
    json?.withVideoCount !== undefined
      ? json.withVideoCount
      : (json?.data || []).filter((e: ExerciseItem) => !!e.videoUrl).length;
  const totalPages: number = json?.totalPages || 1;

  const fetchExercises = () => {
    void mutate(undefined, { revalidate: true });
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Header section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between border-b border-zinc-800/80 pb-6">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Flame className="w-5 h-5" />
            </span>
            <h1 className="text-2xl font-bold text-white tracking-tight">
              Standard Exercise Library
            </h1>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Manage and expand standard exercises shared across all trainers and members for workouts and lesson plans.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => fetchExercises()}
            disabled={isValidating}
            className="refresh-data-button flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition disabled:opacity-50 cursor-pointer"
            title="Refresh exercise list"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isValidating ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <Link
            href="/admin/exercises/create"
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg shadow-lg shadow-emerald-500/20 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Add New Exercise
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl border border-white/[0.07] bg-[#111622]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Total Exercises</span>
            <span className="p-1.5 rounded-lg bg-white/[0.06] text-white border border-white/[0.08]">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-white tabular-nums">{totalCount}</div>
          <p className="mt-1 text-xs text-zinc-500">Active exercises in database</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/[0.07] bg-[#111622]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Standard System Exercises</span>
            <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-400 tabular-nums">
            {standardCount}
          </div>
          <p className="mt-1 text-xs text-zinc-500">Created by managers for global gym usage</p>
        </div>

        <div className="p-5 rounded-2xl border border-white/[0.07] bg-[#111622]">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">With Video Demo</span>
            <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              <Video className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-cyan-400 tabular-nums">
            {withVideoCount}
          </div>
          <p className="mt-1 text-xs text-zinc-500">Integrated high-quality CDN video demos</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl border border-white/[0.07] bg-[#111622] space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search exercises by name..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#090d14] border border-white/[0.08] rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-white/25 transition"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div className="w-48">
              <Select
                value={selectedMuscle}
                onValueChange={(val) => {
                  setSelectedMuscle(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200">
                  <SelectValue placeholder="Muscle Group" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  {MUSCLE_GROUPS.map((mg) => (
                    <SelectItem key={mg.value} value={mg.value}>
                      {mg.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-52">
              <Select
                value={selectedEquipment}
                onValueChange={(val) => {
                  setSelectedEquipment(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200">
                  <SelectValue placeholder="Equipment" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  {EQUIPMENTS.map((eq) => (
                    <SelectItem key={eq.value} value={eq.value}>
                      {eq.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-44">
              <Select
                value={selectedLevel}
                onValueChange={(val) => {
                  setSelectedLevel(val);
                  setCurrentPage(1);
                }}
              >
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200">
                  <SelectValue placeholder="Level" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  {LEVEL_OPTIONS.map((lvl) => (
                    <SelectItem key={lvl.value} value={lvl.value}>
                      {lvl.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center border border-white/[0.08] rounded-xl p-0.5 bg-[#090d14]">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                  viewMode === "table"
                    ? "bg-white/[0.1] text-white shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="Table view"
              >
                <TableIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg text-xs transition cursor-pointer ${
                  viewMode === "grid"
                    ? "bg-white/[0.1] text-white shadow-xs"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="Grid card view"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      {isLoading ? (
        <div className="p-16 flex flex-col items-center justify-center text-center space-y-3">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-zinc-400">Loading exercise database...</p>
        </div>
      ) : exercises.length === 0 ? (
        <div className="p-16 rounded-2xl border border-white/[0.08] bg-[#111622] text-center space-y-4">
          <div className="inline-flex p-4 rounded-full bg-[#090d14] border border-white/[0.08] text-zinc-500">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">No matching exercises found</h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              No exercises match your search criteria. Try adjusting your filters or adding a new exercise.
            </p>
          </div>
          <Link
            href="/admin/exercises/create"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 rounded-xl transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Add New Exercise
          </Link>
        </div>
      ) : viewMode === "table" ? (
        <div className="rounded-2xl border border-white/[0.07] overflow-hidden bg-[#111622] shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-[#090d14] border-b border-white/[0.07] text-zinc-400 uppercase tracking-wider text-[11px] font-semibold">
                <tr>
                  <th className="py-3.5 px-4 min-w-[240px] whitespace-nowrap">Exercise Name</th>
                  <th className="py-3.5 px-4 min-w-[140px] whitespace-nowrap text-center">Primary Muscle</th>
                  <th className="py-3.5 px-4 min-w-[140px] whitespace-nowrap text-center">Equipment</th>
                  <th className="py-3.5 px-4 min-w-[130px] whitespace-nowrap text-center">Level</th>
                  <th className="py-3.5 px-4 min-w-[130px] whitespace-nowrap text-center">Demo Video</th>
                  <th className="py-3.5 px-4 min-w-[90px] whitespace-nowrap text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {exercises.map((ex) => (
                  <tr key={ex.id} className="hover:bg-white/[0.03] transition-colors group">
                    <td className="py-3.5 px-4 min-w-[240px]">
                      <Link
                        href={`/admin/exercises/${ex.id}`}
                        className="font-bold text-white group-hover:text-emerald-400 transition block"
                      >
                        {ex.name}
                      </Link>
                      {ex.instruction && (
                        <div className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5 max-w-md">
                          {ex.instruction}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-center">
                      <span className="inline-flex items-center justify-center px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap shadow-sm">
                        {formatMuscleLabel(ex.muscle_group)}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300 whitespace-nowrap text-center text-xs">
                      {formatEquipmentLabel(ex.equipment)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-center">
                      {(() => {
                        const lvl = (ex.level || "Mới bắt đầu").trim();
                        const isBeg = lvl.toLowerCase().includes("mới") || lvl.toLowerCase().includes("bắt đầu") || lvl.toLowerCase().includes("begin");
                        const isAdv = lvl.toLowerCase().includes("nâng cao") || lvl.toLowerCase().includes("khó") || lvl.toLowerCase().includes("advanc");
                        return isBeg ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Beginner
                          </span>
                        ) : isAdv ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/20 whitespace-nowrap shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            Advanced
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap shadow-sm">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Intermediate
                          </span>
                        );
                      })()}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-center">
                      {ex.videoUrl ? (
                        <span className="inline-flex items-center justify-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap shadow-sm">
                          <Video className="w-3.5 h-3.5" />
                          Has Video
                        </span>
                      ) : (
                        <span className="text-zinc-600 text-xs whitespace-nowrap">None</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-center whitespace-nowrap">
                      <Link
                        href={`/admin/exercises/${ex.id}`}
                        className="inline-flex p-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                        title="View exercise details"
                      >
                        <Eye className="w-4 h-4" />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {exercises.map((ex) => (
            <div
              key={ex.id}
              className="p-5 rounded-2xl border border-white/[0.07] bg-[#111622] hover:border-white/20 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-white text-sm line-clamp-1">{ex.name}</h3>
                  <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium bg-white/[0.06] text-zinc-200 border border-white/[0.08]">
                    {formatMuscleLabel(ex.muscle_group)}
                  </span>
                </div>

                <div className="mt-3 text-xs text-zinc-400 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Equipment: {formatEquipmentLabel(ex.equipment)}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-500">Level:</span>
                    {(() => {
                      const lvl = (ex.level || "Mới bắt đầu").trim();
                      const isBeg = lvl.toLowerCase().includes("mới") || lvl.toLowerCase().includes("bắt đầu") || lvl.toLowerCase().includes("begin");
                      const isAdv = lvl.toLowerCase().includes("nâng cao") || lvl.toLowerCase().includes("khó") || lvl.toLowerCase().includes("advanc");
                      return isBeg ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Beginner
                        </span>
                      ) : isAdv ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          Advanced
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          Intermediate
                        </span>
                      );
                    })()}
                  </div>
                  {ex.videoUrl && (
                    <div className="flex items-center gap-1.5 text-purple-400">
                      <Video className="w-3.5 h-3.5" />
                      <span>Demo video available</span>
                    </div>
                  )}
                </div>

                {ex.instruction && (
                  <p className="mt-3 text-xs text-zinc-400 line-clamp-3 bg-[#090d14] p-2.5 rounded-xl border border-white/[0.08]">
                    {ex.instruction}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-white/[0.07] flex items-center justify-end">
                <Link
                  href={`/admin/exercises/${ex.id}`}
                  className="inline-flex items-center gap-1 text-xs text-zinc-300 hover:text-white font-medium transition"
                >
                  View Details
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-white/[0.07] text-xs text-zinc-400">
          <div className="tabular-nums">
            Page {currentPage} of {totalPages} ({totalCount} total exercises)
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="p-2 rounded-xl border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="p-2 rounded-xl border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white disabled:opacity-40 transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
