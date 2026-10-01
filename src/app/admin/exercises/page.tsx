"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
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
import { useAuth } from "@/app/AuthProvider";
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
  "Tất cả",
  "Ngực",
  "Lưng",
  "Bụng",
  "Chân",
  "Vai",
  "Tay trước",
  "Tay sau",
];

const EQUIPMENTS = [
  "Tất cả",
  "Tạ đơn",
  "Tạ đòn",
  "Máy khối",
  "Dây cáp",
  "Trọng lượng cơ thể",
];

const LEVEL_OPTIONS = [
  "Tất cả",
  "Mới bắt đầu",
  "Trung bình",
  "Nâng cao",
];

export default function AdminExercisesPage() {
  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Filters & Search & Pagination
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("Tất cả");
  const [selectedEquipment, setSelectedEquipment] = useState("Tất cả");
  const [selectedLevel, setSelectedLevel] = useState("Tất cả");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [standardCount, setStandardCount] = useState(0);
  const [withVideoCount, setWithVideoCount] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);

  const fetchExercises = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      setIsLoading(true);
      try {
        const token = await getAccessToken();
        const params = new URLSearchParams();
        if (search.trim()) params.append("search", search.trim());
        if (selectedMuscle !== "Tất cả") params.append("muscle_group", selectedMuscle);
        if (selectedEquipment !== "Tất cả") params.append("equipment", selectedEquipment);
        if (selectedLevel !== "Tất cả") params.append("level", selectedLevel);
        params.append("isCustom", "false");
        params.append("page", currentPage.toString());
        params.append("limit", "12");

        const res = await fetch(`/api/exercises?${params.toString()}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!res.ok) {
          throw new Error("Không thể tải danh sách bài tập từ hệ thống.");
        }

        const json = await res.json();
        if (!ignore) {
          setExercises(json.data || []);
          setTotalCount(json.total || 0);
          setStandardCount(
            json.standardCount !== undefined
              ? json.standardCount
              : (json.data || []).filter((e: ExerciseItem) => !e.isCustom).length
          );
          setWithVideoCount(
            json.withVideoCount !== undefined
              ? json.withVideoCount
              : (json.data || []).filter((e: ExerciseItem) => !!e.videoUrl).length
          );
          setTotalPages(json.totalPages || 1);
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message = err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.";
          toast.error("Lỗi tải dữ liệu", message);
        }
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, [getAccessToken, search, selectedMuscle, selectedEquipment, selectedLevel, currentPage, refreshKey, toast]);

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
              Kho Bài Tập Chuẩn Hệ Thống
            </h1>
          </div>
          <p className="mt-1 text-sm text-zinc-400">
            Quản lý và bổ sung các bài tập chuẩn dùng chung cho toàn bộ Huấn luyện viên và Hội viên tra cứu, lập giáo án.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => fetchExercises()}
            disabled={isLoading}
            className="flex items-center gap-2 px-3.5 py-2 text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition disabled:opacity-50"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Làm mới
          </button>
          <Link
            href="/admin/exercises/create"
            className="flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg shadow-lg shadow-emerald-500/20 transition active:scale-95"
          >
            <Plus className="w-4 h-4" />
            Khai Báo Bài Tập Mới
          </Link>
        </div>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="p-4 rounded-xl border border-[#1a2438] bg-[#0c1424]/60 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Tổng số bài tập</span>
            <span className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{totalCount}</div>
          <p className="mt-1 text-xs text-zinc-500">Bài tập đang hoạt động trong kho dữ liệu</p>
        </div>

        <div className="p-4 rounded-xl border border-[#1a2438] bg-[#0c1424]/60 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Bài tập chuẩn chung</span>
            <span className="p-1.5 rounded-md bg-blue-500/10 text-blue-400 border border-blue-500/20">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-400">
            {standardCount}
          </div>
          <p className="mt-1 text-xs text-zinc-500">Do Quản lý tạo phục vụ toàn hệ thống</p>
        </div>

        <div className="p-4 rounded-xl border border-[#1a2438] bg-[#0c1424]/60 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Có video thị phạm</span>
            <span className="p-1.5 rounded-md bg-purple-500/10 text-purple-400 border border-purple-500/20">
              <Video className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-400">
            {withVideoCount}
          </div>
          <p className="mt-1 text-xs text-zinc-500">Đã tích hợp video CDN chất lượng cao</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl border border-[#1a2438] bg-[#0c1424]/60 space-y-4">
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
              placeholder="Tìm kiếm bài tập theo tên..."
              className="w-full pl-10 pr-4 py-2 text-xs bg-[#121c32]/60 border border-[#1a2438] rounded-lg text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition"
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
                <SelectTrigger className="bg-[#121c32]/80 border-[#1a2438] hover:border-zinc-700 text-xs text-zinc-200">
                  <SelectValue placeholder="Nhóm cơ" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  <SelectItem value="Tất cả">Nhóm cơ: Tất cả</SelectItem>
                  {MUSCLE_GROUPS.filter((mg) => mg !== "Tất cả").map((mg) => (
                    <SelectItem key={mg} value={mg}>
                      {mg}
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
                <SelectTrigger className="bg-[#121c32]/80 border-[#1a2438] hover:border-zinc-700 text-xs text-zinc-200">
                  <SelectValue placeholder="Dụng cụ" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  <SelectItem value="Tất cả">Dụng cụ: Tất cả</SelectItem>
                  {EQUIPMENTS.filter((eq) => eq !== "Tất cả").map((eq) => (
                    <SelectItem key={eq} value={eq}>
                      {eq}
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
                <SelectTrigger className="bg-[#121c32]/80 border-[#1a2438] hover:border-zinc-700 text-xs text-zinc-200">
                  <SelectValue placeholder="Mức độ" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  <SelectItem value="Tất cả">Mức độ: Tất cả</SelectItem>
                  {LEVEL_OPTIONS.filter((lvl) => lvl !== "Tất cả").map((lvl) => (
                    <SelectItem key={lvl} value={lvl}>
                      {lvl}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex items-center border border-[#1a2438] rounded-lg p-0.5 bg-[#121c32]/80">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded text-xs transition ${
                  viewMode === "table"
                    ? "bg-[#1e2f52] text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="Dạng bảng"
              >
                <TableIcon className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded text-xs transition ${
                  viewMode === "grid"
                    ? "bg-[#1e2f52] text-white shadow-sm"
                    : "text-zinc-400 hover:text-zinc-200"
                }`}
                title="Dạng thẻ lưới"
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
          <p className="text-sm text-zinc-400">Đang truy xuất kho dữ liệu bài tập...</p>
        </div>
      ) : exercises.length === 0 ? (
        <div className="p-16 rounded-xl border border-[#1a2438] bg-[#0c1424]/40 text-center space-y-4">
          <div className="inline-flex p-4 rounded-full bg-[#121c32] border border-[#1a2438] text-zinc-500">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">Chưa có bài tập nào phù hợp</h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Không tìm thấy bài tập nào khớp với tiêu chí tìm kiếm. Hãy thử điều chỉnh bộ lọc hoặc khai báo bài tập mới.
            </p>
          </div>
          <Link
            href="/admin/exercises/create"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 rounded-lg transition"
          >
            <Plus className="w-4 h-4" />
            Khai Báo Bài Tập Mới
          </Link>
        </div>
      ) : viewMode === "table" ? (
        <div className="rounded-2xl border border-[#1a2438] overflow-hidden bg-[#0c1424]/60 shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-[#121c32]/80 border-b border-[#1a2438] text-zinc-400 uppercase tracking-wider text-[11px] font-bold">
                <tr>
                  <th className="py-3 px-4 min-w-[240px]">Tên bài tập</th>
                  <th className="py-3 px-4 w-36 whitespace-nowrap text-center">Nhóm cơ chính</th>
                  <th className="py-3 px-4 w-36 whitespace-nowrap text-center">Dụng cụ</th>
                  <th className="py-3 px-4 w-32 whitespace-nowrap text-center">Mức độ</th>
                  <th className="py-3 px-4 w-36 whitespace-nowrap text-center">Video thị phạm</th>
                  <th className="py-3 px-4 w-32 whitespace-nowrap text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#1a2438]">
                {exercises.map((ex) => (
                  <tr key={ex.id} className="hover:bg-[#121c32]/50 transition-colors">
                    <td className="py-3.5 px-4 min-w-[240px]">
                      <Link
                        href={`/admin/exercises/${ex.id}`}
                        className="font-semibold text-white hover:text-emerald-400 transition block"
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
                      <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                        {ex.muscle_group}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300 whitespace-nowrap text-center text-xs">
                      {ex.equipment || <span className="text-zinc-600">Không yêu cầu</span>}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-center">
                      {(() => {
                        const lvl = (ex.level || "Mới bắt đầu").trim();
                        const isBeg = lvl.toLowerCase().includes("mới") || lvl.toLowerCase().includes("bắt đầu");
                        const isAdv = lvl.toLowerCase().includes("nâng cao") || lvl.toLowerCase().includes("khó");
                        return isBeg ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                            Mới bắt đầu
                          </span>
                        ) : isAdv ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            Nâng cao
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                            Trung bình
                          </span>
                        );
                      })()}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-center">
                      {ex.videoUrl ? (
                        <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
                          <Video className="w-3.5 h-3.5" />
                          Có video
                        </span>
                      ) : (
                        <span className="text-zinc-600 text-xs whitespace-nowrap">Chưa có</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right whitespace-nowrap">
                      <Link
                        href={`/admin/exercises/${ex.id}`}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#121c32] hover:bg-[#1a2b4b] text-sky-400 hover:text-sky-300 border border-[#1a2b4b] transition-colors text-xs font-medium whitespace-nowrap shadow-sm"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Chi tiết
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
              className="p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 hover:bg-[#101b30]/60 transition-all flex flex-col justify-between"
            >
              <div>
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold text-white text-sm line-clamp-1">{ex.name}</h3>
                  <span className="shrink-0 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {ex.muscle_group}
                  </span>
                </div>

                <div className="mt-3 text-xs text-zinc-400 space-y-1.5">
                  <div className="flex items-center gap-1.5">
                    <Dumbbell className="w-3.5 h-3.5 text-zinc-500" />
                    <span>Dụng cụ: {ex.equipment || "Không yêu cầu"}</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-zinc-500">Mức độ:</span>
                    {(() => {
                      const lvl = (ex.level || "Mới bắt đầu").trim();
                      const isBeg = lvl.toLowerCase().includes("mới") || lvl.toLowerCase().includes("bắt đầu");
                      const isAdv = lvl.toLowerCase().includes("nâng cao") || lvl.toLowerCase().includes("khó");
                      return isBeg ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                          Mới bắt đầu
                        </span>
                      ) : isAdv ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          Nâng cao
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
                          Trung bình
                        </span>
                      );
                    })()}
                  </div>
                  {ex.videoUrl && (
                    <div className="flex items-center gap-1.5 text-purple-400">
                      <Video className="w-3.5 h-3.5" />
                      <span>Có video thị phạm CDN</span>
                    </div>
                  )}
                </div>

                {ex.instruction && (
                  <p className="mt-3 text-xs text-zinc-400 line-clamp-3 bg-[#121c32]/50 p-2.5 rounded-lg border border-[#1a2438]">
                    {ex.instruction}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-[#1a2438] flex items-center justify-end">
                <Link
                  href={`/admin/exercises/${ex.id}`}
                  className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-medium transition"
                >
                  Chi tiết
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-[#1a2438] text-xs text-zinc-400">
          <div>
            Trang {currentPage} / {totalPages} (Tổng {totalCount} bài tập)
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="p-2 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="p-2 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-300 hover:text-white disabled:opacity-40 transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
