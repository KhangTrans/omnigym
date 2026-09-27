"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  User,
  Shield,
  Bell,
  CreditCard,
  Camera,
  MapPin,
  Smartphone,
  Laptop,
  CheckCircle2,
  Trash2,
  Download,
  X,
  QrCode,
  Sparkles,
  Award,
  LogOut,
  Menu,
  Eye,
  EyeOff,
  Loader2,
  Calculator,
  Flame,
  Zap,
  Activity,
  Calendar,
  TrendingUp,
  TrendingDown,
  Minus,
  Scale,
} from "lucide-react";
import { useAuth } from "../../AuthProvider";

interface LatestBodyMetric {
  id: string;
  heightCm: number;
  weightKg: number;
  bmi: number;
  bmiCategory: string;
  bmiCategoryKey: string;
  bmr: number;
  tdee: number;
  bodyFatPercentage: number | null;
  muscleMassKg: number | null;
  recordedDate: string | null;
  prevWeightKg?: number | null;
  prevRecordedDate?: string | null;
  weightDiff: number | null;
  bmiDiff: number | null;
}

export default function ProfilePage() {
  const { logout, getAccessToken, updateUser } = useAuth();
  // Role switcher for demonstration and dynamic data loading: 'member' | 'pt' | 'admin'
  const [userRole, setUserRole] = useState<"member" | "pt" | "admin" | "staff">("member");

  // Profile loading & saving state
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [profileError, setProfileError] = useState("");

  // Navigation tabs: 'personal' | 'security' | 'notifications' | 'membership'
  const [activeTab, setActiveTab] = useState<
    "personal" | "security" | "notifications" | "membership"
  >("personal");

  // Latest Body Metrics state (Fitness metrics integration)
  const [latestBodyMetric, setLatestBodyMetric] =
    useState<LatestBodyMetric | null>(null);

  // Modals state
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false);
  const [successToast, setSuccessToast] = useState("");
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Change Password state
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  // Personal Info Form State
  const [savedProfile, setSavedProfile] = useState<{ fullName: string; phone: string; address: string }>({ fullName: "", phone: "", address: "" });
  const [personalInfo, setPersonalInfo] = useState({
    fullName: "",
    phone: "",
    email: "",
    dob: "",
    gender: "Nam",
    address: "",

    // Member specific fields
    height: "175",
    weight: "72",
    fitnessGoal: "Tăng cơ giảm mỡ",
    staffCode: "",

    // PT specific fields
    specialization: "Tăng cơ cơ bản, Giảm mỡ chuyên sâu, Siết cơ chuẩn thi đấu",
    certificates:
      "NASM-CPT (Certified Personal Trainer), ACE Group Fitness Instructor",
    bio: "Hơn 5 năm kinh nghiệm huấn luyện thể chất cá nhân và xây dựng chế độ dinh dưỡng lành mạnh cho mọi lứa tuổi.",
  });

  // Security Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(true);
  const [isGoogleLinked, setIsGoogleLinked] = useState(true);
  const [isAppleLinked, setIsAppleLinked] = useState(false);

  // Active Sessions State
  const [sessions, setSessions] = useState([
    {
      id: "sess-1",
      device: "Windows Chrome",
      ip: "113.161.44.112",
      location: "Cần Thơ, VN",
      isCurrent: true,
      lastActive: "Đang hoạt động",
      icon: <Laptop className="w-4 h-4 text-emerald-400" />,
    },
    {
      id: "sess-2",
      device: "iPhone 15 Pro",
      ip: "14.232.122.95",
      location: "Hồ Chí Minh, VN",
      isCurrent: false,
      lastActive: "2 giờ trước",
      icon: <Smartphone className="w-4 h-4 text-zinc-400" />,
    },
  ]);

  // Notifications preferences State
  const [notifications, setNotifications] = useState({
    workoutReminder: true,
    renewalAlert: true,
    billingReport: false,
    blogApproval: true,
    directMessages: true,
  });

  // Avatar Modal Zoom State
  const [avatarZoom, setAvatarZoom] = useState(50);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<string>(
    "/avatar-placeholder.png",
  );
  const [activeAvatar, setActiveAvatar] = useState<string>(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop",
  );

  // OTP 2FA Setup State
  const [otp2fa, setOtp2fa] = useState(["", "", "", "", "", ""]);

  // Toast auto-hide
  useEffect(() => {
    if (successToast) {
      const timer = setTimeout(() => setSuccessToast(""), 3000);
      return () => clearTimeout(timer);
    }
  }, [successToast]);

  // Tải dữ liệu hồ sơ cá nhân khi trang được tải
  useEffect(() => {
    async function fetchProfile() {
      const token = getAccessToken();
      if (!token) return;

      setIsLoadingProfile(true);
      try {
        const res = await fetch("/api/auth/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        if (res.ok) {
          const data = await res.json();
          const p = data.profile;
          if (p) {
            const fetchedFullName = p.fullName || "";
            const fetchedPhone = p.phone || "";
            const fetchedAddress = p.address || "";
            setSavedProfile({
              fullName: fetchedFullName,
              phone: fetchedPhone,
              address: fetchedAddress,
            });
            setPersonalInfo((prev) => ({
              ...prev,
              fullName: fetchedFullName || prev.fullName,
              phone: fetchedPhone || prev.phone,
              email: p.email || prev.email,
              dob: p.dob || prev.dob,
              gender: p.gender === "FEMALE" ? "Nữ" : "Nam",
              address: fetchedAddress || prev.address,
              specialization: p.specialization || prev.specialization,
              bio: p.bio || prev.bio,
            }));
            if (p.avatarUrl) {
              setActiveAvatar(p.avatarUrl);
            }
            if (p.latestBodyMetric) {
              setLatestBodyMetric(p.latestBodyMetric);
              setPersonalInfo((prev) => ({
                ...prev,
                height: String(p.latestBodyMetric.heightCm || prev.height),
                weight: String(p.latestBodyMetric.weightKg || prev.weight),
              }));
            }
            if (p.role === "CUSTOMER") setUserRole("member");
            else if (p.role === "TRAINER") setUserRole("pt");
            else if (p.role === "STAFF") setUserRole("staff");
            else setUserRole("admin");
            if (p.staffCode) {
              setPersonalInfo((prev) => ({ ...prev, staffCode: p.staffCode }));
            }
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải thông tin hồ sơ cá nhân:", err);
      } finally {
        setIsLoadingProfile(false);
      }
    }

    fetchProfile();
  }, [getAccessToken]);



  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
  };

  // Form saving actions
  const handleSavePersonalInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");
    setIsSavingProfile(true);

    // 1. Phản hồi tức thì trên UI (Optimistic UI - 0ms)
    const parsedHeight = String(personalInfo.height).replace(",", ".");
    const parsedWeight = String(personalInfo.weight).replace(",", ".");
    const hNum = Number(parsedHeight);
    const wNum = Number(parsedWeight);

    if (userRole === "member") {
      if (!isNaN(hNum) && !isNaN(wNum) && hNum > 0 && wNum > 0) {
        const hM = hNum / 100;
        const newBmi = Math.round((wNum / Math.pow(hM, 2)) * 10) / 10;
        let newCategory = "Bình thường";
        let newCategoryKey = "normal";
        if (newBmi < 18.5) {
          newCategory = "Gầy (Thiếu cân)";
          newCategoryKey = "underweight";
        } else if (newBmi <= 24.9) {
          newCategory = "Bình thường (Lý tưởng)";
          newCategoryKey = "normal";
        } else if (newBmi <= 29.9) {
          newCategory = "Thừa cân";
          newCategoryKey = "overweight";
        } else {
          newCategory = "Béo phì";
          newCategoryKey = "obese";
        }

        const isMale = personalInfo.gender !== "Nữ";
        const newBmr = isMale
          ? Math.round(10 * wNum + 6.25 * hNum - 5 * 25 + 5)
          : Math.round(10 * wNum + 6.25 * hNum - 5 * 25 - 161);
        const newTdee = Math.round(newBmr * 1.55);

        setLatestBodyMetric((prev) => {
          const todayStr = new Date().toISOString().split("T")[0];
          const prevW = prev?.prevWeightKg ?? prev?.weightKg;
          const diff =
            prevW !== undefined && prevW !== null && prevW !== wNum
              ? Math.round((wNum - prevW) * 10) / 10
              : null;
          return {
            id: prev?.id || "temp-id",
            heightCm: hNum,
            weightKg: wNum,
            bmi: newBmi,
            bmiCategory: newCategory,
            bmiCategoryKey: newCategoryKey,
            bmr: newBmr,
            tdee: newTdee,
            bodyFatPercentage: prev?.bodyFatPercentage ?? null,
            muscleMassKg: prev?.muscleMassKg ?? null,
            recordedDate: todayStr,
            prevWeightKg: prev?.prevWeightKg ?? prevW ?? null,
            prevRecordedDate: prev?.prevRecordedDate ?? null,
            weightDiff: diff,
            bmiDiff: prev?.bmiDiff ?? null,
          };
        });
      }
    }

    try {
      const token = getAccessToken();
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          fullName: personalInfo.fullName,
          phone: personalInfo.phone,
          dob: personalInfo.dob || undefined,
          gender: personalInfo.gender === "Nữ" ? "FEMALE" : "MALE",
          address: personalInfo.address || undefined,
          height: userRole === "member" ? parsedHeight : undefined,
          weight: userRole === "member" ? parsedWeight : undefined,
          specialization: userRole === "pt" ? personalInfo.specialization : undefined,
          bio: userRole === "pt" ? personalInfo.bio : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errorMsg = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message ||
            data.error ||
            "Cập nhật thông tin cá nhân thất bại. Vui lòng kiểm tra lại.";
        setProfileError(errorMsg);
        return;
      }

      const trimmedFullName = personalInfo.fullName.trim();
      const trimmedPhone = personalInfo.phone.trim();
      const trimmedAddress = personalInfo.address.trim();

      // Chỉ cập nhật Context khi họ tên hoặc số điện thoại thay đổi thực sự
      if (
        trimmedFullName !== savedProfile.fullName ||
        trimmedPhone !== savedProfile.phone
      ) {
        updateUser({ fullName: trimmedFullName, phone: trimmedPhone });
      }
      setSavedProfile({
        fullName: trimmedFullName,
        phone: trimmedPhone,
        address: trimmedAddress,
      });

      // Cập nhật lại chỉ số thể trạng từ dữ liệu máy chủ trả về
      if (data.profile?.latestBodyMetric) {
        setLatestBodyMetric(data.profile.latestBodyMetric);
        setPersonalInfo((prev) => ({
          ...prev,
          height: String(data.profile.latestBodyMetric.heightCm ?? prev.height),
          weight: String(data.profile.latestBodyMetric.weightKg ?? prev.weight),
        }));
      }

      // Lưu cache đồng bộ tức thì cho trang /tinh-chi-so
      try {
        let ageVal = "";
        if (personalInfo.dob) {
          const birthYear = new Date(personalInfo.dob).getFullYear();
          const currentYear = new Date().getFullYear();
          ageVal = String(Math.max(10, currentYear - birthYear));
        }
        localStorage.setItem(
          "omnigym_body_metrics",
          JSON.stringify({
            gender: personalInfo.gender === "Nữ" ? "FEMALE" : "MALE",
            age: ageVal,
            height: personalInfo.height,
            weight: personalInfo.weight,
          })
        );
      } catch {}

      triggerToast("Đã lưu thông tin cá nhân thành công!");
    } catch (error: unknown) {
      setProfileError(
        error instanceof Error ? error.message : "Lỗi kết nối tới máy chủ khi cập nhật thông tin cá nhân."
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Vui lòng điền đầy đủ các trường mật khẩu!");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("Mật khẩu mới và mật khẩu xác nhận không trùng khớp!");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("Mật khẩu mới phải có ít nhất 6 ký tự!");
      return;
    }

    setIsChangingPassword(true);
    try {
      const token = getAccessToken();
      const res = await fetch("/api/auth/change-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          oldPassword: currentPassword,
          newPassword: newPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errorMsg = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message ||
            data.error ||
            "Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại.";
        setPasswordError(errorMsg);
        return;
      }

      triggerToast("Đổi mật khẩu thành công!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: unknown) {
      setPasswordError(
        error instanceof Error ? error.message : "Lỗi kết nối tới máy chủ khi đổi mật khẩu."
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const handleToggle2FA = (val: boolean) => {
    if (val) {
      setShowTwoFactorModal(true);
    } else {
      setIsTwoFactorEnabled(false);
      triggerToast("Đã tắt xác thực 2 lớp (2FA).");
    }
  };

  const handleConfirm2FA = (e: React.FormEvent) => {
    e.preventDefault();
    if (otp2fa.join("").length === 6) {
      setIsTwoFactorEnabled(true);
      setShowTwoFactorModal(false);
      triggerToast("Kích hoạt xác thực 2 lớp (2FA) thành công!");
      setOtp2fa(["", "", "", "", "", ""]);
    } else {
      alert("Vui lòng nhập đủ 6 ký tự mã OTP!");
    }
  };

  const handleOtp2faChange = (element: HTMLInputElement, index: number) => {
    if (isNaN(Number(element.value))) return false;
    setOtp2fa([...otp2fa.map((d, idx) => (idx === index ? element.value : d))]);
    if (element.value !== "" && element.nextSibling) {
      (element.nextSibling as HTMLInputElement).focus();
    }
  };

  const handleAvatarUploadClick = () => {
    setShowAvatarModal(true);
  };

  const handleSaveAvatar = async () => {
    if (selectedAvatarFile === "/avatar-placeholder.png") {
      setShowAvatarModal(false);
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const token = getAccessToken();
      const res = await fetch("/api/auth/profile/avatar", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          avatar: selectedAvatarFile,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const errorMsg = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message ||
            data.error ||
            "Tải ảnh đại diện lên thất bại. Vui lòng thử lại.";
        alert(errorMsg);
        return;
      }

      const newAvatar = data.avatarUrl || selectedAvatarFile;
      setActiveAvatar(newAvatar);
      updateUser({ avatarUrl: newAvatar });
      setShowAvatarModal(false);
      triggerToast("Cập nhật ảnh đại diện thành công!");
    } catch (error: unknown) {
      alert(error instanceof Error ? error.message : "Lỗi kết nối khi tải ảnh đại diện lên máy chủ.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleRemoteLogout = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id));
    triggerToast("Đã đăng xuất phiên hoạt động thành công!");
  };

  const getPasswordStrength = () => {
    if (!newPassword)
      return { percent: 0, text: "Trống", color: "bg-zinc-800" };
    if (newPassword.length < 6)
      return { percent: 25, text: "Yếu", color: "bg-red-500" };
    if (newPassword.length < 10)
      return { percent: 65, text: "Trung bình", color: "bg-yellow-500" };
    return { percent: 100, text: "Mạnh", color: "bg-emerald-500" };
  };

  const passwordStrength = getPasswordStrength();

  if (isLoadingProfile && !savedProfile.fullName) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-zinc-400">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-3" />
        <p className="text-xs font-semibold uppercase tracking-wider">
          Đang tải thông tin hồ sơ...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-12 animate-fade-in text-zinc-100">
      {/* Toast Alert */}
      {successToast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-[#1e293b] border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl shadow-2xl animate-slide-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold">{successToast}</span>
        </div>
      )}

      {/* 1. PROFILE HEADER BANNER */}
      <div className="bg-[#1e293b] border border-zinc-800/40 rounded-3xl overflow-hidden relative shadow-xl">
        {/* Cover Banner */}
        <div className="h-44 bg-gradient-to-r from-emerald-950 via-slate-900 to-indigo-950 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:16px_16px]"></div>
          <div className="absolute top-4 right-4 flex items-center gap-2 px-3 py-1.5 bg-[#0f172a]/60 backdrop-blur-md rounded-xl border border-zinc-800/50 text-[11px] font-bold text-emerald-400 tracking-wider uppercase">
            <Sparkles className="w-3.5 h-3.5" />
            {userRole === "member" && "Hội viên VIP"}
            {userRole === "pt" && "Senior PT"}
            {userRole === "admin" && "Super Admin"}
            {userRole === "staff" && "Nhân Viên Lễ Tân"}
          </div>
        </div>

        {/* User profile details block */}
        <div className="px-6 pb-6 pt-0 relative flex flex-col md:flex-row items-center md:items-end justify-between gap-6 -mt-16">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-5 text-center md:text-left">
            {/* Avatar container */}
            <div className="relative group">
              <div className="w-32 h-32 rounded-full overflow-hidden border-4 border-[#1e293b] bg-slate-800 shadow-2xl relative">
                <img
                  src={activeAvatar}
                  alt={personalInfo.fullName}
                  className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                />
              </div>
              <button
                type="button"
                onClick={handleAvatarUploadClick}
                className="absolute inset-0 bg-black/60 rounded-full flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer"
              >
                <Camera className="w-6 h-6 text-white" />
              </button>
            </div>

            {/* Profile texts */}
            <div className="space-y-1.5 md:mb-2">
              <div className="flex flex-col md:flex-row items-center gap-2.5">
                <h1 className="text-2xl font-black tracking-tight text-white">
                  {savedProfile.fullName || personalInfo.fullName || "Hội viên"}
                </h1>
                <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[10px] font-extrabold tracking-widest uppercase rounded-full">
                  {userRole === "member" && "Hội Viên VIP"}
                  {userRole === "pt" && "Huấn Luyện Viên"}
                  {userRole === "admin" && "Quản Trị Viên"}
                  {userRole === "staff" && "Nhân Viên Lễ Tân"}
                </span>
              </div>
              <p className="text-sm text-zinc-400">{personalInfo.email}</p>
              <p className="text-xs text-zinc-500 flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-zinc-450" />
                📍 {savedProfile.address || personalInfo.address || "Chưa cập nhật địa chỉ"}
              </p>
            </div>
          </div>

          {/* Quick Stats Strip (Role Based) */}
          <div className="grid grid-cols-3 gap-1 p-1 bg-[#0f172a]/80 border border-zinc-800/40 rounded-2xl md:mb-2 max-w-full w-full md:w-auto overflow-x-auto shrink-0">
            {userRole === "member" && (
              <>
                <div className="px-4 py-2.5 text-center shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Gói tập
                  </p>
                  <p className="text-xs font-black text-white mt-1">
                    VIP 1 Năm
                  </p>
                </div>
                <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Hạn thẻ
                  </p>
                  <p className="text-xs font-black text-emerald-400 mt-1">
                    Còn 45 ngày
                  </p>
                </div>
                <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Đã tập
                  </p>
                  <p className="text-xs font-black text-white mt-1">68 buổi</p>
                </div>
              </>
            )}
            {userRole === "pt" && (
              <>
                <div className="px-4 py-2.5 text-center shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Học viên kèm
                  </p>
                  <p className="text-xs font-black text-white mt-1">
                    14 học viên
                  </p>
                </div>
                <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Đánh giá
                  </p>
                  <p className="text-xs font-black text-emerald-400 mt-1">
                    ⭐ 4.9/5
                  </p>
                </div>
                <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Ca dạy xong
                  </p>
                  <p className="text-xs font-black text-white mt-1">128 ca</p>
                </div>
              </>
            )}
            {userRole === "staff" && (
              <>
                <div className="px-4 py-2.5 text-center shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Mã nhân viên
                  </p>
                  <p className="text-xs font-black text-emerald-400 mt-1 font-mono">
                    {personalInfo.staffCode || "NV-2026-CHINH"}
                  </p>
                </div>
                <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Cơ sở trực
                  </p>
                  <p className="text-xs font-black text-white mt-1">
                    OmniGym Center
                  </p>
                </div>
                <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Trạng thái ca
                  </p>
                  <p className="text-xs font-black text-white mt-1">
                    Sẵn sàng trực
                  </p>
                </div>
              </>
            )}
            {userRole === "admin" && (
              <>
                <div className="px-4 py-2.5 text-center shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Trung tâm
                  </p>
                  <p className="text-xs font-black text-white mt-1">
                    OmniGym Center
                  </p>
                </div>
                <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Tham gia ngày
                  </p>
                  <p className="text-xs font-black text-emerald-400 mt-1">
                    12/01/2025
                  </p>
                </div>
                <div className="px-4 py-2.5 text-center border-l border-zinc-800/60 shrink-0">
                  <p className="text-[10px] text-zinc-500 font-extrabold uppercase tracking-widest">
                    Trạng thái
                  </p>
                  <p className="text-xs font-black text-white mt-1">
                    Hoạt động
                  </p>
                </div>
              </>
            )}
          </div>
        </div>
      </div>

      {/* 2. SETTINGS TABS WORKFLOW */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-start">
        {/* Navigation Sidebar menu - Desktop only */}
        <div className="hidden lg:block bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-2.5 space-y-1 lg:col-span-1 shadow-md">
          <button
            onClick={() => setActiveTab("personal")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === "personal"
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            Thông Tin Cá Nhân
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === "security"
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            Bảo Mật & Mật Khẩu
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
              activeTab === "notifications"
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
            }`}
          >
            <Bell className="w-4 h-4 shrink-0" />
            Cài Đặt Thông Báo
          </button>
          {userRole === "member" && (
            <button
              onClick={() => setActiveTab("membership")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all ${
                activeTab === "membership"
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
              }`}
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              Thẻ Thành Viên
            </button>
          )}

          <Link
            href="/tinh-chi-so"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800/30 transition-all"
          >
            <Calculator className="w-4 h-4 shrink-0 text-emerald-400" />
            Tính Chỉ Số Thể Lực
          </Link>

          <div className="border-t border-zinc-800/60 my-2 pt-2" />

            <button 
              onClick={logout}
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-red-400 hover:text-red-355 hover:bg-red-500/10 transition-all cursor-pointer"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              Đăng Xuất
            </button>
        </div>

        {/* Mobile Navigation Trigger Button */}
        <div
          className="lg:hidden w-full bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-4 flex items-center justify-between shadow-md cursor-pointer"
          onClick={() => setIsMobileNavOpen(true)}
        >
          <div className="flex items-center gap-3">
            {activeTab === "personal" && (
              <>
                <User className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-bold text-white">
                  Thông Tin Cá Nhân
                </span>
              </>
            )}
            {activeTab === "security" && (
              <>
                <Shield className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-bold text-white">
                  Bảo Mật & Mật Khẩu
                </span>
              </>
            )}
            {activeTab === "notifications" && (
              <>
                <Bell className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-bold text-white">
                  Cài Đặt Thông Báo
                </span>
              </>
            )}
            {activeTab === "membership" && (
              <>
                <CreditCard className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-bold text-white">
                  Thẻ Thành Viên
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-zinc-450 hover:text-zinc-200 text-[10px] font-bold bg-[#0c101d] px-2.5 py-1.5 border border-zinc-800 rounded-lg transition-colors">
            <span>Danh mục</span>
            <Menu className="w-3.5 h-3.5 text-emerald-500" />
          </div>
        </div>

        {/* Mobile Navigation Drawer Overlay */}
        {isMobileNavOpen && (
          <>
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden animate-fade-in"
              onClick={() => setIsMobileNavOpen(false)}
            />

            {/* Bottom Sheet Drawer */}
            <div className="fixed bottom-0 left-0 right-0 bg-[#1e293b] border-t border-zinc-800 rounded-t-3xl p-6 z-50 space-y-4 max-h-[80vh] overflow-y-auto shadow-2xl lg:hidden animate-slide-up text-left">
              <div className="flex justify-between items-center pb-2 border-b border-zinc-800/60">
                <h4 className="text-xs font-black uppercase text-white tracking-widest">
                  Danh Mục Cài Đặt
                </h4>
                <button
                  onClick={() => setIsMobileNavOpen(false)}
                  className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors"
                >
                  <X className="w-4.5 h-4.5" />
                </button>
              </div>

              <div className="space-y-1.5 py-2">
                <button
                  onClick={() => {
                    setActiveTab("personal");
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "personal"
                      ? "bg-emerald-500 text-white"
                      : "text-zinc-400 hover:bg-zinc-800/30"
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  Thông Tin Cá Nhân
                </button>

                <button
                  onClick={() => {
                    setActiveTab("security");
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "security"
                      ? "bg-emerald-500 text-white"
                      : "text-zinc-400 hover:bg-zinc-800/30"
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  Bảo Mật & Mật Khẩu
                </button>

                <button
                  onClick={() => {
                    setActiveTab("notifications");
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all ${
                    activeTab === "notifications"
                      ? "bg-emerald-500 text-white"
                      : "text-zinc-400 hover:bg-zinc-800/30"
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  Cài Đặt Thông Báo
                </button>

                {userRole === "member" && (
                  <button
                    onClick={() => {
                      setActiveTab("membership");
                      setIsMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all ${
                      activeTab === "membership"
                        ? "bg-emerald-500 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/30"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    Thẻ Thành Viên & Giao Dịch
                  </button>
                )}

                <div className="border-t border-zinc-800/60 my-2 pt-2" />

                  <button 
                    onClick={logout}
                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                  >
                    <LogOut className="w-4 h-4 shrink-0" />
                    Đăng Xuất
                  </button>
              </div>
            </div>
          </>
        )}

        {/* Tab contents window */}
        <div className="lg:col-span-3">
          {/* TAB 1: PERSONAL INFO */}
          {activeTab === "personal" && (
            <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-6 space-y-6 shadow-md">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  👤 Thông Tin Cá Nhân
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Cập nhật thông tin chi tiết và hồ sơ hoạt động của bạn
                </p>
              </div>

              {isLoadingProfile && (
                <div className="p-3 bg-amber-500/10 border border-amber-500/20 rounded-xl text-xs text-amber-400 font-medium">
                  Đang đồng bộ dữ liệu hồ sơ từ máy chủ...
                </div>
              )}

              {profileError && (
                <div className="p-3.5 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 font-semibold animate-fade-in">
                  {profileError}
                </div>
              )}

              <form onSubmit={handleSavePersonalInfo} className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Full Name */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Họ và tên
                    </label>
                    <input
                      type="text"
                      required
                      value={personalInfo.fullName}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPersonalInfo((prev) => ({ ...prev, fullName: val }));
                      }}
                      className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>



                  {/* Phone */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Số điện thoại
                    </label>
                    <input
                      type="text"
                      required
                      value={personalInfo.phone}
                      onChange={(e) => {
                        const val = e.target.value;
                        setPersonalInfo((prev) => ({ ...prev, phone: val }));
                      }}
                      className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Email */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest flex items-center justify-between">
                      <span>Email</span>
                      <span className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-bold tracking-wider rounded-md uppercase">
                        Đã xác thực
                      </span>
                    </label>
                    <input
                      type="email"
                      required
                      value={personalInfo.email}
                      disabled
                      className="w-full px-4 py-2.5 bg-[#0c101d]/60 border border-zinc-850 text-zinc-550 rounded-xl text-xs focus:outline-none cursor-not-allowed"
                    />
                  </div>

                  {/* DOB */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Ngày sinh
                    </label>
                    <input
                      type="date"
                      required
                      value={personalInfo.dob}
                      onChange={(e) =>
                        setPersonalInfo({
                          ...personalInfo,
                          dob: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>

                  {/* Gender */}
                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Giới tính
                    </label>
                    <select
                      value={personalInfo.gender}
                      onChange={(e) =>
                        setPersonalInfo({
                          ...personalInfo,
                          gender: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                    >
                      <option value="Nam">Nam</option>
                      <option value="Nữ">Nữ</option>
                      <option value="Khác">Khác</option>
                    </select>
                  </div>

                  {/* Address */}
                  <div className="space-y-1.5 md:col-span-2">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Địa chỉ liên hệ
                    </label>
                    <input
                      type="text"
                      required
                      value={personalInfo.address}
                      onChange={(e) =>
                        setPersonalInfo({
                          ...personalInfo,
                          address: e.target.value,
                        })
                      }
                      className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Role Specific Fields Section */}
                {userRole === "member" && (
                  <>
                    <div className="border-t border-zinc-800/80 my-4" />
                    <div className="space-y-4">
                      {/* Tiêu đề & Nút thao tác nhanh */}
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <Activity className="w-4 h-4 text-emerald-400" />
                          <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
                            Hồ sơ thể trạng
                          </h4>
                        </div>
                        <div>
                          <Link
                            href="/tinh-chi-so"
                            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition"
                          >
                            <Calculator className="w-3.5 h-3.5" />
                            <span>Đo lại chỉ số BMI / TDEE</span>
                          </Link>
                        </div>
                      </div>

                      {/* Card hiển thị chỉ số đo mới nhất nếu có */}
                      {latestBodyMetric ? (
                        <div className="p-4 rounded-2xl bg-[#070b13] border border-emerald-500/20 space-y-4 shadow-inner">
                          {/* Lưới 4 thẻ chỉ số: Cân nặng, BMI, BMR, TDEE */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                            {/* Card 1: Cân nặng */}
                            <div className="p-3.5 rounded-xl bg-[#0c101d] border border-zinc-800 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider flex items-center gap-1">
                                  <Scale className="w-3 h-3 text-emerald-400" />
                                  Cân nặng
                                </span>
                                {latestBodyMetric.weightDiff !== null ? (
                                  latestBodyMetric.weightDiff > 0 ? (
                                    <span
                                      className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-amber-500/15 text-amber-400 border border-amber-500/30"
                                      title="Tăng cân so với lần ghi nhận trước đó"
                                    >
                                      <TrendingUp className="w-2.5 h-2.5" />
                                      +{latestBodyMetric.weightDiff} kg
                                    </span>
                                  ) : latestBodyMetric.weightDiff < 0 ? (
                                    <span
                                      className="inline-flex items-center gap-0.5 text-[10px] font-extrabold px-1.5 py-0.5 rounded-md bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
                                      title="Giảm cân so với lần ghi nhận trước đó"
                                    >
                                      <TrendingDown className="w-2.5 h-2.5" />
                                      {latestBodyMetric.weightDiff} kg
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-0.5 text-[10px] font-semibold px-1.5 py-0.5 rounded-md bg-zinc-800 text-zinc-400 border border-zinc-700">
                                      <Minus className="w-2.5 h-2.5" />
                                      0 kg
                                    </span>
                                  )
                                ) : (
                                  <span className="text-[10px] text-zinc-500 font-medium">
                                    Lần đo đầu
                                  </span>
                                )}
                              </div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black text-white">
                                  {latestBodyMetric.weightKg}
                                </span>
                                <span className="text-[11px] text-zinc-500">kg</span>
                              </div>
                              <div className="text-[10px] text-zinc-400 truncate">
                                {latestBodyMetric.prevWeightKg !== undefined &&
                                latestBodyMetric.prevWeightKg !== null ? (
                                  <span>
                                    Lần trước:{" "}
                                    <strong className="text-zinc-300">
                                      {latestBodyMetric.prevWeightKg} kg
                                    </strong>
                                  </span>
                                ) : (
                                  <span className="text-zinc-500">Số đo thể trạng hôm nay</span>
                                )}
                              </div>
                            </div>

                            {/* Card 2: BMI */}
                            <div className="p-3.5 rounded-xl bg-[#0c101d] border border-zinc-800 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                  Chỉ số BMI
                                </span>
                                <span
                                  className={`text-[10px] font-bold px-1.5 py-0.5 rounded-md border ${
                                    latestBodyMetric.bmiCategoryKey === "normal"
                                      ? "bg-emerald-500/15 text-emerald-400 border-emerald-500/30"
                                      : latestBodyMetric.bmiCategoryKey === "underweight"
                                        ? "bg-sky-500/15 text-sky-400 border-sky-500/30"
                                        : latestBodyMetric.bmiCategoryKey === "overweight"
                                          ? "bg-amber-500/15 text-amber-400 border-amber-500/30"
                                          : "bg-rose-500/15 text-rose-400 border-rose-500/30"
                                  }`}
                                >
                                  {latestBodyMetric.bmiCategory}
                                </span>
                              </div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black text-white">
                                  {latestBodyMetric.bmi}
                                </span>
                                <span className="text-[11px] text-zinc-500">kg/m²</span>
                              </div>
                              <div className="text-[10px] text-zinc-400 truncate">
                                {latestBodyMetric.bmiDiff !== null && latestBodyMetric.bmiDiff !== 0 ? (
                                  <span>
                                    So với trước:{" "}
                                    <strong
                                      className={
                                        latestBodyMetric.bmiDiff <= 0
                                          ? "text-emerald-400"
                                          : "text-amber-400"
                                      }
                                    >
                                      {latestBodyMetric.bmiDiff > 0 ? "+" : ""}
                                      {latestBodyMetric.bmiDiff}
                                    </strong>
                                  </span>
                                ) : (
                                  <span className="text-zinc-500">Ngưỡng thể trạng tiêu chuẩn</span>
                                )}
                              </div>
                            </div>

                            {/* Card 3: BMR */}
                            <div className="p-3.5 rounded-xl bg-[#0c101d] border border-zinc-800 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                  BMR (Nghỉ ngơi)
                                </span>
                                <Flame className="w-3.5 h-3.5 text-amber-400" />
                              </div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black text-amber-400">
                                  {latestBodyMetric.bmr.toLocaleString()}
                                </span>
                                <span className="text-[11px] text-zinc-500">kcal/ngày</span>
                              </div>
                              <div className="text-[10px] text-zinc-500 truncate">
                                Năng lượng duy trì sự sống
                              </div>
                            </div>

                            {/* Card 4: TDEE */}
                            <div className="p-3.5 rounded-xl bg-[#0c101d] border border-zinc-800 space-y-1.5">
                              <div className="flex items-center justify-between">
                                <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
                                  TDEE (Tiêu hao)
                                </span>
                                <Zap className="w-3.5 h-3.5 text-emerald-400" />
                              </div>
                              <div className="flex items-baseline gap-1.5">
                                <span className="text-2xl font-black text-emerald-400">
                                  {latestBodyMetric.tdee.toLocaleString()}
                                </span>
                                <span className="text-[11px] text-zinc-500">kcal/ngày</span>
                              </div>
                              <div className="text-[10px] text-zinc-500 truncate">
                                Tổng tiêu hao theo vận động
                              </div>
                            </div>
                          </div>

                          {/* Dòng chi tiết phụ: Chiều cao & Ngày đo */}
                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2.5 border-t border-zinc-800/80 text-xs text-zinc-400">
                            <div className="flex flex-wrap items-center gap-3">
                              <span>
                                Chiều cao:{" "}
                                <strong className="text-white">
                                  {latestBodyMetric.heightCm} cm
                                </strong>
                              </span>
                              {latestBodyMetric.bodyFatPercentage !== null && (
                                <>
                                  <span>•</span>
                                  <span>
                                    Tỷ lệ mỡ:{" "}
                                    <strong className="text-white">
                                      {latestBodyMetric.bodyFatPercentage}%
                                    </strong>
                                  </span>
                                </>
                              )}
                              {latestBodyMetric.muscleMassKg !== null && (
                                <>
                                  <span>•</span>
                                  <span>
                                    Khối lượng cơ:{" "}
                                    <strong className="text-white">
                                      {latestBodyMetric.muscleMassKg} kg
                                    </strong>
                                  </span>
                                </>
                              )}
                            </div>

                            {latestBodyMetric.recordedDate && (
                              <div className="flex items-center gap-1.5 text-[11px] text-zinc-500">
                                <Calendar className="w-3.5 h-3.5" />
                                <span>
                                  Lần đo gần nhất:{" "}
                                  <strong className="text-zinc-300">
                                    {latestBodyMetric.recordedDate}
                                  </strong>
                                  {latestBodyMetric.prevRecordedDate && (
                                    <span className="ml-1 text-zinc-500">
                                      (So với ngày {latestBodyMetric.prevRecordedDate})
                                    </span>
                                  )}
                                </span>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/20 via-[#0c101d] to-[#070b13] border border-emerald-500/20 flex flex-col sm:flex-row items-center justify-between gap-3 text-center sm:text-left">
                          <div className="space-y-1">
                            <p className="text-xs font-bold text-white flex items-center justify-center sm:justify-start gap-1.5">
                              <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                              Chưa có lịch sử lưu chỉ số thể lực
                            </p>
                            <p className="text-[11px] text-zinc-400">
                              Đo và lưu các chỉ số BMI, BMR, TDEE để hệ thống theo dõi tiến trình thay đổi vóc dáng cho bạn.
                            </p>
                          </div>
                          <Link
                            href="/tinh-chi-so"
                            className="px-3.5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs shrink-0 transition shadow-md shadow-emerald-500/20"
                          >
                            Tính toán ngay
                          </Link>
                        </div>
                      )}

                      {/* Các ô chỉnh sửa chiều cao, cân nặng và mục tiêu */}
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
                        {/* Height */}
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                            Chiều cao (cm)
                          </label>
                          <input
                            type="number"
                            step="any"
                            min={50}
                            max={250}
                            required
                            value={personalInfo.height}
                            onChange={(e) =>
                              setPersonalInfo({
                                ...personalInfo,
                                height: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                          />
                        </div>

                        {/* Weight */}
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                            Cân nặng hiện tại (kg)
                          </label>
                          <input
                            type="number"
                            step="any"
                            min={20}
                            max={300}
                            required
                            value={personalInfo.weight}
                            onChange={(e) =>
                              setPersonalInfo({
                                ...personalInfo,
                                weight: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                          />
                        </div>

                        {/* Goal */}
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                            Mục tiêu luyện tập
                          </label>
                          <select
                            value={personalInfo.fitnessGoal}
                            onChange={(e) =>
                              setPersonalInfo({
                                ...personalInfo,
                                fitnessGoal: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                          >
                            <option value="Tăng cơ giảm mỡ">
                              Tăng cơ giảm mỡ
                            </option>
                            <option value="Giảm cân cấp tốc">
                              Giảm cân cấp tốc
                            </option>
                            <option value="Tăng cân tăng cơ">
                              Tăng cân tăng cơ
                            </option>
                            <option value="Duy trì vóc dáng">
                              Duy trì vóc dáng
                            </option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {userRole === "pt" && (
                  <>
                    <div className="border-t border-zinc-800/80 my-4" />
                    <div className="space-y-3">
                      <h4 className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                        <Award className="w-4 h-4" />
                        Chuyên môn & Bằng cấp Huấn luyện viên
                      </h4>
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                            Lĩnh vực chuyên môn
                          </label>
                          <input
                            type="text"
                            required
                            value={personalInfo.specialization}
                            onChange={(e) =>
                              setPersonalInfo({
                                ...personalInfo,
                                specialization: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                            Chứng chỉ chuyên ngành
                          </label>
                          <input
                            type="text"
                            required
                            value={personalInfo.certificates}
                            onChange={(e) =>
                              setPersonalInfo({
                                ...personalInfo,
                                certificates: e.target.value,
                              })
                            }
                            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                          />
                        </div>

                        <div className="space-y-1.5">
                          <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                            Giới thiệu ngắn (Bio)
                          </label>
                          <textarea
                            value={personalInfo.bio}
                            onChange={(e) =>
                              setPersonalInfo({
                                ...personalInfo,
                                bio: e.target.value,
                              })
                            }
                            rows={3}
                            className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors resize-none"
                          />
                        </div>
                      </div>
                    </div>
                  </>
                )}

                {/* Actions */}
                <div className="flex justify-end gap-3 pt-4 border-t border-zinc-800/40">
                  <button
                    type="button"
                    onClick={() => triggerToast("Hành động bị hủy bỏ")}
                    className="px-4 py-2.5 border border-zinc-800 hover:bg-zinc-800/30 text-zinc-300 font-bold text-xs rounded-xl transition-colors"
                  >
                    Hủy Bỏ
                  </button>
                  <button
                    type="submit"
                    disabled={isSavingProfile}
                    className="min-w-[130px] h-[38px] px-6 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-75 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 hover:shadow-emerald-500/30 transition-all flex items-center justify-center gap-2 cursor-pointer"
                  >
                    {isSavingProfile ? (
                      <>
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        <span>Đang lưu...</span>
                      </>
                    ) : (
                      "Lưu Thay Đổi"
                    )}
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* TAB 2: SECURITY & AUTH */}
          {activeTab === "security" && (
            <div className="space-y-6">
              <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-6 space-y-5 shadow-md">
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    🔒 Thay Đổi Mật Khẩu
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Cập nhật định kỳ mật khẩu để nâng cao tính bảo mật
                  </p>
                </div>

                <form onSubmit={handleSavePassword} className="space-y-4">
                  {passwordError && (
                    <div className="p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-xs font-semibold flex items-center gap-2">
                      <span>⚠️</span>
                      <span>{passwordError}</span>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Mật khẩu hiện tại
                    </label>
                    <div className="relative">
                      <input
                        type={showCurrentPassword ? "text" : "password"}
                        required
                        value={currentPassword}
                        onChange={(e) => setCurrentPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-4 pr-11 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 focus:outline-none cursor-pointer p-0.5"
                        title={showCurrentPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      >
                        {showCurrentPassword ? (
                          <EyeOff className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Mật khẩu mới
                    </label>
                    <div className="relative">
                      <input
                        type={showNewPassword ? "text" : "password"}
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-4 pr-11 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 focus:outline-none cursor-pointer p-0.5"
                        title={showNewPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      >
                        {showNewPassword ? (
                          <EyeOff className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    {newPassword && (
                      <div className="space-y-1 pt-1.5">
                        <div className="flex justify-between items-center text-[10px] font-bold">
                          <span className="text-zinc-550">
                            Độ mạnh mật khẩu:
                          </span>
                          <span
                            className={
                              passwordStrength.percent === 25
                                ? "text-red-400"
                                : passwordStrength.percent === 65
                                  ? "text-yellow-400"
                                  : "text-emerald-400"
                            }
                          >
                            {passwordStrength.text}
                          </span>
                        </div>
                        <div className="h-1.5 w-full bg-zinc-800 rounded-full overflow-hidden">
                          <div
                            className={`h-full transition-all duration-300 ${passwordStrength.color}`}
                            style={{ width: `${passwordStrength.percent}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[10px] font-bold text-zinc-400 uppercase tracking-widest">
                      Xác nhận mật khẩu mới
                    </label>
                    <div className="relative">
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-4 pr-11 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none transition-colors"
                      />
                      <button
                        type="button"
                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300 focus:outline-none cursor-pointer p-0.5"
                        title={showConfirmPassword ? "Ẩn mật khẩu" : "Hiện mật khẩu"}
                      >
                        {showConfirmPassword ? (
                          <EyeOff className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex justify-end pt-3 border-t border-zinc-800/40">
                    <button
                      type="submit"
                      disabled={isChangingPassword}
                      className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-700 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      {isChangingPassword && (
                        <span className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                      )}
                      <span>{isChangingPassword ? "Đang cập nhật..." : "Cập Nhật Mật Khẩu"}</span>
                    </button>
                  </div>
                </form>
              </div>

              <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-6 space-y-6 shadow-md">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                        Xác thực 2 lớp (2FA)
                      </h3>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[8px] font-extrabold tracking-wider uppercase border ${
                          isTwoFactorEnabled
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                            : "bg-zinc-800 border-zinc-700 text-zinc-400"
                        }`}
                      >
                        {isTwoFactorEnabled ? "Đang Bật" : "Đang Tắt"}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 mt-1">
                      Bảo vệ tối đa tài khoản của bạn thông qua mã OTP
                      Authenticator App.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isTwoFactorEnabled}
                      onChange={(e) => handleToggle2FA(e.target.checked)}
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
                  </label>
                </div>

                <div className="border-t border-zinc-800/80" />

                <div className="space-y-4">
                  <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">
                    Liên Kết Tài Khoản Mạng Xã Hội
                  </h4>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between p-3 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl">
                      <div className="flex items-center gap-3">
                        <svg className="w-4 h-4" viewBox="0 0 24 24">
                          <path
                            fill="#EA4335"
                            d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582l3.51-3.51C17.745 1.058 14.974 0 12 0 7.354 0 3.307 2.69 1.266 6.609l4 3.156z"
                          />
                          <path
                            fill="#FBBC05"
                            d="M16.04 15.343c1.15-.99 1.87-2.483 1.87-4.434 0-.485-.05-1.002-.146-1.465H12v3.381h3.354a2.9 2.9 0 0 1-1.258 1.963l3.944 3.093c2.302-2.123 3.633-5.253 3.633-8.868 0-.825-.075-1.634-.208-2.424H12v2.424h5.683a4.896 4.896 0 0 1-2.122 3.204l3.944 3.093a7.896 7.896 0 0 0 2.535-5.322l-4-3.156z"
                            transform="scale(-1, 1) translate(-24, 0)"
                          />
                          <path
                            fill="#4285F4"
                            d="M23.792 12.273c0-.825-.075-1.634-.208-2.424H12v4.624h6.617a5.674 5.674 0 0 1-2.454 3.738v3.093h3.944c2.302-2.123 3.685-5.253 3.685-9.031z"
                          />
                          <path
                            fill="#34A853"
                            d="M12 24c3.24 0 5.958-1.077 7.944-2.923l-3.944-3.093c-1.096.734-2.502 1.182-4 1.182-3.085 0-5.702-2.086-6.633-4.909l-4 3.156A11.968 11.968 0 0 0 12 24z"
                          />
                        </svg>
                        <div className="text-left">
                          <p className="text-xs font-bold text-white">
                            Google Account
                          </p>
                          <p className="text-[10px] text-zinc-500">
                            Đã liên kết với {personalInfo.email}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsGoogleLinked(!isGoogleLinked);
                          triggerToast(
                            isGoogleLinked
                              ? "Đã hủy liên kết Google."
                              : "Đã liên kết Google.",
                          );
                        }}
                        className={`px-3 py-1.5 text-[10px] font-bold rounded-lg border transition-colors ${
                          isGoogleLinked
                            ? "border-zinc-800 hover:bg-red-500/10 text-red-400 hover:border-red-500/20"
                            : "border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        {isGoogleLinked ? "Hủy liên kết" : "Liên kết ngay"}
                      </button>
                    </div>

                    <div className="flex items-center justify-between p-3 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl">
                      <div className="flex items-center gap-3">
                        <svg className="w-4 h-4 fill-white" viewBox="0 0 24 24">
                          <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 4.17c.66-.81 1.11-1.93.99-3.06-.96.04-2.13.64-2.82 1.45-.6.7-1.13 1.84-.99 2.94.99.08 2.16-.52 2.82-1.33z" />
                        </svg>
                        <div className="text-left">
                          <p className="text-xs font-bold text-white">
                            Apple ID
                          </p>
                          <p className="text-[10px] text-zinc-550">
                            {isAppleLinked ? "Đã liên kết" : "Chưa liên kết"}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setIsAppleLinked(!isAppleLinked);
                          triggerToast(
                            isAppleLinked
                              ? "Đã hủy liên kết Apple ID."
                              : "Đã liên kết Apple ID.",
                          );
                        }}
                        className={`px-3 py-1.5 text-[10px] font-bold rounded-lg border transition-colors ${
                          isAppleLinked
                            ? "border-zinc-800 hover:bg-red-500/10 text-red-400 hover:border-red-500/20"
                            : "border-emerald-500/20 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400"
                        }`}
                      >
                        {isAppleLinked ? "Hủy liên kết" : "Liên kết ngay"}
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-6 space-y-4 shadow-md overflow-hidden">
                <div>
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                    Lịch Sử Đăng Nhập & Thiết Bị
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Các phiên đăng nhập đang hoạt động sử dụng tài khoản của bạn
                  </p>
                </div>

                <div className="overflow-x-auto w-full border border-zinc-800/80 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800/80 bg-slate-900/30">
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Thiết bị / Trình duyệt
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Địa chỉ IP
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Vị trí
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Hoạt động cuối
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">
                          Hành động
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-850">
                      {sessions.map((s) => (
                        <tr
                          key={s.id}
                          className="hover:bg-slate-900/20 transition-colors"
                        >
                          <td className="p-4 font-semibold text-white flex items-center gap-2">
                            {s.icon}
                            {s.device}
                            {s.isCurrent && (
                              <span className="px-1.5 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[8px] font-black rounded uppercase">
                                Hiện tại
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-zinc-350">{s.ip}</td>
                          <td className="p-4 text-zinc-350">{s.location}</td>
                          <td className="p-4 text-zinc-400">{s.lastActive}</td>
                          <td className="p-4 text-right">
                            {s.isCurrent ? (
                              <span className="text-zinc-500 text-[10px] font-semibold italic">
                                Không thể xóa
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => handleRemoteLogout(s.id)}
                                className="p-1.5 hover:bg-red-500/15 text-zinc-400 hover:text-red-400 rounded-lg transition-all"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: NOTIFICATIONS */}
          {activeTab === "notifications" && (
            <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-6 space-y-6 shadow-md">
              <div>
                <h3 className="text-lg font-extrabold text-white">
                  🔔 Cài Đặt Nhận Thông Báo
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Cấu hình các kênh thông báo đẩy (Push/SMS) về điện thoại của
                  bạn
                </p>
              </div>

              <div className="space-y-3.5">
                <div className="flex items-center justify-between p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl">
                  <div className="text-left space-y-0.5">
                    <p className="text-xs font-bold text-white">
                      Thông báo nhắc lịch tập trước 2 tiếng
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Hệ thống gửi tin nhắn nhắc lịch tập hoặc lịch hẹn PT của
                      bạn.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={notifications.workoutReminder}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          workoutReminder: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl">
                  <div className="text-left space-y-0.5">
                    <p className="text-xs font-bold text-white">
                      Cảnh báo gia hạn / hết hạn gói tập
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Nhận thông báo khi gói thẻ thành viên sắp hết thời gian sử
                      dụng.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={notifications.renewalAlert}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          renewalAlert: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl">
                  <div className="text-left space-y-0.5">
                    <p className="text-xs font-bold text-white">
                      Báo cáo doanh thu & hoa hồng hàng tháng
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Bản tóm tắt lương và hoa hồng PT cá nhân (Chỉ dành cho
                      Admin / HLV).
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={notifications.billingReport}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          billingReport: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl">
                  <div className="text-left space-y-0.5">
                    <p className="text-xs font-bold text-white">
                      Thông báo bài viết blog mới được phê duyệt
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Nhận cảnh báo khi các bài viết kiến thức hoặc dinh dưỡng
                      được đăng tải.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={notifications.blogApproval}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          blogApproval: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl">
                  <div className="text-left space-y-0.5">
                    <p className="text-xs font-bold text-white">
                      Tin nhắn trực tiếp từ học viên / PT
                    </p>
                    <p className="text-[10px] text-zinc-500">
                      Thông báo đẩy khi có tin nhắn trò chuyện mới trên hệ
                      thống.
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={notifications.directMessages}
                      onChange={(e) =>
                        setNotifications({
                          ...notifications,
                          directMessages: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
                  </label>
                </div>
              </div>

              <div className="flex justify-end pt-4 border-t border-zinc-800/40">
                <button
                  type="button"
                  onClick={() => triggerToast("Đã cập nhật cài đặt thông báo!")}
                  className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all"
                >
                  Lưu Tùy Chọn
                </button>
              </div>
            </div>
          )}

          {/* TAB 4: MEMBERSHIP & BILLING (MEMBER ONLY) */}
          {userRole === "member" && activeTab === "membership" && (
            <div className="space-y-6">
              <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-6 space-y-5 shadow-md">
                <div>
                  <h3 className="text-lg font-extrabold text-white">
                    💳 Thẻ Thành Viên Điện Tử
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Dùng mã QR hoặc chip NFC trên thẻ điện tử để check-in tại
                    quầy lễ tân
                  </p>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-around gap-6 py-4">
                  <div className="w-80 h-48 rounded-2xl bg-gradient-to-br from-zinc-900 via-slate-800 to-[#0c2417] p-5 relative border border-emerald-500/20 shadow-2xl flex flex-col justify-between overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
                    <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:12px_12px]" />
                    <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 group-hover:left-full transition-all duration-1000 ease-out" />

                    <div className="flex justify-between items-start">
                      <div className="text-left">
                        <p className="text-[10px] font-black tracking-widest text-emerald-400 uppercase">
                          OMNIGYM
                        </p>
                        <p className="text-[7px] text-zinc-500 uppercase tracking-widest mt-0.5">
                          HỆ THỐNG PHÒNG TẬP CAO CẤP
                        </p>
                      </div>
                      <div className="w-7 h-7 bg-emerald-500/10 rounded-lg flex items-center justify-center border border-emerald-500/20">
                        <QrCode className="w-4 h-4 text-emerald-400" />
                      </div>
                    </div>

                    <div className="flex items-center justify-between my-2">
                      <div className="space-y-0.5 text-left">
                        <p className="text-[8px] text-zinc-500 font-bold uppercase tracking-widest">
                          Mã số thẻ
                        </p>
                        <p className="text-sm font-black tracking-widest text-zinc-200">
                          OG-2026-8812
                        </p>
                      </div>
                      <div className="text-emerald-500 animate-pulse text-xs flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                        <span className="text-[7px] font-bold uppercase tracking-widest">
                          NFC Active
                        </span>
                      </div>
                    </div>

                    <div className="flex justify-between items-end border-t border-zinc-800/80 pt-2.5">
                      <div className="text-left">
                        <p className="text-[7px] text-zinc-500 uppercase tracking-widest">
                          Chủ thẻ
                        </p>
                        <p className="text-xs font-bold text-white uppercase">
                          {personalInfo.fullName}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-[7px] text-zinc-500 uppercase tracking-widest">
                          Ngày hết hạn
                        </p>
                        <p className="text-[10px] font-black text-emerald-400">
                          07/10/2026
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="text-center space-y-3">
                    <div className="w-32 h-32 bg-white p-3 rounded-2xl shadow-xl flex items-center justify-center mx-auto border-4 border-zinc-800">
                      <svg
                        className="w-full h-full text-slate-900"
                        viewBox="0 0 100 100"
                      >
                        <path
                          fill="currentColor"
                          d="M10 10h30v30H10zm5 5v20h20V15zm45-5h30v30H60zm5 5v20h20V15zM10 60h30v30H10zm5 5v20h20V65zm50 0h10v10H60zm10 10h10v10H70zm10-10h10v10H80zm0 20h10v10H80zm-10 0h10v10H70zm-10-10h10v10H60zm20-20h10v10H80zm-10 0h10v10H70zm-10 0h10v10H60z"
                        />
                      </svg>
                    </div>
                    <div>
                      <p className="text-xs font-bold text-white">
                        QR Code Check-in
                      </p>
                      <p className="text-[10px] text-zinc-400 mt-0.5">
                        Tự động đổi mã sau mỗi 60 giây
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-6 space-y-4 shadow-md overflow-hidden">
                <div>
                  <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
                    Lịch Sử Mua Gói & Gia Hạn
                  </h3>
                  <p className="text-xs text-zinc-400 mt-1">
                    Lịch sử thanh toán dịch vụ phòng tập và huấn luyện viên cá
                    nhân
                  </p>
                </div>

                <div className="overflow-x-auto w-full border border-zinc-800/80 rounded-xl">
                  <table className="w-full text-left border-collapse text-xs">
                    <thead>
                      <tr className="border-b border-zinc-800/80 bg-slate-900/30">
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Mã đơn hàng
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Gói dịch vụ
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Ngày thanh toán
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Số tiền
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">
                          Trạng thái
                        </th>
                        <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">
                          Tải về
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-zinc-850">
                      <tr className="hover:bg-slate-900/20 transition-colors">
                        <td className="p-4 font-bold text-emerald-400">
                          #OG-98214
                        </td>
                        <td className="p-4 font-semibold text-white">
                          Gói Platinum Hội Viên 1 Năm
                        </td>
                        <td className="p-4 text-zinc-350">12/01/2025</td>
                        <td className="p-4 text-zinc-200 font-extrabold">
                          9,600,000 đ
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-black rounded-md uppercase">
                            Thành công
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              triggerToast("Đang tải hóa đơn PDF...")
                            }
                            className="p-1.5 hover:bg-emerald-500/15 text-zinc-500 hover:text-emerald-400 rounded-lg transition-all"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                      <tr className="hover:bg-slate-900/20 transition-colors">
                        <td className="p-4 font-bold text-emerald-400">
                          #OG-81722
                        </td>
                        <td className="p-4 font-semibold text-white">
                          Giáo án PT 1:1 Kèm Riêng (24 Buổi)
                        </td>
                        <td className="p-4 text-zinc-350">05/11/2024</td>
                        <td className="p-4 text-zinc-200 font-extrabold">
                          12,000,000 đ
                        </td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-black rounded-md uppercase">
                            Thành công
                          </span>
                        </td>
                        <td className="p-4 text-right">
                          <button
                            type="button"
                            onClick={() =>
                              triggerToast("Đang tải hóa đơn PDF...")
                            }
                            className="p-1.5 hover:bg-emerald-500/15 text-zinc-500 hover:text-emerald-400 rounded-lg transition-all"
                          >
                            <Download className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* 3. INTERACTIVE MODALS */}

      {/* MODAL 1: ĐỔI ẢNH ĐẠI DIỆN */}
      {showAvatarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl w-full max-w-[480px] overflow-hidden shadow-2xl animate-scale-up text-left">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-wider">
                Cập Nhật Ảnh Đại Diện
              </h3>
              <button
                type="button"
                onClick={() => setShowAvatarModal(false)}
                className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="border-2 border-dashed border-zinc-800 hover:border-emerald-500/50 rounded-2xl p-6 bg-[#0c101d] text-center space-y-2 cursor-pointer transition-colors relative group">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) {
                      const reader = new FileReader();
                      reader.onload = (event) => {
                        setSelectedAvatarFile(event.target?.result as string);
                      };
                      reader.readAsDataURL(file);
                    }
                  }}
                  className="absolute inset-0 opacity-0 cursor-pointer"
                />
                <div className="w-12 h-12 bg-zinc-900/60 rounded-full flex items-center justify-center mx-auto text-zinc-455 group-hover:text-emerald-400 transition-colors">
                  <Camera className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-xs font-bold text-white">
                    Nhấp để tải ảnh lên
                  </p>
                  <p className="text-[10px] text-zinc-500 mt-1">
                    Hỗ trợ PNG, JPG hoặc WEBP. Dung lượng tối đa 5MB
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex justify-center">
                  <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-emerald-500/30 bg-slate-800 flex items-center justify-center relative">
                    <img
                      src={
                        selectedAvatarFile === "/avatar-placeholder.png"
                          ? activeAvatar
                          : selectedAvatarFile
                      }
                      alt="Crop Preview"
                      className="w-full h-full object-cover"
                      style={{ transform: `scale(${1 + avatarZoom / 100})` }}
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <div className="flex justify-between items-center text-[10px] font-bold text-zinc-550">
                    <span>Phóng to / Thu nhỏ:</span>
                    <span>{avatarZoom}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="100"
                    value={avatarZoom}
                    onChange={(e) => setAvatarZoom(Number(e.target.value))}
                    className="w-full h-1 bg-zinc-800 rounded-lg appearance-none cursor-pointer accent-emerald-500"
                  />
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-900/40 border-t border-zinc-850 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setShowAvatarModal(false)}
                className="px-4 py-2 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl transition-colors"
              >
                Hủy
              </button>
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={handleSaveAvatar}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 disabled:opacity-50 disabled:cursor-not-allowed text-white font-bold text-xs rounded-xl transition-all"
              >
                {isUploadingAvatar ? "Đang lưu ảnh..." : "Lưu Ảnh"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: XÁC THỰC 2 BƯỚC (2FA SETUP) */}
      {showTwoFactorModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl w-full max-w-[480px] overflow-hidden shadow-2xl animate-scale-up text-left">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-wider flex items-center gap-2">
                <QrCode className="w-5 h-5 text-emerald-400" />
                Cấu Hình Xác Thực 2FA
              </h3>
              <button
                type="button"
                onClick={() => setShowTwoFactorModal(false)}
                className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 hover:text-white transition-colors"
              >
                <X className="w-4.5 h-4.5" />
              </button>
            </div>

            <form onSubmit={handleConfirm2FA}>
              <div className="p-6 space-y-5">
                <div className="space-y-1">
                  <p className="text-xs font-bold text-white">
                    Bước 1: Quét mã QR
                  </p>
                  <p className="text-[10px] text-zinc-450 leading-relaxed">
                    Sử dụng ứng dụng Google Authenticator hoặc Microsoft
                    Authenticator trên điện thoại để quét mã QR dưới đây:
                  </p>
                </div>

                <div className="flex justify-center py-2">
                  <div className="w-36 h-36 bg-white p-3.5 rounded-2xl shadow-xl flex items-center justify-center border-4 border-zinc-800">
                    <svg
                      className="w-full h-full text-slate-900"
                      viewBox="0 0 100 100"
                    >
                      <path
                        fill="currentColor"
                        d="M10 10h30v30H10zm5 5v20h20V15zm45-5h30v30H60zm5 5v20h20V15zM10 60h30v30H10zm5 5v20h20V65zm50 0h10v10H60zm10 10h10v10H70zm10-10h10v10H80zm0 20h10v10H80zm-10 0h10v10H70zm-10-10h10v10H60zm20-20h10v10H80zm-10 0h10v10H70zm-10 0h10v10H60z"
                      />
                      <circle cx="50" cy="50" r="8" fill="#10b981" />
                    </svg>
                  </div>
                </div>

                <div className="space-y-1">
                  <p className="text-[10px] text-zinc-550 font-bold text-center">
                    Hoặc tự nhập mã thủ công:{" "}
                    <code className="text-emerald-400 font-extrabold uppercase select-all tracking-wider">
                      OG26 OMNI GYM CTH
                    </code>
                  </p>
                </div>

                <div className="border-t border-zinc-800/80 my-3" />

                <div className="space-y-3.5">
                  <div className="space-y-1">
                    <p className="text-xs font-bold text-white">
                      Bước 2: Nhập mã xác thực 6 chữ số
                    </p>
                    <p className="text-[10px] text-zinc-450 leading-relaxed">
                      Nhập mã 6 chữ số do ứng dụng Authenticator của bạn tạo ra
                      để kích hoạt:
                    </p>
                  </div>

                  <div className="flex justify-between gap-2 py-2">
                    {otp2fa.map((data, index) => (
                      <input
                        key={index}
                        type="text"
                        maxLength={1}
                        value={data}
                        onChange={(e) => handleOtp2faChange(e.target, index)}
                        onFocus={(e) => e.target.select()}
                        className="w-11 h-12 text-center bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-lg font-bold text-white focus:outline-none transition-colors"
                      />
                    ))}
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-900/40 border-t border-zinc-850 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowTwoFactorModal(false)}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl transition-all"
                >
                  Xác Nhận & Kích Hoạt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
