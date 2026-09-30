"use client";

import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { toast } from "@/lib/toast";
import { useAuth } from "@/app/AuthProvider";
import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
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
} from "lucide-react";

export function TrainerProfileEdit() {
  const router = useRouter();
  const { getAccessToken } = useAuth();

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  // Form states
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [experienceYears, setExperienceYears] = useState<number>(0);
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
        const token = getAccessToken();
        const headers: HeadersInit = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;

        const res = await fetch("/api/trainers/profile", {
          method: "GET",
          headers,
        });

        if (res.ok) {
          const data = await res.json();
          setFullName(data.fullName || "");
          setPhone(data.phone || "");
          setEmail(data.email || "");
          setExperienceYears(data.experienceYears ?? 0);
          setSpecialization(data.specialization || "");
          setBio(data.bio || "");
          setIdentityNumber(data.identityNumber || "");
          setIdentityCardFront(data.identityCardFront || "");
          setIdentityCardBack(data.identityCardBack || "");
          setAvatarUrl(data.avatarUrl || "");
        }
      } catch (err: any) {
        toast.error("Không thể tải thông tin hồ sơ hiện tại.");
      } finally {
        setLoading(false);
      }
    }

    loadProfile();
  }, [getAccessToken]);

  // Upload file helper
  const uploadImage = async (file: File, folder: string): Promise<string> => {
    const base64 = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });

    const res = await fetch("/api/trainers/upload", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ file: base64, folder }),
    });

    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Tải ảnh lên hệ thống thất bại.");
    }
    return data.url;
  };

  const handleAvatarFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingAvatar(true);
    try {
      const url = await uploadImage(file, "omnigym/avatars");
      setAvatarUrl(url);
      toast.success("Tải ảnh đại diện thành công!");
    } catch (err: any) {
      toast.error(err.message || "Lỗi tải ảnh đại diện.");
    } finally {
      setIsUploadingAvatar(false);
      if (avatarInputRef.current) avatarInputRef.current.value = "";
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!fullName.trim()) {
      toast.error("Vui lòng nhập họ và tên.");
      return;
    }

    setSubmitting(true);
    try {
      const token = getAccessToken();
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/trainers/profile", {
        method: "PATCH",
        headers,
        body: JSON.stringify({
          fullName: fullName.trim(),
          phone: phone.trim() || undefined,
          specialization: specialization.trim() || undefined,
          bio: bio.trim() || undefined,
          avatarUrl: avatarUrl || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Cập nhật hồ sơ thất bại.");
      }

      toast.success(
        "Hồ sơ đã được lưu thành công! Quản trị viên sẽ tiến hành thẩm định thông tin mới."
      );
      router.push("/trainer/profile");
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi cập nhật hồ sơ.");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <OPage area="trainer" title="Cập nhật hồ sơ">
        <div className="flex h-64 items-center justify-center">
          <div className="flex items-center gap-3 text-zinc-400">
            <Loader2 className="size-6 animate-spin text-primary" />
            <span className="text-sm">Đang tải thông tin hồ sơ...</span>
          </div>
        </div>
      </OPage>
    );
  }

  return (
    <OPage
      area="trainer"
      title="Cập nhật hồ sơ huấn luyện viên"
      parent={{ label: "Hồ sơ", to: "/trainer/profile" }}
    >
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid gap-6 lg:grid-cols-3">
          {/* Cột trái: Ảnh đại diện & CCCD */}
          <div className="space-y-6">
            {/* Ảnh đại diện */}
            <Panel title="Ảnh chân dung / Đại diện">
              <div className="flex flex-col items-center text-center">
                <div className="relative size-28 overflow-hidden rounded-full border-2 border-zinc-700 bg-zinc-900">
                  {avatarUrl ? (
                    <img
                      src={avatarUrl}
                      alt="Ảnh đại diện"
                      className="size-full object-cover"
                    />
                  ) : (
                    <div className="flex size-full items-center justify-center text-zinc-500">
                      <User className="size-12" />
                    </div>
                  )}
                  {isUploadingAvatar && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/60">
                      <Loader2 className="size-6 animate-spin text-primary" />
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
                  {isUploadingAvatar ? "Đang tải ảnh..." : "Thay đổi ảnh"}
                </button>
              </div>
            </Panel>

            {/* Hồ sơ CCCD (Khóa chỉnh sửa - BR-015) */}
            <Panel
              title={
                <span className="flex items-center gap-2">
                  <CreditCard className="size-4 text-primary" />
                  Căn cước công dân (CCCD)
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/10 px-2 py-0.5 text-[10px] font-semibold text-emerald-400 border border-emerald-500/20 ml-auto">
                    <ShieldCheck className="size-3" /> Đã xác thực
                  </span>
                </span>
              }
            >
              <div className="space-y-4">
                <Field label="Số CCCD / Định danh cá nhân">
                  <Input
                    value={identityNumber || "Chưa cập nhật"}
                    disabled
                    readOnly
                    className="bg-zinc-950/60 font-mono font-bold text-zinc-300 cursor-not-allowed opacity-90"
                  />
                </Field>

                {/* Ảnh Mặt trước CCCD (Xem - Không chỉnh sửa) */}
                <div>
                  <span className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Ảnh mặt trước CCCD
                  </span>
                  <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                    {identityCardFront ? (
                      <img
                        src={identityCardFront}
                        alt="Mặt trước CCCD"
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-xs text-zinc-600">
                        Chưa có ảnh mặt trước
                      </div>
                    )}
                  </div>
                </div>

                {/* Ảnh Mặt sau CCCD (Xem - Không chỉnh sửa) */}
                <div>
                  <span className="block text-xs font-medium text-zinc-400 mb-1.5">
                    Ảnh mặt sau CCCD
                  </span>
                  <div className="relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950">
                    {identityCardBack ? (
                      <img
                        src={identityCardBack}
                        alt="Mặt sau CCCD"
                        className="size-full object-cover"
                      />
                    ) : (
                      <div className="flex size-full items-center justify-center text-xs text-zinc-600">
                        Chưa có ảnh mặt sau
                      </div>
                    )}
                  </div>
                </div>

                <div className="rounded-xl bg-zinc-950/80 border border-zinc-800/80 p-3 text-[11px] text-zinc-400 leading-relaxed">
                  Thông tin Căn cước công dân đã được xác minh qua eKYC và không thể chỉnh sửa. Nếu cần thay đổi thông tin định danh, vui lòng liên hệ quản lý phòng gym.
                </div>
              </div>
            </Panel>
          </div>

          {/* Cột phải: Thông tin cá nhân & Chuyên môn */}
          <div className="space-y-6 lg:col-span-2">
            <Panel title="Thông tin cá nhân & Chuyên môn">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Họ và tên *">
                  <Input
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                  />
                </Field>

                <Field label="Số điện thoại liên hệ *">
                  <Input
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                  />
                </Field>

                <Field label="Địa chỉ Email (Định danh đăng nhập)">
                  <Input
                    type="email"
                    disabled
                    value={email}
                    className="opacity-60 cursor-not-allowed"
                  />
                </Field>

                <Field
                  label="Số năm kinh nghiệm thực tế"
                  hint="Cố định theo hồ sơ ứng tuyển ban đầu"
                >
                  <Input
                    type="number"
                    disabled
                    value={experienceYears}
                    className="opacity-70 cursor-not-allowed bg-zinc-950/40"
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  label="Chuyên môn huấn luyện"
                  hint="VD: Tăng cơ, Giảm mỡ chuyên sâu, Siết cơ chuẩn thi đấu, Phục hồi chức năng"
                >
                  <Input
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    placeholder="Tăng cơ, Giảm mỡ, Yoga, Phục hồi sau chấn thương..."
                  />
                </Field>
              </div>

              <div className="mt-4">
                <Field
                  label="Giới thiệu bản thân & Tiểu sử nghề nghiệp"
                  hint="Tối đa 1000 ký tự. Hiển thị trên hồ sơ công khai của bạn để học viên tìm hiểu."
                >
                  <Textarea
                    rows={5}
                    value={bio}
                    onChange={(e) => setBio(e.target.value)}
                    placeholder="Mô tả phong cách huấn luyện, thành tích và triết lý rèn luyện thể chất..."
                  />
                </Field>
              </div>
            </Panel>

            {/* Lưu & Nộp lại */}
            <div className="flex items-center justify-end gap-3 rounded-2xl border border-zinc-800 bg-[#0c1220] p-4">
              <ButtonLink variant="outline" to="/trainer/profile">
                <ArrowLeft className="size-4 mr-1.5" />
                Quay lại hồ sơ
              </ButtonLink>
              <Button
                type="submit"
                disabled={submitting || isUploadingAvatar}
                className="gap-2"
              >
                {submitting ? (
                  <Loader2 className="size-4 animate-spin" />
                ) : (
                  <Save className="size-4" />
                )}
                Lưu thay đổi hồ sơ
              </Button>
            </div>
          </div>
        </div>
      </form>
    </OPage>
  );
}
