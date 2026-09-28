"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Flame,
  Plus,
  Search,
  Filter,
  RefreshCw,
  LayoutGrid,
  Table as TableIcon,
  Video,
  Play,
  X,
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Eye,
  Sparkles,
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
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Detail Modal
  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const fetchExercises = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = await getAccessToken();
      const params = new URLSearchParams();
      if (search.trim()) params.append("search", search.trim());
      if (selectedMuscle !== "Tất cả") params.append("muscle_group", selectedMuscle);
      if (selectedEquipment !== "Tất cả") params.append("equipment", selectedEquipment);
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
      setExercises(json.data || []);
      setTotalCount(json.total || 0);
      setTotalPages(json.totalPages || 1);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải dữ liệu.";
      toast.error("Lỗi tải dữ liệu", message);
    } finally {
      setIsLoading(false);
    }
  }, [getAccessToken, search, selectedMuscle, selectedEquipment, currentPage, toast]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

  const handleOpenDetail = (exercise: ExerciseItem) => {
    setSelectedExercise(exercise);
    setIsPreviewOpen(true);
  };

  const handleCloseDetail = () => {
    setSelectedExercise(null);
    setIsPreviewOpen(false);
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
        <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Tổng số bài tập</span>
            <span className="p-1.5 rounded-md bg-emerald-500/10 text-emerald-400">
              <Layers className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-white">{totalCount}</div>
          <p className="mt-1 text-xs text-zinc-500">Bài tập đang hoạt động trong kho dữ liệu</p>
        </div>

        <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Bài tập chuẩn chung</span>
            <span className="p-1.5 rounded-md bg-blue-500/10 text-blue-400">
              <CheckCircle2 className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-blue-400">
            {exercises.filter((e) => !e.isCustom).length}
          </div>
          <p className="mt-1 text-xs text-zinc-500">Do Quản lý tạo phục vụ toàn hệ thống</p>
        </div>

        <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/50 backdrop-blur">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-zinc-400">Có video thị phạm</span>
            <span className="p-1.5 rounded-md bg-purple-500/10 text-purple-400">
              <Video className="w-4 h-4" />
            </span>
          </div>
          <div className="mt-2 text-2xl font-bold text-purple-400">
            {exercises.filter((e) => !!e.videoUrl).length}
          </div>
          <p className="mt-1 text-xs text-zinc-500">Đã tích hợp video CDN chất lượng cao</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-4">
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
              className="w-full pl-10 pr-4 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition"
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
                <SelectTrigger className="bg-[#0c1424] border-[#1a2438] hover:border-zinc-700 text-xs text-zinc-200">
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
                <SelectTrigger className="bg-[#0c1424] border-[#1a2438] hover:border-zinc-700 text-xs text-zinc-200">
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

            <div className="flex items-center border border-zinc-800 rounded-lg p-0.5 bg-zinc-950">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`p-1.5 rounded text-xs transition ${
                  viewMode === "table"
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-500 hover:text-zinc-300"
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
                    ? "bg-zinc-800 text-white"
                    : "text-zinc-500 hover:text-zinc-300"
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
        <div className="p-16 rounded-xl border border-zinc-800/80 bg-zinc-900/20 text-center space-y-4">
          <div className="inline-flex p-4 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500">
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
        <div className="rounded-xl border border-zinc-800 overflow-hidden bg-zinc-950">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-zinc-300">
              <thead className="bg-zinc-900/80 border-b border-zinc-800 text-zinc-400 uppercase tracking-wider text-[11px]">
                <tr>
                  <th className="py-3 px-4">Tên bài tập</th>
                  <th className="py-3 px-4">Nhóm cơ chính</th>
                  <th className="py-3 px-4">Dụng cụ</th>
                  <th className="py-3 px-4">Video thị phạm</th>
                  <th className="py-3 px-4">Phân loại</th>
                  <th className="py-3 px-4 text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-800/60">
                {exercises.map((ex) => (
                  <tr key={ex.id} className="hover:bg-zinc-900/40 transition">
                    <td className="py-3.5 px-4">
                      <div className="font-semibold text-white">{ex.name}</div>
                      {ex.instruction && (
                        <div className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">
                          {ex.instruction}
                        </div>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {ex.muscle_group}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-zinc-300">
                      {ex.equipment || <span className="text-zinc-600">Không yêu cầu</span>}
                    </td>
                    <td className="py-3.5 px-4">
                      {ex.videoUrl ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
                          <Video className="w-3 h-3" />
                          Có video
                        </span>
                      ) : (
                        <span className="text-zinc-600 text-[11px]">Chưa có</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {ex.isCustom ? (
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] bg-amber-500/10 text-amber-400 border border-amber-500/20">
                          Tùy chỉnh PT
                        </span>
                      ) : (
                        <span className="inline-block px-2 py-0.5 rounded text-[11px] bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                          Chuẩn hệ thống
                        </span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        onClick={() => handleOpenDetail(ex)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-md bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition text-xs"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        Xem chi tiết
                      </button>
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
              className="p-5 rounded-xl border border-zinc-800 bg-zinc-900/40 hover:border-zinc-700 transition flex flex-col justify-between"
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
                  {ex.videoUrl && (
                    <div className="flex items-center gap-1.5 text-purple-400">
                      <Video className="w-3.5 h-3.5" />
                      <span>Có video thị phạm CDN</span>
                    </div>
                  )}
                </div>

                {ex.instruction && (
                  <p className="mt-3 text-xs text-zinc-500 line-clamp-3 bg-zinc-950/60 p-2.5 rounded-lg border border-zinc-800/60">
                    {ex.instruction}
                  </p>
                )}
              </div>

              <div className="mt-4 pt-4 border-t border-zinc-800/80 flex items-center justify-between">
                <span className="text-[11px] text-zinc-500">
                  {ex.isCustom ? "Bài tập HLV" : "Chuẩn hệ thống"}
                </span>
                <button
                  onClick={() => handleOpenDetail(ex)}
                  className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:text-emerald-300 font-medium transition"
                >
                  Chi tiết
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-between pt-4 border-t border-zinc-800 text-xs text-zinc-400">
          <div>
            Trang {currentPage} / {totalPages} (Tổng {totalCount} bài tập)
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 transition"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="p-2 rounded-lg border border-zinc-800 bg-zinc-900 text-zinc-300 hover:bg-zinc-800 disabled:opacity-40 transition"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Detail Modal */}
      {isPreviewOpen && selectedExercise && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in">
          <div className="relative w-full max-w-2xl bg-zinc-950 border border-zinc-800 rounded-2xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
            <div className="p-5 border-b border-zinc-800 flex items-center justify-between">
              <div>
                <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider">
                  Chi Tiết Bài Tập Chuẩn
                </span>
                <h2 className="text-lg font-bold text-white mt-0.5">{selectedExercise.name}</h2>
              </div>
              <button
                onClick={handleCloseDetail}
                className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto space-y-5">
              {/* Tags */}
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                  Nhóm cơ: {selectedExercise.muscle_group}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-zinc-800 text-zinc-300 border border-zinc-700">
                  Dụng cụ: {selectedExercise.equipment || "Không yêu cầu"}
                </span>
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20">
                  {selectedExercise.isCustom ? "Bài tập tùy chỉnh" : "Bài tập chuẩn hệ thống"}
                </span>
              </div>

              {/* Video Player */}
              {selectedExercise.videoUrl ? (
                <div className="space-y-2">
                  <div className="text-xs font-semibold text-zinc-300 flex items-center gap-1.5">
                    <Video className="w-4 h-4 text-purple-400" />
                    Video thị phạm chuẩn:
                  </div>
                  <div className="rounded-xl overflow-hidden border border-zinc-800 bg-black aspect-video flex items-center justify-center">
                    <video
                      src={selectedExercise.videoUrl}
                      controls
                      className="w-full h-full object-contain"
                      preload="metadata"
                    />
                  </div>
                </div>
              ) : (
                <div className="p-4 rounded-xl border border-zinc-800 bg-zinc-900/40 text-xs text-zinc-500 text-center">
                  Bài tập này chưa được đính kèm video thị phạm.
                </div>
              )}

              {/* Instructions */}
              <div className="space-y-2">
                <div className="text-xs font-semibold text-zinc-300">
                  Hướng dẫn kỹ thuật chuẩn & Lưu ý an toàn:
                </div>
                <div className="p-4 rounded-xl bg-zinc-900/60 border border-zinc-800/80 text-xs text-zinc-300 whitespace-pre-line leading-relaxed font-sans">
                  {selectedExercise.instruction || "Chưa có nội dung hướng dẫn chi tiết."}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-zinc-800 bg-zinc-900/50 flex justify-end">
              <button
                onClick={handleCloseDetail}
                className="px-4 py-2 text-xs font-medium text-zinc-300 bg-zinc-800 hover:bg-zinc-700 rounded-lg transition"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
