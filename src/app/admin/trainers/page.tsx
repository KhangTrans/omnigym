"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  Award,
  Search,
  RefreshCw,
  Star,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  Phone,
  Mail,
  Users,
  Sparkles,
  Inbox,
  Loader2,
  Check,
  ChevronDown,
  XCircle,
  Eye,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import TrainerDetailModal, {
  TrainerDetailData,
} from "./components/TrainerDetailModal";

interface AdminTrainerItem {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
  specialization: string;
  experienceYears: number;
  ratingAvg: number;
  approvalStatus: "APPROVED" | "PENDING" | "REJECTED" | string;
  verifiedCertificatesCount: number;
}

export default function AdminTrainersPage() {
  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  // State dữ liệu
  const [trainers, setTrainers] = useState<AdminTrainerItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Modal Chi Tiết HLV (UC-55.4)
  const [selectedTrainer, setSelectedTrainer] = useState<TrainerDetailData | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);

  // Bộ lọc theo trạng thái duyệt hồ sơ duy nhất như yêu cầu
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [approvalFilter, setApprovalFilter] = useState("ALL");
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const filterRef = useRef<HTMLDivElement>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [limit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);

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
      if (filterRef.current && !filterRef.current.contains(event.target as Node)) {
        setIsFilterDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Gọi API lấy danh sách HLV
  const fetchTrainers = useCallback(async () => {
    setIsLoading(true);
    try {
      const token = getAccessToken();
      const params = new URLSearchParams();
      if (debouncedSearch.trim()) params.append("search", debouncedSearch.trim());
      if (approvalFilter !== "ALL") params.append("approvalStatus", approvalFilter);
      params.append("page", currentPage.toString());
      params.append("limit", limit.toString());

      const res = await fetch(`/api/trainers/admin?${params.toString()}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Máy chủ phản hồi mã lỗi ${res.status}`);
      }

      const data = await res.json();
      setTrainers(data.trainers || []);
      if (data.pagination) {
        setTotalPages(data.pagination.totalPages || 1);
        setTotalItems(data.pagination.totalItems || 0);
      }
    } catch (err: any) {
      console.error("Lỗi khi tải danh sách huấn luyện viên:", err);
      toast.error(
        "Lỗi tải dữ liệu",
        err.message || "Không thể tải danh sách huấn luyện viên từ máy chủ."
      );
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  }, [debouncedSearch, approvalFilter, currentPage, limit, getAccessToken, toast]);

  useEffect(() => {
    fetchTrainers();
  }, [fetchTrainers]);

  const handleRefresh = () => {
    setIsRefreshing(true);
    fetchTrainers();
  };

  // Mở modal và nạp chi tiết HLV (UC-55.4)
  const handleViewDetail = async (trainerId: string) => {
    setIsDetailModalOpen(true);
    setIsDetailLoading(true);
    setSelectedTrainer(null);
    try {
      const token = getAccessToken();
      const res = await fetch(`/api/trainers/admin/${trainerId}`, {
        headers: {
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        cache: "no-store",
      });

      if (!res.ok) {
        throw new Error(`Máy chủ phản hồi mã lỗi ${res.status}`);
      }

      const data = await res.json();
      setSelectedTrainer(data);
    } catch (err: any) {
      console.error("Lỗi khi tải chi tiết huấn luyện viên:", err);
      toast.error(
        "Lỗi truy xuất",
        err.message || "Không thể tải chi tiết huấn luyện viên."
      );
      setIsDetailModalOpen(false);
    } finally {
      setIsDetailLoading(false);
    }
  };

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

  const currentFilterOption = filterOptions.find((opt) => opt.value === approvalFilter) || filterOptions[0];

  // Helper render initials avatar
  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <div className="space-y-6 animate-fade-in text-zinc-100 max-w-7xl mx-auto pb-16">
      {/* 1. Header Trang */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/60 pb-5">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Award className="w-7 h-7 text-emerald-400" />
            Danh Sách Huấn Luyện Viên
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Tổng hợp danh sách Huấn luyện viên cá nhân (PT) và theo dõi trạng thái phê duyệt hồ sơ
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={handleRefresh}
            disabled={isRefreshing || isLoading}
            className="flex items-center gap-1.5 px-3 py-2 bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 rounded-xl text-xs font-semibold transition-all cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isRefreshing ? "animate-spin text-emerald-400" : ""}`} />
            Làm mới
          </button>
        </div>
      </div>

      {/* 2. Toolbar Tìm Kiếm & Duy Nhất Bộ Lọc Duyệt Hồ Sơ */}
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

        {/* Custom Dropdown Lọc Trạng thái Duyệt hồ sơ thiết kế giao diện chuẩn đẹp */}
        <div className="relative w-full sm:w-56" ref={filterRef}>
          <button
            type="button"
            onClick={() => setIsFilterDropdownOpen((prev) => !prev)}
            className="w-full flex items-center gap-2.5 bg-[#0c101d] border border-zinc-800 hover:border-zinc-700 rounded-xl px-3.5 py-2 text-xs font-medium text-white transition-all cursor-pointer shadow-sm justify-between"
          >
            <div className="flex items-center gap-2 truncate">
              {currentFilterOption.icon}
              <span className={`font-semibold ${currentFilterOption.color} truncate`}>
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
                      <span className={`${opt.color} truncate`}>{opt.label}</span>
                    </div>
                    {isSelected && <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 ml-1.5" />}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* 3. Bảng Dữ Liệu Huấn Luyện Viên Gọn Nhẹ - Chỉ hiển thị thông tin cơ bản */}
      <div className="overflow-hidden border border-zinc-800/80 rounded-2xl bg-[#1e293b]/70 shadow-xl">
        <div className="overflow-x-auto w-full">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800/80 bg-slate-900/60">
                <th className="px-4 py-3.5 font-bold text-zinc-400 uppercase tracking-wider whitespace-nowrap">Huấn luyện viên</th>
                <th className="px-4 py-3.5 font-bold text-zinc-400 uppercase tracking-wider whitespace-nowrap">Chuyên môn</th>
                <th className="px-4 py-3.5 font-bold text-zinc-400 uppercase tracking-wider text-center whitespace-nowrap">Kinh nghiệm</th>
                <th className="px-4 py-3.5 font-bold text-zinc-400 uppercase tracking-wider text-center whitespace-nowrap">Đánh giá</th>
                <th className="px-4 py-3.5 font-bold text-zinc-400 uppercase tracking-wider text-center whitespace-nowrap">Trạng thái hồ sơ</th>
                <th className="px-4 py-3.5 font-bold text-zinc-400 uppercase tracking-wider text-right whitespace-nowrap">Thao tác</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-800/50">
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-zinc-400">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                      <span className="text-xs">Đang tải danh sách huấn luyện viên...</span>
                    </div>
                  </td>
                </tr>
              ) : trainers.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-16 text-center text-zinc-500">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Inbox className="w-8 h-8 text-zinc-600" />
                      <span className="text-sm font-semibold">Không tìm thấy huấn luyện viên nào phù hợp.</span>
                    </div>
                  </td>
                </tr>
              ) : (
                trainers.map((pt) => (
                  <tr key={pt.id} className="hover:bg-slate-900/30 transition-colors">
                    {/* HLV Info & Liên hệ gộp chung gọn gàng */}
                    <td className="px-4 py-3 whitespace-nowrap">
                      <div className="flex items-center gap-3">
                        {pt.avatarUrl ? (
                          <img
                            src={pt.avatarUrl}
                            alt={pt.fullName}
                            className="w-9 h-9 rounded-full object-cover border border-zinc-700 shrink-0"
                          />
                        ) : (
                          <div className="w-9 h-9 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-extrabold flex items-center justify-center text-xs shrink-0">
                            {getInitials(pt.fullName)}
                          </div>
                        )}
                        <div>
                          <p className="font-extrabold text-white text-xs">{pt.fullName}</p>
                          <div className="flex items-center gap-2 text-[11px] text-zinc-400 mt-0.5">
                            <span className="font-mono text-zinc-300">{pt.phone}</span>
                            <span>•</span>
                            <span className="text-zinc-400">{pt.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Specialization */}
                    <td className="px-4 py-3 font-medium text-zinc-200 whitespace-nowrap">
                      {pt.specialization}
                    </td>

                    {/* Experience */}
                    <td className="px-4 py-3 text-zinc-300 font-semibold text-center whitespace-nowrap">
                      {pt.experienceYears} năm
                    </td>

                    {/* Rating */}
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      <div className="inline-flex items-center gap-1 text-emerald-400 font-extrabold">
                        <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
                        <span>{pt.ratingAvg}</span>
                      </div>
                    </td>

                    {/* Trạng thái duyệt hồ sơ */}
                    <td className="px-4 py-3 text-center whitespace-nowrap">
                      {pt.approvalStatus === "APPROVED" ? (
                        <span className="inline-flex items-center justify-center gap-1.5 w-28 py-1.5 rounded-full text-[11px] font-bold border bg-emerald-500/10 border-emerald-500/25 text-emerald-400">
                          <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>Đã duyệt</span>
                        </span>
                      ) : pt.approvalStatus === "PENDING" ? (
                        <span className="inline-flex items-center justify-center gap-1.5 w-28 py-1.5 rounded-full text-[11px] font-bold border bg-amber-500/10 border-amber-500/25 text-amber-400">
                          <Sparkles className="w-3.5 h-3.5 shrink-0" />
                          <span>Chờ duyệt</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center justify-center gap-1.5 w-28 py-1.5 rounded-full text-[11px] font-bold border bg-rose-500/10 border-rose-500/25 text-rose-400">
                          <XCircle className="w-3.5 h-3.5 shrink-0" />
                          <span>Từ chối</span>
                        </span>
                      )}
                    </td>

                    {/* Thao tác xem chi tiết (UC-55.4) */}
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleViewDetail(pt.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/80 hover:bg-emerald-600 text-zinc-300 hover:text-white border border-zinc-700/60 transition-all font-semibold cursor-pointer shadow-sm whitespace-nowrap"
                        title="Xem chi tiết hồ sơ & đánh giá"
                      >
                        <Eye className="w-3.5 h-3.5 shrink-0" />
                        <span>Chi tiết</span>
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* 4. Phân trang Pagination */}
        {!isLoading && totalItems > 0 && (
          <div className="p-4 border-t border-zinc-800/80 bg-slate-900/40 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-zinc-400">
            <div>
              Hiển thị{" "}
              <span className="font-bold text-white">{trainers.length}</span> trên tổng số{" "}
              <span className="font-bold text-white">{totalItems}</span> Huấn luyện viên
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                disabled={currentPage <= 1}
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="px-3 py-1 font-bold text-white bg-zinc-900 border border-zinc-800 rounded-lg">
                {currentPage} / {totalPages}
              </span>
              <button
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                disabled={currentPage >= totalPages}
                className="p-1.5 rounded-lg bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 text-zinc-300 disabled:opacity-40 disabled:cursor-not-allowed transition-all"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 5. Modal Chi Tiết Huấn Luyện Viên (UC-55.4 & UC-55.1) */}
      <TrainerDetailModal
        trainer={selectedTrainer}
        isOpen={isDetailModalOpen}
        onClose={() => setIsDetailModalOpen(false)}
        isLoading={isDetailLoading}
        onActionSuccess={fetchTrainers}
      />
    </div>
  );
}
