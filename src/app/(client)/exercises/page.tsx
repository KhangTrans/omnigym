"use client";

import React, { useState, useMemo } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  Dumbbell,
  Search,
  Sparkles,
  Layers,
  ChevronLeft,
  ChevronRight,
  Flame,
  Video,
  Inbox,
  ArrowRight,
  RefreshCw,
  Award,
} from "lucide-react";
import { api } from "@/lib/api-client";
import {
  ExerciseItem,
  ExerciseListResponse,
  ExerciseFilters,
  ExerciseCard,
  ExerciseCardSkeleton,
  ExerciseFilterBar,
  ExerciseDetailModal,
} from "@/components/customer/exercises";

export default function ClientExercisesPage() {
  // Search and filter state
  const [filters, setFilters] = useState<ExerciseFilters>({
    search: "",
    muscle_group: "All",
    equipment: "All",
    level: "All",
    hasVideoOnly: false,
  });

  const [page, setPage] = useState<number>(1);
  const pageSize = 12;

  // Selected exercise for quick preview modal
  const [selectedExercise, setSelectedExercise] = useState<ExerciseItem | null>(
    null
  );
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);

  // Construct query parameters for API
  const queryParams = useMemo(() => {
    const p: Record<string, string | number> = {
      page,
      limit: pageSize,
      isCustom: "false",
    };
    if (filters.search.trim()) p.search = filters.search.trim();
    if (filters.muscle_group !== "Tất cả" && filters.muscle_group !== "All") p.muscle_group = filters.muscle_group;
    if (filters.equipment !== "Tất cả" && filters.equipment !== "All") p.equipment = filters.equipment;
    if (filters.level !== "Tất cả" && filters.level !== "All") p.level = filters.level;
    return p;
  }, [filters, page]);

  // SWR API fetch
  const { data, error, isLoading, mutate } = useSWR<ExerciseListResponse>(
    ["/api/exercises", queryParams],
    ([url, params]: [string, Record<string, string | number>]) =>
      api.get<ExerciseListResponse>(url, { params }),
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
    }
  );

  // Client-side video filtering
  const exercises = useMemo(() => {
    if (!data?.data) return [];
    if (filters.hasVideoOnly) {
      return data.data.filter(
        (ex) => Boolean(ex.videoUrl && ex.videoUrl.trim())
      );
    }
    return data.data;
  }, [data, filters.hasVideoOnly]);

  const handleFilterChange = (newFilters: ExerciseFilters) => {
    setFilters(newFilters);
    setPage(1);
  };

  const handleResetFilters = () => {
    setFilters({
      search: "",
      muscle_group: "All",
      equipment: "All",
      level: "All",
      hasVideoOnly: false,
    });
    setPage(1);
  };

  const handleQuickView = (exercise: ExerciseItem) => {
    setSelectedExercise(exercise);
    setIsModalOpen(true);
  };

  const totalPages = data?.totalPages || 1;
  const totalCount = data?.total || 0;

  return (
    <div className="min-h-screen bg-[#090d14] pb-24 text-zinc-100 antialiased">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header Section */}
        <div className="rounded-xl overflow-hidden bg-[#111622] border border-white/[0.07] p-6 sm:p-8 shadow-xs">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="space-y-2.5 max-w-2xl">
              <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-zinc-300 text-xs font-medium">
                <Dumbbell className="w-3.5 h-3.5 text-zinc-400" />
                <span>OmniGym Exercise Library</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Exercise Technique & Video Demonstrations
              </h1>
              <p className="text-xs sm:text-sm text-zinc-400 leading-relaxed">
                Learn proper exercise form, breathing cues, and avoid common execution mistakes to maximize muscular development safely.
              </p>
            </div>

            {/* Quick action buttons & stats */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              <Link
                href="/workout"
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors"
              >
                <span>View Workout Schedule</span>
                <ArrowRight className="w-4 h-4 text-zinc-400" />
              </Link>
            </div>
          </div>

          {/* Quick Metrics highlight */}
          <div className="grid grid-cols-2 max-w-sm gap-3 pt-5 mt-5 border-t border-white/[0.07] text-xs">
            <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08]">
              <span className="text-zinc-500 block">Total Exercises</span>
              <span className="text-lg font-bold text-white mt-0.5 block tabular-nums">
                {totalCount} exercises
              </span>
            </div>
            <div className="p-3 rounded-lg bg-[#090d14] border border-white/[0.08]">
              <span className="text-zinc-500 block">Video Demonstrations</span>
              <span className="text-lg font-bold text-emerald-400 mt-0.5 block tabular-nums">
                {data?.withVideoCount ?? 0} videos
              </span>
            </div>
          </div>
        </div>

        {/* Filter Bar Component */}
        <ExerciseFilterBar
          filters={filters}
          onFilterChange={handleFilterChange}
          onReset={handleResetFilters}
        />

        {/* Content Section: Exercise Cards Grid */}
        <div>
          {isLoading && !data ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {Array.from({ length: 8 }).map((_, idx) => (
                <ExerciseCardSkeleton key={idx} />
              ))}
            </div>
          ) : error ? (
            <div className="rounded-xl bg-[#111622] border border-rose-500/20 p-12 text-center space-y-4">
              <div className="w-10 h-10 rounded-lg bg-rose-500/10 text-rose-400 flex items-center justify-center mx-auto">
                <Inbox className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-white">
                  Unable to load exercise list
                </h3>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  An error occurred while connecting to the database server. Please try again later.
                </p>
              </div>
              <button
                type="button"
                onClick={() => mutate()}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-white/[0.04] hover:bg-white/[0.08] border border-white/[0.08] text-xs font-medium text-zinc-200 transition-colors"
              >
                <RefreshCw className="w-3.5 h-3.5" />
                Try Again
              </button>
            </div>
          ) : exercises.length === 0 ? (
            <div className="rounded-xl bg-[#111622] border border-white/[0.07] p-12 text-center space-y-4">
              <div className="w-10 h-10 rounded-lg bg-white/[0.04] text-zinc-400 flex items-center justify-center mx-auto">
                <Search className="w-5 h-5" />
              </div>
              <div className="space-y-1">
                <h3 className="text-base font-semibold text-white">
                  No Matching Exercises Found
                </h3>
                <p className="text-xs text-zinc-400 max-w-md mx-auto">
                  No exercises matched your current search query or active filter criteria.
                </p>
              </div>
              <button
                type="button"
                onClick={handleResetFilters}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold transition-colors shadow-xs cursor-pointer"
              >
                Reset All Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {exercises.map((exercise) => (
                <ExerciseCard
                  key={exercise.id}
                  exercise={exercise}
                  onQuickView={handleQuickView}
                />
              ))}
            </div>
          )}
        </div>

        {/* Pagination Section */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-6 border-t border-white/[0.07]">
            <div className="text-xs text-zinc-400">
              Page <span className="font-semibold text-white tabular-nums">{page}</span> of{" "}
              <span className="font-semibold text-white tabular-nums">{totalPages}</span>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(p - 1, 1))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-zinc-300 hover:bg-white/[0.08] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>

              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] border border-white/[0.08] text-zinc-300 hover:bg-white/[0.08] disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
              >
                <span>Next</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Quick View Detail Modal Component */}
      <ExerciseDetailModal
        exercise={selectedExercise}
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
}
