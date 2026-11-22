"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  User,
  Shield,
  Bell,
  CreditCard,
  Laptop,
  Smartphone,
  CheckCircle2,
  X,
  LogOut,
  Menu,
  Loader2,
  Calculator,
  History,
  Receipt,
  CalendarCheck,
  HeartPulse,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import { LatestBodyMetric, PersonalInfoState, SessionItem, ActivePackageInfo } from "./types";
import ProfileHeader from "./ProfileHeader";
import PersonalInfoTab from "./PersonalInfoTab";
import SecurityTab from "./SecurityTab";
import NotificationsTab from "./NotificationsTab";
import MembershipTab from "./MembershipTab";
import CheckInHistoryTab from "./CheckInHistoryTab";
import AvailabilityTab from "./AvailabilityTab";
import TransactionHistoryTab from "./TransactionHistoryTab";
import AvatarModal from "./AvatarModal";
import TwoFactorModal from "./TwoFactorModal";
import AssessmentDetailModal from "./AssessmentDetailModal";

export default function CustomerProfileView() {
  const { user, logout, updateUser } = useAuth();

  // Role switcher: 'member' | 'pt' | 'admin' | 'staff'
  const [userRole, setUserRole] = useState<"member" | "pt" | "admin" | "staff">("member");

  // Profile loading & saving state
  const [isLoadingProfile, setIsLoadingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);
  const [profileError, setProfileError] = useState("");

  const searchParams = useSearchParams();

  // Navigation tabs: 'personal' | 'security' | 'notifications' | 'membership' | 'check-in-history' | 'availability' | 'transactions'
  const [activeTab, setActiveTab] = useState<
    "personal" | "security" | "notifications" | "membership" | "check-in-history" | "availability" | "transactions"
  >("personal");

  useEffect(() => {
    const tabParam = searchParams.get("tab");
    if (
      tabParam === "check-in" ||
      tabParam === "check-in-history" ||
      tabParam === "history"
    ) {
      setActiveTab("check-in-history");
    } else if (tabParam === "membership") {
      setActiveTab("membership");
    } else if (
      tabParam === "transactions" ||
      tabParam === "purchase-history" ||
      tabParam === "lich-su-giao-dich" ||
      tabParam === "orders" ||
      tabParam === "invoices"
    ) {
      setActiveTab("transactions");
    } else if (tabParam === "availability" || tabParam === "schedule") {
      setActiveTab("availability");
    } else if (tabParam === "security") {
      setActiveTab("security");
    } else if (tabParam === "notifications") {
      setActiveTab("notifications");
    }
  }, [searchParams]);

  // Latest Body Metrics state (Fitness metrics integration)
  const [latestBodyMetric, setLatestBodyMetric] = useState<LatestBodyMetric | null>(null);

  // Active membership package info
  const [activePackage, setActivePackage] = useState<ActivePackageInfo | null>(null);

  // Modals & Navigation state
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const [showTwoFactorModal, setShowTwoFactorModal] = useState(false);
  const [showAssessmentModal, setShowAssessmentModal] = useState(false);
  const [assessmentData, setAssessmentData] = useState<any>(null);
  const [hasCompletedAssessment, setHasCompletedAssessment] = useState(false);
  const [successToast, setSuccessToast] = useState("");
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);

  // Personal Info Form State
  const [savedProfile, setSavedProfile] = useState<{ fullName: string; phone: string; address: string }>({
    fullName: "",
    phone: "",
    address: "",
  });

  const [personalInfo, setPersonalInfo] = useState<PersonalInfoState>({
    fullName: "",
    phone: "",
    email: "",
    dob: "",
    gender: "Male",
    address: "",
    height: "175",
    weight: "72",
    fitnessGoal: "Muscle Hypertrophy",
    staffCode: "",
    specialization: "Hypertrophy, Advanced Fat Loss, Contest Preparation",
    certificates: "NASM-CPT (Certified Personal Trainer), ACE Group Fitness Instructor",
    bio: "Over 5 years of experience in personal training and designing science-based nutrition plans for all ages.",
  });

  const [activeAvatar, setActiveAvatar] = useState<string>(
    "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=256&auto=format&fit=crop"
  );

  // Security Form State
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isChangingPassword, setIsChangingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState("");
  const [isTwoFactorEnabled, setIsTwoFactorEnabled] = useState(true);
  const [isGoogleLinked, setIsGoogleLinked] = useState(true);
  const [isAppleLinked, setIsAppleLinked] = useState(false);

  // Active Sessions State
  const [sessions, setSessions] = useState<SessionItem[]>([
    {
      id: "sess-1",
      device: "Windows Chrome",
      ip: "113.161.44.112",
      location: "Can Tho, VN",
      isCurrent: true,
      lastActive: "Active now",
      icon: <Laptop className="w-4 h-4 text-emerald-400 shrink-0" />,
    },
    {
      id: "sess-2",
      device: "iPhone 15 Pro",
      ip: "14.232.122.95",
      location: "Ho Chi Minh City, VN",
      isCurrent: false,
      lastActive: "2 hours ago",
      icon: <Smartphone className="w-4 h-4 text-zinc-400 shrink-0" />,
    },
  ]);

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
      setIsLoadingProfile(true);
      try {
        const data = await api.get<{ profile: any }>("/api/auth/profile");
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
            gender: p.gender === "FEMALE" ? "Female" : "Male",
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
          if (p.activePackage) {
            setActivePackage(p.activePackage);
          }
          if (p.role === "CUSTOMER") {
            setUserRole("member");
            // Đồng bộ dữ liệu gói tập & số lượt check-in từ dynamic-qr
            try {
              const qrData = await api.get<any>("/api/check-in/dynamic-qr");
              if (qrData?.activePackage) {
                setActivePackage((prev) => ({
                  ...(prev || {}),
                  ...qrData.activePackage,
                  totalCheckIns:
                    qrData.activePackage.totalCheckIns ??
                    prev?.totalCheckIns ??
                    0,
                }));
              }
            } catch {
              // Bỏ qua lỗi phụ trợ
            }

            // Đồng bộ trạng thái khảo sát thể trạng ban đầu & mục tiêu thể hình
            try {
              const assessRes = await api.get<any>("/api/customers/me/assessment");
              if (assessRes?.data) {
                setAssessmentData(assessRes.data.assessment);
                setHasCompletedAssessment(Boolean(assessRes.data.isCompleted));
                // Nếu hội viên đã có khảo sát thể trạng, ưu tiên điền mục tiêu tương ứng vào trường này
                const surveyGoal = assessRes.data.assessment?.fitnessGoals?.primaryGoal;
                if (surveyGoal) {
                  setPersonalInfo((prev) => ({
                    ...prev,
                    fitnessGoal: surveyGoal,
                  }));
                }
              }
            } catch {
              // Bỏ qua lỗi phụ trợ
            }
          }
          else if (p.role === "TRAINER") setUserRole("pt");
          else if (p.role === "STAFF") setUserRole("staff");
          else setUserRole("admin");
          if (p.staffCode) {
            setPersonalInfo((prev) => ({ ...prev, staffCode: p.staffCode }));
          }
        }
      } catch (err) {
        console.error("Lỗi khi tải thông tin hồ sơ cá nhân:", err);
      } finally {
        setIsLoadingProfile(false);
      }
    }

    fetchProfile();
  }, []);

  const triggerToast = (msg: string) => {
    setSuccessToast(msg);
  };

  // Form saving actions
  const handleSavePersonalInfo = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileError("");
    if (!personalInfo.fullName.trim()) {
      setProfileError("Please enter your full name.");
      return;
    }
    if (personalInfo.fullName.trim().length > 100) {
      setProfileError("Full name cannot exceed 100 characters.");
      return;
    }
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
        let newCategory = "Normal";
        let newCategoryKey = "normal";
        if (newBmi < 18.5) {
          newCategory = "Underweight";
          newCategoryKey = "underweight";
        } else if (newBmi <= 24.9) {
          newCategory = "Normal (Optimal)";
          newCategoryKey = "normal";
        } else if (newBmi <= 29.9) {
          newCategory = "Overweight";
          newCategoryKey = "overweight";
        } else {
          newCategory = "Obese";
          newCategoryKey = "obese";
        }

        const isMale = personalInfo.gender !== "Female";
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
      const data = await api.put<{ profile?: any }>("/api/auth/profile", {
        fullName: personalInfo.fullName,
        phone: personalInfo.phone,
        dob: personalInfo.dob || undefined,
        gender: personalInfo.gender === "Female" ? "FEMALE" : "MALE",
        address: personalInfo.address || undefined,
        height: userRole === "member" ? parsedHeight : undefined,
        weight: userRole === "member" ? parsedWeight : undefined,
        specialization: userRole === "pt" ? personalInfo.specialization : undefined,
        bio: userRole === "pt" ? personalInfo.bio : undefined,
      });

      const trimmedFullName = personalInfo.fullName.trim();
      const trimmedPhone = personalInfo.phone.trim();
      const trimmedAddress = personalInfo.address.trim();

      // Update Context if full name or phone changed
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

      // Update body metrics from server response
      if (data?.profile?.latestBodyMetric) {
        setLatestBodyMetric(data.profile.latestBodyMetric);
        setPersonalInfo((prev) => ({
          ...prev,
          height: String(data.profile.latestBodyMetric.heightCm ?? prev.height),
          weight: String(data.profile.latestBodyMetric.weightKg ?? prev.weight),
        }));
      }

      // Sync cache for /tinh-chi-so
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
            gender: personalInfo.gender === "Female" ? "FEMALE" : "MALE",
            age: ageVal,
            height: personalInfo.height,
            weight: personalInfo.weight,
          })
        );
      } catch {}

      triggerToast("Personal profile updated successfully!");
    } catch (error: any) {
      setProfileError(
        error.message || "Server connection error while updating profile."
      );
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSavePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPasswordError("");

    if (!currentPassword || !newPassword || !confirmPassword) {
      setPasswordError("Please fill in all password fields!");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("New password and confirm password do not match!");
      return;
    }
    if (newPassword.length < 6) {
      setPasswordError("New password must be at least 6 characters!");
      return;
    }

    setIsChangingPassword(true);
    try {
      await api.post("/api/auth/change-password", {
        oldPassword: currentPassword,
        newPassword: newPassword,
      });

      triggerToast("Password changed successfully!");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (error: any) {
      setPasswordError(
        error.message || "Failed to change password. Please verify your current password."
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
      triggerToast("Two-factor authentication (2FA) disabled.");
    }
  };

  const handleRemoteLogout = (id: string) => {
    setSessions(sessions.filter((s) => s.id !== id));
    triggerToast("Logged out of active session successfully!");
  };

  if (isLoadingProfile) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[500px] text-zinc-400">
        <Loader2 className="w-8 h-8 text-emerald-500 animate-spin mb-3" />
        <p className="text-xs font-semibold uppercase tracking-wider">
          Loading profile data...
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6 pb-12 animate-fade-in text-zinc-100">
      {/* Toast Alert */}
      {successToast && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-[#111622] border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-lg shadow-xl animate-slide-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
          <span className="text-sm font-semibold">{successToast}</span>
        </div>
      )}

      {/* 1. PROFILE HEADER BANNER */}
      <ProfileHeader
        userRole={userRole}
        activeAvatar={activeAvatar}
        fullName={savedProfile.fullName || personalInfo.fullName}
        email={personalInfo.email}
        address={savedProfile.address || personalInfo.address}
        staffCode={personalInfo.staffCode}
        activePackage={activePackage}
        onAvatarUploadClick={() => setShowAvatarModal(true)}
      />

      {/* 2. SETTINGS TABS WORKFLOW */}
      <div className="grid grid-cols-1 lg:grid-cols-[240px_minmax(0,1fr)] gap-6 items-start">
        {/* Navigation Sidebar menu - Desktop only */}
        <div className="hidden lg:block bg-[#111622] border border-white/[0.08] rounded-xl p-2 space-y-1 shadow-md">
          <button
            onClick={() => setActiveTab("personal")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "personal"
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
            }`}
          >
            <User className="w-4 h-4 shrink-0" />
            Personal Information
          </button>
          <button
            onClick={() => setActiveTab("security")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "security"
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
            }`}
          >
            <Shield className="w-4 h-4 shrink-0" />
            Security & Password
          </button>
          <button
            onClick={() => setActiveTab("notifications")}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activeTab === "notifications"
                ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
            }`}
          >
            <Bell className="w-4 h-4 shrink-0" />
            Notification Settings
          </button>
          {userRole === "member" && (
            <button
              onClick={() => setActiveTab("membership")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "membership"
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
              }`}
            >
              <CreditCard className="w-4 h-4 shrink-0" />
              Membership & Packages
            </button>
          )}

          {userRole === "member" && (
            <button
              onClick={() => setActiveTab("availability")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "availability"
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
              }`}
            >
              <CalendarCheck className="w-4 h-4 shrink-0" />
              Availability & Schedule
            </button>
          )}

          {userRole === "member" && (
            <button
              onClick={() => setActiveTab("check-in-history")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "check-in-history"
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
              }`}
            >
              <History className="w-4 h-4 shrink-0" />
              Check-in History
            </button>
          )}

          {userRole === "member" && (
            <button
              onClick={() => setActiveTab("transactions")}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                activeTab === "transactions"
                  ? "bg-emerald-500 text-white shadow-lg shadow-emerald-500/10"
                  : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/30"
              }`}
            >
              <Receipt className="w-4 h-4 shrink-0" />
              Transaction History
            </button>
          )}

          {userRole === "member" && (
            <Link
              href="/health-assessment"
              className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800/30 transition-all cursor-pointer"
            >
              <HeartPulse className="w-4 h-4 shrink-0 text-emerald-400" />
              Physical Assessment
            </Link>
          )}

          <Link
            href="/fitness-calculator"
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800/30 transition-all cursor-pointer"
          >
            <Calculator className="w-4 h-4 shrink-0 text-emerald-400" />
            Body Metric Calculator
          </Link>

          <div className="border-t border-zinc-800/60 my-2 pt-2" />

          <button
            onClick={logout}
            className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-xs font-bold text-red-400 hover:text-red-300 hover:bg-red-500/10 transition-all cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            Sign Out
          </button>
        </div>

        {/* Mobile Navigation Trigger Button */}
        <div
          className="lg:hidden w-full bg-[#111622] border border-white/[0.08] rounded-xl p-3.5 flex items-center justify-between shadow-md cursor-pointer"
          onClick={() => setIsMobileNavOpen(true)}
        >
          <div className="flex items-center gap-3">
            {activeTab === "personal" && (
              <>
                <User className="w-4 h-4 text-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  Personal Information
                </span>
              </>
            )}
            {activeTab === "security" && (
              <>
                <Shield className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  Security & Password
                </span>
              </>
            )}
            {activeTab === "notifications" && (
              <>
                <Bell className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  Notification Settings
                </span>
              </>
            )}
            {activeTab === "membership" && (
              <>
                <CreditCard className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  Membership & Packages
                </span>
              </>
            )}
            {activeTab === "availability" && (
              <>
                <CalendarCheck className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  Availability & Schedule
                </span>
              </>
            )}
            {activeTab === "check-in-history" && (
              <>
                <History className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  Check-in History
                </span>
              </>
            )}
            {activeTab === "transactions" && (
              <>
                <Receipt className="w-4.5 h-4.5 text-emerald-400" />
                <span className="text-xs font-semibold text-white">
                  Transaction History
                </span>
              </>
            )}
          </div>
          <div className="flex items-center gap-1.5 text-zinc-400 hover:text-zinc-200 text-[10px] font-medium bg-[#090d14] px-2.5 py-1 border border-white/[0.08] rounded-md transition-colors">
            <span>Settings Menu</span>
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
            <div className="fixed bottom-0 left-0 right-0 bg-[#111622] border-t border-white/[0.08] rounded-t-2xl p-5 z-50 space-y-4 max-h-[80vh] overflow-y-auto shadow-2xl lg:hidden animate-slide-up text-left">
              <div className="flex justify-between items-center pb-2 border-b border-zinc-800/60">
                <h4 className="text-xs font-black uppercase text-white tracking-widest">
                  Settings Menu
                </h4>
                <button
                  onClick={() => setIsMobileNavOpen(false)}
                  className="p-1 hover:bg-zinc-800 rounded-lg text-zinc-400 transition-colors cursor-pointer"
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
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "personal"
                      ? "bg-emerald-500 text-white"
                      : "text-zinc-400 hover:bg-zinc-800/30"
                  }`}
                >
                  <User className="w-4 h-4 shrink-0" />
                  Personal Information
                </button>

                <button
                  onClick={() => {
                    setActiveTab("security");
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "security"
                      ? "bg-emerald-500 text-white"
                      : "text-zinc-400 hover:bg-zinc-800/30"
                  }`}
                >
                  <Shield className="w-4 h-4 shrink-0" />
                  Security & Password
                </button>

                <button
                  onClick={() => {
                    setActiveTab("notifications");
                    setIsMobileNavOpen(false);
                  }}
                  className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    activeTab === "notifications"
                      ? "bg-emerald-500 text-white"
                      : "text-zinc-400 hover:bg-zinc-800/30"
                  }`}
                >
                  <Bell className="w-4 h-4 shrink-0" />
                  Notification Settings
                </button>

                {userRole === "member" && (
                  <button
                    onClick={() => {
                      setActiveTab("membership");
                      setIsMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === "membership"
                        ? "bg-emerald-500 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/30"
                    }`}
                  >
                    <CreditCard className="w-4 h-4 shrink-0" />
                    Membership & Packages
                  </button>
                )}

                {userRole === "member" && (
                  <button
                    onClick={() => {
                      setActiveTab("availability");
                      setIsMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === "availability"
                        ? "bg-emerald-500 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/30"
                    }`}
                  >
                    <CalendarCheck className="w-4 h-4 shrink-0" />
                    Availability & Schedule
                  </button>
                )}

                {userRole === "member" && (
                  <button
                    onClick={() => {
                      setActiveTab("check-in-history");
                      setIsMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === "check-in-history"
                        ? "bg-emerald-500 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/30"
                    }`}
                  >
                    <History className="w-4 h-4 shrink-0" />
                    Check-in History
                  </button>
                )}

                {userRole === "member" && (
                  <button
                    onClick={() => {
                      setActiveTab("transactions");
                      setIsMobileNavOpen(false);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeTab === "transactions"
                        ? "bg-emerald-500 text-white"
                        : "text-zinc-400 hover:bg-zinc-800/30"
                    }`}
                  >
                    <Receipt className="w-4 h-4 shrink-0" />
                    Transaction History
                  </button>
                )}

                {userRole === "member" && (
                  <Link
                    href="/health-assessment"
                    onClick={() => setIsMobileNavOpen(false)}
                    className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800/30 transition-all cursor-pointer"
                  >
                    <HeartPulse className="w-4 h-4 shrink-0 text-emerald-400" />
                    Physical Assessment
                  </Link>
                )}

                <div className="border-t border-zinc-800/60 my-2 pt-2" />

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3.5 rounded-xl text-xs font-bold text-red-400 hover:bg-red-500/10 transition-all cursor-pointer"
                >
                  <LogOut className="w-4 h-4 shrink-0" />
                  Sign Out
                </button>
              </div>
            </div>
          </>
        )}

        {/* Tab contents window */}
        <div className="min-w-0 lg:col-span-1">
          <div key={activeTab} className="animate-tab-enter">
            {/* TAB 1: PERSONAL INFO */}
            {activeTab === "personal" && (
              <PersonalInfoTab
                userRole={userRole}
                personalInfo={personalInfo}
                setPersonalInfo={setPersonalInfo}
                latestBodyMetric={latestBodyMetric}
                isLoadingProfile={isLoadingProfile}
                isSavingProfile={isSavingProfile}
                profileError={profileError}
                hasCompletedAssessment={hasCompletedAssessment}
                onOpenAssessmentModal={() => setShowAssessmentModal(true)}
                onSave={handleSavePersonalInfo}
                onCancel={() => triggerToast("Action cancelled")}
              />
            )}

            {/* TAB 2: SECURITY & AUTH */}
            {activeTab === "security" && (
              <SecurityTab
                currentPassword={currentPassword}
                setCurrentPassword={setCurrentPassword}
                newPassword={newPassword}
                setNewPassword={setNewPassword}
                confirmPassword={confirmPassword}
                setConfirmPassword={setConfirmPassword}
                isChangingPassword={isChangingPassword}
                passwordError={passwordError}
                onSavePassword={handleSavePassword}
                isTwoFactorEnabled={isTwoFactorEnabled}
                onToggle2FA={handleToggle2FA}
                isGoogleLinked={isGoogleLinked}
                setIsGoogleLinked={setIsGoogleLinked}
                isAppleLinked={isAppleLinked}
                setIsAppleLinked={setIsAppleLinked}
                userEmail={personalInfo.email}
                sessions={sessions}
                onRemoteLogout={handleRemoteLogout}
                onToast={triggerToast}
              />
            )}

            {/* TAB 3: NOTIFICATIONS */}
            {activeTab === "notifications" && (
              <NotificationsTab onToast={triggerToast} />
            )}

            {/* TAB 4: MEMBERSHIP & BILLING (MEMBER ONLY) */}
            {userRole === "member" && activeTab === "membership" && (
              <MembershipTab
                fullName={savedProfile.fullName || personalInfo.fullName}
                activePackage={activePackage}
                onToast={triggerToast}
              />
            )}

            {/* TAB 5: CHECK-IN HISTORY (MEMBER ONLY) */}
            {userRole === "member" && activeTab === "check-in-history" && (
              <CheckInHistoryTab
                onToast={triggerToast}
                onOpenQrModal={() => setActiveTab("membership")}
              />
            )}

            {/* TAB 6: MEMBER AVAILABILITY (MEMBER ONLY) */}
            {userRole === "member" && activeTab === "availability" && (
              <AvailabilityTab
                onToast={triggerToast}
                hasCompletedAssessment={hasCompletedAssessment}
              />
            )}

            {/* TAB 7: TRANSACTION & PURCHASE HISTORY (MEMBER ONLY) */}
            {userRole === "member" && activeTab === "transactions" && (
              <TransactionHistoryTab onToast={triggerToast} />
            )}
          </div>
        </div>
      </div>

      {/* MODALS */}
      <AvatarModal
        isOpen={showAvatarModal}
        onClose={() => setShowAvatarModal(false)}
        activeAvatar={activeAvatar}
        onAvatarUpdated={(newAvatar) => setActiveAvatar(newAvatar)}
        onToast={triggerToast}
      />

      <TwoFactorModal
        isOpen={showTwoFactorModal}
        onClose={() => setShowTwoFactorModal(false)}
        onSuccess={() => setIsTwoFactorEnabled(true)}
        onToast={triggerToast}
      />

      <AssessmentDetailModal
        isOpen={showAssessmentModal}
        onClose={() => setShowAssessmentModal(false)}
        assessment={assessmentData}
        latestBodyMetric={latestBodyMetric}
      />
    </div>
  );
}
