"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import Link from "next/link";
import {
  Plus,
  Video,
  RefreshCw,
  Search,
  Layers,
  CheckCircle2,
  Eye,
  Pencil,
  Trash2,
  UserCheck,
  Loader2,
  AlertTriangle,
} from "lucide-react";
import { ButtonLink, OPage } from "@/components/ops/kit";
import { DataTable, type Column } from "@/components/shared/DataTable";
import { api } from "@/lib/api-client";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/app/AuthProvider";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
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
  "All",
  "Chest",
  "Back",
  "Abs / Core",
  "Legs",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Full Body",
];

const EQUIPMENTS = [
  "All",
  "Dumbbells",
  "Barbell",
  "Weight Machine",
  "Cable Machine",
  "Bodyweight",
  "Workout Bench",
  "Resistance Band",
  "Other",
];

const LEVEL_OPTIONS = [
  "All",
  "Beginner",
  "Intermediate",
  "Advanced",
];

type ExerciseTabScope = "all" | "system" | "custom";

export function TrainerExercises() {
  const { toast } = useToast();
  const { user } = useAuth();

  const [exercises, setExercises] = useState<ExerciseItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [standardCount, setStandardCount] = useState(0);

  const [activeTab, setActiveTab] = useState<ExerciseTabScope>("all");

  const [search, setSearch] = useState("");
  const [selectedMuscle, setSelectedMuscle] = useState("All");
  const [selectedEquipment, setSelectedEquipment] = useState("All");
  const [selectedLevel, setSelectedLevel] = useState("All");

  const [refreshKey, setRefreshKey] = useState(0);

  const [deletingExercise, setDeletingExercise] = useState<ExerciseItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const handleDeleteExercise = async () => {
    if (!deletingExercise) return;
    setIsDeleting(true);
    try {
      await api.delete(`/api/exercises/custom/${deletingExercise.id}`);
      toast.success("Success", "Custom exercise deleted successfully.");
      setDeletingExercise(null);
      fetchExercises();
    } catch (err: unknown) {
      const message =
        err instanceof Error
          ? err.message
          : "An error occurred while deleting custom exercise.";
      toast.error("Error deleting exercise", message);
    } finally {
      setIsDeleting(false);
    }
  };

  const fetchExercises = useCallback(() => {
    setRefreshKey((prev) => prev + 1);
  }, []);

  useEffect(() => {
    let ignore = false;

    async function loadData() {
      setIsLoading(true);
      try {
        const params: Record<string, string | number> = {
          limit: 100,
        };

        if (search.trim()) {
          params.search = search.trim();
        }
        if (activeTab === "system") {
          params.isCustom = "false";
        } else if (activeTab === "custom") {
          params.isCustom = "true";
        }
        if (selectedMuscle !== "All" && selectedMuscle !== "Tất cả") {
          params.muscle_group = selectedMuscle;
        }
        if (selectedEquipment !== "All" && selectedEquipment !== "Tất cả") {
          params.equipment = selectedEquipment;
        }
        if (selectedLevel !== "All" && selectedLevel !== "Tất cả") {
          params.level = selectedLevel;
        }

        const json = await api.get<{
          data: ExerciseItem[];
          total: number;
          standardCount?: number;
          withVideoCount?: number;
        }>("/api/exercises", { params });

        if (!ignore) {
          setExercises(json.data || []);
          setTotalCount(json.total || 0);
          setStandardCount(
            json.standardCount !== undefined
              ? json.standardCount
              : (json.data || []).filter((e: ExerciseItem) => !e.isCustom).length
          );
        }
      } catch (err: unknown) {
        if (!ignore) {
          const message =
            err instanceof Error ? err.message : "Failed to load exercise list.";
          toast.error("Connection Error", message);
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
  }, [refreshKey, search, activeTab, selectedMuscle, selectedEquipment, selectedLevel, toast]);

  const customCount = useMemo(() => {
    return exercises.filter((e) => e.isCustom).length;
  }, [exercises]);

  const filteredExercises = useMemo(() => {
    return exercises.filter((e) => {
      if (activeTab === "system" && e.isCustom) return false;
      if (activeTab === "custom" && !e.isCustom) return false;

      if (search.trim()) {
        const q = search.trim().toLowerCase();
        const matchesName = e.name.toLowerCase().includes(q);
        const matchesInstruction = (e.instruction || "").toLowerCase().includes(q);
        if (!matchesName && !matchesInstruction) return false;
      }

      if (selectedMuscle !== "All") {
        if (!e.muscle_group.toLowerCase().includes(selectedMuscle.toLowerCase())) {
          return false;
        }
      }

      if (selectedEquipment !== "All") {
        const eq = (e.equipment || "").toLowerCase();
        const target = selectedEquipment === "Cable Machine" ? "cáp" : selectedEquipment.toLowerCase();
        if (!eq.includes(target) && !eq.includes(selectedEquipment.toLowerCase())) {
          return false;
        }
      }

      if (selectedLevel !== "All") {
        const itemLevel = (e.level || "Beginner").trim().toLowerCase();
        if (!itemLevel.includes(selectedLevel.toLowerCase())) {
          return false;
        }
      }

      return true;
    });
  }, [exercises, activeTab, search, selectedMuscle, selectedEquipment, selectedLevel]);

  const cols: Column<ExerciseItem>[] = [
    {
      key: "name",
      header: "Exercise Name",
      sortable: true,
      value: (e) => e.name,
      cell: (e) => {
        return (
          <div className="min-w-[240px]">
            <div className="flex items-center gap-2">
              <Link
                href={`/trainer/exercises/${e.id}`}
                className="font-medium text-xs text-zinc-100 hover:text-emerald-400 transition"
              >
                {e.name}
              </Link>

              {e.isCustom ? (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
                  <UserCheck className="w-3 h-3" />
                  Custom
                </span>
              ) : (
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-medium bg-blue-500/10 text-blue-400 border border-blue-500/20 whitespace-nowrap">
                  <CheckCircle2 className="w-3 h-3" />
                  System
                </span>
              )}
            </div>

            {e.instruction && (
              <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5 max-w-md">
                {e.instruction}
              </p>
            )}
          </div>
        );
      },
    },
    {
      key: "muscle_group",
      header: "Primary Muscle",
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
      header: "Equipment",
      sortable: true,
      className: "w-36 whitespace-nowrap text-center",
      value: (e) => e.equipment || "Bodyweight / None",
      cell: (e) => (
        <span className="text-zinc-300 text-xs whitespace-nowrap">
          {e.equipment || <span className="text-zinc-600">None required</span>}
        </span>
      ),
    },
    {
      key: "videoUrl",
      header: "Video Demo",
      className: "w-36 whitespace-nowrap text-center",
      cell: (e) =>
        e.videoUrl ? (
          <span className="inline-flex items-center justify-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-purple-500/10 text-purple-400 border border-purple-500/20 whitespace-nowrap">
            <Video className="w-3.5 h-3.5" />
            Has Video
          </span>
        ) : (
          <span className="text-zinc-600 text-xs whitespace-nowrap">None</span>
        ),
    },
    {
      key: "level",
      header: "Difficulty",
      sortable: true,
      className: "w-36 whitespace-nowrap text-center",
      value: (e) => e.level || "Beginner",
      cell: (e) => {
        const lvl = (e.level || "Beginner").trim().toLowerCase();
        const isBeg = lvl.includes("mới") || lvl.includes("begin");
        const isAdv = lvl.includes("nâng cao") || lvl.includes("adv");
        return isBeg ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
            Beginner
          </span>
        ) : isAdv ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-rose-500/10 text-rose-400 border border-rose-500/20 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
            Advanced
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-amber-500/10 text-amber-400 border border-amber-500/20 whitespace-nowrap">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400" />
            Intermediate
          </span>
        );
      },
    },
    {
      key: "actions",
      header: "Actions",
      className: "w-32 whitespace-nowrap text-right",
      cell: (e) => {
        const canEdit =
          e.isCustom && (user ? String(user.id) === String(e.acc_id) : true);

        return (
          <div className="flex items-center justify-end gap-1.5">
            <Link
              href={`/trainer/exercises/${e.id}`}
              className="p-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-400 hover:text-white transition"
              title="View details"
            >
              <Eye className="w-4 h-4" />
            </Link>

            {canEdit && (
              <Link
                href={`/trainer/exercises/${e.id}/edit`}
                className="p-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-400 hover:text-white transition"
                title="Edit exercise"
              >
                <Pencil className="w-4 h-4" />
              </Link>
            )}

            {canEdit && (
              <button
                type="button"
                onClick={() => setDeletingExercise(e)}
                className="p-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] hover:bg-rose-500/10 hover:border-rose-500/30 text-zinc-400 hover:text-rose-400 transition"
                title="Delete custom exercise"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <OPage
      area="trainer"
      title="Exercise Library"
      actions={
        <div className="flex items-center gap-2">
          <button
            onClick={() => fetchExercises()}
            disabled={isLoading}
            className="refresh-data-button flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 rounded-lg hover:bg-zinc-800 transition disabled:opacity-50"
            title="Refresh list"
          >
            <RefreshCw className={`size-3.5 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </button>
          <ButtonLink to="/trainer/exercises/create">
            <Plus className="size-4" /> Create Custom Exercise
          </ButtonLink>
        </div>
      }
    >
      <div className="space-y-4">
        {/* KPI Summary Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-4 rounded-xl border border-white/[0.08] bg-[#111622]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">Total Exercises</span>
              <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Layers className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-white tabular-nums">{totalCount}</div>
            <p className="mt-1 text-xs text-zinc-500">Active exercises in database</p>
          </div>

          <div className="p-4 rounded-xl border border-white/[0.08] bg-[#111622]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">System Standard Library</span>
              <span className="p-1.5 rounded-lg bg-blue-500/10 text-blue-400 border border-blue-500/20">
                <CheckCircle2 className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-blue-400 tabular-nums">
              {standardCount}
            </div>
            <p className="mt-1 text-xs text-zinc-500">Shared verified standard exercises</p>
          </div>

          <div className="p-4 rounded-xl border border-white/[0.08] bg-[#111622]">
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-zinc-400">My Custom Exercises</span>
              <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
                <UserCheck className="w-4 h-4" />
              </span>
            </div>
            <div className="mt-2 text-2xl font-bold text-cyan-400 tabular-nums">
              {customCount}
            </div>
            <p className="mt-1 text-xs text-zinc-500">Custom exercises authored by you</p>
          </div>
        </div>

        {/* Scope Tabs */}
        <div className="flex items-center gap-1.5 p-1 rounded-lg bg-[#111622] border border-white/[0.08] w-full sm:w-fit max-w-full overflow-x-auto whitespace-nowrap">
          <button
            type="button"
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition flex items-center gap-2 cursor-pointer ${
              activeTab === "all"
                ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
            }`}
          >
            <span>All Exercises</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                activeTab === "all"
                  ? "bg-zinc-950/20 text-zinc-950"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {totalCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("system")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition flex items-center gap-2 cursor-pointer ${
              activeTab === "system"
                ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
            }`}
          >
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>System Library</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                activeTab === "system"
                  ? "bg-zinc-950/20 text-zinc-950"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {standardCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab("custom")}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition flex items-center gap-2 cursor-pointer ${
              activeTab === "custom"
                ? "bg-zinc-100 text-zinc-950 font-semibold shadow-xs"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-white/[0.04]"
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            <span>My Custom Exercises</span>
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-bold tabular-nums ${
                activeTab === "custom"
                  ? "bg-zinc-950/20 text-zinc-950"
                  : "bg-zinc-800 text-zinc-300"
              }`}
            >
              {customCount}
            </span>
          </button>
        </div>

        {/* Filter and Search Bar */}
        <div className="p-4 rounded-xl border border-white/[0.08] bg-[#111622] space-y-4">
          <div className="flex flex-col md:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="w-4 h-4 absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search exercises by name or instructions..."
                className="w-full pl-10 pr-4 py-2 text-xs bg-[#090d14] border border-white/[0.08] rounded-lg text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-white/20 transition"
              />
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <div className="w-full sm:w-48">
                <Select
                  value={selectedMuscle}
                  onValueChange={(val) => setSelectedMuscle(val)}
                >
                  <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                    <SelectValue placeholder="Muscle Group" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80 overflow-y-auto">
                    <SelectItem value="All">Muscle: All</SelectItem>
                    {MUSCLE_GROUPS.filter((mg) => mg !== "All").map((mg) => (
                      <SelectItem key={mg} value={mg}>
                        {mg}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full sm:w-52">
                <Select
                  value={selectedEquipment}
                  onValueChange={(val) => setSelectedEquipment(val)}
                >
                  <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                    <SelectValue placeholder="Equipment" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80 overflow-y-auto">
                    <SelectItem value="All">Equipment: All</SelectItem>
                    {EQUIPMENTS.filter((eq) => eq !== "All").map((eq) => (
                      <SelectItem key={eq} value={eq}>
                        {eq}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="w-full sm:w-48">
                <Select
                  value={selectedLevel}
                  onValueChange={(val) => setSelectedLevel(val)}
                >
                  <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                    <SelectValue placeholder="Difficulty" />
                  </SelectTrigger>
                  <SelectContent className="max-h-80 overflow-y-auto">
                    <SelectItem value="All">Difficulty: All</SelectItem>
                    {LEVEL_OPTIONS.filter((lvl) => lvl !== "All").map((lvl) => (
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
          emptyTitle="No exercises found"
          emptyDescription="No exercises match your search filters. Try adjusting keywords or filter options."
        />
      </div>

      {/* Delete Confirmation Modal */}
      <Dialog
        open={!!deletingExercise}
        onOpenChange={(open) => {
          if (!open && !isDeleting) {
            setDeletingExercise(null);
          }
        }}
      >
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-2 sm:mx-0">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <DialogTitle className="text-base font-semibold text-zinc-100">
              Confirm Delete Custom Exercise
            </DialogTitle>
            <DialogDescription className="text-xs text-zinc-400 mt-1 leading-relaxed">
              Are you sure you want to delete{" "}
              <span className="font-semibold text-zinc-200">
                &ldquo;{deletingExercise?.name}&rdquo;
              </span>{" "}
              from your personal catalog? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>

          <DialogFooter className="mt-4 flex gap-2 sm:justify-end">
            <Button
              type="button"
              variant="outline"
              disabled={isDeleting}
              onClick={() => setDeletingExercise(null)}
              className="text-xs"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isDeleting}
              onClick={handleDeleteExercise}
              className="text-xs flex items-center gap-1.5"
            >
              {isDeleting ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Deleting...
                </>
              ) : (
                <>
                  <Trash2 className="h-3.5 w-3.5" />
                  Confirm Delete
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </OPage>
  );
}
