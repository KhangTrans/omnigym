"use client";

import React, { useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, User, Phone, Mail, Calendar, MapPin, Activity, HeartPulse } from "lucide-react";
import { Customer, ACCOUNT_STATUS_CONFIG, GENDER_CONFIG } from "./types";

interface CustomerDetailModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
  onToggleStatus?: (customer: Customer) => void;
}

const emptySubscribe = () => () => {};

export default function CustomerDetailModal({
  customer,
  isOpen,
  onClose,
  onToggleStatus,
}: CustomerDetailModalProps) {
  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  if (!isOpen || !customer || !isClient) return null;

  const formatDate = (dateStr?: string | Date | null) => {
    if (!dateStr) return "Not updated";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("en-US");
    } catch {
      return String(dateStr);
    }
  };

  const statusConfig = ACCOUNT_STATUS_CONFIG[customer.status] || {
    label: customer.status,
    badge: "bg-zinc-500/10 text-zinc-400 border-zinc-500/30",
    dot: "bg-zinc-400",
  };

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100"
      >
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-white/[0.07] flex items-start justify-between bg-[#111622] shrink-0">
          <div className="space-y-1">
            <h3 className="text-lg md:text-xl font-bold text-white tracking-tight">
              Customer Profile Details
            </h3>
            <p className="text-sm font-medium text-emerald-400">
              {customer.fullName} ({customer.customerCode})
            </p>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 md:p-6 space-y-6 overflow-y-auto flex-1 min-h-0 overscroll-contain custom-scrollbar">
          {/* Nhóm 1: Thông tin cơ bản */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <User className="w-4 h-4 text-emerald-400" />
              Member Information
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Họ và tên */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Full Name
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-white font-medium">
                  {customer.fullName}
                </div>
              </div>

              {/* Mã khách hàng */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Customer Code
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-emerald-400 font-mono font-medium">
                  {customer.customerCode}
                </div>
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5" /> Email
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-white truncate">
                  {customer.email}
                </div>
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5" /> Phone Number
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-white font-mono">
                  {customer.phone || "Not updated"}
                </div>
              </div>

              {/* Giới tính */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Gender
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-white">
                  {GENDER_CONFIG[customer.gender]?.label || customer.gender}
                </div>
              </div>

              {/* Ngày sinh */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" /> Date of Birth
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-white">
                  {formatDate(customer.dob)}
                </div>
              </div>

              {/* Địa chỉ / Tỉnh thành */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> Residential Address
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-white">
                  {customer.address || "Not updated"}
                </div>
              </div>
            </div>
          </div>

          {/* Nhóm 2: Tình trạng thành viên & Lịch sử */}
          <div className="space-y-3.5 pt-2 border-t border-white/[0.07]">
            <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-emerald-400" />
              Membership Status & Training
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Trạng thái tài khoản */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Account Status
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm flex items-center">
                  <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium border ${statusConfig.badge}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${statusConfig.dot}`} />
                    {statusConfig.label}
                  </span>
                </div>
              </div>

              {/* Ngày tham gia */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  System Registration Date
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-white">
                  {formatDate(customer.createdAt)}
                </div>
              </div>

              {/* Gói tập hiện tại */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Current Package
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-emerald-400 font-medium">
                  {customer.currentPackage || "No active package"}
                </div>
              </div>

              {/* Lượt check-in */}
              <div>
                <label className="block text-xs font-medium text-zinc-400 mb-1.5">
                  Total Check-in Visits
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-white font-mono tabular-nums">
                  {customer.checkInCount ?? 0} visits
                </div>
              </div>

              {/* Ghi chú sức khỏe ban đầu */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-400 mb-1.5 flex items-center gap-1">
                  <HeartPulse className="w-3.5 h-3.5 text-rose-400" /> Medical History / Health Notes
                </label>
                <div className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-sm text-zinc-300">
                  {customer.health_notes || "Normal, no special medical conditions noted"}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 md:p-5 border-t border-white/[0.07] bg-[#111622] flex flex-wrap items-center justify-between gap-3 shrink-0">
          {onToggleStatus && (
            <button
              type="button"
              onClick={() => onToggleStatus(customer)}
              className={`px-4 py-2 text-xs font-semibold rounded-xl transition-colors border cursor-pointer ${
                customer.status === "ACTIVE"
                  ? "bg-rose-500/10 text-rose-400 border-rose-500/30 hover:bg-rose-500/20"
                  : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/20"
              }`}
            >
              {customer.status === "ACTIVE" ? "Lock This Account" : "Unlock Account"}
            </button>
          )}

          <button
            type="button"
            onClick={onClose}
            className="ml-auto px-4 py-2 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-200 text-xs font-semibold rounded-xl transition-colors cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
