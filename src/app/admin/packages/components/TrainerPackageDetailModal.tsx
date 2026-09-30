"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  UserCheck,
  Calendar,
  CheckCircle2,
  Clock,
  ShoppingBag,
  Activity,
  Loader2,
  AlertCircle,
  Sparkles,
  MapPin,
  FileText,
  Award,
  Calculator,
  Dumbbell,
} from "lucide-react";
import { TrainerPackage, TrainerTier } from "../types";

interface TrainerPackageDetailModalProps {
  packageId: string | null;
  isOpen: boolean;
  onClose: () => void;
  getAccessToken: () => string | null;
}

export default function TrainerPackageDetailModal({
  packageId,
  isOpen,
  onClose,
  getAccessToken,
}: TrainerPackageDetailModalProps) {
  const [packageDetail, setPackageDetail] = useState<(TrainerPackage & { pricePerSession?: number }) | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!isOpen || !packageId) {
      setPackageDetail(null);
      setErrorMsg(null);
      return;
    }

    const fetchDetail = async () => {
      try {
        setIsLoading(true);
        setErrorMsg(null);
        const token = getAccessToken();

        const res = await fetch(`/api/packages/trainer/${packageId}`, {
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        const result = await res.json();
        if (!res.ok) {
          throw new Error(result.message || "Không thể tải chi tiết gói tập huấn luyện viên.");
        }

        setPackageDetail(result.data);
      } catch (err: any) {
        setErrorMsg(err.message || "Đã xảy ra lỗi khi lấy thông tin chi tiết.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [isOpen, packageId, getAccessToken]);

  if (!isOpen) return null;

  const formatPrice = (price?: string | number) => {
    if (!price) return "0 VNĐ";
    const num = Number(price);
    if (isNaN(num)) return "0 VNĐ";
    return `${num.toLocaleString("vi-VN")} VNĐ`;
  };

  const formatDuration = (days?: number) => {
    if (!days) return "—";
    if (days === 365) return "12 tháng (1 năm)";
    if (days % 30 === 0) return `${days / 30} tháng (${days} ngày)`;
    return `${days} ngày`;
  };

  const renderTrainerTierBadge = (tier?: TrainerTier | null) => {
    switch (tier) {
      case "MASTER":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-amber-500/15 text-amber-300 border border-amber-500/30">
            <Award className="w-3 h-3 text-amber-400" />
            Master
          </span>
        );
      case "SENIOR":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-indigo-500/15 text-indigo-300 border border-indigo-500/30">
            <Award className="w-3 h-3 text-indigo-400" />
            Senior
          </span>
        );
      case "JUNIOR":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
            Junior
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-[11px] font-semibold bg-zinc-700/40 text-zinc-300 border border-zinc-600/40">
            Tất cả
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b1322] border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-[#0e172a]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <UserCheck className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-extrabold text-white tracking-wide">
                Chi tiết gói huấn luyện viên
              </h2>
              <p className="text-xs text-zinc-400">
                Thông số kỹ thuật, số buổi tập, cấp bậc HLV và phân khu sử dụng
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto max-h-[82vh] space-y-5">
          {isLoading ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-2 text-zinc-400">
              <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
              <span className="text-xs">Đang tải thông tin chi tiết gói PT...</span>
            </div>
          ) : errorMsg ? (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{errorMsg}</span>
            </div>
          ) : packageDetail ? (
            <>
              {/* Top Banner Overview */}
              <div className="p-4 rounded-xl bg-[#0d1627] border border-zinc-800/80 flex items-start justify-between gap-4">
                <div className="space-y-1.5">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#141d2e] border border-zinc-700/60 text-zinc-300">
                      Gói Huấn Luyện Viên
                    </span>
                    {renderTrainerTierBadge(packageDetail.trainerTier)}
                    {packageDetail.isActive ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#07271e] border border-emerald-800 text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Đang bán
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#141e33] border border-zinc-700 text-zinc-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                        Ngừng bán
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-black text-white">{packageDetail.name}</h3>
                  <p className="text-[11px] text-zinc-500 font-mono">
                    Mã định danh ID: {packageDetail.id}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-zinc-400 block font-medium">Giá niêm yết</span>
                  <span className="text-xl font-black text-emerald-400">
                    {formatPrice(packageDetail.price)}
                  </span>
                </div>
              </div>

              {/* 4 Stats Grid: Số buổi, Đơn giá/buổi, Thời hạn, Cấp bậc HLV */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-3 rounded-xl bg-[#0d1627] border border-zinc-800/80">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                    Số buổi tập
                  </span>
                  <span className="text-base font-black text-white mt-0.5 block">
                    {packageDetail.totalSessions} buổi
                  </span>
                  <span className="text-[10px] text-zinc-500">Kèm riêng 1:1</span>
                </div>

                <div className="p-3 rounded-xl bg-[#0d1627] border border-zinc-800/80">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                    Đơn giá / Buổi
                  </span>
                  <span className="text-base font-black text-emerald-400 mt-0.5 block">
                    {packageDetail.pricePerSession && packageDetail.pricePerSession > 0
                      ? `${packageDetail.pricePerSession.toLocaleString("vi-VN")} đ`
                      : "—"}
                  </span>
                  <span className="text-[10px] text-zinc-500">Ước tính / buổi</span>
                </div>

                <div className="p-3 rounded-xl bg-[#0d1627] border border-zinc-800/80">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                    Thời hạn gói
                  </span>
                  <span className="text-base font-black text-white mt-0.5 block">
                    {packageDetail.durationDays} ngày
                  </span>
                  <span className="text-[10px] text-zinc-500">
                    {formatDuration(packageDetail.durationDays)}
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#0d1627] border border-zinc-800/80">
                  <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                    Cấp bậc HLV
                  </span>
                  <span className="text-base font-black text-indigo-300 mt-0.5 block">
                    {packageDetail.trainerTier || "ALL"}
                  </span>
                  <span className="text-[10px] text-zinc-500">Tiêu chuẩn book ca</span>
                </div>
              </div>

              {/* Description */}
              {packageDetail.description && (
                <div className="p-3.5 rounded-xl bg-[#0d1627] border border-zinc-800/80 text-xs">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-zinc-500" />
                    Mục tiêu & Giáo án huấn luyện:
                  </span>
                  <p className="text-zinc-300 leading-relaxed">
                    {packageDetail.description}
                  </p>
                </div>
              )}

              {/* 2 Stats Mini Cards: Đã bán & Đang tập */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#0d1627] border border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                      Đã bán ra
                    </span>
                    <span className="text-xl font-black text-white mt-0.5 block">
                      {packageDetail.soldCount ?? 0}
                    </span>
                    <span className="text-[10px] text-zinc-500">Hợp đồng PT đã ký</span>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0d1627] border border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                      Đang theo học
                    </span>
                    <span className="text-xl font-black text-emerald-400 mt-0.5 block">
                      {packageDetail.activeCount ?? 0}
                    </span>
                    <span className="text-[10px] text-zinc-500">Học viên đang tập</span>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                    <Activity className="w-4 h-4" />
                  </div>
                </div>
              </div>

              {/* Benefits List (Đặc quyền dịch vụ) */}
              {Array.isArray(packageDetail.benefits) && packageDetail.benefits.length > 0 && (
                <div className="rounded-xl border border-zinc-800/80 bg-[#0d1627] p-4 space-y-2 text-xs">
                  <h4 className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5" />
                    Đặc quyền dịch vụ & Tiện ích đi kèm gói PT
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {packageDetail.benefits.map((b: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2 text-zinc-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        <span>{b}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Facility Privileges List (Phân khu tập luyện) */}
              {Array.isArray(packageDetail.facilityPrivileges) && packageDetail.facilityPrivileges.length > 0 && (
                <div className="rounded-xl border border-zinc-800/80 bg-[#0d1627] p-4 space-y-2 text-xs">
                  <h4 className="text-[11px] font-bold text-sky-400 uppercase tracking-wider mb-2 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5" />
                    Phân khu & Khu vực tập luyện được phép vào
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                    {packageDetail.facilityPrivileges.map((p: string, idx: number) => (
                      <div key={idx} className="flex items-start gap-2 text-zinc-300">
                        <CheckCircle2 className="w-3.5 h-3.5 text-sky-400 shrink-0 mt-0.5" />
                        <span>{p}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="px-6 py-3.5 border-t border-zinc-800/80 bg-[#0e172a]/60 flex items-center justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 bg-[#101b30] hover:bg-[#162542] text-zinc-300 font-medium rounded-lg border border-zinc-800 transition-colors text-xs cursor-pointer"
          >
            Đóng
          </button>
        </div>
      </div>
    </div>
  );
}
