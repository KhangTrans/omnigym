"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import {
  Building2,
  Sliders,
  Bot,
  Shield,
  Save,
  CheckCircle2,
  Info,
  Clock,
  Layers,
  Dumbbell,
  Camera,
  ShieldCheck,
} from "lucide-react";

// Sub-components
import GymGeneralTab from "./components/GymGeneralTab";
import GymHoursTab from "./components/GymHoursTab";
import GymZonesTab from "./components/GymZonesTab";
import GymAmenitiesTab from "./components/GymAmenitiesTab";
import GymGalleryTab from "./components/GymGalleryTab";
import GymRulesTab from "./components/GymRulesTab";
import OperationsTab from "./components/OperationsTab";
import AiNotificationsTab from "./components/AiNotificationsTab";
import SecurityTab from "./components/SecurityTab";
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

  const [mainTab, setMainTab] = useState<"gym-info" | "operations" | "ai-notifications" | "security">("gym-info");
  const [gymSubTab, setGymSubTab] = useState<"general" | "hours" | "zones" | "amenities" | "gallery" | "rules">("general");

  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // 1. Gym Information Data
  const [gymData, setGymData] = useState({
    name: "OmniGym Fitness & Yoga Center",
    slogan: "Nâng tầm thể lực - Bứt phá mọi giới hạn",
    description:
      "OmniGym là trung tâm thể hình & yoga cao cấp hàng đầu với diện tích hơn 2.500m², trang bị 100% hệ thống máy tập chuẩn Olympic nhập khẩu trực tiếp từ Châu Âu (Technogym, Life Fitness). Kết hợp hệ sinh thái AI thông minh hỗ trợ phân tích động tác và đo lường chỉ số cơ thể tự động.",
    address: "Số 123 Đường 3/2, Phường Xuân Khánh, Quận Ninh Kiều, TP. Cần Thơ",
    mapEmbedUrl: "https://maps.google.com",
    hotline: "1900 8899",
    phone: "0292 388 9988",
    email: "contact@omnigym.vn",
    website: "https://omnigym.vn",
    facebook: "https://facebook.com/omnigymvietnam",
    instagram: "https://instagram.com/omnigym_official",
    totalArea: "2,500 m²",
    establishedYear: "2024",
    capacity: "350",
  });

  // Operating Hours
  const [hours, setHours] = useState({
    weekdayOpen: "05:30",
    weekdayClose: "22:00",
    weekendOpen: "06:00",
    weekendClose: "21:00",
    peakHoursMorning: "06:30 - 08:30",
    peakHoursEvening: "17:30 - 20:00",
    holidayNote: "Mở cửa tất cả các ngày lễ (trừ Tết Âm Lịch đóng cửa 3 ngày).",
  });

  // Amenities list
  const [amenities, setAmenities] = useState<Amenity[]>([
    { id: "free_weights", name: "Khu tạ tự do (Free Weights)", description: "Tạ đơn 1kg - 60kg, Squat Racks, Olympic Barbell", icon: "dumbbell", enabled: true },
    { id: "cardio_zone", name: "Khu Cardio Panoramic", description: "Máy chạy bộ Technogym màn hình HD, StairMaster", icon: "flame", enabled: true },
    { id: "yoga_groupx", name: "Studio Yoga & GroupX", description: "Sàn gỗ cách âm tiêu chuẩn, ánh sáng thiền định", icon: "sparkles", enabled: true },
    { id: "sauna", name: "Xông hơi Đá muối Himalaya", description: "Hỗ trợ phục hồi cơ bắp, thư giãn và thải độc sau tập", icon: "flame", enabled: true },
    { id: "inbody", name: "Máy đo chỉ số InBody 770", description: "Đo mỡ, cơ, nước, khoáng chất miễn phí định kỳ", icon: "heartPulse", enabled: true },
    { id: "lockers", name: "Tủ Locker FaceID & PIN", description: "Bảo mật tuyệt đối, trang bị ổ khóa từ điện tử riêng", icon: "lock", enabled: true },
    { id: "parking", name: "Bãi đỗ xe ô tô & xe máy", description: "Bảo vệ túc trực 24/7, có mái che và camera giám sát", icon: "car", enabled: true },
    { id: "protein_bar", name: "Quầy Protein Shake & Nước", description: "Phục vụ Whey protein và nước uống ion kiềm", icon: "coffee", enabled: true },
    { id: "wifi", name: "Wifi tốc độ cao toàn sàn", description: "Kết nối mạng mượt mà, phục vụ nghe nhạc & theo dõi bài tập", icon: "wifi", enabled: true },
  ]);

  // Gallery list
  const [gallery, setGallery] = useState([
    { id: "1", title: "Sảnh lễ tân OmniGym", url: "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800&auto=format&fit=crop&q=60" },
    { id: "2", title: "Khu vực Cardio Technogym", url: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&auto=format&fit=crop&q=60" },
    { id: "3", title: "Khu tạ tự do & Kháng lực", url: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=60" },
    { id: "4", title: "Studio Yoga & Khởi động", url: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=60" },
  ]);

  // Workout Zones list
  const [workoutZones, setWorkoutZones] = useState<any[]>([
    {
      id: "free-weights",
      name: "Khu Tạ Tự Do (Olympic Free Weights Zone)",
      area: "800 m²",
      tag: "weights",
      image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?w=800&auto=format&fit=crop&q=80",
      description: "Trang bị đầy đủ hệ thống giàn Squat Racks chuẩn thi đấu IPF, ghế đẩy ngực Olympic Flat/Incline/Decline, dàn tạ tay cao su nguyên khối từ 1kg đến 60kg và sàn nâng tạ Deadlift giảm chấn chuyên dụng.",
      highlights: [
        "10+ Giàn Squat & Power Racks cao cấp",
        "Dàn Dumbbell thép bọc cao su 1kg - 60kg",
        "Sàn Deadlift gỗ tự nhiên bọc cao su chống rung",
        "Đòn tạ chuẩn Olympic Eleiko & Rogue",
      ],
      equipments: ["Eleiko Olympic Barbell", "Rogue Squat Rack", "Ziva Rubber Dumbbells", "Flat Bench Technogym"],
    },
    {
      id: "cardio-panoramic",
      name: "Khu Cardio Toàn Cảnh (Panoramic Cardio Zone)",
      area: "500 m²",
      tag: "cardio",
      image: "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=800&auto=format&fit=crop&q=80",
      description: "Tọa lạc với tầm nhìn toàn cảnh thoáng đãng. Hệ thống hơn 40 máy chạy bộ Technogym Skillrun, máy leo cầu thang StairMaster và xe đạp trượt tuyết Synchro tích hợp màn hình cảm ứng.",
      highlights: [
        "40+ Máy Cardio Technogym tích hợp màn hình HD",
        "Cảm biến đo nhịp tim & Calo tiêu hao tự động",
        "Quạt làm mát cá nhân từng máy chạy",
        "Không gian thoáng khí tươi đối lưu 100%",
      ],
      equipments: ["Technogym Skillrun", "StairMaster 8Gx", "Technogym Synchro", "Concept2 Rower"],
    },
    {
      id: "yoga-groupx",
      name: "Studio Yoga & GroupX Cao Cấp",
      area: "400 m²",
      tag: "studio",
      image: "https://images.unsplash.com/photo-1518611012118-696072aa579a?w=800&auto=format&fit=crop&q=80",
      description: "Không gian sàn gỗ chống trượt cao cấp cách âm tuyệt đối với hệ thống đèn LED đổi màu theo giai điệu bài tập. Cung cấp các lớp Yoga Ấn Độ, Zumba, BodyPump, RPM, Pilates hàng ngày cùng Master HLV.",
      highlights: [
        "Sàn gỗ chống trượt đạt tiêu chuẩn vũ đạo quốc tế",
        "Hệ thống âm thanh vòm ánh sáng cảm xúc đỉnh cao",
        "Trang bị sẵn thảm Liforme, bóng tập và tạ GroupX",
        "Hơn 30+ lớp học miễn phí mỗi tuần cho hội viên",
      ],
      equipments: ["Thảm tập Liforme", "Bóng Pilates Thụy Sĩ", "Bộ tạ Les Mills SmartBar", "Võng Yoga không trung"],
    },
    {
      id: "sauna-recovery",
      name: "Khu Phục Hồi & Xông Hơi Đá Muối Himalaya",
      area: "350 m²",
      tag: "recovery",
      image: "https://images.unsplash.com/photo-1507652313519-d4e9174996dd?w=800&auto=format&fit=crop&q=80",
      description: "Khu vực trị liệu phục hồi cơ bắp tiêu chuẩn spa 5 sao gồm phòng xông hơi khô đá muối Himalaya, xông hơi ướt tinh dầu sả chanh, bồn ngâm đá lạnh Ice Bath hỗ trợ giảm viêm cơ và tăng tốc độ tái tạo thể lực.",
      highlights: [
        "Xông hơi khô Đá muối khoáng Himalaya ion âm",
        "Phòng xông hơi ướt thảo dược tự nhiên",
        "Bồn ngâm lạnh Ice Bath 10-12°C phục hồi thần kinh",
        "Phòng tắm nóng lạnh riêng tư, khăn bông miễn phí",
      ],
      equipments: ["Phòng sauna gỗ thông Phần Lan", "Bồn ngâm Ice Bath lạnh", "Máy sấy Dyson & Amenities"],
    },
  ]);

  // Rules list
  const [rules, setRules] = useState([
    "Mang giày thể thao chuyên dụng sạch đế khi vào khu vực sàn tập.",
    "Trang phục tập luyện lịch sự, gọn gàng, thấm hút mồ hôi tốt.",
    "Bắt buộc dùng khăn tập cá nhân để trải trên đệm ghế và lau mồ hôi sau khi sử dụng thiết bị.",
    "Cất tạ và phụ kiện về đúng giá đỡ sau khi kết thúc hiệp tập.",
    "Không tự ý dẫn Huấn luyện viên bên ngoài vào dạy khi chưa có sự cho phép của Ban quản lý.",
    "Học viên tự chịu trách nhiệm bảo quản tư trang cá nhân, sử dụng tủ khóa điện tử theo quy định.",
  ]);
  const [newRule, setNewRule] = useState("");

  // 2. Operation Settings
  const [opsSettings, setOpsSettings] = useState({
    autoCancelMinutes: 15,
    maxReschedulesPerMonth: 2,
    checkinEarlyMinutes: 30,
    allowFaceCheckin: true,
    allowQrCheckin: true,
    allowManualPhoneCheckin: true,
  });

  // 3. AI & Notifications Settings
  const [aiSettings, setAiSettings] = useState({
    enableAiCoach: true,
    enablePlateauAlert: true,
    plateauWeeksThreshold: 3,
    notifyZaloBeforeHours: 2,
    notifyExpiryDays: 7,
    autoCongratulateGoal: true,
  });

  // 4. Security Settings
  const [securitySettings, setSecuritySettings] = useState({
    require2FAForStaff: true,
    sessionTimeoutHours: 24,
    allowPtViewRevenue: false,
    auditLogging: true,
  });

  // Modal states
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
      name: zone.name,
      area: zone.area,
      tag: zone.tag || "weights",
      image: zone.image,
      description: zone.description,
      highlights: Array.isArray(zone.highlights) ? zone.highlights.join("\n") : (zone.highlights || ""),
      equipments: Array.isArray(zone.equipments) ? zone.equipments.join(", ") : (zone.equipments || ""),
    });
    setZoneImagePreview(zone.image);
    setIsZoneModalOpen(true);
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

  // Sync with API
  useEffect(() => {
    const fetchGymInfo = async () => {
      try {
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
            if (d.workoutZones && Array.isArray(d.workoutZones) && d.workoutZones.length > 0) {
              setWorkoutZones(d.workoutZones);
            }
            if (d.rules && Array.isArray(d.rules)) setRules(d.rules);
            if (d.settings) {
              if (d.settings.autoCancelMinutes !== undefined) setOpsSettings(prev => ({ ...prev, ...d.settings }));
              if (d.settings.enableAiCoach !== undefined) setAiSettings(prev => ({ ...prev, ...d.settings }));
              if (d.settings.sessionTimeoutHours !== undefined) setSecuritySettings(prev => ({ ...prev, ...d.settings }));
            }
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải thông tin phòng gym:", err);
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
        settings: {
          ...opsSettings,
          ...aiSettings,
          ...securitySettings,
        },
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
      toast.success("Thành công!", "Đã lưu toàn bộ cấu hình phòng gym thành công.");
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
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">Cài Đặt Hệ Thống</h1>
          <p className="text-xs text-zinc-400 mt-1">
            Quản lý thông tin phòng gym, quy chuẩn sàn tập, thuật toán AI và phân quyền vận hành
          </p>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`flex items-center gap-2 px-5 py-2.5 rounded-xl font-black text-xs transition-all cursor-pointer shadow-lg uppercase tracking-wider ${
            isSaved
              ? "bg-emerald-600 text-white"
              : isSaving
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
          { id: "gym-info", label: "Thông Tin Phòng Gym", icon: <Building2 className="w-4 h-4" /> },
          { id: "operations", label: "Vận Hành & Điểm Danh", icon: <Sliders className="w-4 h-4" /> },
          { id: "ai-notifications", label: "Cấu Hình AI & Thông Báo", icon: <Bot className="w-4 h-4" /> },
          { id: "security", label: "Bảo Mật & Phân Quyền", icon: <Shield className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setMainTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
              mainTab === tab.id
                ? "bg-[#1e293b] text-emerald-400 font-extrabold border border-zinc-750 shadow-sm"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/40"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* SECTION 1: THÔNG TIN PHÒNG GYM */}
      {mainTab === "gym-info" && (
        <div className="space-y-6 animate-fade-in">
          {/* Sub-tabs for Gym Info */}
          <div className="flex flex-wrap gap-2 p-1.5 bg-[#162032] border border-zinc-800/80 rounded-xl w-fit text-xs font-bold">
            {[
              { id: "general", label: "Hồ sơ & Liên hệ", icon: <Info className="w-3.5 h-3.5" /> },
              { id: "hours", label: "Giờ hoạt động", icon: <Clock className="w-3.5 h-3.5" /> },
              { id: "zones", label: "Không gian tập luyện", icon: <Layers className="w-3.5 h-3.5" /> },
              { id: "amenities", label: "Tiện ích & Dịch vụ", icon: <Dumbbell className="w-3.5 h-3.5" /> },
              { id: "gallery", label: "Ảnh phòng tập", icon: <Camera className="w-3.5 h-3.5" /> },
              { id: "rules", label: "Nội quy sàn tập", icon: <ShieldCheck className="w-3.5 h-3.5" /> },
            ].map(sub => (
              <button
                key={sub.id}
                onClick={() => setGymSubTab(sub.id as any)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  gymSubTab === sub.id
                    ? "bg-emerald-500 text-zinc-950 font-black shadow-sm"
                    : "text-zinc-400 hover:text-white"
                }`}
              >
                {sub.icon}
                {sub.label}
              </button>
            ))}
          </div>

          {gymSubTab === "general" && <GymGeneralTab gymData={gymData} setGymData={setGymData} />}
          {gymSubTab === "hours" && <GymHoursTab hours={hours} setHours={setHours} />}
          {gymSubTab === "zones" && (
            <GymZonesTab
              workoutZones={workoutZones}
              onOpenCreateZone={handleOpenCreateZone}
              onOpenEditZone={handleOpenEditZone}
              onDeleteZone={handleDeleteZone}
            />
          )}
          {gymSubTab === "amenities" && <GymAmenitiesTab amenities={amenities} onToggleAmenity={handleToggleAmenity} />}
          {gymSubTab === "gallery" && (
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
          {gymSubTab === "rules" && (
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

      {/* SECTION 2: VẬN HÀNH & ĐIỂM DANH */}
      {mainTab === "operations" && <OperationsTab opsSettings={opsSettings} setOpsSettings={setOpsSettings} />}

      {/* SECTION 3: CẤU HÌNH AI & THÔNG BÁO */}
      {mainTab === "ai-notifications" && <AiNotificationsTab aiSettings={aiSettings} setAiSettings={setAiSettings} />}

      {/* SECTION 4: BẢO MẬT & PHÂN QUYỀN */}
      {mainTab === "security" && <SecurityTab securitySettings={securitySettings} setSecuritySettings={setSecuritySettings} />}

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
