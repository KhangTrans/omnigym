"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import useSWR from "swr";
import {
  Award,
  Search,
  RefreshCw,
  Star,
  ShieldCheck,
  Users,
  Sparkles,
  Inbox,
  Loader2,
  Check,
  ChevronDown,
  XCircle,
  Eye,
  CalendarDays,
  Crown,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import TrainerDetailModal, {
  TrainerDetailData,
} from "./components/TrainerDetailModal";
import VerifyCertificateModal, {
  PendingCertItem,
} from "./components/VerifyCertificateModal";
import { TopTrainersPodium } from "@/components/admin/trainers/ranking/TopTrainersPodium";
import {
  TopTrainersResponse,
  TopTrainerItem,
} from "@/components/admin/trainers/ranking/types";

interface AdminTrainerItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
  specialization: string;
  experienceYears: number;
  trainerTier?: string;
  ratingAvg: number;
  approvalStatus: "APPROVED" | "PENDING" | "REJECTED" | string;
  verifiedCertificatesCount: number;
}

export default function AdminTrainersPage() {
  const { toast } = useToast();
  const { user } = useAuth();
  const isManager = (user?.role || "").toUpperCase() === "MANAGER" || (user?.roles || []).some(r => r.toUpperCase() === "MANAGER");

  // Modal Chi Tiết HLV (UC-55.4)
  const [selectedTrainer, setSelectedTrainer] =
    useState<TrainerDetailData | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  // UC-55.2
  const [currentTab, setCurrentTab] = useState<"trainers" | "pending_certs">(
    "trainers",
  );
  const [pendingCerts, setPendingCerts] = useState<PendingCertItem[]>([]);
  const [selectedCert, setSelectedCert] = useState<PendingCertItem | null>(
    null,
  );
  const [isVerifyModalOpen, setIsVerifyModalOpen] = useState(false);
  // UC-57.4: Top 3 Trainers Podium
  const [topTrainers, setTopTrainers] = useState<TopTrainerItem[]>([]);
  const [isTopTrainersLoading, setIsTopTrainersLoading] = useState(false);

  const fetchTopTrainers = useCallback(async () => {
    try {
      setIsTopTrainersLoading(true);
      const res = await api.get<TopTrainersResponse>(
        "/api/trainers/admin/top-trainers?timeRange=THIS_MONTH"
      );
      if (res && res.rankings) {
        setTopTrainers(res.rankings);
      }
    } catch (err) {
      console.error("Lỗi khi tải Top 3 HLV:", err);
    } finally {
      setIsTopTrainersLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTopTrainers();
  }, [fetchTopTrainers]);

  // Bộ lọc theo trạng thái duyệt hồ sơ và cấp bậc
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("ALL");
  const [tierFilter, setTierFilter] = useState("ALL");
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [isTierDropdownOpen, setIsTierDropdownOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const tierFilterRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Debounce tìm kiếm
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch((prev) => {
        if (prev !== search) {
          setCurrentPage(1);
          return search;
        }
        return prev;
      });
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        filterRef.current &&
        !filterRef.current.contains(event.target as Node)
      ) {
        setIsFilterDropdownOpen(false);
      }
      if (
        tierFilterRef.current &&
        !tierFilterRef.current.contains(event.target as Node)
      ) {
        setIsTierDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Sử dụng SWR để cache danh sách HLV
  const swrKey = [
    "/api/trainers/admin",
    {
      search: debouncedSearch.trim() || undefined,
      approvalStatus: approvalFilter !== "ALL" ? approvalFilter : undefined,
      trainerTier: tierFilter !== "ALL" ? tierFilter : undefined,
      page: currentPage,
      limit,
    },
  ];

  const { data, isLoading, mutate } = useSWR(swrKey);

  const trainers: AdminTrainerItem[] = data?.trainers || [];
  const totalPages: number = data?.pagination?.totalPages || 1;
  const totalItems: number = data?.pagination?.totalItems || 0;

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      const promises: Promise<unknown>[] = [mutate(), fetchTopTrainers()];
      if (isManager) {
        promises.push(fetchPendingCerts());
      }
      await Promise.all(promises);
    } catch (err: unknown) {
      const error = err as { message?: string };
      console.error("Lỗi khi tải danh sách huấn luyện viên:", err);
      toast.error(
        "Lỗi tải dữ liệu",
        error.message || "Không thể tải danh sách huấn luyện viên từ máy chủ.",
      );
    } finally {
      setIsRefreshing(false);
    }
  };

  // Mở modal và nạp chi tiết HLV (UC-55.4)
  const handleViewDetail = async (trainerId: string) => {
    setIsDetailModalOpen(true);
    setIsDetailLoading(true);
    setSelectedTrainer(null);
    try {
      const data = await api.get(`/api/trainers/admin/${trainerId}`);
      setSelectedTrainer(data);
    } catch (err: unknown) {
      const error = err as { message?: string };
      console.error("Lỗi khi tải chi tiết huấn luyện viên:", err);
      toast.error(
        "Lỗi truy xuất",
        error.message || "Không thể tải chi tiết huấn luyện viên.",
      );
      setIsDetailModalOpen(false);
    } finally {
      setIsDetailLoading(false);
    }
  };

  // Gọi API lấy danh sách chứng chỉ bổ sung chờ duyệt (UC-55.2)
  const [isCertsLoading, setIsCertsLoading] = useState(false);
  const fetchPendingCerts = useCallback(async () => {
    setIsCertsLoading(true);
    try {
      const data = await api.get("/api/trainers/admin/certificates/pending");
      setPendingCerts(data || []);
    } catch (err: unknown) {
      const error = err as { message?: string };
      console.error("Lỗi khi tải danh sách chứng chỉ chờ duyệt:", err);
      toast.error(
        "Lỗi tải dữ liệu",
        error.message || "Không thể tải danh sách chứng chỉ chờ duyệt.",
      );
    } finally {
      setIsCertsLoading(false);
    }
  }, [toast]);

  // Với Manager: Luôn nạp danh sách chứng chỉ chờ duyệt ngay khi vào trang để hiển thị badge số lượng tức thì
  // và tự động cập nhật lại khi người dùng chuyển qua tab pending_certs
  useEffect(() => {
    if (isManager) {
      fetchPendingCerts();
    }
  }, [currentTab, fetchPendingCerts, isManager]);

  const filterOptions = [
    {
      value: "ALL",
      label: "Tất cả duyệt hồ sơ",
      color: "text-zinc-200",
      icon: <Users className="w-3.5 h-3.5 text-zinc-400 shrink-0" />,
    },
    {
      value: "APPROVED",
      label: "Đã duyệt",
      color: "text-emerald-400",
      icon: <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
    },
    {
      value: "PENDING",
      label: "Chờ duyệt",
      color: "text-amber-400",
      icon: <Sparkles className="w-3.5 h-3.5 text-amber-400 shrink-0" />,
    },
    {
      value: "REJECTED",
      label: "Từ chối",
      color: "text-rose-400",
      icon: <XCircle className="w-3.5 h-3.5 text-rose-400 shrink-0" />,
    },
  ];

  const tierFilterOptions = [
    {
      value: "ALL",
      label: "Tất cả cấp bậc",
      color: "text-zinc-200",
      icon: <Users className="w-3.5 h-3.5 text-zinc-400 shrink-0" />,
    },
    {
      value: "MASTER",
      label: "Master",
      color: "text-purple-300",
      icon: <Crown className="w-3.5 h-3.5 text-purple-400 shrink-0" />,
    },
    {
      value: "SENIOR",
      label: "Senior",
      color: "text-blue-300",
      icon: <Award className="w-3.5 h-3.5 text-blue-400 shrink-0" />,
    },
    {
      value: "JUNIOR",
      label: "Junior",
      color: "text-emerald-300",
      icon: <Sparkles className="w-3.5 h-3.5 text-emerald-400 shrink-0" />,
    },
  ];

  const currentFilterOption =
    filterOptions.find((opt) => opt.value === approvalFilter) ||
    filterOptions[0];

  const currentTierOption =
    tierFilterOptions.find((opt) => opt.value === tierFilter) ||
    tierFilterOptions[0];

  // Helper render initials avatar
  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (
        parts[parts.length - 2][0] + parts[parts.length - 1][0]
      ).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6 animate-fade-in text-zinc-100 max-w-7xl mx-auto pb-16">
      {/* 1. Header Trang */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-zinc-800/60 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Award className="w-6 h-6 sm:w-7 sm:h-7 text-emerald-400 shrink-0" />
            Danh Sách Huấn Luyện Viên
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Tổng hợp danh sách Huấn luyện viên cá nhân (PT) và theo dõi trạng
            thái phê duyệt hồ sơ
          </p>
        </div>
        <div className="flex items-center gap-2 flex-wrap sm:flex-nowrap">
          <Link
            href="/admin/schedule"
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl text-xs font-bold transition-all cursor-pointer shadow-sm shrink-0"
          >
            <CalendarDays className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Thời Khóa Biểu & Ca Dạy</span>
            <span className="sm:hidden">Thời Khóa Biểu</span>
          </Link>
          <button
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="flex items-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50 shrink-0"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-emerald-400" : ""}`}
            />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Tabs Chuyển Đổi Danh Sách HLV và Duyệt Chứng Chỉ Bổ Sung (Chỉ hiển thị cho Manager theo UC-55.2) */}
      {isManager && (
        <div className="flex items-center gap-2 border-b border-zinc-800 overflow-x-auto no-scrollbar">
          <button
            type="button"
            onClick={() => setCurrentTab("trainers")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              currentTab === "trainers"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Users className="w-4 h-4" />
            <span>Danh Sách Huấn Luyện Viên</span>
          </button>
          <button
            type="button"
            onClick={() => setCurrentTab("pending_certs")}
            className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 cursor-pointer shrink-0 ${
              currentTab === "pending_certs"
                ? "border-emerald-500 text-emerald-400"
                : "border-transparent text-zinc-400 hover:text-white"
            }`}
          >
            <Award className="w-4 h-4" />
            <span>Duyệt Chứng Chỉ Bổ Sung</span>
            {pendingCerts.length > 0 && (
              <span className="px-1.5 py-0.5 rounded-full text-[10px] bg-amber-500/20 border border-amber-500/30 text-amber-300 font-bold">
                {pendingCerts.length}
              </span>
            )}
          </button>
        </div>
      )}

      {!isManager || currentTab === "trainers" ? (
        <>
          {/* Top 3 Huấn Luyện Viên Xuất Sắc Nhất Tháng (UC-57.4) */}
          {topTrainers.length > 0 && (
            <div className="mb-2">
              <TopTrainersPodium
                rankings={topTrainers}
                onSelectTrainer={(id) => handleViewDetail(id)}
              />
            </div>
          )}

          {/* 2. Toolbar Tìm Kiếm & Bộ Lọc Duyệt Hồ Sơ, Cấp Bậc */}
          <div className="bg-[#1e293b]/80 border border-zinc-800/80 rounded-2xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            {/* Input Tìm kiếm */}
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Tìm theo tên HLV, email, số điện thoại hoặc chuyên môn..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/60 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none transition-all"
              />
            </div>

            {/* Custom Dropdown Lọc Cấp bậc (Level) */}
            <div className="relative w-full sm:w-48" ref={tierFilterRef}>
              <button
                type="button"
                onClick={() => setIsTierDropdownOpen((prev) => !prev)}
                className="w-full flex items-center gap-2 bg-[#0c101d] border border-zinc-800 hover:border-zinc-700 rounded-xl px-3 py-2 text-xs font-medium text-white transition-all cursor-pointer shadow-sm justify-between"
              >
                <div className="flex items-center gap-2 truncate">
                  {currentTierOption.icon}
                  <span
                    className={`font-semibold ${currentTierOption.color} truncate`}
                  >
                    {currentTierOption.label}
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-200 ${
                    isTierDropdownOpen ? "rotate-180 text-emerald-400" : ""
                  }`}
                />
              </button>

              {/* Menu Dropdown Popup Cấp bậc */}
              {isTierDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 w-full bg-[#162032] border border-zinc-700/80 rounded-xl shadow-2xl overflow-hidden z-50 animate-scale-in py-1">
                  <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-800/80">
                    Cấp bậc Huấn luyện viên
                  </div>
                  {tierFilterOptions.map((opt) => {
                    const isSelected = opt.value === tierFilter;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setTierFilter(opt.value);
                          setCurrentPage(1);
                          setIsTierDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/15 text-white"
                            : "text-zinc-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          {opt.icon}
                          <span className={`${opt.color} truncate`}>
                            {opt.label}
                          </span>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-1.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Custom Dropdown Lọc Trạng thái Duyệt hồ sơ thiết kế giao diện chuẩn đẹp */}
            <div className="relative w-full sm:w-48" ref={filterRef}>
              <button
                type="button"
                onClick={() => setIsFilterDropdownOpen((prev) => !prev)}
                className="w-full flex items-center gap-2 bg-[#0c101d] border border-zinc-800 hover:border-zinc-700 rounded-xl px-3 py-2 text-xs font-medium text-white transition-all cursor-pointer shadow-sm justify-between"
              >
                <div className="flex items-center gap-2 truncate">
                  {currentFilterOption.icon}
                  <span
                    className={`font-semibold ${currentFilterOption.color} truncate`}
                  >
                    {currentFilterOption.label}
                  </span>
                </div>
                <ChevronDown
                  className={`w-3.5 h-3.5 text-zinc-400 shrink-0 transition-transform duration-200 ${
                    isFilterDropdownOpen ? "rotate-180 text-emerald-400" : ""
                  }`}
                />
              </button>

              {/* Menu Dropdown Popup - Cùng chiều rộng 100% với button phía trên */}
              {isFilterDropdownOpen && (
                <div className="absolute left-0 right-0 top-full mt-1.5 w-full bg-[#162032] border border-zinc-700/80 rounded-xl shadow-2xl overflow-hidden z-50 animate-scale-in py-1">
                  <div className="px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-zinc-400 border-b border-zinc-800/80">
                    Trạng thái hồ sơ
                  </div>
                  {filterOptions.map((opt) => {
                    const isSelected = opt.value === approvalFilter;
                    return (
                      <button
                        key={opt.value}
                        type="button"
                        onClick={() => {
                          setApprovalFilter(opt.value);
                          setCurrentPage(1);
                          setIsFilterDropdownOpen(false);
                        }}
                        className={`w-full text-left px-3.5 py-2.5 text-xs font-semibold flex items-center justify-between transition-colors cursor-pointer ${
                          isSelected
                            ? "bg-emerald-500/15 text-white"
                            : "text-zinc-300 hover:bg-slate-800/80 hover:text-white"
                        }`}
                      >
                        <div className="flex items-center gap-2.5 truncate">
                          {opt.icon}
                          <span className={`${opt.color} truncate`}>
                            {opt.label}
                          </span>
                        </div>
                        {isSelected && (
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-1.5" />
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* 3. Bảng Dữ Liệu Huấn Luyện Viên */}
          <div className="rounded-2xl border border-[#1a2438] bg-[#0c1424]/60 overflow-hidden shadow-xl">
            <div className="overflow-x-auto w-full">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="border-b border-[#1a2438] bg-[#121c32]/80 text-zinc-400 text-[11px] uppercase tracking-wider font-bold">
                    <th className="py-3 px-3.5 whitespace-nowrap">
                      Huấn luyện viên
                    </th>
                    <th className="py-3 px-2.5 whitespace-nowrap text-center">
                      Cấp bậc
                    </th>
                    <th className="py-3 px-2.5 whitespace-nowrap">
                      Chuyên môn
                    </th>
                    <th className="py-3 px-2 whitespace-nowrap text-center">
                      Kinh nghiệm
                    </th>
                    <th className="py-3 px-2 whitespace-nowrap text-center">
                      Đánh giá
                    </th>
                    <th className="py-3 px-2.5 whitespace-nowrap text-center">
                      Trạng thái
                    </th>
                    <th className="py-3 px-3.5 whitespace-nowrap text-right">
                      Thao tác
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#1a2438]">
                  {isLoading ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-16 text-center text-zinc-400"
                      >
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                          <span className="text-xs uppercase tracking-wider font-semibold">
                            Đang tải danh sách huấn luyện viên...
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : trainers.length === 0 ? (
                    <tr>
                      <td
                        colSpan={7}
                        className="py-16 text-center text-zinc-500"
                      >
                        <div className="flex flex-col items-center justify-center gap-2">
                          <Inbox className="w-8 h-8 text-zinc-600" />
                          <span className="text-sm font-semibold">
                            Không tìm thấy huấn luyện viên nào phù hợp.
                          </span>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    trainers.map((pt) => (
                      <tr
                        key={pt.id}
                        className="hover:bg-[#121c32]/40 transition-colors group"
                      >
                        {/* HLV Info */}
                        <td className="py-3 px-3.5 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            {pt.avatarUrl ? (
                              <img
                                src={pt.avatarUrl}
                                alt={pt.fullName}
                                className="w-9 h-9 rounded-lg object-cover bg-black/40 border border-[#1e293b] shrink-0"
                              />
                            ) : (
                              <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-bold flex items-center justify-center text-xs shrink-0">
                                {getInitials(pt.fullName)}
                              </div>
                            )}
                            <div className="min-w-0">
                              <p
                                onClick={() => handleViewDetail(pt.id)}
                                className="font-bold text-white hover:text-emerald-400 cursor-pointer transition-colors truncate max-w-[170px]"
                                title={pt.fullName}
                              >
                                {pt.fullName}
                              </p>
                              <div className="flex items-center gap-1.5 text-[10px] text-zinc-500 font-mono mt-0.5">
                                <span className="text-zinc-400">
                                  {pt.phone}
                                </span>
                                <span>•</span>
                                <span className="truncate max-w-[130px]" title={pt.email}>
                                  {pt.email}
                                </span>
                              </div>
                            </div>
                          </div>
                        </td>

                        {/* Cấp bậc (Level) */}
                        <td className="py-3 px-2.5 text-center whitespace-nowrap">
                          {pt.trainerTier === "MASTER" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border bg-purple-500/15 border-purple-500/35 text-purple-300 whitespace-nowrap shadow-sm">
                              <Crown className="w-3 h-3 text-purple-400 fill-purple-400/30 shrink-0" />
                              <span>Master</span>
                            </span>
                          ) : pt.trainerTier === "SENIOR" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-blue-500/15 border-blue-500/35 text-blue-300 whitespace-nowrap shadow-sm">
                              <Award className="w-3 h-3 text-blue-400 shrink-0" />
                              <span>Senior</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border bg-emerald-500/15 border-emerald-500/35 text-emerald-300 whitespace-nowrap shadow-sm">
                              <Sparkles className="w-3 h-3 text-emerald-400 shrink-0" />
                              <span>Junior</span>
                            </span>
                          )}
                        </td>

                        {/* Specialization */}
                        <td className="py-3 px-2.5 font-medium text-zinc-200 whitespace-nowrap">
                          <span
                            className="inline-block max-w-[170px] truncate px-2.5 py-0.5 rounded-md text-[11px] font-semibold border bg-indigo-500/10 text-indigo-400 border-indigo-500/20 align-middle"
                            title={pt.specialization}
                          >
                            {pt.specialization}
                          </span>
                        </td>

                        {/* Experience */}
                        <td className="py-3 px-2 text-zinc-300 font-semibold text-center whitespace-nowrap">
                          {pt.experienceYears} năm
                        </td>

                        {/* Rating */}
                        <td className="py-3 px-2 text-center whitespace-nowrap">
                          <div className="inline-flex items-center gap-1 text-emerald-400 font-extrabold">
                            <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
                            <span>{pt.ratingAvg}</span>
                          </div>
                        </td>

                        {/* Trạng thái duyệt hồ sơ */}
                        <td className="py-3 px-2.5 text-center whitespace-nowrap">
                          {pt.approvalStatus === "APPROVED" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-emerald-500/10 border-emerald-500/30 text-emerald-400 whitespace-nowrap shadow-sm">
                              <ShieldCheck className="w-3 h-3 shrink-0" />
                              <span>Đã duyệt</span>
                            </span>
                          ) : pt.approvalStatus === "PENDING" ? (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-amber-500/10 border-amber-500/30 text-amber-400 whitespace-nowrap shadow-sm">
                              <Sparkles className="w-3 h-3 shrink-0" />
                              <span>Chờ duyệt</span>
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border bg-rose-500/10 border-rose-500/30 text-rose-400 whitespace-nowrap shadow-sm">
                              <XCircle className="w-3 h-3 shrink-0" />
                              <span>Từ chối</span>
                            </span>
                          )}
                        </td>

                        {/* Thao tác xem chi tiết & thời khóa biểu */}
                        <td className="py-3 px-3.5 text-right whitespace-nowrap">
                          <div className="flex items-center justify-end gap-1.5">
                            <Link
                              href={`/admin/schedule?trainerId=${pt.id}`}
                              className="p-1.5 rounded-lg border border-purple-500/30 bg-purple-500/10 text-purple-400 hover:bg-purple-500/20 transition-all cursor-pointer"
                              title="Xem thời khóa biểu & ca dạy (UC-55.5)"
                            >
                              <CalendarDays className="w-3.5 h-3.5" />
                            </Link>
                            <button
                              type="button"
                              onClick={() => handleViewDetail(pt.id)}
                              className="p-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                              title="Xem chi tiết hồ sơ & xét duyệt"
                            >
                              <Eye className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>

            {/* 4. Phân trang Pagination */}
            {!isLoading && totalItems > 0 && (
              <div className="p-4 border-t border-[#1a2438] bg-[#0c1424]/80 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
                <div>
                  Hiển thị{" "}
                  <span className="font-bold text-white">
                    {trainers.length}
                  </span>{" "}
                  / <span className="font-bold text-white">{totalItems}</span>{" "}
                  bản ghi
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage <= 1}
                    className="px-3 py-1 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Trước
                  </button>
                  <span className="px-1 text-zinc-300">
                    Trang {currentPage} / {totalPages}
                  </span>
                  <button
                    onClick={() =>
                      setCurrentPage((p) => Math.min(totalPages, p + 1))
                    }
                    disabled={currentPage >= totalPages}
                    className="px-3 py-1 rounded-lg border border-[#1a2b4b] bg-[#121c32] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
                  >
                    Sau
                  </button>
                </div>
              </div>
            )}
          </div>
        </>
      ) : (
        /* GIAO DIỆN TAB 2: DUYỆT CHỨNG CHỈ BỔ SUNG (UC-55.2) */
        <div className="bg-[#1e293b]/80 border border-zinc-800/80 rounded-2xl overflow-hidden shadow-xl">
          <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
            <div>
              <h2 className="text-sm font-bold text-white flex items-center gap-2">
                <Award className="w-4 h-4 text-emerald-400" />
                Hàng Đợi Chứng Chỉ Chờ Thẩm Định
              </h2>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Các chứng chỉ thể hình chuyên môn do HLV đã hoạt động nộp bổ
                sung cần Quản lý xác thực
              </p>
            </div>
            <button
              onClick={fetchPendingCerts}
              disabled={isCertsLoading}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${isCertsLoading ? "animate-spin text-emerald-400" : ""}`}
              />
              Làm mới
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#1a2438] bg-[#0c1424]/90 text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  <th className="py-3.5 px-4">Huấn Luyện Viên</th>
                  <th className="py-3.5 px-4">Tên Chứng Chỉ</th>
                  <th className="py-3.5 px-4">Đơn Vị Cấp</th>
                  <th className="py-3.5 px-4">Ngày Cấp / Hạn Dùng</th>
                  <th className="py-3.5 px-4 text-center">Trạng Thái</th>
                  <th className="py-3.5 px-4 text-right">Thao Tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#162032] text-xs">
                {isCertsLoading ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-zinc-400">
                      <div className="flex flex-col items-center justify-center gap-2.5">
                        <Loader2 className="w-7 h-7 text-emerald-400 animate-spin" />
                        <span className="text-xs">
                          Đang tải danh sách chứng chỉ chờ duyệt...
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : pendingCerts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-16 text-center text-zinc-400">
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Inbox className="w-10 h-10 text-zinc-600" />
                        <span className="text-xs font-medium text-zinc-300">
                          Không có chứng chỉ nào đang chờ duyệt
                        </span>
                        <span className="text-[11px] text-zinc-500">
                          Tất cả chứng chỉ bổ sung của HLV đã được xử lý xong.
                        </span>
                      </div>
                    </td>
                  </tr>
                ) : (
                  pendingCerts.map((cert) => (
                    <tr
                      key={cert.id}
                      className="hover:bg-[#131d30]/60 transition-colors"
                    >
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          {cert.trainer.avatarUrl ? (
                            <img
                              src={cert.trainer.avatarUrl}
                              alt={cert.trainer.fullName}
                              className="w-9 h-9 rounded-full object-cover border border-zinc-700 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center justify-center text-xs font-black shrink-0">
                              {getInitials(cert.trainer.fullName)}
                            </div>
                          )}
                          <div className="min-w-0">
                            <p className="font-bold text-white text-xs truncate">
                              {cert.trainer.fullName}
                            </p>
                            <p className="text-[11px] text-zinc-400 truncate">
                              {cert.trainer.email}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-semibold text-white">
                        {cert.certificateName}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-300">
                        {cert.issuingOrg}
                      </td>
                      <td className="py-3.5 px-4 text-zinc-400 text-[11px]">
                        <div>
                          Cấp:{" "}
                          {new Date(cert.issueDate).toLocaleDateString("vi-VN")}
                        </div>
                        {cert.expiryDate && (
                          <div className="text-zinc-500">
                            Hạn:{" "}
                            {new Date(cert.expiryDate).toLocaleDateString(
                              "vi-VN",
                            )}
                          </div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 text-center">
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border bg-amber-500/10 border-amber-500/30 text-amber-400">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>Chờ duyệt</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedCert(cert);
                            setIsVerifyModalOpen(true);
                          }}
                          className="px-3 py-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 text-xs font-semibold transition-all cursor-pointer shadow-sm"
                        >
                          Thẩm định
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Thẩm Định Chứng Chỉ (UC-55.2) */}
      <VerifyCertificateModal
        cert={selectedCert}
        isOpen={isVerifyModalOpen}
        onClose={() => {
          setIsVerifyModalOpen(false);
          setSelectedCert(null);
        }}
        onSuccess={() => {
          fetchPendingCerts();
          toast.success("Thành công", "Đã cập nhật trạng thái chứng chỉ.");
        }}
      />

      {/* 5. Modal Chi Tiết Huấn Luyện Viên (UC-55.4 & UC-55.1) */}
      <TrainerDetailModal
        trainer={selectedTrainer}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        isLoading={isDetailLoading}
        onActionSuccess={() => mutate()}
      />
    </div>
  );
}
