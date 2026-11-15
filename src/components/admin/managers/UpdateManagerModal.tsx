"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X, Mail, Loader2, KeyRound } from "lucide-react";
import { Manager, AccountStatus, Gender } from "./types";
import ProvinceSelect from "@/components/ProvinceSelect";
import { normalizeProvince } from "@/constants/provinces";
import { api } from "@/lib/api-client";

interface UpdateManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (updatedManager: Manager) => void;
  managerToEdit: Manager | null;
  getAccessToken?: () => string | null;
  showToast: {
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
  };
}

const emptySubscribe = () => () => {};

export default function UpdateManagerModal({
  isOpen,
  onClose,
  onSuccess,
  managerToEdit,
  showToast,
}: UpdateManagerModalProps) {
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
    managerCode: "",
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

  useEffect(() => {
    if (managerToEdit && isOpen) {
      let formattedDob = "";
      if (managerToEdit.dob) {
        try {
          const rawDob = String(managerToEdit.dob).trim();
          if (rawDob.includes("T")) {
            formattedDob = rawDob.split("T")[0];
          } else if (/^\d{4}-\d{2}-\d{2}$/.test(rawDob)) {
            formattedDob = rawDob;
          } else {
            const d = new Date(rawDob);
            if (!isNaN(d.getTime())) {
              const year = d.getFullYear();
              const month = String(d.getMonth() + 1).padStart(2, "0");
              const day = String(d.getDate()).padStart(2, "0");
              formattedDob = `${year}-${month}-${day}`;
            }
          }
        } catch {
          formattedDob = "";
        }
      }

      setFormData({
        fullName: managerToEdit.fullName || "",
        managerCode: managerToEdit.managerCode || "",
        email: managerToEdit.email || "",
        phone: managerToEdit.phone || "",
        gender: (managerToEdit.gender as Gender) || "MALE",
        dob: formattedDob,
        hometown: normalizeProvince(managerToEdit.hometown),
        status: (managerToEdit.status as AccountStatus) || "ACTIVE",
      });
      setFormError(null);
      setIsSubmitting(false);
      setIsResettingPassword(false);

      const fetchFreshDetail = async () => {
        try {
          const json = await api.get(`/api/managers/${managerToEdit.mgr_id}`);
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
              managerCode: fresh.managerCode || prev.managerCode,
              email: fresh.email || prev.email,
              phone: fresh.phone || prev.phone,
              gender: (fresh.gender as Gender) || prev.gender,
              dob: fDob || prev.dob,
              hometown: normalizeProvince(fresh.hometown) || prev.hometown,
              status: (fresh.status as AccountStatus) || prev.status,
            }));
          }
        } catch {
          // ignore error
        }
      };

      fetchFreshDetail();
    }
  }, [managerToEdit, isOpen]);

  if (!isOpen || !managerToEdit) return null;

  // Handle password reset via email
  const handleResetPassword = async () => {
    try {
      setIsResettingPassword(true);
      await api.post(`/api/managers/${managerToEdit.mgr_id}/reset-password`);

      showToast.success(
        "Password Reset Successful",
        `A new temporary password has been sent directly to ${managerToEdit.email}.`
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

    const trimmedFullName = formData.fullName.trim();
    if (!trimmedFullName) {
      setFormError("Please enter manager's full name.");
      return;
    }
    const fullNameRegex = /^[\p{L}]+( [\p{L}]+)*$/u;
    if (!fullNameRegex.test(trimmedFullName)) {
      setFormError(
        "Full name may only contain letters and single spaces between words."
      );
      return;
    }

    if (!formData.managerCode.trim()) {
      setFormError("Please enter manager code.");
      return;
    }
    if (!formData.email.trim()) {
      setFormError("Please enter an official work email address.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setFormError("Invalid email address format.");
      return;
    }
    if (formData.phone.trim()) {
      const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
      if (!phoneRegex.test(formData.phone.trim())) {
        setFormError(
          "Phone number must be a valid Vietnam mobile format (e.g. 0901234567 or +84901234567)."
        );
        return;
      }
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
      setFormError(`Manager birth year must be between ${minBirthYear} and ${maxBirthYear} (from 18 to 65 years old).`);
      return;
    }

    if (!formData.hometown.trim()) {
      setFormError("Please select hometown / province.");
      return;
    }

    try {
      setIsSubmitting(true);

      const payload = {
        fullName: formData.fullName.trim(),
        managerCode: formData.managerCode.trim(),
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim() || undefined,
        gender: formData.gender,
        dob: formData.dob,
        hometown: formData.hometown.trim(),
        status: formData.status,
      };

      const result = await api.put(`/api/managers/${managerToEdit.mgr_id}`, payload);

      const updatedData: Manager = {
        mgr_id: result.data.mgr_id,
        managerCode: result.data.managerCode,
        fullName: result.data.fullName,
        email: result.data.email,
        phone: result.data.phone || "",
        gender: result.data.gender,
        dob: result.data.dob,
        hometown: result.data.hometown,
        avatarUrl: result.data.avatarUrl,
        scope: result.data.scope,
        status: result.data.status,
        createdAt: result.data.createdAt,
      };

      showToast.success(
        "Update Successful",
        `Profile for manager ${updatedData.fullName} has been updated.`
      );
      onSuccess(updatedData);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "An error occurred while updating information.");
      showToast.error("Operation Failed", err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen || !managerToEdit || !isClient) return null;

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-xl max-h-[82vh] flex flex-col shadow-2xl overflow-hidden text-left text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-white/[0.06] flex items-start justify-between bg-[#111622] shrink-0">
          <div className="space-y-1">
            <h3 className="text-base md:text-lg font-semibold text-white tracking-tight">
              Update Manager
            </h3>
            <p className="text-xs font-medium text-emerald-400">
              {managerToEdit.fullName || "—"}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body - scrollable */}
        <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="p-5 md:p-6 space-y-6 overflow-y-auto flex-1 min-h-0 overscroll-contain custom-scrollbar">
            {formError && (
              <div className="p-3 rounded-xl bg-red-500/10 border border-red-500/30 text-xs text-red-400 font-medium">
                {formError}
              </div>
            )}

            {/* Group 1: Personal info */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold text-zinc-400">
              Manager Information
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
                  onChange={(e) =>
                    setFormData({ ...formData, fullName: e.target.value })
                  }
                  placeholder="e.g. John Doe"
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                />
              </div>

              {/* Manager Code */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Manager Code <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.managerCode}
                  onChange={(e) =>
                    setFormData({ ...formData, managerCode: e.target.value })
                  }
                  placeholder="e.g. MGR-2026-001"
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
                  onChange={(e) =>
                    setFormData({ ...formData, email: e.target.value })
                  }
                  placeholder="manager@omnigym.com"
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
                />
              </div>

              {/* Phone */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Phone Number
                </label>
                <input
                  type="text"
                  value={formData.phone}
                  onChange={(e) =>
                    setFormData({ ...formData, phone: e.target.value })
                  }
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
                  value={formData.gender}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      gender: e.target.value as Gender,
                    })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white focus:outline-none focus:border-white/25 cursor-pointer transition-colors"
                >
                  <option value="MALE" className="bg-[#111622] text-white">
                    Male
                  </option>
                  <option value="FEMALE" className="bg-[#111622] text-white">
                    Female
                  </option>
                </select>
              </div>

              {/* Date of Birth */}
              <div>
                <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Date of Birth <span className="text-red-400">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.dob}
                  onChange={(e) =>
                    setFormData({ ...formData, dob: e.target.value })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#090d14] border border-white/[0.08] rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors scheme-dark"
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
                    setFormData({
                      ...formData,
                      status: e.target.value as AccountStatus,
                    })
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
                <div className="p-4 bg-[#090d14] border border-white/[0.08] rounded-xl space-y-3">
                  <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-start gap-2.5">
                      <div className="p-1.5 rounded-lg bg-white/[0.05] text-zinc-300 shrink-0 mt-0.5 border border-white/[0.08]">
                        <KeyRound className="w-4 h-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold text-white">
                          Login Password Management
                        </p>
                        <p className="text-[11px] text-zinc-400 leading-relaxed mt-0.5">
                          For security and privacy, passwords are encrypted and not displayed. You can generate a random temporary password sent directly to the manager's email.
                        </p>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={handleResetPassword}
                      disabled={isResettingPassword || isSubmitting}
                      className="shrink-0 px-3 py-1.5 text-xs font-medium rounded-lg bg-white/[0.06] hover:bg-white/[0.1] border border-white/[0.1] text-zinc-200 hover:text-white disabled:opacity-50 transition-colors flex items-center gap-1.5 cursor-pointer self-end sm:self-auto"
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
              ) : (
                "Save Changes"
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
