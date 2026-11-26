"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { GymLoader } from "@/components/ui/gym-loader";
import { Manager } from "./types";
import ProvinceSelect from "@/components/ProvinceSelect";
import { api } from "@/lib/api-client";

interface CreateManagerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (newManager: Manager) => void;
  getAccessToken?: () => string | null;
  showToast: {
    success: (title: string, message?: string) => void;
    error: (title: string, message?: string) => void;
  };
}

const emptySubscribe = () => () => {};

export default function CreateManagerModal({
  isOpen,
  onClose,
  onSuccess,
  showToast,
}: CreateManagerModalProps) {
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
    email: "",
    phone: "",
    gender: "MALE" as "MALE" | "FEMALE",
    dob: "",
    hometown: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setFormData({
        fullName: "",
        email: "",
        phone: "",
        gender: "MALE",
        dob: "",
        hometown: "",
      });
      setFormError(null);
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen || !isClient) return null;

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

    if (!formData.email.trim()) {
      setFormError("Please enter an official work email address.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.email.trim())) {
      setFormError("Invalid email address format.");
      return;
    }

    if (!formData.phone.trim()) {
      setFormError("Please enter contact phone number.");
      return;
    }

    const phoneRegex = /^(0|\+84)[3|5|7|8|9][0-9]{8}$/;
    if (!phoneRegex.test(formData.phone.trim())) {
      setFormError("Phone number must be a valid Vietnam mobile format (e.g. 0901234567 or +84901234567).");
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
        email: formData.email.trim().toLowerCase(),
        phone: formData.phone.trim(),
        gender: formData.gender,
        dob: formData.dob,
        hometown: formData.hometown.trim(),
      };

      const result = await api.post("/api/managers", payload);

      showToast.success(
        "Manager Created Successfully",
        "A temporary login password has been sent to the manager's email."
      );

      onSuccess(result.data);
      onClose();
    } catch (err: any) {
      setFormError(err.message || "An error occurred while creating manager account.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const modalContent = (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/40 backdrop-blur-[2px] animate-fade-in"
      style={{ isolation: "isolate" }}
    >
      <div
        className="relative w-full max-w-lg max-h-[82vh] flex flex-col rounded-2xl border border-white/[0.08] bg-[#111622] shadow-2xl overflow-hidden text-left text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header: Title + Close button */}
        <div className="p-5 md:p-6 border-b border-white/[0.06] flex items-start justify-between bg-[#111622] shrink-0">
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-white tracking-tight">
              Create Manager Account
            </h2>
            <p className="text-xs text-zinc-400 font-normal">
              Account Profile Information
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.05] transition-colors cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="p-5 md:p-6 space-y-4 overflow-y-auto flex-1 min-h-0 overscroll-contain custom-scrollbar">
            {/* Error notification */}
            {formError && (
              <div className="mb-4 rounded-xl bg-rose-500/10 border border-rose-500/20 p-3 text-xs text-rose-400">
                {formError}
              </div>
            )}
          {/* Row 1: Name & Email */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Full Name <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={formData.fullName}
                onChange={(e) =>
                  setFormData({ ...formData, fullName: e.target.value })
                }
                placeholder="e.g. Michael Scott"
                className="w-full h-10 px-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-white/25 transition-all"
                autoFocus
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Work Email <span className="text-rose-500">*</span>
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) =>
                  setFormData({ ...formData, email: e.target.value })
                }
                placeholder="manager@omnigym.com"
                className="w-full h-10 px-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-white/25 transition-all"
              />
            </div>
          </div>

          {/* Row 2: Phone & Gender */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Phone Number <span className="text-rose-500">*</span>
              </label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) =>
                  setFormData({ ...formData, phone: e.target.value })
                }
                placeholder="0901234567"
                className="w-full h-10 px-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-white/25 transition-all font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Gender <span className="text-rose-500">*</span>
              </label>
              <select
                value={formData.gender}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    gender: e.target.value as "MALE" | "FEMALE",
                  })
                }
                className="w-full h-10 px-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs focus:outline-none focus:border-white/25 transition-all cursor-pointer"
              >
                <option value="MALE" className="bg-[#111622] text-white">Male</option>
                <option value="FEMALE" className="bg-[#111622] text-white">Female</option>
              </select>
            </div>
          </div>

          {/* Row 3: Date of birth & Hometown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Date of Birth <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={formData.dob}
                onChange={(e) =>
                  setFormData({ ...formData, dob: e.target.value })
                }
                className="w-full h-10 px-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-white text-xs placeholder:text-zinc-500 focus:outline-none focus:border-white/25 transition-all scheme-dark"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-zinc-300 mb-1.5">
                Hometown / Province <span className="text-rose-500">*</span>
              </label>
              <ProvinceSelect
                value={formData.hometown}
                onChange={(val) =>
                  setFormData({ ...formData, hometown: val })
                }
              />
            </div>
          </div>

          {/* Bottom Security Note */}
          <p className="text-[11px] text-zinc-400 pt-1 leading-relaxed">
            A temporary password will be sent via email. Account will remain in &ldquo;Unverified&rdquo; state until activated by the manager.
          </p>

          </div>

          {/* Action Buttons: Cancel & Submit */}
          <div className="flex items-center justify-end gap-3 p-4 md:p-5 border-t border-white/[0.06] bg-[#111622] shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 rounded-xl border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.05] text-xs font-medium text-zinc-300 hover:text-white transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 disabled:opacity-50 text-zinc-950 font-semibold text-xs shadow-xs transition-all cursor-pointer"
            >
              {isSubmitting ? (
                <>
                  <GymLoader size="sm" variant="plate" />
                  <span>Processing...</span>
                </>
              ) : (
                <span>Create Account</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
