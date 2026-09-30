"use client";

import React, { useState } from "react";
import {
  X,
  Award,
  Star,
  Users,
  Phone,
  Mail,
  ShieldCheck,
  Sparkles,
  XCircle,
  Clock,
  ExternalLink,
  CheckCircle2,
  CalendarDays,
  Package,
  Quote,
  Hash,
  CreditCard,
  ZoomIn,
} from "lucide-react";

export interface TrainerDetailData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl: string | null;
  identityNumber?: string | null;
  identityCardFront?: string | null;
  identityCardBack?: string | null;
  specialization: string;
  experienceYears: number;
  bio: string | null;
  approvalStatus: "APPROVED" | "PENDING" | "REJECTED" | string;
  ratingAvg: number;
  reviewCount: number;
  completedSessions: number;
  activeClients: number;
  joinedDate: string;
  certificates: Array<{
    id: string;
    name: string;
    issuer: string;
    certificateUrl?: string | null;
    issueDate: string;
    expiryDate?: string | null;
    status: string;
  }>;
  packages: Array<{
    id: string;
    name: string;
    price: number;
    durationDays: number;
    totalSessions: number;
  }>;
  reviews: Array<{
    id: string;
    customerName: string;
    customerAvatar?: string | null;
    rating: number;
    comment?: string | null;
    replyComment?: string | null;
    createdAt: string;
  }>;
}

interface TrainerDetailModalProps {
  trainer: TrainerDetailData | null;
  isOpen: boolean;
  onClose: () => void;
  isLoading?: boolean;
}

