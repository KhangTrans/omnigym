"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { api } from "@/lib/api-client";
import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
import { GymLoader } from "@/components/ui/gym-loader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Loader2,
  Upload,
  CreditCard,
  User,
  CheckCircle2,
  AlertCircle,
  ArrowLeft,
  Save,
  ShieldCheck,
  Check,
} from "lucide-react";
import {
  parseSpecializationCodes,
  serializeSpecializationCodes,
  TRAINER_SPECIALIZATION_OPTIONS,
} from "@/lib/trainer-specializations";

export function TrainerProfileEdit() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [trainerTier, setTrainerTier] = useState<string>("JUNIOR");
  const [specialization, setSpecialization] = useState("");
  const [bio, setBio] = useState("");
  const [identityNumber, setIdentityNumber] = useState("");
  const [identityCardFront, setIdentityCardFront] = useState("");
  const [identityCardBack, setIdentityCardBack] = useState("");
  const [avatarUrl, setAvatarUrl] = useState("");

  // Upload states
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  const avatarInputRef = useRef<HTMLInputElement>(null);

  // Fetch initial profile
  useEffect(() => {
    async function loadProfile() {
      try {
        setLoading(true);
        const data = await api.get<any>("/api/trainers/profile");
        setFullName(data.fullName || "");
        setPhone(data.phone || "");
        setEmail(data.email || "");
        setTrainerTier(data.trainerTier || "JUNIOR");
        setSpecialization(data.specialization || "");
        setBio(data.bio || "");
        setIdentityNumber(data.identityNumber || "");
        setIdentityCardFront(data.identityCardFront || "");
        setIdentityCardBack(data.identityCardBack || "");
        setAvatarUrl(data.avatarUrl || "");
      } catch (err: any) {
        toast.error("Unable to load current profile information.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, []);

  // Upload file helper
  const uploadImage = async (file: File, folder: string): Promise<string> => {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const data = await api.post<{ url: string }>("/api/trainers/upload", {
      file: base64,
      folder,
    });
    return data.url;
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    try {
      const url = await uploadImage(file, "omnigym/avatars");
      setAvatarUrl(url);
      toast.success("Avatar uploaded successfully!");
    } catch (err: any) {
      toast.error(err.message || "Failed to upload avatar.");
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim()) {
      toast.error("Please enter your full name.");
      return;
    }

    setSubmitting(true);
    try {
      await api.patch("/api/trainers/profile", {
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
        specialization: specialization.trim() || undefined,
        bio: bio.trim() || undefined,
        avatarUrl: avatarUrl || undefined,
      });

      toast.success(
        "Profile saved successfully! An administrator will review your updated information."
      );
      router.push("/trainer/profile");
    } catch (err: any) {
      toast.error(err.message || "Failed to update profile.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <OPage area="trainer" title="Edit Profile">
        <div className="flex h-64 items-center justify-center">
          <GymLoader size="md" label="Loading profile information..." />
        </div>
      </OPage>
    );
  }

  return (
    <OPage
      area="trainer"
      title="Edit Personal Trainer Profile"
      parent={{ label: "Profile", to: "/trainer/profile" }}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3 min-w-0">
          {/* Left column: Avatar & Citizen ID */}
          <div className="space-y-6 min-w-0">
            <Panel title="Profile Photo / Avatar">
              <div className="flex flex-col items-center text-center">
                <div className="relative size-28 overflow-hidden rounded-full border-2 border-zinc-700 bg-zinc-900">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Avatar"
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-zinc-500">
                      <User className="size-12" />
                    </div>
                  )}
                  {isUploadingAvatar && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                      <GymLoader size="sm" variant="plate" />
                    </div>
                  )}
                </div>

                <input
                  ref={avatarInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarFile}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => avatarInputRef.current?.click()}
                  disabled={isUploadingAvatar}
                  className="mt-4 inline-flex items-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  <Upload className="size-3.5 text-primary" />
                  {isUploadingAvatar ? "Uploading..." : "Change Photo"}
                </button>
              </div>
            </Panel>

            <Panel
              title={
                <span className="flex flex-wrap items-center gap-2">
                  <CreditCard className="size-4 text-primary shrink-0" />
                  <span>Citizen Identity Card (National ID)</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20 sm:ml-auto shrink-0">
                    <ShieldCheck className="size-3" /> Verified
                  </span>
                </span>
              }
            >
              <div className="space-y-4">
                <Field label="Citizen ID / Personal Identification Number">
                  <Input
                    value={identityNumber || "Not updated"}
                    disabled
                    readOnly
                    className="bg-zinc-950/60 font-mono font-bold text-zinc-300 cursor-not-allowed opacity-90"
                  />
                </Field>

                <div>
                  <span className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Citizen ID Front Photo
                  </span>
                  <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                    {identityCardFront ? (
                      <img
                        src={identityCardFront}
                        alt="Citizen ID Front"
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-xs text-zinc-600">
                        No front photo
                      </div>
                    )}
                  </div>
                </div>

                <div>
                  <span className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Citizen ID Back Photo
                  </span>
                  <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                    {identityCardBack ? (
                      <img
                        src={identityCardBack}
                        alt="Citizen ID Back"
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-xs text-zinc-600">
                        No back photo
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/80 p-3 text-[11px] text-zinc-400 leading-relaxed">
                  Citizen ID information has been verified via eKYC and is locked. To modify your national identity details, please contact gym management.
                </div>
              </div>
            </Panel>
          </div>

          {/* Right column */}
          <div className="space-y-6 lg:col-span-2 min-w-0">
            <Panel title="Personal Information & Credentials">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Full Name *">
                  <Input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </Field>

                <Field label="Phone Number *">
                  <Input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </Field>

                <Field label="Email Address (Login Identity)">
                  <Input
                    type="email"
                    disabled
                    value={email}
                    className="opacity-60 cursor-not-allowed"
                  />
                </Field>

                <Field
                  label="Trainer Tier"
                  hint="Determined by employment review & qualifications"
                >
                  <Input
                    disabled
                    value={
                      trainerTier === "MASTER"
                        ? "Master"
                        : trainerTier === "SENIOR"
                        ? "Senior"
                        : "Junior"
                    }
                    className="opacity-70 cursor-not-allowed bg-zinc-950/40 font-semibold text-zinc-100"
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  label="Training Specializations (Select all that apply)"
                  hint="These selections are used to match you with members whose goals fit your expertise."
                >
                  <div className="grid grid-cols-1 gap-2">
                    {TRAINER_SPECIALIZATION_OPTIONS.map((option) => {
                      const selected = parseSpecializationCodes(specialization).includes(option.value);
                      return (
                        <button
                          key={option.value}
                          type="button"
                          onClick={() => {
                            const current = parseSpecializationCodes(specialization);
                            const next = selected
                              ? current.filter((code) => code !== option.value)
                              : [...current, option.value];
                            setSpecialization(serializeSpecializationCodes(next));
                          }}
                          className={`flex items-center gap-2.5 rounded-xl border px-3 py-2.5 text-left text-sm transition ${
                            selected
                              ? "border-emerald-500 bg-emerald-500/10 text-white"
                              : "border-zinc-700/60 bg-zinc-950/60 text-zinc-400 hover:border-zinc-600"
                          }`}
                          aria-pressed={selected}
                        >
                          <span className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border ${
                            selected
                              ? "border-emerald-500 bg-emerald-500 text-zinc-950"
                              : "border-zinc-600"
                          }`}>
                            {selected && <Check className="h-3.5 w-3.5" />}
                          </span>
                          {option.label}
                        </button>
                      );
                    })}
                  </div>
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  label="Biography & Coaching Philosophy"
                  hint="Max 1000 characters. Displayed on your public profile for clients to read."
                >
                  <Textarea
                    rows={5}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Describe your coaching style, athletic achievements, and fitness philosophy..."
                  />
                </Field>
              </div>
            </Panel>

            <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-end gap-2.5 sm:gap-3 rounded-2xl border border-zinc-800 bg-[#0c1220] p-4">
              <ButtonLink variant="outline" to="/trainer/profile" className="w-full sm:w-auto justify-center">
                <ArrowLeft className="size-4 mr-1.5" />
                Back to Profile
              </ButtonLink>
              <Button
                type="submit"
                disabled={submitting || isUploadingAvatar}
                className="w-full sm:w-auto gap-2"
              >
                {submitting ? (
                  <GymLoader size="sm" variant="plate" />
                ) : (
                  <Save className="size-4" />
                )}
                Save Profile Changes
              </Button>
            </div>
          </div>
        </div>
      </form>
    </OPage>
  );
}
