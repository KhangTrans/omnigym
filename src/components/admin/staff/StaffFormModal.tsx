"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Mail,
  Sparkles,
  Loader2,
  KeyRound,
} from "lucide-react";
import { Staff, AccountStatus, Gender } from "./types";
import ProvinceSelect from "@/components/ProvinceSelect";
import { normalizeProvince } from "@/constants/provinces";
import { api } from "@/lib/api-client";

interface StaffFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (staffData: Staff, isEdit: boolean) => void;
  staffToEdit?: Staff | null;
  getAccessToken?: () => string | null;
  showToast: {
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
  };
}

const emptySubscribe = () => () => {};

export default function StaffFormModal({
  isOpen,
  onClose,
  onSuccess,
  staffToEdit,
  showToast,
}: StaffFormModalProps) {
  const isEdit = !!staffToEdit;

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Prevent background scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalStyle;
      };
    }
  }, [isOpen]);

  const [formData, setFormData] = useState({
    fullName: "",
    staffCode: "",
    email: "",
    phone: "",
    gender: "MALE" as Gender,
    dob: "",
    hometown: "",
    status: "ACTIVE" as AccountStatus,
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isResettingPassword, setIsResettingPassword] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Generate convenient random staff code
  const generateRandomStaffCode = () => {
    const currentYear = new Date().getFullYear();
    const rand = Math.floor(100 + Math.random() * 900);
    return `STF-${currentYear}-${rand}`;
  };

  useEffect(() => {
    if (staffToEdit) {
      let formattedDob = "";
      if (staffToEdit.dob) {
        const s = String(staffToEdit.dob).trim();
        formattedDob = s.includes("T") ? s.split("T")[0] : s;
      }

      setFormData({
        fullName: staffToEdit.fullName || "",
        staffCode: staffToEdit.staffCode || "",
        email: staffToEdit.email || "",
        phone: staffToEdit.phone || "",
        gender: staffToEdit.gender || "MALE",
        dob: formattedDob,
        hometown: normalizeProvince(staffToEdit.hometown),
        status: staffToEdit.status || "ACTIVE",
      });
      setFormError(null);
      setIsSubmitting(false);
      setIsResettingPassword(false);

      // Fetch fresh details from server
      const fetchFreshDetail = async () => {
        try {
          const json = await api.get(`/api/staff/${staffToEdit.staff_id}`);
          if (json?.data) {
            const fresh = json.data;
            let fDob = "";
            if (fresh.dob) {
              const s = String(fresh.dob).trim();
              fDob = s.includes("T") ? s.split("T")[0] : s;
            }
            setFormData((prev) => ({
              ...prev,
              fullName: fresh.fullName || prev.fullName,
              staffCode: fresh.staffCode || prev.staffCode,
              email: fresh.email || prev.email,
              phone: fresh.phone || prev.phone,
              gender: fresh.gender || prev.gender,
              dob: fDob || prev.dob,
              hometown: normalizeProvince(fresh.hometown) || prev.hometown,
              status: fresh.status || prev.status,
            }));
          }
        } catch {
          // ignore network error
        }
      };

      fetchFreshDetail();
    } else {
      setFormData({
        fullName: "",
        staffCode: generateRandomStaffCode(),
        email: "",
        phone: "",
        gender: "MALE",
        dob: "",
        hometown: "",
        status: "ACTIVE",
      });
      setFormError(null);
      setIsSubmitting(false);
      setIsResettingPassword(false);
    }
  }, [staffToEdit, isOpen]);

  if (!isOpen) return null;

  // Handle password reset via email
  const handleResetPassword = async () => {
    if (!staffToEdit) return;
    try {
      setIsResettingPassword(true);
      await api.post(`/api/staff/${staffToEdit.staff_id}/reset-password`);

      showToast.success(
        "Password Reset Successful",
        `A new temporary password has been sent directly to ${staffToEdit.email}.`
      );
    } catch (err: any) {
      showToast.error("Password Reset Error", err.message);
    } finally {
      setIsResettingPassword(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Client-side Validation
    const trimmedFullName = formData.fullName.trim();
    if (!trimmedFullName) {
      setFormError("Please enter staff member's full name.");
      return;
    }
    const fullNameRegex = /^[\p{L}]+( [\p{L}]+)*$/u;
    if (!fullNameRegex.test(trimmedFullName)) {
      setFormError(
        "Full name may only contain letters and single spaces between words."
      );
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!formData.email.trim() || !emailRegex.test(formData.email.trim())) {
      setFormError("Invalid email address format.");
      return;
    }

    if (!formData.phone.trim()) {
      setFormError("Please enter contact phone number.");
      return;
    }
    const vnPhoneRegex = /^(0|\+84)[35789][0-9]{8}$/;
    if (!vnPhoneRegex.test(formData.phone.trim())) {
      setFormError(
        "Phone number must be a valid Vietnam mobile format (e.g. 0901234567 or +84901234567)."
      );
      return;
    }

    if (!formData.gender) {
      setFormError("Please select gender.");
      return;
    }

    if (!formData.dob) {
      setFormError("Please select date of birth.");
      return;
    }
    const birthDate = new Date(formData.dob);
    if (isNaN(birthDate.getTime())) {
      setFormError("Invalid date of birth.");
      return;
    }
    const today = new Date();
    const currentYear = today.getFullYear();
    const minBirthYear = currentYear - 65 + 1;
    const maxBirthYear = currentYear - 18;

    let age = currentYear - birthDate.getFullYear();
    const monthDiff = today.getMonth() - birthDate.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
      age--;
    }
    if (age < 18 || age >= 65) {
      setFormError(`Staff birth year must be between ${minBirthYear} and ${maxBirthYear} (from 18 to 65 years old).`);
      return;
    }

    if (!formData.hometown || !formData.hometown.trim()) {
      setFormError("Please select hometown / province.");
      return;
    }

    if (formData.staffCode.trim()) {
      const staffCodeRegex = /^[A-Za-z0-9_-]+$/;
      if (!staffCodeRegex.test(formData.staffCode.trim())) {
        setFormError("Staff code may only contain letters, numbers, '-' or '_'.");
        return;
      }
    }

    try {
      setIsSubmitting(true);

      if (!isEdit) {
        const payload = {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim() || undefined,
          staffCode: formData.staffCode.trim() || undefined,
          gender: formData.gender,
          dob: formData.dob || undefined,
          hometown: formData.hometown.trim() || undefined,
          status: formData.status,
        };

        const result = await api.post("/api/staff", payload);

        const newStaffRecord: Staff = {
          staff_id: result.data.staff_id,
          staffCode: result.data.staffCode,
          fullName: result.data.fullName,
          email: result.data.email,
          phone: result.data.phone || "",
          gender: result.data.gender,
          dob: result.data.dob,
          hometown: result.data.hometown,
          status: result.data.status,
          createdAt: result.data.createdAt,
          avatarUrl: result.data.avatarUrl,
        };

        showToast.success(
          "Staff Created Successfully",
          `A secure login password has been sent directly to ${newStaffRecord.email}.`
        );
        onSuccess(newStaffRecord, false);
        onClose();
      } else {
        const payload = {
          fullName: formData.fullName.trim(),
          email: formData.email.trim(),
          phone: formData.phone.trim(),
          staffCode: formData.staffCode.trim(),
          gender: formData.gender,
          dob: formData.dob,
          hometown: formData.hometown.trim(),
          status: formData.status,
        };

        const result = await api.put(`/api/staff/${staffToEdit.staff_id}`, payload);

        const updatedStaff: Staff = {
          staff_id: result.data.staff_id,
          fullName: result.data.fullName,
          staffCode: result.data.staffCode,
          email: result.data.email,
          phone: result.data.phone || "",
          gender: result.data.gender,
          dob: result.data.dob,
          hometown: result.data.hometown,
          status: result.data.status,
          createdAt: result.data.createdAt,
          avatarUrl: result.data.avatarUrl,
        };

        showToast.success(
          "Update Successful",
          `Profile for ${updatedStaff.fullName} has been updated.`
        );
        onSuccess(updatedStaff, true);
        onClose();
      }
    } catch (err: any) {
      setFormError(err.message || "An error occurred while saving staff details.");
      showToast.error("Operation Failed", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !isClient) return null;

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-xl max-h-[82vh] flex flex-col shadow-2xl overflow-hidden text-left text-zinc-100"
      >
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-white/[0.06] flex items-start justify-between bg-[#111622] shrink-0">
          <div className="space-y-1">
            <h3 className="text-base md:text-lg font-semibold text-white tracking-tight">
              {isEdit ? "Update Staff Member" : "Create Staff Member"}
            </h3>
            <p className="text-xs font-medium text-emerald-400">
              {isEdit ? (staffToEdit?.fullName || "—") : "Add new personnel to OmniGym system"}
            </p>
          </div>
          <button
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - scrollable */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="p-5 md:p-6 space-y-6 overflow-y-auto flex-1 min-h-0 overscroll-contain custom-scrollbar">
            {formError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 font-medium">
                {formError}
              </div>
            )}

            {/* Group 1: Personal info */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-400">
              Personal Information
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Full Name <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. John Doe"
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                />
              </div>

              {/* Staff Code */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-medium text-zinc-300">
                    Staff Code <span className="text-red-400">*</span>
                  </label>
                  {!isEdit && (
                    <button
                      type="button"
                      onClick={() =>
                        setFormData((p) => ({ ...p, staffCode: generateRandomStaffCode() }))
                      }
                      className="text-[11px] text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3" /> Auto-code
                    </button>
                  )}
                </div>
                <input
                  type="text"
                  required
                  value={formData.staffCode}
                  onChange={(e) => setFormData({ ...formData, staffCode: e.target.value })}
                  placeholder="e.g. STF-2026-001"
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 font-mono transition-colors"
                />
              </div>

              {/* Email */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Email Address <span className="text-red-400">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  placeholder="staff@omnigym.com"
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                />
              </div>

              {/* Phone Number */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Phone Number <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  placeholder="0901 234 567"
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 font-mono transition-colors"
                />
              </div>

              {/* Gender */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Gender <span className="text-red-400">*</span>
                </label>
                <select
                  required
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gender: e.target.value as Gender,
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white focus:outline-none focus:border-white/25 transition-colors cursor-pointer"
                >
                  <option value="MALE" className="bg-[#111622] text-white">Male</option>
                  <option value="FEMALE" className="bg-[#111622] text-white">Female</option>
                </select>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Date of Birth (18 - 65 yrs) <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.dob}
                  onChange={(e) =>
                    setFormData({ ...formData, dob: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white focus:outline-none focus:border-white/25 transition-colors scheme-dark"
                />
              </div>

              {/* Hometown */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Hometown / Province <span className="text-red-400">*</span>
                </label>
                <ProvinceSelect
                  value={formData.hometown}
                  onChange={(val) =>
                    setFormData({ ...formData, hometown: val })
                  }
                />
              </div>
            </div>
          </div>

          {/* Group 2: Account & Access */}
          <div className="space-y-3.5 pt-2">
            <h4 className="text-xs font-semibold text-zinc-400">
              Account & System Access
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {/* Account Status */}
              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Account Status
                </label>
                <select
                  value={formData.status}
                  onChange={(e) =>
                    setFormData({ ...formData, status: e.target.value as AccountStatus })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white focus:outline-none focus:border-white/25 cursor-pointer transition-colors"
                >
                  <option value="ACTIVE" className="bg-[#111622]">
                    Active
                  </option>
                  <option value="LOCKED" className="bg-[#111622]">
                    Locked
                  </option>
                </select>
              </div>

              {/* Password Management */}
              <div className="sm:col-span-2">
                {isEdit ? (
                  <div className="p-4 bg-[#090d14] border border-white/[0.08] rounded-xl">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-white/[0.05] text-zinc-300 shrink-0 mt-0.5 border border-white/[0.08]">
                          <KeyRound className="w-4 h-4" />
                        </div>
                        <div>
                          <p className="text-xs font-semibold text-white">
                            Login Password Management
                          </p>
                          <p className="text-[11px] text-zinc-400 leading-relaxed mt-0.5">
                            For security and privacy, passwords are encrypted and not displayed. You can generate a random temporary password sent directly to the staff member's email.
                          </p>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleResetPassword}
                        disabled={isResettingPassword || isSubmitting}
                        className="shrink-0 px-3.5 py-2 text-xs font-medium rounded-xl bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-zinc-200 hover:text-white disabled:opacity-50 transition-colors flex items-center justify-center gap-1.5 cursor-pointer self-stretch sm:self-auto sm:my-auto"
                      >
                        {isResettingPassword ? (
                          <>
                            <Loader2 className="w-3.5 h-3.5 animate-spin" />
                            <span>Sending...</span>
                          </>
                        ) : (
                          <>
                            <Mail className="w-3.5 h-3.5" />
                            <span>Reset Password via Email</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 p-3.5 bg-white/[0.04] border border-white/[0.08] rounded-xl">
                    <div className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 shrink-0 mt-0.5">
                      <Mail className="w-4 h-4" />
                    </div>
                    <div className="space-y-0.5 text-xs">
                      <p className="font-medium text-emerald-400">
                        Automatic Password Issuance via Email
                      </p>
                      <p className="text-zinc-400 text-[11px] leading-relaxed">
                        A secure random initial password will be automatically generated and sent directly to the staff member's email upon account creation.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          </div>

          {/* Footer Form Buttons */}
          <div className="flex justify-end gap-3 p-4 md:p-5 border-t border-white/[0.06] bg-[#111622] shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-medium text-zinc-300 hover:text-white bg-[#090d14] border border-white/[0.08] rounded-xl hover:bg-white/[0.05] transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-semibold rounded-xl bg-zinc-100 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 shadow-xs transition-all flex items-center gap-2 cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Processing...</span>
                </>
              ) : isEdit ? (
                "Save Changes"
              ) : (
                "Create Staff Member"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