export default function TrainerDetailModal({
  trainer,
  isOpen,
  onClose,
  isLoading,
}: TrainerDetailModalProps) {
  const [activeTab, setActiveTab] = useState<"info" | "certs" | "reviews">("info");

  // State phóng to xem ảnh chi tiết (Lightbox)
  const [previewImage, setPreviewImage] = useState<{
    url: string;
    title: string;
  } | null>(null);

  if (!isOpen) return null;

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "Chưa cập nhật";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "Chưa cập nhật" : d.toLocaleDateString("vi-VN");
  };

  const getInitials = (name: string) => {
    const parts = name.trim().split(" ");
    if (parts.length >= 2) {
      return (parts[parts.length - 2][0] + parts[parts.length - 1][0]).toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
        <div className="bg-[#162032] border border-zinc-700/80 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col overflow-hidden shadow-2xl animate-scale-in">
          {/* 1. Modal Header */}
          <div className="p-5 border-b border-zinc-800 bg-[#121c2e] flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-white">
                  Chi Tiết Hồ Sơ Huấn Luyện Viên
                </h3>
                <p className="text-xs text-zinc-400">
                  {trainer ? `Mã HLV: ${trainer.id.slice(0, 8)}...` : "Đang tải dữ liệu..."}
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* 2. Modal Body */}
          {isLoading || !trainer ? (
            <div className="p-16 flex flex-col items-center justify-center gap-3 text-zinc-400">
              <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs font-semibold">Đang truy xuất thông tin chi tiết HLV...</p>
            </div>
          ) : (
            <div className="overflow-y-auto flex-1 p-6 space-y-6 text-xs custom-scrollbar">
              {/* Header Profile Card */}
              <div className="p-4 bg-[#0f172a] rounded-2xl border border-zinc-800/80 flex flex-col sm:flex-row items-center sm:items-start gap-4">
                {trainer.avatarUrl ? (
                  <img
                    src={trainer.avatarUrl}
                    alt={trainer.fullName}
                    className="w-20 h-20 rounded-full object-cover border-2 border-emerald-500/40 shrink-0 shadow-lg cursor-pointer hover:opacity-90 transition-opacity"
                    onClick={() =>
                      setPreviewImage({
                        url: trainer.avatarUrl!,
                        title: `Ảnh đại diện - ${trainer.fullName}`,
                      })
                    }
                    title="Nhấn để xem ảnh lớn"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-emerald-500/10 border-2 border-emerald-500/30 text-emerald-400 font-black text-xl flex items-center justify-center shrink-0">
                    {getInitials(trainer.fullName)}
                  </div>
                )}

                <div className="flex-1 text-center sm:text-left space-y-1.5">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <h4 className="text-lg font-black text-white">{trainer.fullName}</h4>

                    {/* Badge Duyệt Hồ Sơ */}
                    <div>
                      {trainer.approvalStatus === "APPROVED" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-emerald-500/10 border-emerald-500/30 text-emerald-400">
                          <ShieldCheck className="w-3.5 h-3.5" /> Đã duyệt
                        </span>
                      ) : trainer.approvalStatus === "PENDING" ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-amber-500/10 border-amber-500/30 text-amber-400">
                          <Sparkles className="w-3.5 h-3.5" /> Chờ duyệt
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold border bg-rose-500/10 border-rose-500/30 text-rose-400">
                          <XCircle className="w-3.5 h-3.5" /> Từ chối
                        </span>
                      )}
                    </div>
                  </div>

                  {trainer.specialization && (
                    <p className="text-emerald-400 font-semibold">{trainer.specialization}</p>
                  )}

                  <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 pt-1 text-zinc-400">
                    <div className="flex items-center gap-1.5">
                      <Mail className="w-3.5 h-3.5 text-zinc-500" />
                      <span className="text-zinc-200">{trainer.email}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 text-zinc-500" />
                      <span className="font-mono text-zinc-200 font-semibold">
                        {trainer.phone}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Thống kê KPI:
                  - Với HLV ĐÃ DUYỆT / HOẠT ĐỘNG: Hiển thị đầy đủ 4 thẻ KPI (Đánh giá, Học viên, Ca dạy, Kinh nghiệm).
                  - Với HLV ĐANG CHỜ DUYỆT (PENDING): Ẩn hoàn toàn 3 thẻ (Điểm đánh giá, Học viên đang kèm, Ca dạy hoàn thành) vì HLV mới chưa từng giảng dạy.
              */}
              {trainer.approvalStatus !== "PENDING" ? (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 bg-[#0f172a] rounded-xl border border-zinc-800/80 text-center">
                    <div className="flex items-center justify-center gap-1 text-emerald-400 font-black text-sm">
                      <Star className="w-4 h-4 fill-emerald-500 text-emerald-500" />
                      <span>{trainer.ratingAvg}</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-0.5">
                      Điểm đánh giá ({trainer.reviewCount})
                    </p>
                  </div>

                  <div className="p-3 bg-[#0f172a] rounded-xl border border-zinc-800/80 text-center">
                    <div className="flex items-center justify-center gap-1 text-blue-400 font-black text-sm">
                      <Users className="w-4 h-4" />
                      <span>{trainer.activeClients}</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-0.5">Học viên đang kèm</p>
                  </div>

                  <div className="p-3 bg-[#0f172a] rounded-xl border border-zinc-800/80 text-center">
                    <div className="flex items-center justify-center gap-1 text-purple-400 font-black text-sm">
                      <Clock className="w-4 h-4" />
                      <span>{trainer.completedSessions}</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-0.5">Ca dạy hoàn thành</p>
                  </div>

                  <div className="p-3 bg-[#0f172a] rounded-xl border border-zinc-800/80 text-center">
                    <div className="flex items-center justify-center gap-1 text-amber-400 font-black text-sm">
                      <Award className="w-4 h-4" />
                      <span>{trainer.experienceYears} năm</span>
                    </div>
                    <p className="text-[10px] text-zinc-400 mt-0.5">Kinh nghiệm</p>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div className="p-3.5 bg-[#0f172a] rounded-xl border border-zinc-800/80 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-amber-500/10 text-amber-400 shrink-0">
                      <Award className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-zinc-400 font-medium">Kinh nghiệm chuyên môn</p>
                      <p className="text-sm font-black text-amber-400 mt-0.5">
                        {trainer.experienceYears} năm huấn luyện
                      </p>
                    </div>
                  </div>

                  <div className="p-3.5 bg-[#0f172a] rounded-xl border border-zinc-800/80 flex items-center gap-3">
                    <div className="p-2.5 rounded-xl bg-emerald-500/10 text-emerald-400 shrink-0">
                      <ShieldCheck className="w-5 h-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[10px] text-zinc-400 font-medium">Bằng cấp & Chứng chỉ</p>
                      <p className="text-sm font-black text-emerald-400 mt-0.5">
                        {trainer.certificates?.length || 0} chứng chỉ nộp kèm
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Tabs */}
              <div className="flex border-b border-zinc-800 gap-2">
                <button
                  type="button"
                  onClick={() => setActiveTab("info")}
                  className={`relative pb-2.5 px-3 text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === "info"
                      ? "text-emerald-400"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  Tiểu sử & CCCD
                  {activeTab === "info" && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("certs")}
                  className={`relative pb-2.5 px-3 text-xs font-bold transition-colors cursor-pointer ${
                    activeTab === "certs"
                      ? "text-emerald-400"
                      : "text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  Chứng chỉ chuyên môn ({trainer.certificates?.length || 0})
                  {activeTab === "certs" && (
                    <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
                  )}
                </button>
                {/* Khi Chờ duyệt: Không hiển thị tab Đánh giá vì HLV chưa dạy ca nào */}
                {trainer.approvalStatus !== "PENDING" && (
                  <button
                    type="button"
                    onClick={() => setActiveTab("reviews")}
                    className={`relative pb-2.5 px-3 text-xs font-bold transition-colors cursor-pointer ${
                      activeTab === "reviews"
                        ? "text-emerald-400"
                        : "text-zinc-400 hover:text-zinc-200"
                    }`}
                  >
                    Đánh giá từ học viên ({trainer.reviews?.length || 0})
                    {activeTab === "reviews" && (
                      <span className="absolute bottom-0 left-0 right-0 h-0.5 bg-emerald-500 rounded-full" />
                    )}
                  </button>
                )}
              </div>

              {/* TAB PANELS CONTAINER */}
              <div className="min-h-[220px]">
                {/* TAB CONTENT 1: Info & CCCD (Bảng trainer) */}
                {activeTab === "info" && (
                  <div className="space-y-4">
                    {/* 1. Giới thiệu / Tiểu sử */}
                    <div className="p-4 bg-[#0f172a] rounded-xl border border-zinc-800/80">
                      <div className="flex items-center gap-2 pb-2.5 mb-3 border-b border-zinc-800/60">
                        <Quote className="w-4 h-4 text-emerald-400 shrink-0" />
                        <h5 className="font-bold text-white text-xs tracking-wide">
                          Tiểu sử & Phong cách huấn luyện
                        </h5>
                      </div>
                      <p className="text-zinc-300 leading-relaxed text-xs whitespace-pre-line italic bg-slate-900/40 p-3 rounded-lg border border-zinc-800/40">
                        {trainer.bio?.trim()
                          ? `"${trainer.bio.trim()}"`
                          : "Huấn luyện viên chưa cập nhật phần giới thiệu bản thân."}
                      </p>
                    </div>

                    {/* 2. Căn cước công dân (CCCD) từ bảng trainer */}
                    <div className="p-4 bg-[#0f172a] rounded-xl border border-zinc-800/80 space-y-3">
                      <div className="flex items-center justify-between pb-2.5 border-b border-zinc-800/60">
                        <div className="flex items-center gap-2">
                          <CreditCard className="w-4 h-4 text-emerald-400 shrink-0" />
                          <h5 className="font-bold text-white text-xs tracking-wide">
                            Hình ảnh Căn cước công dân (CCCD)
                          </h5>
                        </div>
                        {trainer.identityNumber && (
                          <span className="font-mono text-xs font-bold px-2.5 py-1 rounded-lg bg-zinc-800 text-emerald-400 border border-zinc-700">
                            Số CCCD: {trainer.identityNumber}
                          </span>
                        )}
                      </div>

                      {/* 2 Ảnh CCCD: Mặt trước & Mặt sau từ bảng trainer */}
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                        {/* Mặt trước CCCD */}
                        <div className="p-3 bg-slate-900/60 rounded-xl border border-zinc-800/60 flex flex-col space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-300 text-[11px]">
                              CCCD Mặt trước
                            </span>
                            {trainer.identityCardFront && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewImage({
                                    url: trainer.identityCardFront!,
                                    title: `CCCD Mặt trước - ${trainer.fullName}`,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
                              >
                                <ZoomIn className="w-3.5 h-3.5" />
                                Xem lớn
                              </button>
                            )}
                          </div>

                          {trainer.identityCardFront ? (
                            <div
                              onClick={() =>
                                setPreviewImage({
                                  url: trainer.identityCardFront!,
                                  title: `CCCD Mặt trước - ${trainer.fullName}`,
                                })
                              }
                              className="relative group h-36 rounded-lg overflow-hidden border border-zinc-700/80 bg-black/40 cursor-pointer"
                            >
                              <img
                                src={trainer.identityCardFront}
                                alt="CCCD Mặt trước"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-white font-bold text-xs">
                                <ZoomIn className="w-4 h-4" />
                                Nhấn xem ảnh lớn
                              </div>
                            </div>
                          ) : (
                            <div className="h-36 rounded-lg border border-dashed border-zinc-800 bg-zinc-950/40 flex flex-col items-center justify-center text-zinc-500 text-[11px] gap-1">
                              <CreditCard className="w-6 h-6 text-zinc-600" />
                              <span>Chưa có ảnh CCCD mặt trước</span>
                            </div>
                          )}
                        </div>

                        {/* Mặt sau CCCD */}
                        <div className="p-3 bg-slate-900/60 rounded-xl border border-zinc-800/60 flex flex-col space-y-2">
                          <div className="flex items-center justify-between">
                            <span className="font-bold text-zinc-300 text-[11px]">
                              CCCD Mặt sau
                            </span>
                            {trainer.identityCardBack && (
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewImage({
                                    url: trainer.identityCardBack!,
                                    title: `CCCD Mặt sau - ${trainer.fullName}`,
                                  })
                                }
                                className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold cursor-pointer"
                              >
                                <ZoomIn className="w-3.5 h-3.5" />
                                Xem lớn
                              </button>
                            )}
                          </div>

                          {trainer.identityCardBack ? (
                            <div
                              onClick={() =>
                                setPreviewImage({
                                  url: trainer.identityCardBack!,
                                  title: `CCCD Mặt sau - ${trainer.fullName}`,
                                })
                              }
                              className="relative group h-36 rounded-lg overflow-hidden border border-zinc-700/80 bg-black/40 cursor-pointer"
                            >
                              <img
                                src={trainer.identityCardBack}
                                alt="CCCD Mặt sau"
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-1 text-white font-bold text-xs">
                                <ZoomIn className="w-4 h-4" />
                                Nhấn xem ảnh lớn
                              </div>
                            </div>
                          ) : (
                            <div className="h-36 rounded-lg border border-dashed border-zinc-800 bg-zinc-950/40 flex flex-col items-center justify-center text-zinc-500 text-[11px] gap-1">
                              <CreditCard className="w-6 h-6 text-zinc-600" />
                              <span>Chưa có ảnh CCCD mặt sau</span>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* 3. Grid Thông số hệ thống */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                      <div className="p-3 bg-[#0f172a] rounded-xl border border-zinc-800/80 flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0">
                          <CalendarDays className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-zinc-400 font-medium truncate">
                            Ngày gia nhập
                          </p>
                          <p className="text-xs font-bold text-white truncate mt-0.5">
                            {formatDate(trainer.joinedDate)}
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-[#0f172a] rounded-xl border border-zinc-800/80 flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-blue-500/10 text-blue-400 shrink-0">
                          <Package className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-zinc-400 font-medium truncate">
                            Gói PT mở bán
                          </p>
                          <p className="text-xs font-bold text-white truncate mt-0.5">
                            {trainer.packages?.length || 0} gói dịch vụ
                          </p>
                        </div>
                      </div>

                      <div className="p-3 bg-[#0f172a] rounded-xl border border-zinc-800/80 flex items-center gap-3 col-span-2 sm:col-span-1">
                        <div className="p-2 rounded-lg bg-purple-500/10 text-purple-400 shrink-0">
                          <Hash className="w-4 h-4" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[10px] text-zinc-400 font-medium truncate">
                            Mã định danh
                          </p>
                          <p
                            className="text-xs font-mono font-bold text-zinc-300 truncate mt-0.5"
                            title={trainer.id}
                          >
                            {trainer.id.slice(0, 8)}...
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* TAB CONTENT 2: Certificates (Bảng Trainer_Certificate) */}
                {activeTab === "certs" && (
                  <div className="space-y-3">
                    {trainer.certificates && trainer.certificates.length > 0 ? (
                      trainer.certificates.map((cert) => (
                        <div
                          key={cert.id}
                          className="p-3.5 bg-[#0f172a] rounded-xl border border-zinc-800/80 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start gap-3 flex-1 min-w-0">
                            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                              <Award className="w-4 h-4" />
                            </div>
                            <div className="min-w-0 flex-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <p className="font-bold text-white text-xs">{cert.name}</p>
                                {cert.status === "APPROVED" ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                                    Đã duyệt
                                  </span>
                                ) : cert.status === "PENDING" ? (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/10 border border-amber-500/30 text-amber-400">
                                    Chờ duyệt
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/10 border border-rose-500/30 text-rose-400">
                                    Từ chối
                                  </span>
                                )}
                              </div>
                              <p className="text-[11px] text-zinc-400 mt-0.5">
                                Tổ chức cấp: {cert.issuer}
                              </p>
                              <p className="text-[10px] text-zinc-500 mt-0.5">
                                Cấp ngày: {formatDate(cert.issueDate)}
                                {cert.expiryDate
                                  ? ` - Hạn: ${formatDate(cert.expiryDate)}`
                                  : " (Vô thời hạn)"}
                              </p>
                            </div>
                          </div>

                          {/* Hình ảnh chứng chỉ từ bảng Trainer_Certificate */}
                          {cert.certificateUrl ? (
                            <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                              <button
                                type="button"
                                onClick={() =>
                                  setPreviewImage({
                                    url: cert.certificateUrl!,
                                    title: `Chứng chỉ: ${cert.name}`,
                                  })
                                }
                                className="relative group w-20 h-14 rounded-lg overflow-hidden border border-zinc-700 bg-black/40 cursor-pointer shrink-0"
                                title="Nhấn để xem ảnh phóng to"
                              >
                                <img
                                  src={cert.certificateUrl}
                                  alt={cert.name}
                                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                                />
                                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center text-white">
                                  <ZoomIn className="w-3.5 h-3.5" />
                                </div>
                              </button>
                              <a
                                href={cert.certificateUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="px-2.5 py-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white text-[11px] font-semibold flex items-center gap-1 transition-colors"
                              >
                                <ExternalLink className="w-3 h-3" />
                                Mở ảnh
                              </a>
                            </div>
                          ) : (
                            <span className="text-[10px] text-zinc-500 italic shrink-0">
                              Chưa có hình ảnh
                            </span>
                          )}
                        </div>
                      ))
                    ) : (
                      <p className="text-center py-8 text-zinc-500 font-medium">
                        Huấn luyện viên chưa có chứng chỉ nào trong hệ thống.
                      </p>
                    )}
                  </div>
                )}

                {/* TAB CONTENT 3: Reviews */}
                {activeTab === "reviews" && (
                  <div className="space-y-3">
                    {trainer.reviews && trainer.reviews.length > 0 ? (
                      trainer.reviews.map((rev) => (
                        <div
                          key={rev.id}
                          className="p-3.5 bg-[#0f172a] rounded-xl border border-zinc-800/80 space-y-2"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-2">
                              {rev.customerAvatar ? (
                                <img
                                  src={rev.customerAvatar}
                                  alt={rev.customerName}
                                  className="w-7 h-7 rounded-full object-cover"
                                />
                              ) : (
                                <div className="w-7 h-7 rounded-full bg-zinc-800 text-zinc-300 font-bold flex items-center justify-center text-[10px]">
                                  {getInitials(rev.customerName)}
                                </div>
                              )}
                              <span className="font-bold text-white text-xs">
                                {rev.customerName}
                              </span>
                            </div>

                            <div className="flex items-center gap-1 text-emerald-400 font-bold">
                              <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" />
                              <span>{rev.rating}</span>
                            </div>
                          </div>

                          <p className="text-zinc-300 text-xs pl-9">
                            {rev.comment || "Học viên không để lại nhận xét bằng lời."}
                          </p>

                          <div className="flex justify-between items-center text-[10px] text-zinc-500 pl-9 pt-1">
                            <span>{formatDate(rev.createdAt)}</span>
                            {rev.replyComment && (
                              <span className="text-emerald-400 font-medium">
                                Đã phản hồi
                              </span>
                            )}
                          </div>
                        </div>
                      ))
                    ) : (
                      <p className="text-center py-8 text-zinc-500 font-medium">
                        Chưa có đánh giá nào từ học viên dành cho Huấn luyện viên này.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* 3. Modal Footer: Kèm 2 nút Chấp Nhận và Từ chối (CHỈ HIỂN THỊ KHI ICON LÀ CHỜ DUYỆT) */}
          <div className="p-4 border-t border-zinc-800 bg-[#121c2e] flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
            <div>
              {trainer && trainer.approvalStatus === "PENDING" && (
                <span className="text-xs text-amber-400 font-semibold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" />
                  Hồ sơ đang ở trạng thái chờ duyệt
                </span>
              )}
            </div>

            <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
              {/* CHỈ ICON CHỜ DUYỆT (PENDING) MỚI CÓ 2 NÚT NÀY */}
              {trainer && trainer.approvalStatus === "PENDING" && (
                <>
                  <button
                    type="button"
                    className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-600 text-rose-400 hover:text-white border border-rose-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
                  >
                    <XCircle className="w-4 h-4" />
                    <span>Từ chối</span>
                  </button>

                  <button
                    type="button"
                    className="px-5 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all shadow-lg shadow-emerald-900/30 flex items-center gap-1.5 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Chấp Nhận</span>
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={onClose}
                className="px-5 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold rounded-xl text-xs transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* POPUP PHÓNG TO HÌNH ẢNH (Lightbox để xem rõ CCCD & Bằng cấp) */}
      {previewImage && (
        <div
          className="fixed inset-0 z-[60] flex items-center justify-center p-4 bg-black/90 backdrop-blur-md animate-fade-in"
          onClick={() => setPreviewImage(null)}
        >
          <div
            className="relative max-w-4xl w-full max-h-[90vh] flex flex-col items-center animate-scale-in"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="w-full flex items-center justify-between pb-3 text-white border-b border-zinc-800/80 mb-3">
              <span className="font-bold text-sm text-zinc-200">
                {previewImage.title}
              </span>
              <button
                onClick={() => setPreviewImage(null)}
                className="p-1.5 rounded-lg bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-auto max-h-[75vh] w-full rounded-xl border border-zinc-700 bg-zinc-950 flex items-center justify-center p-2 shadow-2xl">
              <img
                src={previewImage.url}
                alt={previewImage.title}
                className="max-h-[72vh] max-w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </>
  );
}
