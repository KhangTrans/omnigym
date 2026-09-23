"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import {
  Settings,
  Building2,
  MapPin,
  Phone,
  Mail,
  Globe,
  Clock,
  Save,
  CheckCircle2,
  Sparkles,
  ShieldCheck,
  Camera,
  Plus,
  Trash2,
  Info,
  Dumbbell,
  Flame,
  Wifi,
  Lock,
  Coffee,
  Car,
  HeartPulse,
  Share2,
  Bot,
  Bell,
  KeyRound,
  Shield,
  Sliders,
  Check,
  Upload,
  X,
  Layers,
  Edit3,
  Image as ImageIcon
} from "lucide-react";

interface Amenity {
  id: string;
  name: string;
  description: string;
  icon: string;
  enabled: boolean;
}

export default function AdminSettingsPage() {
  const { getAccessToken, user } = useAuth();
  const { toast } = useToast();
  const [mainTab, setMainTab] = useState<"gym-info" | "operations" | "ai-notifications" | "security">("gym-info");
  const [gymSubTab, setGymSubTab] = useState<"general" | "hours" | "zones" | "amenities" | "gallery" | "rules">("general");

  const [isSaved, setIsSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Gallery Modal state
  const [isImageModalOpen, setIsImageModalOpen] = useState(false);
  const [imageForm, setImageForm] = useState({ title: "", url: "" });
  const [imagePreview, setImagePreview] = useState<string | null>(null);

  // Workout Zone Modal state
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
    facebook: "fb.com/omnigymvietnam",
    instagram: "@omnigym_official",
    totalArea: "2,500 m²",
    establishedYear: "2024",
    capacity: "350 học viên/khung giờ",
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

  // Amenities
  const [amenities, setAmenities] = useState<Amenity[]>([
    { id: "free_weights", name: "Khu tạ tự do (Free Weights)", description: "Tạ đơn từ 1kg - 60kg, Squat Racks, Olympic Barbell", icon: "dumbbell", enabled: true },
    { id: "cardio_zone", name: "Khu Cardio Panoramic", description: "Máy chạy bộ Technogym màn hình HD, máy leo cầu thang, elliptical", icon: "flame", enabled: true },
    { id: "yoga_groupx", name: "Studio Yoga & GroupX", description: "Sàn gỗ cách âm tiêu chuẩn, ánh sáng thiền định, lớp học đa dạng", icon: "sparkles", enabled: true },
    { id: "sauna", name: "Xông hơi Đá muối Himalaya & Khô/Ướt", description: "Hỗ trợ phục hồi cơ bắp, thư giãn và thải độc sau buổi tập", icon: "flame", enabled: true },
    { id: "inbody", name: "Máy đo chỉ số InBody 770 cao cấp", description: "Đo mỡ, cơ, nước, khoáng chất miễn phí định kỳ hàng tháng cho hội viên", icon: "heartPulse", enabled: true },
    { id: "lockers", name: "Tủ Locker FaceID & Mã PIN thông minh", description: "Bảo mật tuyệt đối, trang bị ổ khóa từ điện tử riêng từng ngăn", icon: "lock", enabled: true },
    { id: "parking", name: "Bãi đỗ xe ô tô & xe máy miễn phí", description: "Bảo vệ túc trực 24/7, có mái che và camera giám sát toàn diện", icon: "car", enabled: true },
    { id: "protein_bar", name: "Quầy Protein Shake & Nước ion kiềm", description: "Phục vụ Whey protein, Pre-workout và nước uống ion kiềm miễn phí", icon: "coffee", enabled: true },
    { id: "wifi", name: "Wifi tốc độ cao phủ sóng toàn sàn", description: "Kết nối mạng mượt mà, phục vụ nghe nhạc và theo dõi lịch tập", icon: "wifi", enabled: true },
  ]);

  // Gallery Photos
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

  // Gallery file upload handler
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

  // Rules list
  const [rules, setRules] = useState([
    "Mang giày thể thao chuyên dụng sạch đế khi vào khu vực sàn tập.",
    "Trang phục tập luyện lịch sự, gọn gàng, thấm hút mồ hôi tốt.",
    "Bắt buộc dùng khăn tập cá nhân để trải trên đệm ghế và lau mồ hôi sau khi sử dụng thiết bị.",
    "Cất tạ và phụ kiện về đúng giá đỡ sau khi kết thúc hiệp tập.",
    "Không tự ý dẫn Huấn luyện viên bên ngoài vào dạy khi chưa có sự cho phép của Ban quản lý.",
    "Học viên tự chịu trách nhiệm bảo quản tư trang cá nhân, sử dụng tủ khóa điện tử theo quy định."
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
            if (d.workoutZones && Array.isArray(d.workoutZones) && d.workoutZones.length > 0) setWorkoutZones(d.workoutZones);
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
        toast.error("Chưa xác thực", "Bạn chưa đăng nhập hoặc phiên làm việc đã hết hạn. Vui lòng đăng nhập lại tài khoản Admin.");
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
      toast.success("Cập nhật thành công!", "Thông tin phòng gym đã được lưu vào hệ thống.");
      setTimeout(() => setIsSaved(false), 3500);
    } catch (err: any) {
      toast.error("Không thể lưu cấu hình", err.message || "Đã xảy ra lỗi khi lưu thông tin.");
    } finally {
      setIsSaving(false);
    }
  };

  const renderAmenityIcon = (iconName: string) => {
    switch (iconName) {
      case "dumbbell":
        return <Dumbbell className="w-5 h-5 text-emerald-400" />;
      case "flame":
        return <Flame className="w-5 h-5 text-amber-400" />;
      case "heartPulse":
        return <HeartPulse className="w-5 h-5 text-rose-400" />;
      case "lock":
        return <Lock className="w-5 h-5 text-blue-400" />;
      case "car":
        return <Car className="w-5 h-5 text-indigo-400" />;
      case "coffee":
        return <Coffee className="w-5 h-5 text-orange-400" />;
      case "wifi":
        return <Wifi className="w-5 h-5 text-teal-400" />;
      default:
        return <Sparkles className="w-5 h-5 text-emerald-400" />;
    }
  };

  return (
    <div className="space-y-6 text-zinc-100 animate-fade-in text-left pb-12">
      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-gradient-to-r from-[#1e293b] via-[#162032] to-[#0f172a] border border-zinc-800/80 rounded-2xl p-6 shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-emerald-400 shadow-md shadow-emerald-500/10">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
                Cài Đặt Hệ Thống
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 uppercase tracking-widest">
                  Admin Panel
                </span>
              </h1>
              <p className="text-xs text-zinc-400">
                Quản lý thông tin phòng gym, quy định vận hành, AI & tham số bảo mật OmniGym
              </p>
            </div>
          </div>
        </div>

        {/* Save button */}
        <div className="flex items-center gap-3">
          {isSaved && (
            <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 text-xs font-bold rounded-xl animate-fade-in">
              <CheckCircle2 className="w-4 h-4" /> Đã lưu cấu hình!
            </div>
          )}
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-700 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 cursor-pointer transition-all uppercase tracking-wider"
          >
            {isSaving ? (
              <span className="w-4 h-4 border-2 border-zinc-950 border-t-transparent rounded-full animate-spin" />
            ) : (
              <Save className="w-4 h-4" />
            )}
            <span>{isSaving ? "Đang lưu..." : "Lưu Thay Đổi"}</span>
          </button>
        </div>
      </div>

      {/* Main Settings Navigation Tabs */}
      <div className="flex overflow-x-auto gap-2 border-b border-zinc-800 pb-2 text-xs font-bold scrollbar-none">
        {[
          { id: "gym-info", label: "Thông Tin Phòng Gym", icon: <Building2 className="w-4 h-4" /> },
          { id: "operations", label: "Vận Hành & Điểm Danh", icon: <Sliders className="w-4 h-4" /> },
          { id: "ai-notifications", label: "Cấu Hình AI & Thông Báo", icon: <Bot className="w-4 h-4" /> },
          { id: "security", label: "Bảo Mật & Phân Quyền", icon: <ShieldCheck className="w-4 h-4" /> },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setMainTab(tab.id as any)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-xl whitespace-nowrap transition-all cursor-pointer ${
              mainTab === tab.id
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800/40"
            }`}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* ========================================================================= */}
      {/* SECTION 1: THÔNG TIN PHÒNG GYM */}
      {/* ========================================================================= */}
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

          {/* Sub-tab: General Info */}
          {gymSubTab === "general" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in">
              <div className="lg:col-span-2 space-y-6">
                <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
                  <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Building2 className="w-4 h-4 text-emerald-400" />
                    Hồ Sơ Thương Hiệu
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Tên phòng gym</label>
                      <input
                        type="text"
                        value={gymData.name}
                        onChange={e => setGymData({ ...gymData, name: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Khẩu hiệu (Slogan)</label>
                      <input
                        type="text"
                        value={gymData.slogan}
                        onChange={e => setGymData({ ...gymData, slogan: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 transition-colors"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400">Giới thiệu tổng quan</label>
                    <textarea
                      rows={4}
                      value={gymData.description}
                      onChange={e => setGymData({ ...gymData, description: e.target.value })}
                      className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 leading-relaxed focus:outline-none focus:border-emerald-500 transition-colors"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2 border-t border-zinc-800/60">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Tổng diện tích</label>
                      <input
                        type="text"
                        value={gymData.totalArea}
                        onChange={e => setGymData({ ...gymData, totalArea: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Năm thành lập</label>
                      <input
                        type="text"
                        value={gymData.establishedYear}
                        onChange={e => setGymData({ ...gymData, establishedYear: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Sức chứa tối đa</label>
                      <input
                        type="text"
                        value={gymData.capacity}
                        onChange={e => setGymData({ ...gymData, capacity: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Address Card */}
                <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-4">
                  <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-emerald-400" />
                    Địa Chỉ & Bản Đồ
                  </h3>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400">Địa chỉ chi tiết</label>
                    <input
                      type="text"
                      value={gymData.address}
                      onChange={e => setGymData({ ...gymData, address: e.target.value })}
                      className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-zinc-400">Liên kết Google Maps</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={gymData.mapEmbedUrl}
                        onChange={e => setGymData({ ...gymData, mapEmbedUrl: e.target.value })}
                        className="flex-1 bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                      <a
                        href={gymData.mapEmbedUrl || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(gymData.address)}`}
                        target="_blank"
                        rel="noreferrer"
                        className="px-4 py-2.5 bg-zinc-800 hover:bg-zinc-700 text-xs font-bold rounded-xl text-zinc-300 flex items-center gap-1.5 transition-colors"
                      >
                        <Share2 className="w-3.5 h-3.5" /> Mở Map
                      </a>
                    </div>

                    {/* Google Maps Interactive Preview */}
                    <div className="mt-3 rounded-xl overflow-hidden border border-zinc-800 h-52 bg-[#070b13] relative">
                      <iframe
                        title="Google Maps Preview"
                        width="100%"
                        height="100%"
                        style={{ border: 0 }}
                        loading="lazy"
                        src={`https://maps.google.com/maps?q=${encodeURIComponent(gymData.address || 'OmniGym Cần Thơ')}&t=&z=15&ie=UTF8&iwloc=&output=embed`}
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact Column */}
              <div className="space-y-6">
                <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-4">
                  <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                    <Phone className="w-4 h-4 text-emerald-400" />
                    Thông Tin Liên Lạc
                  </h3>

                  <div className="space-y-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-emerald-400" /> Hotline CSKH
                      </label>
                      <input
                        type="text"
                        value={gymData.hotline}
                        onChange={e => setGymData({ ...gymData, hotline: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                        <Phone className="w-3.5 h-3.5 text-zinc-500" /> Điện thoại bàn / Lễ tân
                      </label>
                      <input
                        type="text"
                        value={gymData.phone}
                        onChange={e => setGymData({ ...gymData, phone: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                        <Mail className="w-3.5 h-3.5 text-zinc-500" /> Email hỗ trợ
                      </label>
                      <input
                        type="email"
                        value={gymData.email}
                        onChange={e => setGymData({ ...gymData, email: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
                        <Globe className="w-3.5 h-3.5 text-zinc-500" /> Website
                      </label>
                      <input
                        type="text"
                        value={gymData.website}
                        onChange={e => setGymData({ ...gymData, website: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Facebook Fanpage</label>
                      <input
                        type="text"
                        value={gymData.facebook}
                        onChange={e => setGymData({ ...gymData, facebook: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Instagram</label>
                      <input
                        type="text"
                        value={gymData.instagram}
                        onChange={e => setGymData({ ...gymData, instagram: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  </div>
                </div>

                <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-5 shadow-md space-y-3">
                  <span className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest block">Tình Trạng Sàn Tập</span>
                  <div className="flex items-center justify-between">
                    <span className="text-xs text-zinc-300">Trạng thái:</span>
                    <span className="px-2.5 py-1 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold rounded-lg flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
                      Mở cửa
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs text-zinc-400 pt-2 border-t border-zinc-800">
                    <span>Học viên đang check-in:</span>
                    <span className="font-extrabold text-white">86 người</span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Operating Hours */}
          {gymSubTab === "hours" && (
            <div className="max-w-3xl space-y-6 animate-fade-in">
              <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-6">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <Clock className="w-4 h-4 text-emerald-400" />
                  Lịch Hoạt Động Cố Định
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="bg-[#0f172a] border border-zinc-800 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-white">Thứ 2 - Thứ 6 (Ngày thường)</h4>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 font-bold">Chuẩn</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400">Giờ mở cửa</label>
                        <input
                          type="time"
                          value={hours.weekdayOpen}
                          onChange={e => setHours({ ...hours, weekdayOpen: e.target.value })}
                          className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400">Giờ đóng cửa</label>
                        <input
                          type="time"
                          value={hours.weekdayClose}
                          onChange={e => setHours({ ...hours, weekdayClose: e.target.value })}
                          className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white font-mono"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="bg-[#0f172a] border border-zinc-800 rounded-xl p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-xs text-white">Thứ 7 & Chủ Nhật (Cuối tuần)</h4>
                      <span className="text-[9px] px-2 py-0.5 rounded bg-amber-500/10 text-amber-400 font-bold">Cuối tuần</span>
                    </div>
                    <div className="grid grid-cols-2 gap-3">
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400">Giờ mở cửa</label>
                        <input
                          type="time"
                          value={hours.weekendOpen}
                          onChange={e => setHours({ ...hours, weekendOpen: e.target.value })}
                          className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white font-mono"
                        />
                      </div>
                      <div className="space-y-1">
                        <label className="text-[10px] font-bold text-zinc-400">Giờ đóng cửa</label>
                        <input
                          type="time"
                          value={hours.weekendClose}
                          onChange={e => setHours({ ...hours, weekendClose: e.target.value })}
                          className="w-full bg-[#1e293b] border border-zinc-750 rounded-lg p-2 text-xs text-white font-mono"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-zinc-800">
                  <h4 className="font-bold text-xs text-white flex items-center gap-2">
                    <Flame className="w-4 h-4 text-orange-400" /> Khung Giờ Cao Điểm
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Cao điểm buổi sáng</label>
                      <input
                        type="text"
                        value={hours.peakHoursMorning}
                        onChange={e => setHours({ ...hours, peakHoursMorning: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-zinc-400">Cao điểm buổi chiều tối</label>
                      <input
                        type="text"
                        value={hours.peakHoursEvening}
                        onChange={e => setHours({ ...hours, peakHoursEvening: e.target.value })}
                        className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white"
                      />
                    </div>
                  </div>
                </div>

                <div className="space-y-1.5 pt-4 border-t border-zinc-800">
                  <label className="text-xs font-bold text-zinc-400">Ghi chú hoạt động ngày Lễ / Tết</label>
                  <textarea
                    rows={2}
                    value={hours.holidayNote}
                    onChange={e => setHours({ ...hours, holidayNote: e.target.value })}
                    className="w-full bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300"
                  />
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Amenities */}
          {gymSubTab === "amenities" && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Dumbbell className="w-4 h-4 text-emerald-400" />
                      Danh Sách Tiện Ích Đang Cung Cấp
                    </h3>
                    <p className="text-xs text-zinc-400">Bật/tắt các tiện ích hiển thị ra trang học viên và ứng dụng</p>
                  </div>
                  <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-xl w-fit">
                    {amenities.filter(a => a.enabled).length}/{amenities.length} tiện ích khả dụng
                  </span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
                  {amenities.map(item => (
                    <div
                      key={item.id}
                      onClick={() => handleToggleAmenity(item.id)}
                      className={`p-4 rounded-xl border transition-all cursor-pointer flex items-start gap-3.5 ${
                        item.enabled
                          ? "bg-[#0f172a] border-emerald-500/40 shadow-sm shadow-emerald-500/5 hover:border-emerald-500/70"
                          : "bg-[#0b1120] border-zinc-850 opacity-60 hover:opacity-100"
                      }`}
                    >
                      <div className="p-2.5 rounded-xl bg-zinc-800/60 border border-zinc-700/40 shrink-0">
                        {renderAmenityIcon(item.icon)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between gap-2">
                          <h4 className={`text-xs font-black truncate ${item.enabled ? "text-white" : "text-zinc-400"}`}>
                            {item.name}
                          </h4>
                          <input
                            type="checkbox"
                            checked={item.enabled}
                            onChange={() => {}}
                            className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                          />
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-1 line-clamp-2 leading-relaxed">
                          {item.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Workout Zones (Không gian tập luyện) */}
          {gymSubTab === "zones" && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Layers className="w-4 h-4 text-emerald-400" />
                      Không Gian Tập Luyện & Phân Khu Chuyên Sâu ({workoutZones.length} khu vực)
                    </h3>
                    <p className="text-xs text-zinc-400">
                      Quản lý các khu vực sàn tập (tạ tự do, cardio, yoga studio, xông hơi...) hiển thị tới học viên
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={handleOpenCreateZone}
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black rounded-xl shadow-md transition-all cursor-pointer uppercase tracking-wider self-start sm:self-auto"
                  >
                    <Plus className="w-4 h-4" /> Thêm Không Gian Mới
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 pt-2">
                  {workoutZones.map(zone => (
                    <div
                      key={zone.id}
                      className="rounded-2xl border border-zinc-800 bg-[#0f172a] overflow-hidden flex flex-col justify-between shadow-lg group hover:border-emerald-500/40 transition-all"
                    >
                      <div>
                        <div className="relative h-44 w-full bg-zinc-900 overflow-hidden">
                          <img
                            src={zone.image || "https://images.unsplash.com/photo-1534438327276-14e5300c3a48?w=800"}
                            alt={zone.name}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <span className="absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-black uppercase text-emerald-400 border border-emerald-500/30">
                            {zone.area}
                          </span>
                          <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-zinc-900/80 text-[10px] font-bold uppercase text-zinc-300 border border-zinc-700">
                            #{zone.tag}
                          </span>
                        </div>

                        <div className="p-4 space-y-2">
                          <h4 className="font-black text-sm text-white group-hover:text-emerald-400 transition-colors line-clamp-1">
                            {zone.name}
                          </h4>
                          <p className="text-xs text-zinc-400 line-clamp-2 leading-relaxed">
                            {zone.description}
                          </p>

                          {Array.isArray(zone.highlights) && zone.highlights.length > 0 && (
                            <div className="pt-2 border-t border-zinc-800/80">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-500 block mb-1">
                                Đặc điểm nổi bật:
                              </span>
                              <ul className="text-[11px] text-zinc-300 space-y-0.5">
                                {zone.highlights.slice(0, 2).map((h: string, i: number) => (
                                  <li key={i} className="flex items-center gap-1.5 truncate">
                                    <Check className="w-3 h-3 text-emerald-400 shrink-0" />
                                    <span className="truncate">{h}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      </div>

                      <div className="p-3 border-t border-zinc-800 bg-[#162032] flex items-center justify-between">
                        <span className="text-[10px] text-zinc-400 font-mono">
                          {Array.isArray(zone.equipments) ? `${zone.equipments.length} máy tập` : ""}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => handleOpenEditZone(zone)}
                            className="px-2.5 py-1 bg-zinc-800 hover:bg-zinc-700 text-zinc-200 text-xs font-bold rounded-lg flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Edit3 className="w-3 h-3 text-emerald-400" /> Sửa
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteZone(zone.id, zone.name)}
                            className="px-2 py-1 bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 text-xs font-bold rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Gallery */}
          {gymSubTab === "gallery" && (
            <div className="space-y-6 animate-fade-in">
              <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                      <Camera className="w-4 h-4 text-emerald-400" />
                      Bộ Sưu Tập Hình Ảnh Phòng Tập
                    </h3>
                    <p className="text-xs text-zinc-400">Hình ảnh quảng bá không gian tập luyện OmniGym</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setImageForm({ title: "", url: "" });
                      setImagePreview(null);
                      setIsImageModalOpen(true);
                    }}
                    className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black rounded-xl shadow-md transition-all cursor-pointer uppercase tracking-wider"
                  >
                    <Plus className="w-4 h-4" /> Thêm Ảnh Mới
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
                  {gallery.map(img => (
                    <div key={img.id} className="group relative rounded-xl overflow-hidden border border-zinc-800 bg-[#0f172a] shadow-md">
                      <div className="aspect-video w-full overflow-hidden bg-zinc-900">
                        <img
                          src={img.url}
                          alt={img.title}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      </div>
                      <div className="p-3 flex items-center justify-between bg-[#1e293b]/90 backdrop-blur-sm">
                        <span className="text-xs font-bold text-zinc-200 truncate">{img.title}</span>
                        <button
                          onClick={() => setGallery(gallery.filter(g => g.id !== img.id))}
                          className="text-zinc-500 hover:text-rose-400 p-1 rounded-lg transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sub-tab: Rules */}
          {gymSubTab === "rules" && (
            <div className="max-w-3xl space-y-6 animate-fade-in">
              <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
                <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  Nội Quy & Tiêu Chuẩn Sàn Tập
                </h3>

                <div className="space-y-2.5">
                  {rules.map((rule, idx) => (
                    <div
                      key={idx}
                      className="flex items-start justify-between gap-3 p-3.5 bg-[#0f172a] border border-zinc-800/80 rounded-xl"
                    >
                      <div className="flex items-start gap-3">
                        <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black flex items-center justify-center shrink-0 mt-0.5 border border-emerald-500/20">
                          {idx + 1}
                        </span>
                        <p className="text-xs text-zinc-300 leading-relaxed">{rule}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteRule(idx)}
                        className="text-zinc-500 hover:text-rose-400 p-1 rounded-lg transition-colors shrink-0"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex gap-2 pt-3 border-t border-zinc-800">
                  <input
                    type="text"
                    placeholder="Nhập thêm quy định mới cho sàn tập..."
                    value={newRule}
                    onChange={e => setNewRule(e.target.value)}
                    onKeyDown={e => { if (e.key === "Enter") handleAddRule(); }}
                    className="flex-1 bg-[#0f172a] border border-zinc-800 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                  <button
                    onClick={handleAddRule}
                    className="px-4 py-2 bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 text-xs font-bold rounded-xl border border-emerald-500/30 flex items-center gap-1 cursor-pointer transition-colors"
                  >
                    <Plus className="w-3.5 h-3.5" /> Thêm
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 2: VẬN HÀNH & ĐIỂM DANH */}
      {/* ========================================================================= */}
      {mainTab === "operations" && (
        <div className="max-w-3xl space-y-6 animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Sliders className="w-4 h-4 text-emerald-400" />
              Chính Sách Điểm Danh & Đặt Lịch
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-white">Điểm danh bằng Nhận diện khuôn mặt (FaceID AI)</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Tự động nhận diện khuôn mặt hội viên tại cửa xoay turnstile</p>
                </div>
                <input
                  type="checkbox"
                  checked={opsSettings.allowFaceCheckin}
                  onChange={e => setOpsSettings({ ...opsSettings, allowFaceCheckin: e.target.checked })}
                  className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-white">Điểm danh bằng Mã QR động trên App</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Mã QR cập nhật liên tục 30 giây một lần để chống gian lận</p>
                </div>
                <input
                  type="checkbox"
                  checked={opsSettings.allowQrCheckin}
                  onChange={e => setOpsSettings({ ...opsSettings, allowQrCheckin: e.target.checked })}
                  className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5 p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                  <label className="text-xs font-bold text-zinc-300">Tự hủy buổi tập PT nếu trễ quá</label>
                  <select
                    value={opsSettings.autoCancelMinutes}
                    onChange={e => setOpsSettings({ ...opsSettings, autoCancelMinutes: Number(e.target.value) })}
                    className="w-full bg-[#1e293b] border border-zinc-700 rounded-lg p-2 text-xs text-white"
                  >
                    <option value={10}>10 phút</option>
                    <option value={15}>15 phút (Khuyên dùng)</option>
                    <option value={20}>20 phút</option>
                    <option value={30}>30 phút</option>
                  </select>
                </div>

                <div className="space-y-1.5 p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                  <label className="text-xs font-bold text-zinc-300">Số lần dời/hủy lịch tối đa/tháng</label>
                  <select
                    value={opsSettings.maxReschedulesPerMonth}
                    onChange={e => setOpsSettings({ ...opsSettings, maxReschedulesPerMonth: Number(e.target.value) })}
                    className="w-full bg-[#1e293b] border border-zinc-700 rounded-lg p-2 text-xs text-white"
                  >
                    <option value={1}>1 lần/tháng</option>
                    <option value={2}>2 lần/tháng</option>
                    <option value={3}>3 lần/tháng</option>
                    <option value={5}>5 lần/tháng</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 3: CẤU HÌNH AI & THÔNG BÁO */}
      {/* ========================================================================= */}
      {mainTab === "ai-notifications" && (
        <div className="max-w-3xl space-y-6 animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Bot className="w-4 h-4 text-emerald-400" />
              Trợ Lý AI & Thông Báo Tự Động
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-white">Omni AI Coach (Gợi ý giáo án thông minh)</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Tự động đề xuất lịch tập và mức tạ dựa trên thể trạng và lịch sử tập</p>
                </div>
                <input
                  type="checkbox"
                  checked={aiSettings.enableAiCoach}
                  onChange={e => setAiSettings({ ...aiSettings, enableAiCoach: e.target.checked })}
                  className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-white">Cảnh báo chững cân / Plateau Alert</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Nhắc nhở HLV và học viên đổi giáo án khi không tiến triển sau {aiSettings.plateauWeeksThreshold} tuần</p>
                </div>
                <input
                  type="checkbox"
                  checked={aiSettings.enablePlateauAlert}
                  onChange={e => setAiSettings({ ...aiSettings, enablePlateauAlert: e.target.checked })}
                  className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div className="space-y-1.5 p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                  <label className="text-xs font-bold text-zinc-300">Nhắc lịch tập trước giờ G</label>
                  <select
                    value={aiSettings.notifyZaloBeforeHours}
                    onChange={e => setAiSettings({ ...aiSettings, notifyZaloBeforeHours: Number(e.target.value) })}
                    className="w-full bg-[#1e293b] border border-zinc-700 rounded-lg p-2 text-xs text-white"
                  >
                    <option value={1}>Trước 1 tiếng</option>
                    <option value={2}>Trước 2 tiếng (Khuyên dùng)</option>
                    <option value={4}>Trước 4 tiếng</option>
                  </select>
                </div>

                <div className="space-y-1.5 p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                  <label className="text-xs font-bold text-zinc-300">Báo gia hạn thẻ trước khi hết hạn</label>
                  <select
                    value={aiSettings.notifyExpiryDays}
                    onChange={e => setAiSettings({ ...aiSettings, notifyExpiryDays: Number(e.target.value) })}
                    className="w-full bg-[#1e293b] border border-zinc-700 rounded-lg p-2 text-xs text-white"
                  >
                    <option value={3}>Trước 3 ngày</option>
                    <option value={7}>Trước 7 ngày (Khuyên dùng)</option>
                    <option value={14}>Trước 14 ngày</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* SECTION 4: BẢO MẬT & PHÂN QUYỀN */}
      {/* ========================================================================= */}
      {mainTab === "security" && (
        <div className="max-w-3xl space-y-6 animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-5">
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              Bảo Mật & Phân Quyền Nhân Sự
            </h3>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-white">Yêu cầu xác thực 2 bước (2FA) cho Quản Lý & Admin</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Bảo vệ quyền truy cập dữ liệu tài chính và hội viên</p>
                </div>
                <input
                  type="checkbox"
                  checked={securitySettings.require2FAForStaff}
                  onChange={e => setSecuritySettings({ ...securitySettings, require2FAForStaff: e.target.checked })}
                  className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-white">Ghi log nhật ký hoạt động (System Audit Log)</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">Lưu lại mọi thao tác duyệt PT, xóa hội viên, sửa số tiền giao dịch</p>
                </div>
                <input
                  type="checkbox"
                  checked={securitySettings.auditLogging}
                  onChange={e => setSecuritySettings({ ...securitySettings, auditLogging: e.target.checked })}
                  className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between p-4 bg-[#0f172a] border border-zinc-800 rounded-xl">
                <div>
                  <h4 className="text-xs font-bold text-white">Cho phép HLV (PT) xem tổng doanh thu cá nhân</h4>
                  <p className="text-[10px] text-zinc-400 mt-0.5">PT có thể xem hoa hồng và doanh thu các gói tập mình đã bán</p>
                </div>
                <input
                  type="checkbox"
                  checked={securitySettings.allowPtViewRevenue}
                  onChange={e => setSecuritySettings({ ...securitySettings, allowPtViewRevenue: e.target.checked })}
                  className="rounded border-zinc-700 text-emerald-500 focus:ring-0 cursor-pointer"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: THÊM HÌNH ẢNH PHÒNG TẬP (FILE UPLOAD + URL) */}
      {/* ========================================================================= */}
      {isImageModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setIsImageModalOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-[#0e1628] border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 animate-scale-up">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#070b13]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                  <Camera className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">Thêm Hình Ảnh Phòng Tập</h3>
                  <p className="text-[10px] text-zinc-400">Tải ảnh từ máy tính hoặc dán đường dẫn ảnh</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsImageModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveGalleryImage} className="p-6 space-y-4">
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">Tiêu đề hình ảnh</label>
                <input
                  type="text"
                  required
                  placeholder="Ví dụ: Khu máy chạy Technogym, Sảnh tiếp đón..."
                  value={imageForm.title}
                  onChange={e => setImageForm({ ...imageForm, title: e.target.value })}
                  className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* File upload from device */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">Chọn ảnh từ máy tính (Tối đa 5MB)</label>
                <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-zinc-800 hover:border-emerald-500/60 rounded-2xl cursor-pointer bg-[#070b13] hover:bg-[#0c1424] transition-all group">
                  <div className="flex flex-col items-center justify-center pt-5 pb-6">
                    <Upload className="w-7 h-7 text-zinc-500 group-hover:text-emerald-400 mb-2 transition-colors" />
                    <p className="text-xs text-zinc-400 font-bold group-hover:text-zinc-200">
                      Bấm để chọn file hoặc kéo thả ảnh vào đây
                    </p>
                    <p className="text-[10px] text-zinc-500 mt-1">Hỗ trợ PNG, JPG, JPEG, WEBP</p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileSelect}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Or URL input */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-400">Hoặc nhập liên kết URL ảnh</label>
                <input
                  type="url"
                  placeholder="https://images.unsplash.com/..."
                  value={imageForm.url.startsWith("data:") ? "" : imageForm.url}
                  onChange={e => {
                    setImageForm({ ...imageForm, url: e.target.value });
                    setImagePreview(e.target.value);
                  }}
                  className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                />
              </div>

              {/* Live Preview */}
              {(imagePreview || imageForm.url) && (
                <div className="space-y-1.5 pt-1">
                  <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Xem trước ảnh:</span>
                  <div className="w-full h-36 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 relative">
                    <img
                      src={imagePreview || imageForm.url}
                      alt="Preview"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}

              <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsImageModalOpen(false)}
                  className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-wider transition-all cursor-pointer"
                >
                  Lưu Hình Ảnh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: THÊM / CHỈNH SỬA KHÔNG GIAN TẬP LUYỆN (WORKOUT ZONES) */}
      {/* ========================================================================= */}
      {isZoneModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-black/80 backdrop-blur-md"
            onClick={() => setIsZoneModalOpen(false)}
          />
          <div className="relative w-full max-w-2xl max-h-[90vh] bg-[#0e1628] border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 animate-scale-up flex flex-col">
            <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#070b13] shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-sm text-white">
                    {editingZoneId ? "Chỉnh Sửa Không Gian Tập Luyện" : "Thêm Không Gian Tập Luyện Mới"}
                  </h3>
                  <p className="text-[10px] text-zinc-400">
                    Cập nhật chi tiết sàn tập, trang thiết bị và ảnh quảng bá
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsZoneModalOpen(false)}
                className="w-8 h-8 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveZone} className="p-6 space-y-4 overflow-y-auto flex-1">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300">Tên khu vực tập luyện *</label>
                  <input
                    type="text"
                    required
                    placeholder="Ví dụ: Khu Tạ Tự Do (Free Weights)"
                    value={zoneForm.name}
                    onChange={e => setZoneForm({ ...zoneForm, name: e.target.value })}
                    className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-zinc-300">Diện tích sàn</label>
                  <input
                    type="text"
                    placeholder="Ví dụ: 800 m², 500 m²..."
                    value={zoneForm.area}
                    onChange={e => setZoneForm({ ...zoneForm, area: e.target.value })}
                    className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">Phân loại khu vực</label>
                <select
                  value={zoneForm.tag}
                  onChange={e => setZoneForm({ ...zoneForm, tag: e.target.value })}
                  className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                >
                  <option value="weights">Khu tạ & Kháng lực (weights)</option>
                  <option value="cardio">Khu máy Cardio (cardio)</option>
                  <option value="studio">Studio Yoga & GroupX (studio)</option>
                  <option value="recovery">Xông hơi & Phục hồi (recovery)</option>
                  <option value="ai-lab">Phòng đo chỉ số AI (ai-lab)</option>
                  <option value="combat">Võ thuật & Boxing (combat)</option>
                  <option value="lounge">Khu thư giãn & Bar (lounge)</option>
                </select>
              </div>

              {/* Image Upload for Zone */}
              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">Hình ảnh đại diện khu vực</label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <label className="flex-1 flex flex-col items-center justify-center p-4 border border-dashed border-zinc-800 hover:border-emerald-500/60 rounded-xl cursor-pointer bg-[#070b13] hover:bg-[#0c1424] transition-all group">
                    <Upload className="w-5 h-5 text-zinc-500 group-hover:text-emerald-400 mb-1 transition-colors" />
                    <span className="text-xs font-bold text-zinc-400 group-hover:text-zinc-200">
                      Tải ảnh lên từ máy tính
                    </span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleZoneFileSelect}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="url"
                    placeholder="Hoặc dán URL ảnh tại đây..."
                    value={zoneForm.image.startsWith("data:") ? "" : zoneForm.image}
                    onChange={e => {
                      setZoneForm({ ...zoneForm, image: e.target.value });
                      setZoneImagePreview(e.target.value);
                    }}
                    className="flex-1 bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
                  />
                </div>

                {zoneImagePreview && (
                  <div className="relative w-full h-32 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 mt-2">
                    <img src={zoneImagePreview} alt="Zone Preview" className="w-full h-full object-cover" />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">Mô tả chi tiết khu vực</label>
                <textarea
                  rows={3}
                  placeholder="Giới thiệu không gian, hệ thống đối lưu khí, công năng tập luyện..."
                  value={zoneForm.description}
                  onChange={e => setZoneForm({ ...zoneForm, description: e.target.value })}
                  className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 leading-relaxed focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">
                  Đặc điểm nổi bật (Mỗi dòng là một đặc điểm)
                </label>
                <textarea
                  rows={3}
                  placeholder="10+ Giàn Squat & Power Racks cao cấp&#10;Dàn Dumbbell thép 1kg - 60kg&#10;Sàn Deadlift gỗ tự nhiên chống rung"
                  value={zoneForm.highlights}
                  onChange={e => setZoneForm({ ...zoneForm, highlights: e.target.value })}
                  className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-bold text-zinc-300">
                  Danh sách trang thiết bị (Phân cách bởi dấu phẩy)
                </label>
                <input
                  type="text"
                  placeholder="Eleiko Olympic Barbell, Rogue Squat Rack, Flat Bench Technogym"
                  value={zoneForm.equipments}
                  onChange={e => setZoneForm({ ...zoneForm, equipments: e.target.value })}
                  className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsZoneModalOpen(false)}
                  className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-wider transition-all cursor-pointer"
                >
                  Lưu Không Gian
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
