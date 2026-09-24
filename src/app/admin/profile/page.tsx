"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import {
  User,
  Phone,
  Mail,
  Shield,
  Camera,
  KeyRound,
  IdCard,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Lock,
  Eye,
  EyeOff,
  Building2,
} from "lucide-react";

interface StaffProfileData {
  id: string;
  email: string;
  phone: string;
  fullName: string;
  avatarUrl?: string;
  role: string;
  status: string;
  staffCode?: string;
  managerCode?: string;
  createdAt?: string;
}

export default function StaffAdminProfilePage() {
  const { getAccessToken, user, updateUser } = useAuth();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"info" | "security">("info");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Profile Form state
  const [profile, setProfile] = useState<StaffProfileData>({
    id: "",
    email: "",
    phone: "",
    fullName: "",
    avatarUrl: "",
    role: "STAFF",
    status: "ACTIVE",
    staffCode: "",
    managerCode: "",
  });

  // Saved Profile info displayed on banner
  const [savedProfile, setSavedProfile] = useState<{ fullName: string; phone: string }>({ fullName: "", phone: "" });

  // Avatar Modal State
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [selectedAvatarPreview, setSelectedAvatarPreview] = useState<string>("");

  // Change Password State
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [passwordSuccess, setPasswordSuccess] = useState("");

  // Fetch current user profile
  useEffect(() => {
    async function fetchProfileData() {
      setIsLoading(true);
      setErrorMessage("");
      try {
        const token = getAccessToken();
        if (!token) {
          setIsLoading(false);
          return;
        }

        const res = await fetch("/api/auth/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        if (res.ok) {
          const data = await res.json();
          if (data.profile) {
            const p = data.profile;
            const fetchedFullName = p.fullName || "";
            const fetchedPhone = p.phone || "";
            setSavedProfile({ fullName: fetchedFullName, phone: fetchedPhone });
            setProfile({
              id: p.id || "",
              email: p.email || "",
              phone: fetchedPhone,
              fullName: fetchedFullName,
              avatarUrl: p.avatarUrl || "",
              role: p.role || user?.role || "STAFF",
              status: p.status || "ACTIVE",
              staffCode: p.staffCode || "",
              managerCode: p.managerCode || "",
              createdAt: p.createdAt || "",
            });
            if (p.avatarUrl) {
              setSelectedAvatarPreview(p.avatarUrl);
            }
          }
        } else {
          setErrorMessage("Không thể tải thông tin hồ sơ nhân viên.");
        }
      } catch (err: unknown) {
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Lỗi kết nối khi tải dữ liệu hồ sơ."
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchProfileData();
  }, [getAccessToken, user?.role]);

  // Handle Save Personal Info
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);

    try {
      const token = getAccessToken();
      const res = await fetch("/api/auth/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          fullName: profile.fullName.trim(),
          phone: profile.phone.trim(),
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message ||
            data.error ||
            "Cập nhật hồ sơ thất bại. Vui lòng kiểm tra lại.";
        setErrorMessage(msg);
        toast.error("Cập nhật thất bại", msg);
        return;
      }

      setSuccessMessage("Đã cập nhật thông tin hồ sơ nhân viên thành công!");
      toast.success("Thành công", "Thông tin hồ sơ nhân viên đã được cập nhật.");
      setSavedProfile({ fullName: profile.fullName.trim(), phone: profile.phone.trim() });
      updateUser({ fullName: profile.fullName.trim(), phone: profile.phone.trim() });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Lỗi kết nối khi gửi yêu cầu cập nhật hồ sơ.";
      setErrorMessage(msg);
      toast.error("Lỗi", msg);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Avatar File Selection
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Định dạng ảnh không hợp lệ. Vui lòng chọn tệp JPG, PNG hoặc WEBP.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("Dung lượng tệp vượt quá 5 MB cho phép.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setSelectedAvatarPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  // Upload Avatar
  const handleSaveAvatar = async () => {
    if (!selectedAvatarPreview || selectedAvatarPreview === profile.avatarUrl) {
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
          avatar: selectedAvatarPreview,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message ||
            data.error ||
            "Tải ảnh đại diện lên thất bại. Vui lòng thử lại.";
        alert(msg);
        return;
      }

      const newUrl = data.avatarUrl || selectedAvatarPreview;
      setProfile((prev) => ({ ...prev, avatarUrl: newUrl }));
      updateUser({ avatarUrl: newUrl });
      setShowAvatarModal(false);
      toast.success("Thành công", "Ảnh đại diện nhân viên đã được cập nhật!");
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : "Lỗi kết nối khi tải ảnh đại diện lên máy chủ."
      );
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  // Handle Change Password
  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");
    setPasswordSuccess("");

    if (newPassword.length < 8) {
      setPasswordError("Mật khẩu mới phải có độ dài tối thiểu từ 8 ký tự.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError("Mật khẩu xác nhận không khớp với mật khẩu mới.");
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
          currentPassword,
          newPassword,
        }),
      });

      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        const msg = Array.isArray(data.message)
          ? data.message.join(", ")
          : data.message ||
            data.error ||
            "Đổi mật khẩu thất bại. Vui lòng kiểm tra lại mật khẩu hiện tại.";
        setPasswordError(msg);
        return;
      }

      setPasswordSuccess("Đổi mật khẩu tài khoản thành công!");
      toast.success("Thành công", "Mật khẩu đã được thay đổi an toàn.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : "Lỗi kết nối khi gửi yêu cầu đổi mật khẩu."
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const isStaffRole =
    profile.role === "STAFF" || user?.role === "STAFF" || user?.roles?.includes("STAFF");
  const isManagerRole =
    profile.role === "MANAGER" || user?.role === "MANAGER" || user?.roles?.includes("MANAGER");
  const roleDisplay = isStaffRole
    ? "Nhân Viên Lễ Tân"
    : isManagerRole
    ? "Quản Lý Cơ Sở"
    : "Quản Trị Viên (Admin)";

  const codeDisplay = profile.staffCode || profile.managerCode || "NV-2026-CHINH";

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-zinc-400">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-3" />
        <p className="text-xs font-semibold uppercase tracking-wider">
          Đang tải thông tin hồ sơ nhân viên...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 relative overflow-hidden shadow-xl">
        <div className="absolute top-0 right-0 w-96 h-full bg-gradient-to-l from-emerald-500/10 to-transparent pointer-events-none" />

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 relative z-10">
          {/* Avatar with Camera Button */}
          <div className="relative group shrink-0">
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl overflow-hidden border-2 border-emerald-500/40 bg-zinc-900 shadow-xl flex items-center justify-center">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-emerald-400 bg-emerald-950/40 text-2xl font-black">
                  {(savedProfile.fullName || profile.fullName)
                    ? (savedProfile.fullName || profile.fullName)
                        .split(" ")
                        .filter(Boolean)
                        .slice(-2)
                        .map((w) => w[0])
                        .join("")
                        .toUpperCase()
                    : "ST"}
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => setShowAvatarModal(true)}
              className="absolute inset-0 bg-black/60 rounded-2xl flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 cursor-pointer text-white"
              title="Cập nhật ảnh đại diện"
            >
              <Camera className="w-6 h-6" />
            </button>
          </div>

          {/* Details */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {savedProfile.fullName || profile.fullName || "Nhân viên OmniGym"}
              </h1>
              <span className="inline-flex items-center px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-extrabold uppercase tracking-widest rounded-full w-fit mx-auto sm:mx-0">
                {roleDisplay}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5 text-zinc-300">
                <IdCard className="w-4 h-4 text-emerald-400" />
                Mã NV: <span className="font-bold text-white">{codeDisplay}</span>
              </span>
              <span className="flex items-center gap-1.5 text-zinc-300">
                <Mail className="w-4 h-4 text-zinc-400" />
                {profile.email}
              </span>
              <span className="flex items-center gap-1.5 text-zinc-300">
                <Phone className="w-4 h-4 text-zinc-400" />
                {savedProfile.phone || profile.phone || "Chưa cập nhật SĐT"}
              </span>
              <span className="flex items-center gap-1.5 text-zinc-400">
                <Building2 className="w-4 h-4 text-zinc-400" />
                OmniGym Fitness Center
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. Navigation Tabs */}
      <div className="flex items-center gap-2 border-b border-zinc-800 pb-2">
        <button
          onClick={() => setActiveTab("info")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "info"
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800/40"
          }`}
        >
          <User className="w-4 h-4" />
          Thông Tin Nhân Viên
        </button>

        <button
          onClick={() => setActiveTab("security")}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
            activeTab === "security"
              ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30"
              : "text-zinc-400 hover:text-white hover:bg-zinc-800/40"
          }`}
        >
          <Shield className="w-4 h-4" />
          Bảo Mật & Mật Khẩu
        </button>
      </div>

      {/* 3. Tab Contents */}
      {activeTab === "info" && (
        <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="mb-6">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <User className="w-5 h-5 text-emerald-400" />
              Cập Nhật Thông Tin Cá Nhân
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Quản lý và điều chỉnh thông tin liên lạc phục vụ công tác tại quầy và ca trực.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {/* Họ và tên */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Họ và tên nhân viên *
                </label>
                <div className="relative">
                  <User className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    required
                    maxLength={100}
                    value={profile.fullName}
                    onChange={(e) => {
                      const val = e.target.value;
                      setProfile((prev) => ({ ...prev, fullName: val }));
                    }}
                    placeholder="Nhập họ và tên đầy đủ"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#0f172a] border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
              </div>

              {/* Số điện thoại */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Số điện thoại liên lạc *
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="tel"
                    required
                    value={profile.phone}
                    onChange={(e) => {
                      const val = e.target.value;
                      setProfile((prev) => ({ ...prev, phone: val }));
                    }}
                    placeholder="0912345678"
                    className="w-full pl-10 pr-4 py-2.5 bg-[#0f172a] border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                  />
                </div>
                <p className="text-[10px] text-zinc-500">
                  Số điện thoại là duy nhất và dùng để xác thực liên hệ ca trực.
                </p>
              </div>

              {/* Email (Read-only) */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Email đăng nhập (Cố định)</span>
                  <span className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-bold tracking-wider rounded-md uppercase">
                    Đã xác thực
                  </span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-zinc-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="email"
                    disabled
                    value={profile.email}
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/60 border border-zinc-800/80 rounded-xl text-xs text-zinc-400 cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Mã Nhân Viên (Read-only) */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                  Mã định danh nội bộ
                </label>
                <div className="relative">
                  <IdCard className="w-4 h-4 text-zinc-600 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    disabled
                    value={codeDisplay}
                    className="w-full pl-10 pr-4 py-2.5 bg-zinc-900/60 border border-zinc-800/80 rounded-xl text-xs text-emerald-400/90 font-mono font-bold cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-800/80 flex justify-end">
              <button
                type="submit"
                disabled={isSaving}
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer transition-all disabled:opacity-50"
              >
                {isSaving ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang lưu thay đổi...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Lưu Thông Tin Hồ Sơ
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === "security" && (
        <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 sm:p-8 shadow-xl">
          <div className="mb-6">
            <h2 className="text-base font-extrabold text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-emerald-400" />
              Đổi Mật Khẩu Tài Khoản
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Định kỳ thay đổi mật khẩu giúp bảo vệ tài khoản nhân viên và dữ liệu hệ thống phòng gym.
            </p>
          </div>

          {passwordError && (
            <div className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className="mb-6 p-4 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {passwordSuccess}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-5 max-w-lg">
            {/* Mật khẩu hiện tại */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                Mật khẩu hiện tại *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Nhập mật khẩu đang dùng"
                  className="w-full pl-10 pr-10 py-2.5 bg-[#0f172a] border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrentPassword(!showCurrentPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                >
                  {showCurrentPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Mật khẩu mới */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                Mật khẩu mới *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="Tối thiểu 8 ký tự"
                  className="w-full pl-10 pr-10 py-2.5 bg-[#0f172a] border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                >
                  {showNewPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            {/* Xác nhận mật khẩu mới */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
                Xác nhận mật khẩu mới *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Nhập lại mật khẩu mới"
                  className="w-full pl-10 pr-10 py-2.5 bg-[#0f172a] border border-zinc-800 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-500 hover:text-zinc-300"
                >
                  {showConfirmPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isChangingPassword}
                className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer transition-all disabled:opacity-50"
              >
                {isChangingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang đổi mật khẩu...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    Cập Nhật Mật Khẩu
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. Avatar Upload Modal */}
      {showAvatarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800 rounded-2xl w-full max-w-md overflow-hidden shadow-2xl p-6 space-y-5 text-left text-zinc-100">
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-wider flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-400" />
                Đổi Ảnh Đại Diện Nhân Viên
              </h3>
              <button
                type="button"
                onClick={() => setShowAvatarModal(false)}
                className="text-zinc-500 hover:text-white text-base"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="w-32 h-32 rounded-2xl overflow-hidden border-2 border-emerald-500/50 bg-zinc-950 shadow-inner">
                {selectedAvatarPreview ? (
                  <img
                    src={selectedAvatarPreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs">
                    Chưa có ảnh
                  </div>
                )}
              </div>

              <div className="text-center space-y-1">
                <label className="inline-block px-4 py-2 bg-[#0f172a] hover:bg-zinc-800 border border-zinc-700/80 rounded-xl text-xs font-bold text-emerald-400 cursor-pointer transition-colors">
                  Chọn tệp ảnh từ thiết bị
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAvatarFileChange}
                  />
                </label>
                <p className="text-[10px] text-zinc-400">
                  Hỗ trợ định dạng JPG, PNG, WEBP (Tối đa 5 MB)
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-zinc-800">
              <button
                type="button"
                onClick={() => setShowAvatarModal(false)}
                className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-zinc-300 font-bold text-xs rounded-xl cursor-pointer"
              >
                Hủy Bỏ
              </button>
              <button
                type="button"
                disabled={isUploadingAvatar}
                onClick={handleSaveAvatar}
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl flex items-center gap-2 shadow-lg shadow-emerald-500/20 cursor-pointer disabled:opacity-50"
              >
                {isUploadingAvatar ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang tải lên...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Lưu Ảnh Mới
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
