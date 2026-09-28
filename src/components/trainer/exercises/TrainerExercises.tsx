"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { Plus, Video, RefreshCw, Search } from "lucide-react";
import { ButtonLink, OPage, TextLink } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { StatusBadge } from "@/components/shared/StatusBadge";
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

export function TrainerExercises() {
  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Filters & Search
  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("Tất cả");
  const [selectedEquipment, setSelectedEquipment] = useState("Tất cả");
  const [selectedSource, setSelectedSource] = useState("Tất cả");

  const fetchExercises = useCallback(async () => {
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
      setExercises(json.data || []);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Đã xảy ra lỗi khi tải danh sách bài tập.";
      toast.error("Lỗi kết nối", message);
    } finally {
      setIsLoading(false);
    }
  }, [getAccessToken, toast]);

  useEffect(() => {
    fetchExercises();
  }, [fetchExercises]);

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

      // 4. Source
      if (selectedSource === "system" && e.isCustom) return false;
      if (selectedSource === "custom" && !e.isCustom) return false;

      return true;
    });
  }, [exercises, search, selectedMuscle, selectedEquipment, selectedSource]);

  const cols: Column<ExerciseItem>[] = [
    {
      key: "name",
      header: "Tên bài tập",
      sortable: true,
      value: (e) => e.name,
      cell: (e) => (
        <div>
          <TextLink to={`/trainer/exercises/${e.id}`}>
            {e.name}
          </TextLink>
          {e.instruction && (
            <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5 max-w-sm">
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
      value: (e) => e.muscle_group,
      cell: (e) => (
        <span className="inline-block px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          {e.muscle_group}
        </span>
      ),
    },
    {
      key: "equipment",
      header: "Dụng cụ",
      sortable: true,
      value: (e) => e.equipment || "Không yêu cầu",
      cell: (e) => (
        <span className="text-zinc-300">
          {e.equipment || <span className="text-zinc-600">Không yêu cầu</span>}
        </span>
      ),
    },
    {
      key: "videoUrl",
      header: "Video thị phạm",
      cell: (e) =>
        e.videoUrl ? (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20">
            <Video className="size-3" />
            Có video
          </span>
        ) : (
          <span className="text-zinc-600 text-[11px]">Chưa có</span>
        ),
    },
    {
      key: "source",
      header: "Nguồn bài tập",
      sortable: true,
      value: (e) => (e.isCustom ? "Tùy chỉnh" : "Thư viện phòng gym"),
      cell: (e) => (
        <StatusBadge
          tone={e.isCustom ? "info" : "success"}
          label={e.isCustom ? "Bài tập HLV" : "Thư viện phòng gym"}
        />
      ),
    },
    {
      key: "actions",
      header: "",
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
        {/* Filter and Search Bar (matching Admin style) */}
        <div className="p-4 rounded-xl border border-zinc-800/80 bg-zinc-900/40 space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm bài tập theo tên hoặc hướng dẫn..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-zinc-950 border border-zinc-800 rounded-lg text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="w-48">
                <Select
                  value={selectedMuscle}
                  onValueChange={(val) => setSelectedMuscle(val)}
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
                  onValueChange={(val) => setSelectedEquipment(val)}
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

              <div className="w-52">
                <Select
                  value={selectedSource}
                  onValueChange={(val) => setSelectedSource(val)}
                >
                  <SelectTrigger className="bg-[#0c1424] border-[#1a2438] hover:border-zinc-700 text-xs text-zinc-200">
                    <SelectValue placeholder="Nguồn bài tập" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80 overflow-y-auto">
                    <SelectItem value="Tất cả">Nguồn bài tập: Tất cả</SelectItem>
                    <SelectItem value="system">Thư viện phòng gym</SelectItem>
                    <SelectItem value="custom">Bài tập của bạn</SelectItem>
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
