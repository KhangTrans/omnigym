"use client";

import React from "react";
import {
  X,
  Dumbbell,
  Tag,
  Hash,
  Building,
  MapPin,
  Calendar,
  ShieldCheck,
  Wrench,
  Clock,
  FileText,
  User,
  AlertTriangle,
  Edit,
  Trash2,
  CheckCircle2,
} from "lucide-react";
import { Facility, CATEGORY_LABELS, STATUS_CONFIG } from "../types";

interface FacilityDetailModalProps {
  facility: Facility | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (facility: Facility) => void;
  onDelete: (facility: Facility) => void;
  onToggleStatus: (facility: Facility) => void;
  canManage?: boolean;
}

export default function FacilityDetailModal({
  facility,
  isOpen,
  onClose,
  onEdit,
  onDelete,
  onToggleStatus,
  canManage = true,
}: FacilityDetailModalProps) {
  if (!isOpen || !facility) return null;

  const categoryMeta =
    CATEGORY_LABELS[facility.category] || CATEGORY_LABELS.OTHER;
  const statusMeta =
    STATUS_CONFIG[facility.status] || STATUS_CONFIG.AVAILABLE;

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "Chưa cập nhật";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "Chưa cập nhật" : d.toLocaleDateString("vi-VN");
  };

  // Warranty status calculation
  const getWarrantyStatus = () => {
    if (!facility.warrantyExpiration) return { text: "Không rõ", isExpired: false };
    const exp = new Date(facility.warrantyExpiration);
    const now = new Date();
    if (isNaN(exp.getTime())) return { text: "Không rõ", isExpired: false };
    if (exp < now) {
      return { text: "Đã hết hạn bảo hành", isExpired: true };
    }
    const diffDays = Math.ceil((exp.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
    return {
      text: `Còn ${diffDays} ngày bảo hành chính hãng`,
      isExpired: false,
    };
  };

  const warranty = getWarrantyStatus();

  // Next maintenance due calculation
  const getNextMaintenanceAlert = () => {
    if (!facility.nextMaintenanceDate) return null;
    const nextDate = new Date(facility.nextMaintenanceDate);
    const now = new Date();
    const diffDays = Math.ceil(
      (nextDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)
    );
    if (diffDays < 0) {
      return {
        text: `Đã quá hạn bảo trì ${Math.abs(diffDays)} ngày`,
        severity: "danger",
      };
    } else if (diffDays <= 14) {
      return {
        text: `Sắp tới hạn bảo dưỡng (còn ${diffDays} ngày)`,
        severity: "warning",
      };
    }
    return {
      text: `Dự kiến sau ${diffDays} ngày nữa`,
      severity: "normal",
    };
  };

  const maintenanceAlert = getNextMaintenanceAlert();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07] bg-[#111622]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base font-bold text-white tracking-wide">
                  Chi Tiết Hồ Sơ Thiết Bị & Cơ Sở Vật Chất
                </h2>
              </div>
              <p className="text-xs text-zinc-400">
                Mã định danh: <span className="font-mono text-zinc-300">{facility.id}</span>
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          
          {/* Top Banner: Image & Primary Info */}
          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
            <div className="md:col-span-5 relative rounded-xl overflow-hidden bg-black/40 border border-white/[0.08] aspect-video md:aspect-square flex items-center justify-center group">
              <img
                src={
                  facility.imageUrl ||
                  "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
                }
                alt={facility.name}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                onError={(e) => {
                  (e.target as HTMLImageElement).src =
                    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600";
                }}
              />
              <div className="absolute top-2 left-2">
                <span
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${statusMeta.badge} backdrop-blur-md`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full ${statusMeta.dot}`} />
                  {statusMeta.label}
                </span>
              </div>
            </div>

            <div className="md:col-span-7 flex flex-col justify-between space-y-4">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span
                    className={`text-xs font-medium px-2.5 py-0.5 rounded-md border ${categoryMeta.badgeBg} ${categoryMeta.color}`}
                  >
                    {categoryMeta.label}
                  </span>
                  {facility.serialNumber && (
                    <span className="text-xs font-mono bg-[#090d14] text-zinc-300 px-2 py-0.5 rounded border border-white/[0.08] flex items-center gap-1">
                      <Hash className="w-3 h-3 text-zinc-400" />
                      {facility.serialNumber}
                    </span>
                  )}
                </div>

                <h1 className="text-xl font-bold text-white tracking-tight leading-snug">
                  {facility.name}
                </h1>
                
                {facility.description && (
                  <p className="text-xs text-zinc-400 mt-2 line-clamp-3 leading-relaxed">
                    {facility.description}
                  </p>
                )}
              </div>

              {/* Key Quick Specs */}
              <div className="grid grid-cols-2 gap-3 pt-3 border-t border-white/[0.07]">
                <div className="bg-[#090d14] p-2.5 rounded-xl border border-white/[0.08]">
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold flex items-center gap-1">
                    <Building className="w-3 h-3 text-zinc-400" /> Nhà sản xuất
                  </span>
                  <p className="text-xs font-bold text-white mt-0.5">
                    {facility.manufacturer || "Chưa xác định"}
                  </p>
                </div>

                <div className="bg-[#090d14] p-2.5 rounded-xl border border-white/[0.08]">
                  <span className="text-[10px] text-zinc-400 uppercase font-semibold flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-zinc-400" /> Vị trí phòng gym
                  </span>
                  <p className="text-xs font-bold text-white mt-0.5">
                    {facility.location || "Toàn bộ khu vực"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Section 2: Warranty & Purchasing details */}
          <div className="bg-[#090d14] rounded-2xl border border-white/[0.08] p-4 space-y-3">
            <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Thông Tin Mua Sắm & Bảo Hành
            </h3>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#111622] border border-white/[0.07]">
                <span className="text-[10px] text-zinc-400 block font-medium">Ngày mua / nhập kho</span>
                <p className="text-sm font-bold text-white mt-1 tabular-nums">
                  {formatDate(facility.purchaseDate)}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#111622] border border-white/[0.07]">
                <span className="text-[10px] text-zinc-400 block font-medium">Hạn bảo hành chính hãng</span>
                <p className="text-sm font-bold text-white mt-1 tabular-nums">
                  {formatDate(facility.warrantyExpiration)}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#111622] border border-white/[0.07]">
                <span className="text-[10px] text-zinc-400 block font-medium">Tình trạng bảo hành</span>
                <p
                  className={`text-xs font-semibold mt-1 flex items-center gap-1 ${
                    warranty.isExpired ? "text-rose-400" : "text-emerald-400"
                  }`}
                >
                  {warranty.isExpired ? (
                    <AlertTriangle className="w-3.5 h-3.5" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  {warranty.text}
                </p>
              </div>
            </div>
          </div>

          {/* Section 3: Maintenance schedule & Lifecycle */}
          <div className="bg-[#090d14] rounded-2xl border border-white/[0.08] p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-zinc-300 uppercase tracking-wider flex items-center gap-2">
                <Wrench className="w-4 h-4 text-amber-400" />
                Kế Hoạch & Lịch Sử Bảo Trì Định Kỳ
              </h3>
              {maintenanceAlert && (
                <span
                  className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                    maintenanceAlert.severity === "danger"
                      ? "bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      : maintenanceAlert.severity === "warning"
                      ? "bg-amber-500/20 text-amber-300 border border-amber-500/30"
                      : "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30"
                  }`}
                >
                  {maintenanceAlert.text}
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="p-3 rounded-xl bg-[#111622] border border-white/[0.07]">
                <span className="text-[10px] text-zinc-400 block font-medium">Chu kỳ bảo dưỡng</span>
                <p className="text-sm font-bold text-white mt-1 tabular-nums">
                  Mỗi {facility.maintenanceInterval || 90} ngày
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#111622] border border-white/[0.07]">
                <span className="text-[10px] text-zinc-400 block font-medium">Lần bảo trì gần nhất</span>
                <p className="text-sm font-bold text-white mt-1 tabular-nums">
                  {formatDate(facility.lastMaintenanceDate)}
                </p>
              </div>

              <div className="p-3 rounded-xl bg-[#111622] border border-white/[0.07]">
                <span className="text-[10px] text-zinc-400 block font-medium">Bảo trì kế tiếp dự kiến</span>
                <p className="text-sm font-bold text-amber-400 mt-1 tabular-nums">
                  {formatDate(facility.nextMaintenanceDate)}
                </p>
              </div>
            </div>

            {/* Maintenance Notes */}
            <div className="p-3 rounded-xl bg-[#111622] border border-white/[0.07] space-y-1">
              <span className="text-[10px] text-zinc-400 font-medium uppercase tracking-wide flex items-center gap-1">
                <FileText className="w-3 h-3 text-zinc-400" />
                Ghi chú kỹ thuật & Nhật ký bảo trì
              </span>
              <p className="text-xs text-zinc-300 whitespace-pre-wrap leading-relaxed">
                {facility.maintenanceNotes || "Chưa có ghi chú bảo dưỡng nào được ghi lại."}
              </p>
            </div>
          </div>

          {/* Section 4: Manager Audit */}
          <div className="flex items-center justify-between text-xs text-zinc-500 px-1 pt-1">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-zinc-400" />
              <span>
                Quản lý phụ trách:{" "}
                <strong className="text-zinc-300">
                  {facility.managers?.fullName || "Quản Lý Cơ Sở OmniGym"}
                </strong>
                {facility.managers?.managerCode && (
                  <span className="text-zinc-500 font-mono ml-1">
                    ({facility.managers.managerCode})
                  </span>
                )}
              </span>
            </div>
            <div className="tabular-nums">
              Cập nhật lần cuối:{" "}
              <span className="text-zinc-400">{formatDate(facility.updatedAt)}</span>
            </div>
          </div>
        </div>

        {/* Modal Footer Actions */}
        <div className="flex items-center justify-between px-6 py-4 border-t border-white/[0.07] bg-[#111622]">
          {canManage ? (
            <>
              <button
                onClick={() => onDelete(facility)}
                className="px-3.5 py-2 rounded-xl text-xs font-semibold text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 border border-rose-500/20 transition-all flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
                Xóa / Thanh lý
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => onToggleStatus(facility)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
                    facility.status === "MAINT"
                      ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40 hover:bg-emerald-500/30"
                      : "bg-amber-500/20 text-amber-300 border-amber-500/40 hover:bg-amber-500/30"
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  {facility.status === "MAINT"
                    ? "Khôi phục hoạt động"
                    : "Chuyển sang bảo trì"}
                </button>

                <button
                  onClick={() => onEdit(facility)}
                  className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-100 hover:bg-white text-zinc-950 shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Edit className="w-4 h-4" />
                  Chỉnh Sửa Thông Tin
                </button>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-between w-full">
              <span className="text-xs text-zinc-400 italic">
                Chế độ tra cứu cơ sở vật chất dành cho nhân viên (Staff).
              </span>
              <button
                onClick={onClose}
                className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
