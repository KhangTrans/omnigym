"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  CreditCard,
  Calendar,
  CheckCircle2,
  Clock,
  Tag,
  ShoppingBag,
  Activity,
  Loader2,
  AlertCircle,
  Sparkles,
  MapPin,
  FileText,
} from "lucide-react";
import { MembershipPackage } from "./types";
import { api } from "@/lib/api-client";

interface MembershipPackageDetailModalProps {
  packageId: string | null;
  isOpen: boolean;
  onClose: () => void;
  getAccessToken?: () => string | null;
}

export default function MembershipPackageDetailModal({
  packageId,
  isOpen,
  onClose,
  getAccessToken,
}: MembershipPackageDetailModalProps) {
  const [packageDetail, setPackageDetail] = useState<MembershipPackage | null>(null);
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

        const result = await api.get(`/api/packages/membership/${packageId}`);
        setPackageDetail(result.data);
      } catch (err: any) {
        setErrorMsg(err.message || "An error occurred while loading package details.");
      } finally {
        setIsLoading(false);
      }
    };

    fetchDetail();
  }, [isOpen, packageId]);

  if (!isOpen) return null;

  const formatPrice = (price?: string | number) => {
    if (!price) return "0 VND";
    const num = Number(price);
    if (isNaN(num)) return "0 VND";
    return `${num.toLocaleString("en-US")} VND`;
  };

  const formatDuration = (days?: number) => {
    if (!days) return "—";
    if (days === 365) return "12 months (1 year)";
    if (days % 30 === 0) return `${days / 30} months (${days} days)`;
    return `${days} days`;
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b1322] border border-zinc-800 rounded-2xl w-full max-w-2xl h-[90vh] max-h-[90vh] overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-[#0e172a]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-extrabold text-white tracking-wide">
                Membership Package Details
              </h2>
              <p className="text-xs text-zinc-400">
                Specifications, service privileges, and facility access zones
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
        <div className="min-h-0 flex-1 p-6 overflow-y-auto space-y-5">
          {isLoading ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-2 text-zinc-400">
              <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
              <span className="text-xs">Loading package details...</span>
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
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-[#141d2e] border border-zinc-700/60 text-zinc-300">
                      Membership Package
                    </span>
                    {packageDetail.isActive ? (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#07271e] border border-emerald-800 text-emerald-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
                        Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#141e33] border border-zinc-700 text-zinc-400">
                        <span className="w-1.5 h-1.5 rounded-full bg-zinc-500" />
                        Inactive
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-black text-white">{packageDetail.name}</h3>
                  <p className="text-[11px] text-zinc-500 font-mono">
                    ID: {packageDetail.id}
                  </p>
                </div>

                <div className="text-right">
                  <span className="text-xs text-zinc-400 block font-medium">Listed Price</span>
                  <span className="text-xl font-black text-emerald-400">
                    {formatPrice(packageDetail.price)}
                  </span>
                </div>
              </div>

              {/* Description */}
              {packageDetail.description && (
                <div className="p-3.5 rounded-xl bg-[#0d1627] border border-zinc-800/80 text-xs">
                  <span className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider block mb-1 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-zinc-500" />
                    Overview Description:
                  </span>
                  <p className="text-zinc-300 leading-relaxed">
                    {packageDetail.description}
                  </p>
                </div>
              )}

              {/* 2 Stats Mini Cards: Đã bán & Active Now */}
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-[#0d1627] border border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                      Total Sold
                    </span>
                    <span className="text-xl font-black text-white mt-0.5 block">
                      {packageDetail.soldCount ?? 0}
                    </span>
                    <span className="text-[10px] text-zinc-500">Registered contracts</span>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-sky-500/10 text-sky-400 flex items-center justify-center">
                    <ShoppingBag className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-[#0d1627] border border-zinc-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-wider block">
                      Active Now
                    </span>
                    <span className="text-xl font-black text-emerald-400 mt-0.5 block">
                      {packageDetail.activeCount ?? 0}
                    </span>
                    <span className="text-[10px] text-zinc-500">Current active members</span>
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
                    Service Privileges & Included Amenities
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
                    Allowed Workout Zones & Facilities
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

              {/* Detailed Spec Attributes */}
              <div className="rounded-xl border border-zinc-800/80 bg-[#0d1627] p-4 space-y-3 text-xs">
                <h4 className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider mb-2">
                  Terms & Specifications
                </h4>

                <div className="flex items-center justify-between py-2 border-b border-zinc-800/60">
                  <span className="text-zinc-400 flex items-center gap-2">
                    <Calendar className="w-4 h-4 text-zinc-500" />
                    Validity Duration:
                  </span>
                  <span className="font-bold text-white">
                    {formatDuration(packageDetail.durationDays)}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-zinc-800/60">
                  <span className="text-zinc-400 flex items-center gap-2">
                    <Clock className="w-4 h-4 text-zinc-500" />
                    Sessions / Gym Check-ins:
                  </span>
                  <span className="font-bold text-emerald-400">
                    {packageDetail.totalSessions && packageDetail.totalSessions > 0
                      ? `${packageDetail.totalSessions} sessions`
                      : "Unlimited check-ins"}
                  </span>
                </div>

                <div className="flex items-center justify-between py-2 border-b border-zinc-800/60">
                  <span className="text-zinc-400 flex items-center gap-2">
                    <Tag className="w-4 h-4 text-zinc-500" />
                    Service Type:
                  </span>
                  <span className="font-bold text-zinc-200">
                    Gym Access Membership Card
                  </span>
                </div>

                <div className="flex items-center justify-between py-2">
                  <span className="text-zinc-400 flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-zinc-500" />
                    Business Status:
                  </span>
                  <span className="font-bold text-zinc-200">
                    {packageDetail.isActive
                      ? "Publicly Available / Active"
                      : "Suspended / Inactive"}
                  </span>
                </div>
              </div>
            </>
          ) : null}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-zinc-800/80 bg-[#0e172a]/60 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-[#101b30] hover:bg-[#162542] text-zinc-300 font-medium rounded-lg border border-zinc-800 transition-colors text-xs cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}
