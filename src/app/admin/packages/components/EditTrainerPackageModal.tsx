"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  UserCheck,
  Edit,
  Loader2,
  AlertCircle,
  Award,
  Calculator,
} from "lucide-react";
import { TrainerPackage, TrainerTier } from "../types";

interface EditTrainerPackageModalProps {
  packageId: string | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedPackage: TrainerPackage) => void;
  getAccessToken: () => string | null;
  showToast: {
    success: (title: string, desc?: string) => void;
    error: (title: string, desc?: string) => void;
  };
}

const SESSION_PRESETS = [
  { label: "10 buổi", sessions: 10, defaultDays: 45 },
  { label: "12 buổi", sessions: 12, defaultDays: 60 },
  { label: "24 buổi", sessions: 24, defaultDays: 90 },
  { label: "36 buổi", sessions: 36, defaultDays: 120 },
  { label: "48 buổi", sessions: 48, defaultDays: 180 },
];

const DURATION_PRESETS = [
  { label: "1 tháng (30 ngày)", days: 30 },
  { label: "2 tháng (60 ngày)", days: 60 },
  { label: "3 tháng (90 ngày)", days: 90 },
  { label: "4 tháng (120 ngày)", days: 120 },
  { label: "6 tháng (180 ngày)", days: 180 },
];

const CORE_PT_BENEFITS = [
  "Thiết kế giáo án tập luyện và thực đơn dinh dưỡng cá nhân hóa",
  "Đo và phân tích chỉ số cơ thể InBody định kỳ 2 tuần/lần",
  "Bao gồm toàn quyền tập luyện tự do tại phòng gym trong suốt thời hạn gói",
  "Hỗ trợ dãn cơ chuyên sâu & phục hồi cơ bắp sau mỗi buổi tập",
];

