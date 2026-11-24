"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  CreditCard,
  Save,
  Loader2,
  AlertCircle,
  Calendar,
  CheckCircle2,
  } from "lucide-react";
import { MembershipPackage } from "./types";
import { api } from "@/lib/api-client";

interface EditMembershipPackageModalProps {
  packageId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedPackage: MembershipPackage) => void;
  getAccessToken?: () => string | null;
  showToast: {
    success: (title: string, desc?: string) => void;
    error: (title: string, desc?: string) => void;
  };
}

const DURATION_PRESETS = [
  { label: "1 month", days: 30 },
  { label: "3 months", days: 90 },
  { label: "6 months", days: 180 },
  { label: "12 months (1 year)", days: 365 },
];

const DEFAULT_BENEFITS = [
  "Unlimited workout hours (05:30 - 22:00)",
  "AI FaceID & automated QR check-in",
  "Smart locker access",
  "Complimentary premium workout towel per visit",
  "Hot & cold showers, free purified drinking water",
  "Periodic InBody body composition analysis & consultation",
  "Bring 1 guest friend on weekends",
];

export default function EditMembershipPackageModal({
  packageId,
  isOpen,
  onClose,
  onSuccess,
  getAccessToken,
  showToast,
}: EditMembershipPackageModalProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [durationDays, setDurationDays] = useState<number | "">(30);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [description, setDescription] = useState("");

  const [availableBenefits, setAvailableBenefits] = useState<string[]>(DEFAULT_BENEFITS);
  const [availableZones, setAvailableZones] = useState<string[]>([]);
  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [selectedPrivileges, setSelectedPrivileges] = useState<string[]>([]);

  const [isLoadingDetail, setIsLoadingDetail] = useState(false);
  const [isLoadingGymInfo, setIsLoadingGymInfo] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // 1. Tải chi tiết gói và dữ liệu Gym Info khi mở Modal
  useEffect(() => {
    if (!isOpen || !packageId) {
      setFormError(null);
      return;
    }

    const loadData = async () => {
      try {
        setIsLoadingDetail(true);
        setIsLoadingGymInfo(true);
        setFormError(null);

        // Chạy song song fetch detail gói và fetch gym info
        const [pkgJson, gymJson] = await Promise.all([
          api.get(`/api/packages/membership/${packageId}`),
          api.get("/api/gym-info"),
        ]);

        const pkg = pkgJson.data;
        setName(pkg.name || "");
        setPrice(pkg.price !== undefined ? Number(pkg.price) : "");
        setDurationDays(pkg.durationDays || 30);
        setIsActive(pkg.isActive !== undefined ? pkg.isActive : true);
        setDescription(pkg.description || "");

        const currentPkgBenefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
        const currentPkgPrivileges = Array.isArray(pkg.facilityPrivileges)
          ? pkg.facilityPrivileges
          : [];

        setSelectedBenefits(currentPkgBenefits);
        setSelectedPrivileges(currentPkgPrivileges);

        // Xử lý danh sách tiện ích từ gym-info (chỉ lấy enabled === true)
        let gymBenefits: string[] = [];
        if (gymJson?.data?.amenities && Array.isArray(gymJson.data.amenities)) {
          gymBenefits = gymJson.data.amenities
            .filter((item: any) => {
              if (typeof item === "object" && item !== null) {
                return item.enabled === true;
              }
              return typeof item === "string" && item.trim().length > 0;
            })
            .map((item: any) => (typeof item === "string" ? item : item?.name || item?.title))
            .filter(Boolean);
        }

        // Hợp nhất tiện ích của gói hiện tại (nếu có sẵn) và tiện ích khả dụng của gym
        const mergedBenefits = Array.from(
          new Set([...(gymBenefits.length > 0 ? gymBenefits : DEFAULT_BENEFITS), ...currentPkgBenefits])
        );
        setAvailableBenefits(mergedBenefits);

        // Xử lý danh sách phân khu tập từ gym-info
        let gymZones: string[] = [];
        if (gymJson?.data?.workoutZones && Array.isArray(gymJson.data.workoutZones)) {
          gymZones = gymJson.data.workoutZones
            .map((item: any) => (typeof item === "string" ? item : item?.name || item?.title))
            .filter(Boolean);
        }

        const mergedZones = Array.from(
          new Set([...gymZones, ...currentPkgPrivileges])
        );
        setAvailableZones(mergedZones);
      } catch (err: any) {
        setFormError(err.message || "An error occurred while loading package details.");
      } finally {
        setIsLoadingDetail(false);
        setIsLoadingGymInfo(false);
      }
    };

    loadData();
  }, [isOpen, packageId, getAccessToken]);

  if (!isOpen) return null;

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    setPrice(val ? Number(val) : "");
  };

  const toggleBenefit = (item: string) => {
    setSelectedBenefits((prev) =>
      prev.includes(item) ? prev.filter((b) => b !== item) : [...prev, item]
    );
  };

  const togglePrivilege = (item: string) => {
    setSelectedPrivileges((prev) =>
      prev.includes(item) ? prev.filter((p) => p !== item) : [...prev, item]
    );
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Please enter a membership package name.");
      return;
    }

    if (price === "" || Number(price) <= 0) {
      setFormError("Package price must be greater than 0 VND.");
      return;
    }

    if (durationDays === "" || Number(durationDays) < 1) {
      setFormError("Validity duration must be at least 1 day.");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        name: trimmedName,
        price: Number(price),
        durationDays: Number(durationDays),
        totalSessions: 0,
        isActive,
        description: description.trim() || undefined,
        benefits: selectedBenefits.length > 0 ? selectedBenefits : undefined,
        facilityPrivileges: selectedPrivileges.length > 0 ? selectedPrivileges : undefined,
      };

      const data = await api.put(`/api/packages/membership/${packageId}`, payload);

      showToast.success(
        "Updated Successfully",
        `Package "${data.data?.name || trimmedName}" has been successfully updated.`
      );

      onSuccess(data.data);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "An error occurred while updating the package.");
      showToast.error("Failed to Update Package", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center overflow-hidden p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b1322] border border-zinc-800 rounded-2xl w-full max-w-2xl h-[85vh] max-h-[85vh] overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-[#0e172a]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <CreditCard className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-extrabold text-white tracking-wide">
                Edit Membership Package
              </h2>
              <p className="text-xs text-zinc-400">
                Update listed price, duration, privileges, and sale status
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

        {/* Form Body */}
        {isLoadingDetail ? (
          <div className="py-20 text-center flex flex-col items-center justify-center gap-2 text-zinc-400">
            <Loader2 className="w-8 h-8 animate-spin text-emerald-400" />
            <span className="text-xs">Loading membership package details...</span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="min-h-0 flex-1 space-y-4 overflow-y-auto px-6 pb-0 pt-6">
            {/* Error Alert */}
            {formError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{formError}</span>
              </div>
            )}

            {/* 1. Tên gói */}
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                Membership Package Name <span className="text-rose-400">*</span>
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., 1-Month Standard, 6-Month Student..."
                className="w-full bg-[#0d1627] border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
              />
            </div>

            {/* 2. Giá niêm yết */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-zinc-300">
                  Listed Price (VND) <span className="text-rose-400">*</span>
                </label>
                {price !== "" && Number(price) > 0 && (
                  <span className="text-xs font-bold text-emerald-400">
                    {Number(price).toLocaleString("vi-VN")} VND
                  </span>
                )}
              </div>
              <div className="relative">
                <input
                  type="text"
                  required
                  value={price !== "" ? Number(price).toLocaleString("vi-VN") : ""}
                  onChange={handlePriceChange}
                  placeholder="VD: 600000"
                  className="w-full bg-[#0d1627] border border-zinc-800 rounded-lg pl-3.5 pr-14 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <span className="absolute right-3 top-2.5 text-xs text-zinc-400 font-bold pointer-events-none">
                  VND
                </span>
              </div>
            </div>

            {/* 3. Thời hạn sử dụng & Presets */}
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                Validity Duration (Days) <span className="text-rose-400">*</span>
              </label>
              <div className="flex items-center gap-2 mb-2">
                <input
                  type="number"
                  min={1}
                  required
                  value={durationDays}
                  onChange={(e) =>
                    setDurationDays(e.target.value ? Number(e.target.value) : "")
                  }
                  placeholder="VD: 30"
                  className="flex-1 bg-[#0d1627] border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
                <span className="text-xs text-zinc-400 font-medium px-2">days</span>
              </div>

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <span className="text-[11px] text-zinc-500">Presets:</span>
                {DURATION_PRESETS.map((p) => (
                  <button
                    type="button"
                    key={p.days}
                    onClick={() => setDurationDays(p.days)}
                    className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                      durationDays === p.days
                        ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 font-bold"
                        : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700"
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* 4. Mô tả chi tiết (Description) */}
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                Package Overview Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="e.g., Package suitable for beginners..."
                className="w-full bg-[#0d1627] border border-zinc-800 rounded-lg p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
              />
            </div>

            {/* 5. Đặc quyền dịch vụ (Benefits) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-zinc-300">
                  Service Privileges & Amenities
                </label>
                {isLoadingGymInfo && (
                  <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin text-emerald-400" />
                    Syncing from gym info...
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#0d1627] border border-zinc-800/80 rounded-xl p-3 max-h-44 overflow-y-auto">
                {availableBenefits.map((item: string) => {
                  const isChecked = selectedBenefits.includes(item);
                  return (
                    <label
                      key={item}
                      className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-all ${
                        isChecked
                          ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                          : "bg-[#0b1322] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => toggleBenefit(item)}
                        className="mt-0.5 rounded text-emerald-500 focus:ring-0"
                      />
                      <span className="leading-tight">{item}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 6. Phân khu & Cơ sở vật chất (Facility Privileges) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-bold text-zinc-300">
                  Allowed Workout Zones & Facilities
                </label>
                {isLoadingGymInfo && (
                  <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                    <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                    Syncing workout zones...
                  </span>
                )}
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 bg-[#0d1627] border border-zinc-800/80 rounded-xl p-3 max-h-44 overflow-y-auto">
                {availableZones.map((zone: string) => {
                  const isChecked = selectedPrivileges.includes(zone);
                  return (
                    <label
                      key={zone}
                      className={`flex items-start gap-2.5 p-2 rounded-lg border text-xs cursor-pointer transition-all ${
                        isChecked
                          ? "bg-sky-500/10 border-sky-500/40 text-sky-300"
                          : "bg-[#0b1322] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={() => togglePrivilege(zone)}
                        className="mt-0.5 rounded text-sky-500 focus:ring-0"
                      />
                      <span className="leading-tight">{zone}</span>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* 7. Sale Status */}
            <div>
              <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                Sale Status
              </label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setIsActive(true)}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                    isActive
                      ? "bg-[#07271e] border-emerald-800 text-emerald-400 shadow-sm"
                      : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>Active</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsActive(false)}
                  className={`flex items-center justify-center gap-2 p-3 rounded-lg border text-xs font-bold transition-all cursor-pointer ${
                    !isActive
                      ? "bg-[#141e33] border-zinc-700 text-zinc-200 shadow-sm"
                      : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-white"
                  }`}
                >
                  <span className="w-2 h-2 rounded-full bg-zinc-500" />
                  <span>Inactive</span>
                </button>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="sticky bottom-0 z-10 -mx-6 mt-4 flex items-center justify-end gap-3 border-t border-zinc-800/80 bg-[#0b1322] px-6 py-3">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2 bg-[#101b30] hover:bg-[#162542] text-zinc-300 font-medium rounded-lg border border-zinc-800 transition-colors text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="flex items-center gap-1.5 px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold rounded-lg transition-colors text-xs shadow-sm disabled:opacity-50 cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Updating...</span>
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 stroke-[2.5]" />
                    <span>Save Changes</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body,
  );
}
