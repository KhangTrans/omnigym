"use client";

import React, { useState, useEffect } from "react";
import {
  X,
  Dumbbell,
  Check,
  AlertCircle,
  Loader2,
  Image as ImageIcon,
  Calendar,
  Building,
  MapPin,
  Hash,
  Wrench,
  Shield,
  FileText,
  Sparkles,
  Upload,
  CloudUpload,
  CheckCircle2,
  Trash2,
} from "lucide-react";
import { Facility, FacilityCategory, FacilityStatus } from "../types";

interface FacilityFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedFacility: Facility, isEdit: boolean) => void;
  facilityToEdit?: Facility | null;
  getAccessToken: () => string | null | Promise<string | null>;
  showToast: {
    success: (title: string, desc?: string) => void;
    error: (title: string, desc?: string) => void;
  };
}

const PRESET_IMAGES = [
  {
    name: "Máy chạy bộ",
    url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600",
  },
  {
    name: "Xe đạp tập",
    url: "https://images.unsplash.com/photo-1576678927484-cc907957088c?w=600",
  },
  {
    name: "Khung tạ Smith",
    url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=600",
  },
  {
    name: "Dàn tạ đơn",
    url: "https://images.unsplash.com/photo-1586401100295-7a8096fd231a?w=600",
  },
  {
    name: "Máy tập cơ ngực",
    url: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?w=600",
  },
  {
    name: "Phòng Sauna",
    url: "https://images.unsplash.com/photo-1515377905703-c4788e51af15?w=600",
  },
  {
    name: "Bồn ngâm lạnh",
    url: "https://images.unsplash.com/photo-1584735935682-2f2b69dff9d2?w=600",
  },
  {
    name: "Máy InBody",
    url: "https://images.unsplash.com/photo-1576091160399-112ba8d25d1d?w=600",
  },
];