export default function EditTrainerPackageModal({
  packageId,
  isOpen,
  onClose,
  onSuccess,
  getAccessToken,
  showToast,
}: EditTrainerPackageModalProps) {
  const [name, setName] = useState("");
  const [price, setPrice] = useState<number | "">("");
  const [totalSessions, setTotalSessions] = useState<number | "">(24);
  const [durationDays, setDurationDays] = useState<number | "">(90);
  const [trainerTier, setTrainerTier] = useState<TrainerTier>("ALL");
  const [isActive, setIsActive] = useState<boolean>(true);
  const [description, setDescription] = useState("");

  const [availableBenefits, setAvailableBenefits] = useState<string[]>(CORE_PT_BENEFITS);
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

        const token = getAccessToken();

        // Chạy song song fetch detail gói và fetch gym info
        const [pkgRes, gymRes] = await Promise.all([
          fetch(`/api/packages/trainer/${packageId}`, {
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
          }),
          fetch("/api/gym-info"),
        ]);

        const pkgJson = await pkgRes.json();
        const gymJson = await gymRes.json();

        if (!pkgRes.ok) {
          throw new Error(pkgJson.message || "Không thể tải thông tin gói tập huấn luyện viên.");
        }

        const pkg = pkgJson.data;
        setName(pkg.name || "");
        setPrice(pkg.price !== undefined ? Number(pkg.price) : "");
        setTotalSessions(pkg.totalSessions || 24);
        setDurationDays(pkg.durationDays || 90);
        setTrainerTier(pkg.trainerTier || "ALL");
        setIsActive(pkg.isActive !== undefined ? pkg.isActive : true);
        setDescription(pkg.description || "");

        const currentPkgBenefits = Array.isArray(pkg.benefits) ? pkg.benefits : [];
        const currentPkgPrivileges = Array.isArray(pkg.facilityPrivileges)
          ? pkg.facilityPrivileges
          : [];

        setSelectedBenefits(currentPkgBenefits);
        setSelectedPrivileges(currentPkgPrivileges);

        // Xử lý danh sách tiện ích từ gym-info
        let gymBenefits: string[] = [];
        if (gymRes.ok && gymJson.data?.amenities && Array.isArray(gymJson.data.amenities)) {
          gymBenefits = gymJson.data.amenities
            .filter((item: any) =>
              typeof item === "object" && item !== null
                ? item.enabled === true
                : typeof item === "string" && item.trim().length > 0
            )
            .map((item: any) => (typeof item === "string" ? item : item?.name || item?.title))
            .filter(Boolean);
        }

        // Hợp nhất tiện ích PT cốt lõi + tiện ích phòng tập thực tế + tiện ích hiện có của gói
        const mergedBenefits = Array.from(
          new Set([...CORE_PT_BENEFITS, ...gymBenefits, ...currentPkgBenefits])
        );
        setAvailableBenefits(mergedBenefits);

        // Xử lý danh sách phân khu tập từ gym-info (100% động từ DB)
        let gymZones: string[] = [];
        if (gymRes.ok && gymJson.data?.workoutZones && Array.isArray(gymJson.data.workoutZones)) {
          gymZones = gymJson.data.workoutZones
            .map((item: any) => (typeof item === "string" ? item : item?.name || item?.title))
            .filter(Boolean);
        }

        const mergedZones = Array.from(
          new Set([...gymZones, ...currentPkgPrivileges])
        );
        setAvailableZones(mergedZones);
      } catch (err: any) {
        setFormError(err.message || "Đã xảy ra lỗi khi tải thông tin gói tập.");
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

  const handleSelectSessionPreset = (sessions: number, defaultDays: number) => {
    setTotalSessions(sessions);
    if (!durationDays || durationDays < defaultDays) {
      setDurationDays(defaultDays);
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

  const estimatedPricePerSession =
    price !== "" && totalSessions !== "" && Number(totalSessions) > 0
      ? Math.round(Number(price) / Number(totalSessions))
      : 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const trimmedName = name.trim();
    if (!trimmedName) {
      setFormError("Vui lòng nhập tên gói tập huấn luyện viên.");
      return;
    }

    if (price === "" || Number(price) <= 0) {
      setFormError("Giá gói tập PT phải lớn hơn 0 VNĐ (BR-085).");
      return;
    }

    if (totalSessions === "" || Number(totalSessions) < 1) {
      setFormError("Số buổi tập tối thiểu phải là 1 buổi (BR-026, EX-01).");
      return;
    }

    if (durationDays === "" || Number(durationDays) < 1) {
      setFormError("Thời hạn sử dụng tối thiểu là 1 ngày (BR-026, BR-027).");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = getAccessToken();

      const payload = {
        name: trimmedName,
        price: Number(price),
        totalSessions: Number(totalSessions),
        durationDays: Number(durationDays),
        trainerTier,
        isActive,
        description: description.trim() || undefined,
        benefits: selectedBenefits.length > 0 ? selectedBenefits : undefined,
        facilityPrivileges: selectedPrivileges.length > 0 ? selectedPrivileges : undefined,
      };

      const res = await fetch(`/api/packages/trainer/${packageId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Cập nhật gói tập huấn luyện viên thất bại.");
      }

      showToast.success(
        "Cập nhật thành công",
        `Gói "${data.data?.name || trimmedName}" đã được cập nhật thông tin.`
      );

      onSuccess(data.data);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "Đã xảy ra lỗi khi cập nhật gói huấn luyện viên.");
      showToast.error("Không thể cập nhật gói PT", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0b1322] border border-zinc-800 rounded-2xl w-full max-w-2xl overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800/80 bg-[#0e172a]/60">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-400">
              <Edit className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base md:text-lg font-extrabold text-white tracking-wide">
                Chỉnh sửa gói huấn luyện viên
              </h2>
              <p className="text-xs text-zinc-400">
                Cập nhật thông số giá, số buổi, cấp bậc HLV và các đặc quyền đi kèm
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
        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto max-h-[82vh]">
          {/* Error Alert */}
          {formError && (
            <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span className="leading-relaxed">{formError}</span>
            </div>
          )}

          {isLoadingDetail ? (
            <div className="py-12 text-center flex flex-col items-center justify-center gap-2 text-zinc-400">
              <Loader2 className="w-7 h-7 animate-spin text-emerald-400" />
              <span className="text-xs">Đang tải thông tin gói tập...</span>
            </div>
          ) : (
            <>
              {/* 1. Tên gói PT */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                  Tên gói tập huấn luyện viên <span className="text-rose-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="VD: Gói PT 1:1 Giảm Mỡ Chuyên Sâu 24 Buổi..."
                  className="w-full bg-[#0d1627] border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                />
              </div>

              {/* 2. Cấp bậc Huấn luyện viên áp dụng */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                  Cấp bậc Huấn luyện viên áp dụng <span className="text-rose-400">*</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  <button
                    type="button"
                    onClick={() => setTrainerTier("ALL")}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      trainerTier === "ALL"
                        ? "bg-zinc-700/40 border-zinc-500 text-white shadow-sm"
                        : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <span className="font-bold">Tất cả HLV</span>
                    <span className="text-[10px] text-zinc-500 mt-0.5">Không phân hạng</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTrainerTier("JUNIOR")}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      trainerTier === "JUNIOR"
                        ? "bg-cyan-500/15 border-cyan-500/50 text-cyan-300 shadow-sm"
                        : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <span className="font-bold">Junior</span>
                    <span className="text-[10px] text-zinc-500 mt-0.5">Cơ bản</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTrainerTier("SENIOR")}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      trainerTier === "SENIOR"
                        ? "bg-indigo-500/15 border-indigo-500/50 text-indigo-300 shadow-sm"
                        : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <span className="font-bold flex items-center gap-1">
                      <Award className="w-3 h-3 text-indigo-400" />
                      Senior
                    </span>
                    <span className="text-[10px] text-zinc-500 mt-0.5">Chuyên nghiệp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setTrainerTier("MASTER")}
                    className={`flex flex-col items-center justify-center p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      trainerTier === "MASTER"
                        ? "bg-amber-500/15 border-amber-500/50 text-amber-300 shadow-sm"
                        : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:border-zinc-700 hover:text-zinc-200"
                    }`}
                  >
                    <span className="font-bold flex items-center gap-1">
                      <Award className="w-3 h-3 text-amber-400" />
                      Master
                    </span>
                    <span className="text-[10px] text-zinc-500 mt-0.5">Chuyên gia cao cấp</span>
                  </button>
                </div>
              </div>

              {/* 3. Giá trọn gói & Dự tính đơn giá buổi */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-zinc-300">
                      Giá trọn gói (VNĐ) <span className="text-rose-400">*</span>
                    </label>
                    {price !== "" && Number(price) > 0 && (
                      <span className="text-xs font-bold text-emerald-400">
                        {Number(price).toLocaleString("vi-VN")} VNĐ
                      </span>
                    )}
                  </div>
                  <div className="relative">
                    <input
                      type="text"
                      required
                      value={price !== "" ? Number(price).toLocaleString("vi-VN") : ""}
                      onChange={handlePriceChange}
                      placeholder="VD: 10800000"
                      className="w-full bg-[#0d1627] border border-zinc-800 rounded-lg pl-3.5 pr-14 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                    <span className="absolute right-3 top-2.5 text-xs text-zinc-400 font-bold pointer-events-none">
                      VNĐ
                    </span>
                  </div>
                </div>

                {/* Hiển thị tự động đơn giá dự kiến / 1 buổi */}
                <div className="flex flex-col justify-end">
                  <div className="p-2.5 rounded-lg bg-[#0e172a] border border-zinc-800 flex items-center justify-between">
                    <div className="flex items-center gap-2 text-xs text-zinc-400">
                      <Calculator className="w-4 h-4 text-emerald-400" />
                      <span>Đơn giá dự kiến:</span>
                    </div>
                    <div className="text-right">
                      <span className="text-xs font-bold text-white">
                        {estimatedPricePerSession > 0
                          ? `${estimatedPricePerSession.toLocaleString("vi-VN")} đ`
                          : "—"}
                      </span>
                      <span className="text-[11px] text-zinc-400 ml-1">/ buổi</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 4. Số lượng buổi tập (Total Sessions) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-zinc-300">
                    Tổng số buổi tập PT <span className="text-rose-400">*</span>
                  </label>
                  <span className="text-[11px] text-zinc-400">Bắt buộc tối thiểu 1 buổi</span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="number"
                    min={1}
                    required
                    value={totalSessions}
                    onChange={(e) =>
                      setTotalSessions(e.target.value ? Number(e.target.value) : "")
                    }
                    placeholder="VD: 24"
                    className="flex-1 bg-[#0d1627] border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  <span className="text-xs text-zinc-400 font-medium px-2">buổi tập</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-zinc-500">Gợi ý số buổi:</span>
                  {SESSION_PRESETS.map((p) => (
                    <button
                      type="button"
                      key={p.sessions}
                      onClick={() => handleSelectSessionPreset(p.sessions, p.defaultDays)}
                      className={`text-[11px] px-2.5 py-1 rounded-md border transition-colors cursor-pointer ${
                        totalSessions === p.sessions
                          ? "bg-emerald-500/10 border-emerald-500/50 text-emerald-400 font-bold"
                          : "bg-[#0d1627] border-zinc-800 text-zinc-400 hover:text-white hover:border-zinc-700"
                      }`}
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 5. Thời hạn hiệu lực tối đa (Duration Days) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-zinc-300">
                    Thời hạn hiệu lực tối đa (Số ngày) <span className="text-rose-400">*</span>
                  </label>
                  <span className="text-[11px] text-zinc-400">Hết hạn sẽ khóa buổi chưa tập</span>
                </div>
                <div className="flex items-center gap-2 mb-2">
                  <input
                    type="number"
                    min={1}
                    required
                    value={durationDays}
                    onChange={(e) =>
                      setDurationDays(e.target.value ? Number(e.target.value) : "")
                    }
                    placeholder="VD: 90"
                    className="flex-1 bg-[#0d1627] border border-zinc-800 rounded-lg px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                  <span className="text-xs text-zinc-400 font-medium px-2">ngày</span>
                </div>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                  <span className="text-[11px] text-zinc-500">Mẫu hạn nhanh:</span>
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

              {/* 6. Mô tả chi tiết (Description) */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                  Mô tả mục tiêu, giáo án và đối tượng của gói PT
                </label>
                <textarea
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="VD: Khóa huấn luyện cá nhân 1:1 tập trung siết cơ, giảm mỡ cùng HLV chuyên nghiệp..."
                  className="w-full bg-[#0d1627] border border-zinc-800 rounded-lg p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors resize-none"
                />
              </div>

              {/* 7. Đặc quyền dịch vụ (Benefits) */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-zinc-300">
                    Đặc quyền dịch vụ & Tiện ích đi kèm gói PT
                  </label>
                  {isLoadingGymInfo && (
                    <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin text-emerald-400" />
                      Đang đồng bộ tiện ích từ thông tin phòng...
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

              {/* 8. Phân khu sàn tập (Facility Privileges) - 100% động từ DB */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-bold text-zinc-300">
                    Phân khu & Khu vực tập luyện được phép vào
                  </label>
                  {isLoadingGymInfo && (
                    <span className="text-[10px] text-zinc-500 flex items-center gap-1">
                      <Loader2 className="w-3 h-3 animate-spin text-sky-400" />
                      Đang đồng bộ khu vực tập...
                    </span>
                  )}
                </div>
                {availableZones.length === 0 ? (
                  <div className="p-4 text-center text-xs text-zinc-500 bg-[#0d1627] border border-zinc-800 rounded-xl">
                    {isLoadingGymInfo
                      ? "Đang đồng bộ danh sách phân khu sàn tập..."
                      : "Chưa có phân khu sàn tập nào được cấu hình trong Cài đặt phòng gym."}
                  </div>
                ) : (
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
                )}
              </div>

              {/* 9. Trạng thái mở bán */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                  Trạng thái mở bán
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
                    <span>Đang bán</span>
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
                    <span>Ngừng bán</span>
                  </button>
                </div>
              </div>
            </>
          )}

          {/* Footer Actions */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-800/80">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 bg-[#101b30] hover:bg-[#162542] text-zinc-300 font-medium rounded-lg border border-zinc-800 transition-colors text-xs cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={isSubmitting || isLoadingDetail}
              className="flex items-center gap-2 px-5 py-2 bg-amber-500 hover:bg-amber-600 text-zinc-950 font-bold text-xs rounded-lg transition-colors shadow-sm disabled:opacity-50 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <>
                  <Edit className="w-4 h-4" />
                  <span>Lưu thay đổi</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
