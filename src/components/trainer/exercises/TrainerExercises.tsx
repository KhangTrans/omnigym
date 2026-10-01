"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Video, RefreshCw, Search, Layers, CheckCircle2 } from "lucide-react";
import { ButtonLink, OPage, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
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
    } | null;
    trainers?: {
      fullName: string;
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

export function TrainerExercises() {
  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [standardCount, setStandardCount] = useState(0);
  const [withVideoCount, setWithVideoCount] = useState(0);

  // Filters & Search
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("Tất cả");
  const [selectedEquipment, setSelectedEquipment] = useState("Tất cả");
  const [selectedLevel, setSelectedLevel] = useState("Tất cả");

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
        const res = await fetch("/api/exercises?limit=100", {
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
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message =
            err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải danh sách bài tập.";
          toast.error("Lỗi kết nối", message);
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
  }, [getAccessToken, refreshKey, toast]);

  const filteredExercises = useMemo(() => {
    return exercises.filter((e) => {
      // 1. Search name or instruction
      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchesName = e.name.toLowerCase().includes(q);
        const matchesInstruction = (e.instruction || "").toLowerCase().includes(q);
        if (!matchesName && !matchesInstruction) return false;
      }

      // 2. Muscle group
      if (selectedMuscle !== "Tất cả") {
        if (!e.muscle_group.toLowerCase().includes(selectedMuscle.toLowerCase())) {
          return false;
        }
      }

      // 3. Equipment
      if (selectedEquipment !== "Tất cả") {
        const eq = (e.equipment || "").toLowerCase();
        const target = selectedEquipment === "Dây cáp" ? "cáp" : selectedEquipment.toLowerCase();
        if (!eq.includes(target)) {
          return false;
        }
      }

      // 4. Level
      if (selectedLevel !== "Tất cả") {
        const itemLevel = (e.level || "Mới bắt đầu").trim().toLowerCase();
        if (!itemLevel.includes(selectedLevel.toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [exercises, search, selectedMuscle, selectedEquipment, selectedLevel]);

  const cols: Column<ExerciseItem>[] = [
    {
      key: "name",
      header: "Tên bài tập",
      sortable: true,
      value: (e) => e.name,
      cell: (e) => (
        <div className="min-w-[240px]">
          <TextLink to={`/trainer/exercises/${e.id}`}>
            {e.name}
          </TextLink>
          {e.instruction && (
            <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5 max-w-md">
              {e.instruction}
            </p>
          )}
        </div>
      ),
    },
    {
      key: "muscle_group",
      header: "Nhóm cơ chính",
      sortable: true,
      className: "w-36 whitespace-nowrap text-center",
      value: (e) => e.muscle_group,
      cell: (e) => (
        <span className="inline-flex items-center justify-center px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
          {e.muscle_group}
        </span>
      ),
    },
    {
      key: "equipment",
      header: "Dụng cụ",
      sortable: true,
      className: "w-36 whitespace-nowrap text-center",
      value: (e) => e.equipment || "Không yêu cầu",
      cell: (e) => (
        <span className="text-zinc-300 text-xs whitespace-nowrap">
          {e.equipment || <span className="text-zinc-600">Không yêu cầu</span>}
        </span>
      ),
    },
    {
      key: "videoUrl",
      header: "Video thị phạm",
      className: "w-36 whitespace-nowrap text-center",
      cell: (e) =>
        e.videoUrl ? (
          <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
            <Video className="w-3.5 h-3.5" />
            Có video
          </span>
        ) : (
          <span className="text-zinc-600 text-xs whitespace-nowrap">Chưa có</span>
        ),
    },
    {
      key: "level",
      header: "Mức độ",
      sortable: true,
      className: "w-36 whitespace-nowrap text-center",
      value: (e) => e.level || "Mới bắt đầu",
      cell: (e) => {
        const lvl = (e.level || "Mới bắt đầu").trim();
        const isBeg = lvl.toLowerCase().includes("mới") || lvl.toLowerCase().includes("bắt đầu");
        const isAdv = lvl.toLowerCase().includes("nâng cao") || lvl.toLowerCase().includes("khó");
        return isBeg ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Mới bắt đầu
          </span>
        ) : isAdv ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Nâng cao
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Trung bình
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Thao tác",
      className: "w-32 whitespace-nowrap text-right",
      cell: (e) => (
        <TextLink to={`/trainer/exercises/${e.id}`}>
          Chi tiết
        </TextLink>
      ),
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Danh sách bài tập"
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchExercises()}
            disabled={isLoading}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition disabled:opacity-50"
            title="Làm mới danh sách"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Làm mới
          </button>
          <ButtonLink to="/trainer/exercises/create">
            <Plus className="size-4" /> Tạo bài tập tùy chỉnh
          </ButtonLink>
        </div>
      }
    >
      <div className="space-y-4">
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
            <p className="mt-1 text-xs text-zinc-500">Thư viện bài tập chuẩn dùng chung</p>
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

        {/* Filter and Search Bar (matching Admin style) */}
        <div className="p-4 rounded-xl border border-[#1a2438] bg-[#0c1424]/60 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm bài tập theo tên hoặc hướng dẫn..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-[#121c32]/60 border border-[#1a2438] rounded-lg text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="w-48">
                <Select
                  value={selectedMuscle}
                  onValueChange={(val) => setSelectedMuscle(val)}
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
                  onValueChange={(val) => setSelectedEquipment(val)}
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

              <div className="w-48">
                <Select
                  value={selectedLevel}
                  onValueChange={(val) => setSelectedLevel(val)}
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
            </div>
          </div>
        </div>

        {/* Data Table */}
        <DataTable
          data={filteredExercises}
          columns={cols}
          loading={isLoading}
          hideToolbar={true}
          emptyTitle="Chưa có bài tập nào"
          emptyDescription="Không tìm thấy bài tập nào phù hợp với điều kiện tìm kiếm. Vui lòng thử lại với từ khóa hoặc bộ lọc khác."
        />
      </div>
    </OPage>
  );
}