export default function FacilityFormModal({
  isOpen,
  onClose,
  onSuccess,
  facilityToEdit,
  getAccessToken,
  showToast,
}: FacilityFormModalProps) {
  const isEdit = !!facilityToEdit;

  const [activeTab, setActiveTab] = useState<"general" | "maintenance" | "media">(
    "general"
  );
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State
  const [name, setName] = useState("");
  const [category, setCategory] = useState<FacilityCategory>("STRENGTH");
  const [serialNumber, setSerialNumber] = useState("");
  const [manufacturer, setManufacturer] = useState("");
  const [location, setLocation] = useState("");
  const [purchaseDate, setPurchaseDate] = useState("");
  const [warrantyExpiration, setWarrantyExpiration] = useState("");
  const [maintenanceInterval, setMaintenanceInterval] = useState(90);
  const [lastMaintenanceDate, setLastMaintenanceDate] = useState("");
  const [nextMaintenanceDate, setNextMaintenanceDate] = useState("");
  const [maintenanceNotes, setMaintenanceNotes] = useState("");
  const [status, setStatus] = useState<FacilityStatus>("AVAILABLE");
  const [imageUrl, setImageUrl] = useState(
    "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
  );
  const [description, setDescription] = useState("");
  const [isUploadingImage, setIsUploadingImage] = useState(false);
  const [uploadProgressText, setUploadProgressText] = useState("");

  const handleFileUpload = async (file: File) => {
    if (!file) return;

    // Validate size <= 5MB (BR-016 standard)
    if (file.size > 5 * 1024 * 1024) {
      showToast.error("Ảnh quá lớn", "Dung lượng hình ảnh không được vượt quá 5MB.");
      return;
    }

    // Validate mime type
    if (!["image/jpeg", "image/png", "image/webp", "image/jpg"].includes(file.type)) {
      showToast.error("Định dạng không hợp lệ", "Chỉ chấp nhận tệp ảnh JPG, PNG hoặc WEBP.");
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const base64Data = e.target?.result as string;
      setImageUrl(base64Data);

      setIsUploadingImage(true);
      setUploadProgressText("Đang tải ảnh thiết bị lên Cloudinary...");
      try {
        const token = await getAccessToken();
        const res = await fetch("/api/facilities/upload", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({ image: base64Data }),
        });

        const data = await res.json();
        if (!res.ok) {
          throw new Error(data.message || "Tải ảnh lên Cloudinary thất bại.");
        }

        const cloudUrl = data.data?.url || data.url;
        if (cloudUrl) {
          setImageUrl(cloudUrl);
          showToast.success(
            "Tải ảnh thành công",
            "Hình ảnh thiết bị đã được tải lên Cloudinary an toàn."
          );
        }
      } catch (err: any) {
        showToast.error("Lỗi tải ảnh lên Cloudinary", err.message);
      } finally {
        setIsUploadingImage(false);
        setUploadProgressText("");
      }
    };
    reader.readAsDataURL(file);
  };

  const handleUploadUrlToCloudinary = async () => {
    if (!imageUrl || imageUrl.startsWith("data:image/")) return;
    if (imageUrl.includes("cloudinary.com")) {
      showToast.success("Thông báo", "Hình ảnh này đã được lưu trữ trên Cloudinary.");
      return;
    }

    setIsUploadingImage(true);
    setUploadProgressText("Đang đồng bộ ảnh từ URL lên Cloudinary...");
    try {
      const token = await getAccessToken();
      const res = await fetch("/api/facilities/upload", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({ image: imageUrl }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Đồng bộ ảnh lên Cloudinary thất bại.");
      }

      const cloudUrl = data.data?.url || data.url;
      if (cloudUrl) {
        setImageUrl(cloudUrl);
        showToast.success(
          "Đồng bộ thành công",
          "Ảnh từ liên kết ngoài đã được lưu trữ trên Cloudinary."
        );
      }
    } catch (err: any) {
      showToast.error("Lỗi đồng bộ Cloudinary", err.message);
    } finally {
      setIsUploadingImage(false);
      setUploadProgressText("");
    }
  };

  const toInputDate = (dateStr?: string | null) => {
    if (!dateStr) return "";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "" : d.toISOString().split("T")[0];
  };

  useEffect(() => {
    if (facilityToEdit) {
      setName(facilityToEdit.name || "");
      setCategory((facilityToEdit.category as FacilityCategory) || "STRENGTH");
      setSerialNumber(facilityToEdit.serialNumber || "");
      setManufacturer(facilityToEdit.manufacturer || "");
      setLocation(facilityToEdit.location || "");
      setPurchaseDate(toInputDate(facilityToEdit.purchaseDate));
      setWarrantyExpiration(toInputDate(facilityToEdit.warrantyExpiration));
      setMaintenanceInterval(facilityToEdit.maintenanceInterval || 90);
      setLastMaintenanceDate(toInputDate(facilityToEdit.lastMaintenanceDate));
      setNextMaintenanceDate(toInputDate(facilityToEdit.nextMaintenanceDate));
      setMaintenanceNotes(facilityToEdit.maintenanceNotes || "");
      setStatus(facilityToEdit.status || "AVAILABLE");
      setImageUrl(
        facilityToEdit.imageUrl ||
          "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
      );
      setDescription(facilityToEdit.description || "");
    } else {
      // Reset form for create
      setName("");
      setCategory("STRENGTH");
      setSerialNumber("");
      setManufacturer("");
      setLocation("Tầng 1 - Khu Huấn Luyện");
      setPurchaseDate(new Date().toISOString().split("T")[0]);
      setWarrantyExpiration(
        new Date(Date.now() + 3 * 365 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0]
      );
      setMaintenanceInterval(90);
      setLastMaintenanceDate(new Date().toISOString().split("T")[0]);
      setNextMaintenanceDate(
        new Date(Date.now() + 90 * 24 * 60 * 60 * 1000)
          .toISOString()
          .split("T")[0]
      );
      setMaintenanceNotes("");
      setStatus("AVAILABLE");
      setImageUrl("https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600");
      setDescription("");
    }
    setFormError(null);
    setActiveTab("general");
  }, [facilityToEdit, isOpen]);

  const handleGenerateSerialNumber = () => {
    const prefix = category.substring(0, 3).toUpperCase();
    const rand = Math.floor(100 + Math.random() * 900);
    const year = new Date().getFullYear();
    setSerialNumber(`EQ-${prefix}-${year}-${rand}`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Validation (EX-02)
    if (!name.trim()) {
      setFormError("Vui lòng nhập tên thiết bị / tiện ích.");
      setActiveTab("general");
      return;
    }

    if (maintenanceInterval <= 0) {
      setFormError("Chu kỳ bảo trì định kỳ phải lớn hơn 0 ngày.");
      setActiveTab("maintenance");
      return;
    }

    try {
      setIsSubmitting(true);
      const token = await getAccessToken();

      const payload = {
        name: name.trim(),
        category,
        serialNumber: serialNumber.trim() || undefined,
        manufacturer: manufacturer.trim() || undefined,
        location: location.trim() || undefined,
        purchaseDate: purchaseDate || undefined,
        warrantyExpiration: warrantyExpiration || undefined,
        maintenanceInterval: Number(maintenanceInterval),
        lastMaintenanceDate: lastMaintenanceDate || undefined,
        nextMaintenanceDate: nextMaintenanceDate || undefined,
        maintenanceNotes: maintenanceNotes.trim() || undefined,
        status,
        imageUrl: imageUrl.trim() || undefined,
        description: description.trim() || undefined,
      };

      const url = isEdit
        ? `/api/facilities/${facilityToEdit.id}`
        : `/api/facilities`;

      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify(payload),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(
          data.message ||
            (isEdit
              ? "Cập nhật thiết bị thất bại"
              : "Thêm mới thiết bị thất bại")
        );
      }

      showToast.success(
        isEdit
          ? "Cập nhật thiết bị thành công"
          : "Đăng ký thiết bị mới thành công",
        `Đã lưu dữ liệu cho: ${data.data?.name || name}`
      );

      onSuccess(data.data, isEdit);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "Đã xảy ra lỗi khi lưu thông tin thiết bị.");
      showToast.error("Không thể lưu thiết bị", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#0f172a] border border-[#1e293b] rounded-2xl w-full max-w-3xl max-h-[92vh] overflow-hidden flex flex-col shadow-2xl animate-scale-up text-zinc-300">
        
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#1e293b] bg-[#131f37]">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400">
              <Dumbbell className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-wide">
                  {isEdit
                    ? "Cập Nhật Hồ Sơ Thiết Bị & Tiện Ích"
                    : "Đăng Ký Thêm Mới Thiết Bị / Cơ Sở Vật Chất"}
                </h2>
              </div>
              <p className="text-xs text-zinc-400">
                {isEdit
                  ? "Điều chỉnh thông số kỹ thuật, lịch bảo dưỡng và trạng thái vận hành"
                  : "Thêm tài sản mới vào kho trang thiết bị vật tư của phòng gym"}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/10 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selection */}
        <div className="flex border-b border-[#1e293b] bg-[#0c1424] px-6">
          <button
            type="button"
            onClick={() => setActiveTab("general")}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "general"
                ? "border-emerald-500 text-emerald-400 bg-emerald-500/5"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Building className="w-3.5 h-3.5" />
            1. Thông Tin Cơ Bản
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("maintenance")}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "maintenance"
                ? "border-emerald-500 text-emerald-400 bg-emerald-500/5"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <Wrench className="w-3.5 h-3.5" />
            2. Mua Sắm & Bảo Trì
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("media")}
            className={`py-3 px-4 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
              activeTab === "media"
                ? "border-emerald-500 text-emerald-400 bg-emerald-500/5"
                : "border-transparent text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            3. Ảnh & Thông Số Kỹ Thuật
          </button>
        </div>

        {/* Form Container */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto flex flex-col">
          <div className="p-6 space-y-5 flex-1">
            
            {/* Error Notification Alert */}
            {formError && (
              <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs flex items-start gap-2.5 animate-shake">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{formError}</span>
              </div>
            )}

            {/* TAB 1: General */}
            {activeTab === "general" && (
              <div className="space-y-4 animate-fade-in">
                
                {/* Tên Thiết Bị */}
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                    Tên thiết bị / tiện ích <span className="text-rose-400">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="VD: Máy chạy bộ Technogym Excite Live Run"
                    className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Phân Loại */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                      Phân loại danh mục <span className="text-rose-400">*</span>
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value as FacilityCategory)}
                      className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    >
                      <option value="CARDIO">Máy Cardio & Sức Bền (Treadmill, Bike, Rower...)</option>
                      <option value="STRENGTH">Máy Khối / Cơ Lực (Selectorized / Smith...)</option>
                      <option value="FREE_WEIGHTS">Tạ Rời & Đòn Tạ (Dumbbells, Barbells, Plates...)</option>
                      <option value="FUNCTIONAL">Functional & Crossfit (Kettlebells, Ropes...)</option>
                      <option value="RECOVERY">Hồi Phục & Spa (Sauna, Cryo, Jacuzzi...)</option>
                      <option value="AMENITY">Tiện Ích & Đo Khám (InBody, Locker, Shower...)</option>
                      <option value="OTHER">Thiết bị khác</option>
                    </select>
                  </div>

                  {/* Số Sê-ri */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <label className="text-xs font-bold text-zinc-300">
                        Số sê-ri / Mã tài sản định danh
                      </label>
                      <button
                        type="button"
                        onClick={handleGenerateSerialNumber}
                        className="text-[10px] text-emerald-400 hover:text-emerald-300 font-semibold flex items-center gap-1"
                      >
                        <Sparkles className="w-2.5 h-2.5" /> Tạo tự động
                      </button>
                    </div>
                    <div className="relative">
                      <Hash className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={serialNumber}
                        onChange={(e) => setSerialNumber(e.target.value)}
                        placeholder="VD: EQ-TG-RUN-001"
                        className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white font-mono placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Nhà sản xuất */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                      Nhà sản xuất / Hãng
                    </label>
                    <div className="relative">
                      <Building className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={manufacturer}
                        onChange={(e) => setManufacturer(e.target.value)}
                        placeholder="VD: Technogym (Italy), LifeFitness..."
                        className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>

                  {/* Vị trí trong phòng */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                      Vị trí khu vực bố trí
                    </label>
                    <div className="relative">
                      <MapPin className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-3" />
                      <input
                        type="text"
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        placeholder="VD: Tầng 1 - Khu Cardio Zone A"
                        className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl pl-9 pr-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: Maintenance & Procurement */}
            {activeTab === "maintenance" && (
              <div className="space-y-4 animate-fade-in">
                
                {/* Trạng thái vận hành */}
                <div className="bg-[#121c32]/50 p-4 rounded-xl border border-[#1a2b4b]">
                  <label className="text-xs font-bold text-zinc-300 block mb-2">
                    Trạng thái vận hành thiết bị
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setStatus("AVAILABLE")}
                      className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                        status === "AVAILABLE"
                          ? "bg-emerald-500/10 border-emerald-500 text-white"
                          : "bg-[#0f172a] border-[#1e293b] text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 mt-1 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-white">Sẵn Sàng Hoạt Động</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          Hoạt động bình thường, học viên sử dụng tốt
                        </p>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setStatus("MAINT")}
                      className={`p-3 rounded-xl border text-left flex items-start gap-2.5 transition-all ${
                        status === "MAINT"
                          ? "bg-amber-500/10 border-amber-500 text-white"
                          : "bg-[#0f172a] border-[#1e293b] text-zinc-400 hover:border-zinc-700"
                      }`}
                    >
                      <span className="w-2.5 h-2.5 rounded-full bg-amber-400 mt-1 shrink-0" />
                      <div>
                        <p className="text-xs font-bold text-white">Đang Bảo Trì (MAINT)</p>
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          Tạm ngừng hoạt động để sửa chữa / kiểm định
                        </p>
                      </div>
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  {/* Ngày Mua */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                      Ngày mua / Nhập kho
                    </label>
                    <input
                      type="date"
                      value={purchaseDate}
                      onChange={(e) => setPurchaseDate(e.target.value)}
                      className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  {/* Hạn Bảo Hành */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                      Hạn bảo hành chính hãng
                    </label>
                    <input
                      type="date"
                      value={warrantyExpiration}
                      onChange={(e) => setWarrantyExpiration(e.target.value)}
                      className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  {/* Chu kỳ bảo trì */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                      Chu kỳ bảo dưỡng (ngày)
                    </label>
                    <input
                      type="number"
                      min={1}
                      max={365}
                      value={maintenanceInterval}
                      onChange={(e) => setMaintenanceInterval(Number(e.target.value))}
                      className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Ngày bảo trì gần nhất */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                      Ngày bảo trì gần nhất
                    </label>
                    <input
                      type="date"
                      value={lastMaintenanceDate}
                      onChange={(e) => setLastMaintenanceDate(e.target.value)}
                      className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  {/* Ngày bảo trì tiếp theo */}
                  <div>
                    <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                      Ngày bảo trì tiếp theo dự kiến
                    </label>
                    <input
                      type="date"
                      value={nextMaintenanceDate}
                      onChange={(e) => setNextMaintenanceDate(e.target.value)}
                      className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>
                </div>

                {/* Ghi chú bảo trì */}
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                    Ghi chú kỹ thuật & Lịch sử sửa chữa
                  </label>
                  <textarea
                    rows={3}
                    value={maintenanceNotes}
                    onChange={(e) => setMaintenanceNotes(e.target.value)}
                    placeholder="VD: Đã thay dây curoa mới, bôi trơn bạc đạn, kiểm định độ an toàn đạt chuẩn."
                    className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* TAB 3: Media & Specs */}
            {activeTab === "media" && (
              <div className="space-y-4 animate-fade-in">
                
                {/* 1. Upload from Device (Tải ảnh từ máy tính / thiết bị) */}
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                    Tải ảnh từ thiết bị (Tự động tải lên Cloudinary)
                  </label>
                  <label className="relative flex flex-col items-center justify-center w-full h-28 border-2 border-dashed border-[#1a2b4b] hover:border-emerald-500/60 rounded-2xl cursor-pointer bg-[#0b1322] hover:bg-[#121c32] transition-all group overflow-hidden">
                    {isUploadingImage ? (
                      <div className="flex flex-col items-center justify-center gap-2">
                        <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
                        <span className="text-xs font-semibold text-emerald-300">
                          {uploadProgressText || "Đang tải ảnh lên Cloudinary..."}
                        </span>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center justify-center p-3 text-center">
                        <Upload className="w-6 h-6 text-zinc-400 group-hover:text-emerald-400 mb-1.5 transition-colors" />
                        <p className="text-xs text-zinc-300 font-bold group-hover:text-white">
                          Bấm để chọn file ảnh hoặc kéo thả vào đây
                        </p>
                        <p className="text-[10px] text-zinc-500 mt-0.5">
                          Hỗ trợ định dạng PNG, JPG, JPEG, WEBP (Tối đa 5MB)
                        </p>
                      </div>
                    )}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/jpg"
                      disabled={isUploadingImage}
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleFileUpload(file);
                        e.target.value = ""; // Reset input so same file can be reselected
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {/* 2. Image URL & Cloudinary Sync */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-bold text-zinc-300">
                      Hoặc đường dẫn ảnh thiết bị (Image URL)
                    </label>
                    {imageUrl && !imageUrl.startsWith("data:image/") && !imageUrl.includes("cloudinary.com") && (
                      <button
                        type="button"
                        onClick={handleUploadUrlToCloudinary}
                        disabled={isUploadingImage}
                        className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 transition-colors disabled:opacity-50"
                      >
                        <CloudUpload className="w-3.5 h-3.5" />
                        <span>Đồng bộ link này lên Cloudinary</span>
                      </button>
                    )}
                  </div>
                  <div className="flex gap-2">
                    <input
                      type="url"
                      value={imageUrl.startsWith("data:image/") ? "" : imageUrl}
                      onChange={(e) => setImageUrl(e.target.value)}
                      placeholder="https://..."
                      className="flex-1 bg-[#121c32] border border-[#1a2b4b] rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors font-mono"
                    />
                  </div>
                </div>

                {/* 3. Preset image suggestions */}
                <div>
                  <span className="text-[10px] text-zinc-400 font-semibold uppercase tracking-wider block mb-2">
                    Chọn nhanh ảnh mẫu chuẩn:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_IMAGES.map((preset, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setImageUrl(preset.url)}
                        className={`text-xs px-2.5 py-1 rounded-lg border transition-all ${
                          imageUrl === preset.url
                            ? "bg-emerald-500/20 text-emerald-300 border-emerald-500/40"
                            : "bg-[#121c32] text-zinc-400 border-[#1a2b4b] hover:text-white"
                        }`}
                      >
                        {preset.name}
                      </button>
                    ))}
                  </div>
                </div>

                {/* 4. Live Preview with Cloudinary status */}
                {imageUrl && (
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-bold text-zinc-400">Xem trước hình ảnh thiết bị:</span>
                      {imageUrl.includes("cloudinary.com") ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full">
                          <CheckCircle2 className="w-3 h-3" />
                          <span>Lưu trữ Cloudinary CDN</span>
                        </span>
                      ) : imageUrl.startsWith("data:image/") ? (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold text-amber-400 bg-amber-500/10 border border-amber-500/20 px-2 py-0.5 rounded-full">
                          <span>Ảnh từ thiết bị (Sẵn sàng lưu)</span>
                        </span>
                      ) : null}
                    </div>

                    <div className="relative rounded-xl overflow-hidden bg-black/40 border border-[#1e293b] aspect-video max-w-sm flex items-center justify-center group">
                      <img
                        src={imageUrl}
                        alt="Xem trước ảnh thiết bị"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src =
                            "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600";
                        }}
                      />
                      {isUploadingImage && (
                        <div className="absolute inset-0 bg-black/70 backdrop-blur-sm flex flex-col items-center justify-center gap-2">
                          <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" />
                          <p className="text-xs text-white font-medium">{uploadProgressText}</p>
                        </div>
                      )}
                      <button
                        type="button"
                        onClick={() =>
                          setImageUrl(
                            "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
                          )
                        }
                        title="Đặt lại ảnh mặc định"
                        className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/60 text-zinc-400 hover:text-rose-400 hover:bg-black/90 transition-all opacity-0 group-hover:opacity-100"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                )}

                {/* 5. Thông số kỹ thuật / Mô tả */}
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1.5">
                    Mô tả thông số kỹ thuật & Hướng dẫn sử dụng
                  </label>
                  <textarea
                    rows={4}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="VD: Tải trọng tối đa 200kg, màn hình LED cảm ứng hiển thị nhịp tim, kết nối Bluetooth, độ bền động cơ 10 năm."
                    className="w-full bg-[#121c32] border border-[#1a2b4b] rounded-xl p-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Footer Form Buttons */}
          <div className="flex items-center justify-between px-6 py-4 border-t border-[#1e293b] bg-[#131f37]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-zinc-400 hover:text-white hover:bg-white/5 transition-colors"
            >
              Hủy Bỏ
            </button>

            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/25 disabled:opacity-50 flex items-center gap-2 transition-all"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Đang lưu thiết bị...
                </>
              ) : (
                <>
                  <Check className="w-4 h-4" />
                  {isEdit ? "Cập Nhật Hồ Sơ" : "Lưu Thiết Bị Mới"}
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
