"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import {
  Building2,
  Save,
  CheckCircle2,
  Info,
  Clock,
  Layers,
  Dumbbell,
  Camera,
  ShieldCheck,
} from "lucide-react";

// Sub-components for Gym Information
import GymGeneralTab from "./components/GymGeneralTab";
import GymHoursTab from "./components/GymHoursTab";
import GymZonesTab from "./components/GymZonesTab";
import GymAmenitiesTab from "./components/GymAmenitiesTab";
import GymGalleryTab from "./components/GymGalleryTab";
import GymRulesTab from "./components/GymRulesTab";
import UploadImageModal from "./components/UploadImageModal";
import WorkoutZoneModal from "./components/WorkoutZoneModal";

interface Amenity {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
}

export default function AdminSettingsPage() {
  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<
    "general" | "hours" | "zones" | "amenities" | "gallery" | "rules"
  >("general");

  const [isLoading, setIsLoading] = useState(true);
  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Gym General Information
  const [gymData, setGymData] = useState({
    name: "",
    slogan: "",
    description: "",
    address: "",
    mapEmbedUrl: "",
    hotline: "",
    phone: "",
    email: "",
    website: "",
    facebook: "",
    instagram: "",
    totalArea: "",
    establishedYear: "",
    capacity: "",
  });

  // 2. Operating Hours
  const [hours, setHours] = useState({
    weekdayOpen: "",
    weekdayClose: "",
    weekendOpen: "",
    weekendClose: "",
    peakHoursMorning: "",
    peakHoursEvening: "",
    holidayNote: "",
  });

  // 3. Amenities
  const [amenities, setAmenities] = useState<Amenity[]>([]);

  // 4. Gallery Images
  const [gallery, setGallery] = useState<any[]>([]);

  // 5. Workout Zones
  const [workoutZones, setWorkoutZones] = useState<any[]>([]);

  // 6. Gym Rules
  const [rules, setRules] = useState<string[]>([]);
  const [newRule, setNewRule] = useState("");

  // Modals state
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageForm, setImageForm] = useState({ title: "", url: "" });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  const [isZoneModalOpen, setIsZoneModalOpen] = useState(false);
  const [editingZoneId, setEditingZoneId] = useState<string | null>(null);
  const [zoneForm, setZoneForm] = useState({
    name: "",
    area: "",
    tag: "weights",
    image: "",
    description: "",
    highlights: "",
    equipments: "",
  });
  const [zoneImagePreview, setZoneImagePreview] = useState<string | null>(null);

  // Gallery file handler
  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File quá lớn", "Vui lòng chọn hình ảnh dưới 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setImagePreview(dataUrl);
        setImageForm(prev => ({ ...prev, url: dataUrl }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveGalleryImage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageForm.url.trim()) {
      toast.error("Thiếu hình ảnh", "Vui lòng tải lên ảnh từ máy tính hoặc dán URL ảnh.");
      return;
    }
    const newImg = {
      id: Date.now().toString(),
      title: imageForm.title.trim() || "Không gian OmniGym",
      url: imageForm.url,
    };
    setGallery(prev => [...prev, newImg]);
    setIsImageModalOpen(false);
    setImageForm({ title: "", url: "" });
    setImagePreview(null);
    toast.success("Thành công", "Đã thêm hình ảnh mới vào bộ sưu tập.");
  };

  // Workout Zone handlers
  const handleOpenCreateZone = () => {
    setEditingZoneId(null);
    setZoneForm({
      name: "",
      area: "",
      tag: "weights",
      image: "",
      description: "",
      highlights: "",
      equipments: "",
    });
    setZoneImagePreview(null);
    setIsZoneModalOpen(true);
  };

  const handleOpenEditZone = (zone: any) => {
    setEditingZoneId(zone.id);
    setZoneForm({
      name: zone.name || "",
      area: zone.area || "",
      tag: zone.tag || "weights",
      image: zone.image || "",
      description: zone.description || "",
      highlights: Array.isArray(zone.highlights) ? zone.highlights.join("\n") : "",
      equipments: Array.isArray(zone.equipments) ? zone.equipments.join(", ") : "",
    });
    setZoneImagePreview(zone.image || null);
    setIsZoneModalOpen(true);
  };

  const handleZoneFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error("File quá lớn", "Vui lòng chọn hình ảnh dưới 5MB.");
        return;
      }
      const reader = new FileReader();
      reader.onload = (event) => {
        const dataUrl = event.target?.result as string;
        setZoneImagePreview(dataUrl);
        setZoneForm(prev => ({ ...prev, image: dataUrl }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveZone = (e: React.FormEvent) => {
    e.preventDefault();
    if (!zoneForm.name.trim()) {
      toast.error("Thiếu thông tin", "Vui lòng nhập tên khu vực tập luyện.");
      return;
    }

    const highlightsList = zoneForm.highlights
      .split("\n")
      .map(s => s.trim())
      .filter(Boolean);

    const equipmentsList = zoneForm.equipments
      .split(",")
      .map(s => s.trim())
      .filter(Boolean);

    const zoneData = {
      id: editingZoneId || `zone-${Date.now()}`,
      name: zoneForm.name.trim(),
      area: zoneForm.area.trim() || "100 m²",
      tag: zoneForm.tag,
      image: zoneForm.image.trim() || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800",
      description: zoneForm.description.trim(),
      highlights: highlightsList.length > 0 ? highlightsList : ["Không gian hiện đại", "Chuẩn quốc tế"],
      equipments: equipmentsList.length > 0 ? equipmentsList : ["Thiết bị chuẩn Olympic"],
    };

    if (editingZoneId) {
      setWorkoutZones(prev => prev.map(z => (z.id === editingZoneId ? zoneData : z)));
      toast.success("Cập nhật thành công", `Đã lưu thay đổi khu vực ${zoneData.name}`);
    } else {
      setWorkoutZones(prev => [...prev, zoneData]);
      toast.success("Thêm mới thành công", `Đã tạo khu vực ${zoneData.name}`);
    }

    setIsZoneModalOpen(false);
  };

  const handleDeleteZone = (id: string, name: string) => {
    setWorkoutZones(prev => prev.filter(z => z.id !== id));
    toast.success("Đã xóa khu vực", `Đã xóa khu vực ${name}`);
  };

  const handleToggleAmenity = (id: string) => {
    setAmenities(prev =>
      prev.map(item => (item.id === id ? { ...item, enabled: !item.enabled } : item))
    );
  };

  const handleAddRule = () => {
    if (!newRule.trim()) return;
    setRules(prev => [...prev, newRule.trim()]);
    setNewRule("");
  };

  const handleDeleteRule = (index: number) => {
    setRules(prev => prev.filter((_, i) => i !== index));
  };

  // Sync data from database via API
  useEffect(() => {
    const fetchGymInfo = async () => {
      try {
        setIsLoading(true);
        const res = await fetch("/api/gym-info");
        if (res.ok) {
          const json = await res.json();
          if (json?.data) {
            const d = json.data;
            setGymData({
              name: d.name || "",
              slogan: d.slogan || "",
              description: d.description || "",
              address: d.address || "",
              mapEmbedUrl: d.mapEmbedUrl || "https://maps.google.com",
              hotline: d.hotline || "",
              phone: d.phone || "",
              email: d.email || "",
              website: d.website || "",
              facebook: d.facebook || "",
              instagram: d.instagram || "",
              totalArea: d.totalArea || "",
              establishedYear: d.establishedYear ? String(d.establishedYear) : "2024",
              capacity: d.capacity ? String(d.capacity) : "350",
            });
            if (d.operatingHours) setHours(d.operatingHours);
            if (d.amenities && Array.isArray(d.amenities)) setAmenities(d.amenities);
            if (d.gallery && Array.isArray(d.gallery)) setGallery(d.gallery);
            if (d.workoutZones && Array.isArray(d.workoutZones)) {
              setWorkoutZones(d.workoutZones);
            }
            if (d.rules && Array.isArray(d.rules)) setRules(d.rules);
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải thông tin phòng gym:", err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchGymInfo();
  }, []);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        ...gymData,
        establishedYear: parseInt(gymData.establishedYear) || 2024,
        capacity: parseInt(gymData.capacity) || 350,
        operatingHours: hours,
        amenities,
        gallery,
        workoutZones,
        rules,
      };

      const token =
        getAccessToken() ||
        (typeof window !== "undefined"
          ? localStorage.getItem("omnigym_token") ||
            localStorage.getItem("accessToken") ||
            localStorage.getItem("token")
          : null);

      if (!token) {
        toast.error("Chưa xác thực", "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn.");
        return;
      }

      const headers: Record<string, string> = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      const res = await fetch("/api/gym-info", {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.message || "Lỗi cập nhật thông tin phòng gym.");
      }

      setIsSaved(true);
      toast.success("Thành công!", "Đã lưu toàn bộ thông tin phòng gym vào cơ sở dữ liệu.");
      setTimeout(() => setIsSaved(false), 3000);
    } catch (err: any) {
      toast.error("Thất bại", err.message || "Không thể lưu cài đặt. Vui lòng thử lại.");
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 text-zinc-300">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 border-b border-zinc-800 pb-5">
        <div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            <Building2 className="w-6 h-6 text-emerald-400" />
            Thông Tin Phòng Gym
          </h1>
          <p className="text-xs text-zinc-400 mt-1">
            Quản lý hồ sơ trung tâm, giờ hoạt động, không gian tập luyện, tiện ích, hình ảnh và nội quy sàn tập
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving || isLoading}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer shadow-lg uppercase tracking-wider ${
            isSaved
              ? "bg-emerald-600 text-white"
              : isSaving || isLoading
              ? "bg-zinc-800 text-zinc-500 cursor-not-allowed"
              : "bg-emerald-500 hover:bg-emerald-600 text-zinc-950 shadow-emerald-500/20"
          }`}
        >
          {isSaved ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Đã Lưu
            </>
          ) : isSaving ? (
            <>
              <span className="w-4 h-4 border-2 border-zinc-500 border-t-transparent rounded-full animate-spin" /> Đang Lưu...
            </>
          ) : (
            <>
              <Save className="w-4 h-4" /> Lưu Thay Đổi
            </>
          )}
        </button>
      </div>

      {/* Main Navigation Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 border-b border-zinc-800 text-xs font-bold scrollbar-none">
        {[
          { id: "general", label: "Hồ sơ & Liên hệ", icon: <Info className="w-4 h-4" /> },
          { id: "hours", label: "Giờ hoạt động", icon: <Clock className="w-4 h-4" /> },
          { id: "zones", label: "Không gian tập luyện", icon: <Layers className="w-4 h-4" /> },
          { id: "amenities", label: "Tiện ích & Dịch vụ", icon: <Dumbbell className="w-4 h-4" /> },
          { id: "gallery", label: "Ảnh phòng tập", icon: <Camera className="w-4 h-4" /> },
          { id: "rules", label: "Nội quy sàn tập", icon: <ShieldCheck className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
              activeTab === tab.id
                ? "bg-emerald-500 text-zinc-950 font-black shadow-md shadow-emerald-500/20"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/40"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* Loading state indicator */}
      {isLoading ? (
        <div className="py-16 text-center space-y-3">
          <div className="w-8 h-8 border-2 border-emerald-400 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-zinc-500 font-medium">Đang tải dữ liệu phòng gym từ hệ thống...</p>
        </div>
      ) : (
        <div className="space-y-6 animate-fade-in">
          {activeTab === "general" && <GymGeneralTab gymData={gymData} setGymData={setGymData} />}
          {activeTab === "hours" && <GymHoursTab hours={hours} setHours={setHours} />}
          {activeTab === "zones" && (
            <GymZonesTab
              workoutZones={workoutZones}
              onOpenCreateZone={handleOpenCreateZone}
              onOpenEditZone={handleOpenEditZone}
              onDeleteZone={handleDeleteZone}
            />
          )}
          {activeTab === "amenities" && <GymAmenitiesTab amenities={amenities} onToggleAmenity={handleToggleAmenity} />}
          {activeTab === "gallery" && (
            <GymGalleryTab
              gallery={gallery}
              setGallery={setGallery}
              onOpenUploadModal={() => {
                setImageForm({ title: "", url: "" });
                setImagePreview(null);
                setIsImageModalOpen(true);
              }}
            />
          )}
          {activeTab === "rules" && (
            <GymRulesTab
              rules={rules}
              newRule={newRule}
              setNewRule={setNewRule}
              onAddRule={handleAddRule}
              onDeleteRule={handleDeleteRule}
            />
          )}
        </div>
      )}

      {/* Modal 1: Upload Image */}
      <UploadImageModal
        isOpen={isImageModalOpen}
        onClose={() => setIsImageModalOpen(false)}
        imageForm={imageForm}
        setImageForm={setImageForm}
        imagePreview={imagePreview}
        setImagePreview={setImagePreview}
        onFileSelect={handleFileSelect}
        onSubmit={handleSaveGalleryImage}
      />

      {/* Modal 2: Workout Zone */}
      <WorkoutZoneModal
        isOpen={isZoneModalOpen}
        onClose={() => setIsZoneModalOpen(false)}
        editingZoneId={editingZoneId}
        zoneForm={zoneForm}
        setZoneForm={setZoneForm}
        zoneImagePreview={zoneImagePreview}
        setZoneImagePreview={setZoneImagePreview}
        onFileSelect={handleZoneFileSelect}
        onSubmit={handleSaveZone}
      />
    </div>
  );
}
