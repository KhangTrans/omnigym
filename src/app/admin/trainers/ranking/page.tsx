"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  Trophy,
  Award,
  CalendarRange,
  Download,
  Printer,
  AlertCircle,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { useToast } from "@/components/ToastProvider";
import {
  TopTrainersResponse,
  TopTrainersFilterState,
} from "@/components/admin/trainers/ranking/types";
import { TopTrainersFilter } from "@/components/admin/trainers/ranking/TopTrainersFilter";
import { TopTrainersKPI } from "@/components/admin/trainers/ranking/TopTrainersKPI";
import { TopTrainersPodium } from "@/components/admin/trainers/ranking/TopTrainersPodium";
import { TopTrainersTable } from "@/components/admin/trainers/ranking/TopTrainersTable";
import TrainerDetailModal, {
  TrainerDetailData,
} from "../components/TrainerDetailModal";

export default function AdminTopTrainersPage() {
  const { toast } = useToast();

  const [filters, setFilters] = useState<TopTrainersFilterState>({
    timeRange: "THIS_MONTH",
    tier: "ALL",
    sortBy: "OPS",
  });

  const [data, setData] = useState<TopTrainersResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Modal Chi Tiết HLV (UC-55.4)
  const [selectedTrainer, setSelectedTrainer] =
    useState<TrainerDetailData | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  const fetchData = useCallback(
    async (currentFilters: TopTrainersFilterState) => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams();
        if (currentFilters.timeRange) {
          params.append("timeRange", currentFilters.timeRange);
        }
        if (
          currentFilters.timeRange === "CUSTOM" &&
          currentFilters.startDate &&
          currentFilters.endDate
        ) {
          params.append("startDate", currentFilters.startDate);
          params.append("endDate", currentFilters.endDate);
        }
        if (currentFilters.tier && currentFilters.tier !== "ALL") {
          params.append("tier", currentFilters.tier);
        }
        if (currentFilters.sortBy) {
          params.append("sortBy", currentFilters.sortBy);
        }
        if (currentFilters.search) {
          params.append("search", currentFilters.search);
        }

        const queryString = params.toString() ? `?${params.toString()}` : "";
        const res = await api.get<TopTrainersResponse>(
          `/api/trainers/admin/top-trainers${queryString}`
        );

        if (res) {
          setData(res);
        }
      } catch (err: unknown) {
        console.error("Lỗi khi tải bảng xếp hạng HLV:", err);
        let msg = "Không thể tải dữ liệu bảng xếp hạng huấn luyện viên.";
        if (err instanceof ApiError) {
          msg = err.message;
        } else if (err instanceof Error) {
          msg = err.message;
        }
        setError(msg);
      } finally {
        setLoading(false);
      }
    },
    []
  );

  useEffect(() => {
    fetchData(filters);
  }, [fetchData, filters]);

  const handleOpenTrainerDetail = async (trainerId: string) => {
    setIsDetailModalOpen(true);
    setIsDetailLoading(true);
    setSelectedTrainer(null);
    try {
      const res = await api.get<any>(`/api/trainers/admin/${trainerId}`);
      if (res) {
        setSelectedTrainer(res);
      }
    } catch (err: any) {
      toast.error("Lỗi", err.message || "Không thể tải hồ sơ chi tiết HLV");
      setIsDetailModalOpen(false);
    } finally {
      setIsDetailLoading(false);
    }
  };

  // Export CSV handler
  const handleExportCSV = () => {
    if (!data || !data.rankings || data.rankings.length === 0) return;

    const headers = [
      "Thứ hạng",
      "Mã HLV",
      "Họ và tên",
      "Cấp bậc",
      "Chuyên môn",
      "Điểm OPS",
      "Giờ dạy hoàn thành",
      "Số ca hoàn thành",
      "Doanh thu PT (VND)",
      "Số gói PT đã bán",
      "Đánh giá sao TB",
      "Số lượt review",
      "Số học viên active",
    ];

    const rows = data.rankings.map((t) => [
      t.rank,
      t.id,
      `"${t.fullName.replace(/"/g, '""')}"`,
      t.trainerTier,
      `"${t.specialization.replace(/"/g, '""')}"`,
      t.performanceScore,
      t.completedTeachingHours,
      t.completedSessionsCount,
      t.ptRevenue,
      t.ptPackagesSold,
      t.ratingAvg,
      t.reviewCount,
      t.activeMembersCount,
    ]);

    const csvContent =
      "data:text/csv;charset=utf-8,\uFEFF" +
      [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute(
      "download",
      `omnigym_top_trainers_${data.timeRangeInfo.preset}_${data.timeRangeInfo.startDate.slice(0, 10)}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5 sm:space-y-6 max-w-7xl mx-auto pb-12 px-2 sm:px-4 lg:px-6">
      {/* Navigation Tabs Switcher with integrated Action Buttons */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-zinc-800">
        <div className="flex items-center overflow-x-auto no-scrollbar whitespace-nowrap">
          <Link
            href="/admin/trainers"
            className="flex items-center gap-2 px-4 sm:px-5 py-3 text-xs sm:text-sm font-semibold text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent transition-colors shrink-0"
          >
            <Award className="w-4 h-4 text-zinc-400" />
            <span>Quản Lý Huấn Luyện Viên</span>
          </Link>
          <div className="flex items-center gap-2 px-4 sm:px-5 py-3 text-xs sm:text-sm font-bold text-white border-b-2 border-emerald-500 bg-emerald-500/5 shrink-0">
            <Trophy className="w-4 h-4 text-amber-400" />
            <span>Bảng Xếp Hạng PT Xuất Sắc</span>
            {data && (
              <span className="ml-1.5 px-2 py-0.5 rounded-full text-[10px] font-black bg-amber-500/20 text-amber-300">
                {data.summary.totalTrainers} HLV
              </span>
            )}
          </div>
          <Link
            href="/admin/schedule"
            className="flex items-center gap-2 px-4 sm:px-5 py-3 text-xs sm:text-sm font-semibold text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent transition-colors shrink-0"
          >
            <CalendarRange className="w-4 h-4 text-zinc-400" />
            <span>Lịch Dạy & Mật Độ Ca Tập</span>
          </Link>
        </div>

        {/* Quick action buttons */}
        <div className="flex items-center gap-2 self-end sm:self-auto shrink-0 pb-2 sm:pb-0">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={!data || loading}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            title="Xuất file CSV báo cáo xếp hạng"
          >
            <Download className="w-3.5 h-3.5 text-emerald-400" />
            <span>Xuất CSV</span>
          </button>
          <button
            type="button"
            onClick={() => window.print()}
            className="px-3 py-1.5 rounded-xl text-xs font-bold border border-zinc-800 bg-zinc-900 text-zinc-300 hover:text-white hover:bg-zinc-800 transition-colors flex items-center gap-1.5 cursor-pointer"
            title="In bảng vinh danh"
          >
            <Printer className="w-3.5 h-3.5 text-blue-400" />
            <span>In báo cáo</span>
          </button>
        </div>
      </div>

      {/* Filter Component */}
      <TopTrainersFilter
        filters={filters}
        onChange={(newFilters) => setFilters(newFilters)}
        onRefresh={() => fetchData(filters)}
        loading={loading}
      />

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center justify-between text-xs text-rose-300">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => fetchData(filters)}
            className="font-bold underline cursor-pointer"
          >
            Thử lại
          </button>
        </div>
      )}

      {/* Summary KPI Cards */}
      {data && <TopTrainersKPI summary={data.summary} loading={loading} />}

      {/* Top 3 Podium Honor Roll */}
      {data && data.rankings.length > 0 && (
        <TopTrainersPodium
          rankings={data.rankings}
          onSelectTrainer={handleOpenTrainerDetail}
        />
      )}

      {/* Detailed Ranking Table */}
      {data && (
        <TopTrainersTable
          rankings={data.rankings}
          onSelectTrainer={handleOpenTrainerDetail}
          loading={loading}
        />
      )}

      {/* Modal Chi Tiết HLV (UC-55.4) */}
      <TrainerDetailModal
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        trainer={selectedTrainer}
        isLoading={isDetailLoading}
      />
    </div>
  );
}
