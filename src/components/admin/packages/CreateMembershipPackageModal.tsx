"use client";

import React, { useState, useEffect } from "react";
import { createPortal } from "react-dom";
import {
  X,
  CreditCard,
  Plus,
  Loader2,
  AlertCircle,
  Calendar,
  CheckCircle2,
  } from "lucide-react";
import { MembershipPackage } from "./types";
import { api } from "@/lib/api-client";
import { GymLoader } from "@/components/ui/gym-loader";

interface CreateMembershipPackageModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newPackage: MembershipPackage) => void;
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

// Fallback mặc định phòng trường hợp API Gym Info chưa có dữ liệu
const DEFAULT_BENEFITS = [
  "Unlimited workout hours (05:30 - 22:00)",
  "AI FaceID & automated QR check-in",
  "Smart locker access",
  "Complimentary premium workout towel per visit",
  "Hot & cold showers, free purified drinking water",
  "Periodic InBody body composition analysis & consultation",
  "Bring 1 guest friend on weekends",
];

export default function CreateMembershipPackageModal({
  isOpen,
  onClose,
  onSuccess,
  getAccessToken,
  showToast,
}: CreateMembershipPackageModalProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [durationDays, setDurationDays] = useState<number | "">(30);
  const [isActive, setIsActive] = useState<boolean>(true);
  const [description, setDescription] = useState("");

  // Danh sách lấy động từ API Gym Info
  const [availableBenefits, setAvailableBenefits] = useState<string[]>(DEFAULT_BENEFITS);
  const [availableZones, setAvailableZones] = useState<string[]>([]);
  const [isLoadingGymInfo, setIsLoadingGymInfo] = useState(false);

  const [selectedBenefits, setSelectedBenefits] = useState<string[]>([]);
  const [selectedPrivileges, setSelectedPrivileges] = useState<string[]>([]);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Gọi API Gym Info khi mở Modal
  useEffect(() => {
    if (!isOpen) return;

    const fetchGymData = async () => {
      try {
        setIsLoadingGymInfo(true);
        const json = await api.get("/api/gym-info");

        if (json?.data) {
          const gym = json.data;

          // Chuẩn hóa danh sách tiện ích (amenities) từ API: chỉ lấy các tiện ích có enabled === true
          let benefitsList: string[] = [];
          if (Array.isArray(gym.amenities) && gym.amenities.length > 0) {
            benefitsList = gym.amenities
              .filter((item: any) => {
                // Nếu là object thì bắt buộc enabled === true (hoặc không set enabled thì ngầm định true)
                if (typeof item === "object" && item !== null) {
                  return item.enabled === true;
                }
                // Nếu là chuỗi đơn giản
                return typeof item === "string" && item.trim().length > 0;
              })
              .map((item: any) => (typeof item === "string" ? item : item?.name || item?.title))
              .filter(Boolean);
          }
          if (benefitsList.length > 0) {
            setAvailableBenefits(benefitsList);
            setSelectedBenefits(benefitsList.slice(0, 4));
          } else {
            setAvailableBenefits(DEFAULT_BENEFITS);
            setSelectedBenefits(DEFAULT_BENEFITS.slice(0, 4));
          }

          // Chuẩn hóa danh sách phân khu (workoutZones) từ API
          let zonesList: string[] = [];
          if (Array.isArray(gym.workoutZones) && gym.workoutZones.length > 0) {
            zonesList = gym.workoutZones
              .map((item: any) => (typeof item === "string" ? item : item?.name || item?.title))
              .filter(Boolean);
          }
          setAvailableZones(zonesList);
          setSelectedPrivileges(zonesList.slice(0, 4));
        } else {
          setAvailableBenefits(DEFAULT_BENEFITS);
          setAvailableZones([]);
          setSelectedBenefits(DEFAULT_BENEFITS.slice(0, 4));
          setSelectedPrivileges([]);
        }
      } catch {
        // Fallback an toàn nếu API lỗi
        setAvailableBenefits(DEFAULT_BENEFITS);
        setAvailableZones([]);
        setSelectedBenefits(DEFAULT_BENEFITS.slice(0, 4));
        setSelectedPrivileges([]);
      } finally {
        setIsLoadingGymInfo(false);
      }
    };

    fetchGymData();
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePriceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value.replace(/[^0-9]/g, "");
    setPrice(val ? Number(val) : "");
  };

  const handleSelectPreset = (days: number) => {
    setDurationDays(days);
    if (!name.trim()) {
      if (days === 30) setName("1-Month Membership");
      else if (days === 90) setName("3-Month Membership");
      else if (days === 180) setName("6-Month Membership");
      else if (days === 365) setName("12-Month Membership");
    }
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

      const data = await api.post("/api/packages/membership", payload);

      showToast.success(
        "Package Created Successfully",
        `Package "${data.data?.name || trimmedName}" has been successfully created.`
      );

      // Reset form
      setName("");
      setPrice("");
      setDurationDays(30);
      setDescription("");
      setIsActive(true);

      onSuccess(data.data);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "An error occurred while creating the membership package.");
      showToast.error("Failed to Create Package", err.message);
    } finally {
      setIsSubmitting(false);
    }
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
                Create Membership Package
              </h2>
              <p className="text-xs text-zinc-400">
                Configure membership details, listed price, privileges, and facility access zones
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
        <form onSubmit={handleSubmit} className="min-h-0 flex-1 p-6 space-y-4 overflow-y-auto">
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
                  onClick={() => handleSelectPreset(p.days)}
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
              placeholder="e.g., Package suitable for beginners, comprehensive physical training..."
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
                  Syncing amenities from gym info...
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

          {/* 6. Phân khu & Cơ sở vật chất được dùng (Facility Privileges) */}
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
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800/80">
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
              className="flex items-center gap-1.5 px-5 py-2 bg-[#22c55e] hover:bg-[#16a34a] text-zinc-950 font-bold rounded-lg transition-colors text-xs shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <GymLoader size="sm" variant="plate" />
                  <span>Processing...</span>
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 stroke-[3]" />
                  <span>Save Package</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}
