"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { api, ApiError } from "@/lib/api-client";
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
  const { user, updateUser } = useAuth();
  const { toast } = useToast();

  const [activeTab, setActiveTab] = useState<"info" | "security">("info");
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  // Profile Form state (với fallback từ AuthContext nếu chưa tải xong dữ liệu backend)
  const [profile, setProfile] = useState<StaffProfileData>({
    id: user ? String(user.id) : "",
    email: user?.email || "",
    phone: user?.phone || user?.phoneNumber || "",
    fullName: user?.fullName || "",
    avatarUrl: user?.avatarUrl || "",
    role: user?.role || "STAFF",
    status: "ACTIVE",
    staffCode: user?.staffCode || "",
    managerCode: user?.managerCode || "",
  });

  // Saved Profile info displayed on banner
  const [savedProfile, setSavedProfile] = useState<{
    fullName: string;
    phone: string;
  }>({
    fullName: user?.fullName || "",
    phone: user?.phone || user?.phoneNumber || "",
  });

  // Đồng bộ fallback khi AuthContext cập nhật user
  useEffect(() => {
    if (user && !profile.id) {
      setProfile((prev) => ({
        ...prev,
        id: String(user.id),
        email: prev.email || user.email || "",
        fullName: prev.fullName || user.fullName || "",
        phone: prev.phone || user.phone || user.phoneNumber || "",
        avatarUrl: prev.avatarUrl || user.avatarUrl || "",
        role: user.role || prev.role,
        staffCode: user.staffCode || prev.staffCode,
        managerCode: user.managerCode || prev.managerCode,
      }));
      setSavedProfile((prev) => ({
        fullName: prev.fullName || user.fullName || "",
        phone: prev.phone || user.phone || user.phoneNumber || "",
      }));
    }
  }, [user]);

  // Avatar Modal State
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [selectedAvatarPreview, setSelectedAvatarPreview] =
    useState<string>("");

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
        const data = await api.get<any>("/api/auth/profile");
        if (data?.profile) {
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
        } else {
          setErrorMessage("Unable to load staff profile details.");
        }
      } catch (err: unknown) {
        if (err instanceof ApiError && err.status === 401) {
          setErrorMessage("Session expired. Redirecting to login...");
          return;
        }
        setErrorMessage(
          err instanceof Error
            ? err.message
            : "Connection error while loading profile data.",
        );
      } finally {
        setIsLoading(false);
      }
    }

    fetchProfileData();
  }, [user?.role]);

  // Handle Save Personal Info
  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage("");
    setSuccessMessage("");
    setIsSaving(true);

    try {
      await api.put("/api/auth/profile", {
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim(),
      });

      setSuccessMessage("Staff profile updated successfully!");
      toast.success("Success", "Staff profile information updated.");
      setSavedProfile({
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim(),
      });
      updateUser({
        fullName: profile.fullName.trim(),
        phone: profile.phone.trim(),
      });
    } catch (err: unknown) {
      const msg =
        err instanceof Error
          ? err.message
          : "Connection error while submitting profile update.";
      setErrorMessage(msg);
      toast.error("Error", msg);
    } finally {
      setIsSaving(false);
    }
  };

  // Handle Avatar File Selection
  const handleAvatarFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      alert("Invalid image format. Please select a JPG, PNG, or WEBP file.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5 MB limit.");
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
      const data = await api.post("/api/auth/profile/avatar", {
        avatar: selectedAvatarPreview,
      });

      const newUrl = data.avatarUrl || selectedAvatarPreview;
      setProfile((prev) => ({ ...prev, avatarUrl: newUrl }));
      updateUser({ avatarUrl: newUrl });
      setShowAvatarModal(false);
      toast.success("Success", "Staff avatar has been updated!");
    } catch (err: unknown) {
      alert(
        err instanceof Error
          ? err.message
          : "Connection error while uploading avatar.",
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
      setPasswordError("New password must be at least 8 characters long.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError(
        "Confirmation password does not match the new password.",
      );
      return;
    }

    setIsChangingPassword(true);
    try {
      await api.post("/api/auth/change-password", {
        currentPassword,
        newPassword,
      });

      setPasswordSuccess("Account password changed successfully!");
      toast.success("Success", "Password updated securely.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err: unknown) {
      setPasswordError(
        err instanceof Error
          ? err.message
          : "Connection error while changing password.",
      );
    } finally {
      setIsChangingPassword(false);
    }
  };

  const isStaffRole =
    profile.role === "STAFF" ||
    user?.role === "STAFF" ||
    user?.roles?.includes("STAFF");
  const isManagerRole =
    profile.role === "MANAGER" ||
    user?.role === "MANAGER" ||
    user?.roles?.includes("MANAGER");
  const roleDisplay = isStaffRole
    ? "Reception Staff"
    : isManagerRole
      ? "Branch Manager"
      : "Administrator (Admin)";

  const codeDisplay =
    profile.staffCode || profile.managerCode || "STF-2026-PRIMARY";

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-zinc-400">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-3" />
        <p className="text-xs font-semibold uppercase tracking-wider">
          Loading staff profile details...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 relative overflow-hidden shadow-xs">
        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5 relative z-10">
          {/* Avatar with Camera Button */}
          <div className="relative group shrink-0">
            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl overflow-hidden border border-white/10 bg-[#090d14] flex items-center justify-center">
              {profile.avatarUrl ? (
                <img
                  src={profile.avatarUrl}
                  alt={profile.fullName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-emerald-400 bg-emerald-950/40 text-2xl font-black">
                  {savedProfile.fullName || profile.fullName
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
              title="Update avatar"
            >
              <Camera className="w-6 h-6" />
            </button>
          </div>

          {/* Details */}
          <div className="flex-1 text-center sm:text-left space-y-2">
            <div className="flex flex-col sm:flex-row sm:items-center gap-2.5">
              <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight">
                {savedProfile.fullName || profile.fullName || "OmniGym Staff"}
              </h1>
              <span className="inline-flex items-center px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-[10px] font-extrabold uppercase tracking-widest rounded-full w-fit mx-auto sm:mx-0">
                {roleDisplay}
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-center sm:justify-start gap-4 text-xs text-zinc-400">
              <span className="flex items-center gap-1.5 text-zinc-300">
                <IdCard className="w-4 h-4 text-emerald-400" />
                Staff ID:{" "}
                <span className="font-bold text-white">{codeDisplay}</span>
              </span>
              <span className="flex items-center gap-1.5 text-zinc-300">
                <Mail className="w-4 h-4 text-zinc-400" />
                {profile.email}
              </span>
              <span className="flex items-center gap-1.5 text-zinc-300">
                <Phone className="w-4 h-4 text-zinc-400" />
                {savedProfile.phone || profile.phone || "No phone updated"}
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
          Staff Information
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
          Security & Password
        </button>
      </div>

      {/* 3. Tab Contents */}
      {activeTab === "info" && (
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <User className="w-5 h-5 text-emerald-400" />
              Update Personal Information
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Manage and update contact details for reception desk operations
              and shifts.
            </p>
          </div>

          {errorMessage && (
            <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {errorMessage}
            </div>
          )}

          {successMessage && (
            <div className="mb-5 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {successMessage}
            </div>
          )}

          <form onSubmit={handleSaveProfile} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Họ và tên */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                  Staff Full Name *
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
                    placeholder="Enter full name"
                    className="w-full pl-10 pr-4 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 transition-colors"
                  />
                </div>
              </div>

              {/* Số điện thoại */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                  Contact Phone Number *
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
                    className="w-full pl-10 pr-4 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30 transition-colors font-mono tabular-nums"
                  />
                </div>
                <p className="text-[10px] text-zinc-500">
                  Phone number is unique and used for shift communications.
                </p>
              </div>

              {/* Email (Read-only) */}
              <div className="space-y-1.5">
                <label className="block text-[11px] font-bold text-zinc-400 uppercase tracking-wider flex items-center justify-between">
                  <span>Login Email (Fixed)</span>
                  <span className="px-1.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-bold tracking-wider rounded-md uppercase">
                    Verified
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
                  Internal Identifier Code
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
                    Saving changes...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {activeTab === "security" && (
        <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs">
          <div className="mb-5">
            <h2 className="text-base font-semibold text-white flex items-center gap-2">
              <KeyRound className="w-5 h-5 text-emerald-400" />
              Change Account Password
            </h2>
            <p className="text-xs text-zinc-400 mt-0.5">
              Regularly changing passwords helps protect staff accounts and gym
              management data.
            </p>
          </div>

          {passwordError && (
            <div className="mb-5 p-3.5 bg-red-500/10 border border-red-500/20 rounded-lg text-xs text-red-400 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              {passwordError}
            </div>
          )}

          {passwordSuccess && (
            <div className="mb-5 p-3.5 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              {passwordSuccess}
            </div>
          )}

          <form onSubmit={handleChangePassword} className="space-y-4 max-w-lg">
            {/* Mật khẩu hiện tại */}
            <div className="space-y-1.5">
              <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                Current Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  required
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  placeholder="Enter current password"
                  className="w-full pl-10 pr-10 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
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
              <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showNewPassword ? "text" : "password"}
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="At least 8 characters"
                  className="w-full pl-10 pr-10 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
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
              <label className="block text-[11px] font-medium text-zinc-400 uppercase tracking-wider">
                Confirm New Password *
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirmPassword ? "text" : "password"}
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-enter new password"
                  className="w-full pl-10 pr-10 py-2 bg-[#090d14] border border-white/[0.08] rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/30"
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
                className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
              >
                {isChangingPassword ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Updating password...
                  </>
                ) : (
                  <>
                    <KeyRound className="w-4 h-4" />
                    Update Password
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* 4. Avatar Upload Modal */}
      {showAvatarModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-xl w-full max-w-md overflow-hidden shadow-2xl p-5 sm:p-6 space-y-4 text-left text-zinc-100">
            <div className="flex items-center justify-between pb-3 border-b border-white/[0.07]">
              <h3 className="text-xs font-semibold uppercase text-white tracking-wider flex items-center gap-2">
                <Camera className="w-4 h-4 text-emerald-400" />
                Change Staff Avatar
              </h3>
              <button
                type="button"
                onClick={() => setShowAvatarModal(false)}
                className="text-zinc-400 hover:text-white text-base"
              >
                ✕
              </button>
            </div>

            <div className="flex flex-col items-center gap-4">
              <div className="w-28 h-28 rounded-xl overflow-hidden border border-white/10 bg-[#090d14]">
                {selectedAvatarPreview ? (
                  <img
                    src={selectedAvatarPreview}
                    alt="Preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-zinc-600 text-xs">
                    No image
                  </div>
                )}
              </div>

              <div className="text-center space-y-1">
                <label className="inline-block px-4 py-2 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] rounded-lg text-xs font-medium text-emerald-400 cursor-pointer transition-colors">
                  Choose image file from device
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    className="hidden"
                    onChange={handleAvatarFileChange}
                  />
                </label>
                <p className="text-[10px] text-zinc-400">
                  Supports JPG, PNG, WEBP (Max 5 MB)
                </p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-white/[0.07]">
              <button
                type="button"
                onClick={() => setShowAvatarModal(false)}
                className="px-3.5 py-1.5 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 font-medium text-xs rounded-lg cursor-pointer"
              >
                Cancel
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
                    Uploading...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save New Photo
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
