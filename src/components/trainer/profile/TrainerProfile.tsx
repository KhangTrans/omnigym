"use client";

import React, { useEffect, useState, useRef } from "react";
import Link from "next/link";
import { useAuth } from "@/app/AuthProvider";
import {
  Avatar,
  InfoList,
  OPage,
  Panel,
  Stars,
} from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { formatCurrency, formatDate } from "@/lib/format";
import {
  ShieldCheck,
  Award,
  Dumbbell,
  AlertCircle,
  Loader2,
  Clock,
  CreditCard,
  Edit3,
  Send,
  Plus,
  Trash2,
  ExternalLink,
  ZoomIn,
  X,
  Upload,
  CheckCircle2,
} from "lucide-react";
import { toast } from "@/lib/toast";

interface CertificateItem {
  id: string;
  name: string;
  issuer: string;
  certificateUrl?: string | null;
  issueDate: string;
  expiryDate?: string | null;
  status: string;
}

interface PackageItem {
  id: string;
  name: string;
  price: number;
  durationDays: number;
  totalSessions?: number | null;
}

interface TrainerProfileData {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  avatarUrl?: string | null;
  identityNumber?: string | null;
  identityCardFront?: string | null;
  identityCardBack?: string | null;
  specialization?: string | null;
  experienceYears: number;
  bio?: string | null;
  approvalStatus: string;
  ratingAvg: number;
  completedSessions: number;
  activeClients: number;
  joinedDate: string;
  certificates: CertificateItem[];
  packages: PackageItem[];
}

export function TrainerProfile() {
  const { user, getAccessToken } = useAuth();
  const [profile, setProfile] = useState<TrainerProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  // Lightbox preview
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    title: string;
  } | null>(null);

  // Modal thêm chứng chỉ
  const [isAddCertOpen, setIsAddCertOpen] = useState(false);
  const [certName, setCertName] = useState("");
  const [certIssuer, setCertIssuer] = useState("");
  const [certIssueDate, setCertIssueDate] = useState("");
  const [certExpiryDate, setCertExpiryDate] = useState("");
  const [certFileUrl, setCertFileUrl] = useState("");
  const [isUploadingCert, setIsUploadingCert] = useState(false);
  const [isSubmittingCert, setIsSubmittingCert] = useState(false);
  const certFileInputRef = useRef<HTMLInputElement>(null);

  // Resubmit status
  const [isResubmitting, setIsResubmitting] = useState(false);

  // Tải thông tin hồ sơ
  const fetchTrainerProfile = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = getAccessToken();
      const headers: HeadersInit = {
        "Content-Type": "application/json",
      };
      if (token) {
        headers["Authorization"] = `Bearer ${token}`;
      }

      const res = await fetch("/api/trainers/profile", {
        method: "GET",
        headers,
      });

      if (res.ok) {
        const data: TrainerProfileData = await res.json();
        setProfile(data);
      } else {
        const errData = await res.json().catch(() => ({}));
        const errMsg =
          errData.message ||
          (res.status === 401
            ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
            : res.status === 404
            ? "Không tìm thấy thông tin hồ sơ huấn luyện viên trong hệ thống."
            : "Không thể tải dữ liệu hồ sơ huấn luyện viên từ máy chủ.");
        setError(errMsg);
      }
    } catch (err: unknown) {
      setError(
        (err as Error)?.message || "Không thể tải dữ liệu hồ sơ huấn luyện viên."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainerProfile();
  }, [getAccessToken, user]);

  // Upload file chứng chỉ lên Cloudinary
  const handleCertFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploadingCert(true);
    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await fetch("/api/trainers/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          file: base64,
          folder: "omnigym/trainers/certificates",
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Tải ảnh chứng chỉ thất bại.");
      }

      setCertFileUrl(data.url);
      toast.success("Đã tải tệp chứng chỉ lên hệ thống thành công!");
    } catch (err: any) {
      toast.error(err.message || "Lỗi tải tệp chứng chỉ lên máy chủ.");
    } finally {
      setIsUploadingCert(false);
      if (certFileInputRef.current) certFileInputRef.current.value = "";
    }
  };

  // Submit thêm chứng chỉ mới
  const handleAddCertificate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!certName.trim() || !certIssuer.trim() || !certIssueDate) {
      toast.error("Vui lòng điền đầy đủ tên chứng chỉ, đơn vị cấp và ngày cấp.");
      return;
    }
    if (!certFileUrl) {
      toast.error("Vui lòng đính kèm hình ảnh scan chứng chỉ hợp lệ.");
      return;
    }

    setIsSubmittingCert(true);
    try {
      const token = getAccessToken();
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/trainers/certificates", {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: certName.trim(),
          issuer: certIssuer.trim(),
          certificateUrl: certFileUrl,
          issueDate: certIssueDate,
          expiryDate: certExpiryDate || undefined,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Không thể thêm chứng chỉ.");
      }

      toast.success("Đã thêm chứng chỉ mới vào hồ sơ thành công!");
      setIsAddCertOpen(false);
      // Reset form
      setCertName("");
      setCertIssuer("");
      setCertIssueDate("");
      setCertExpiryDate("");
      setCertFileUrl("");

      // Cập nhật lại state
      setProfile((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          approvalStatus:
            prev.approvalStatus === "REJECTED" ? "PENDING" : prev.approvalStatus,
          certificates: [data, ...prev.certificates],
        };
      });
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi lưu chứng chỉ mới.");
    } finally {
      setIsSubmittingCert(false);
    }
  };

  // Xóa chứng chỉ (nếu chưa duyệt hoặc bị từ chối)
  const handleDeleteCertificate = async (certId: string, certName: string) => {
    if (!confirm(`Bạn có chắc muốn xóa chứng chỉ "${certName}" khỏi hồ sơ?`)) {
      return;
    }

    try {
      const token = getAccessToken();
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch(`/api/trainers/certificates/${certId}`, {
        method: "DELETE",
        headers,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Không thể xóa chứng chỉ.");
      }

      toast.success("Đã xóa chứng chỉ khỏi hồ sơ.");
      setProfile((prev) => {
        if (!prev) return null;
        return {
          ...prev,
          certificates: prev.certificates.filter((c) => c.id !== certId),
        };
      });
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi xóa chứng chỉ.");
    }
  };

  // Nộp lại hồ sơ xét duyệt
  const handleResubmit = async () => {
    setIsResubmitting(true);
    try {
      const token = getAccessToken();
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;

      const res = await fetch("/api/trainers/resubmit", {
        method: "POST",
        headers,
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.message || "Gửi lại hồ sơ không thành công.");
      }

      toast.success(
        data.message ||
          "Đã gửi lại hồ sơ thành công! Quản trị viên sẽ tiến hành thẩm định lại."
      );
      setProfile((prev) => (prev ? { ...prev, approvalStatus: "PENDING" } : null));
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi nộp lại hồ sơ.");
    } finally {
      setIsResubmitting(false);
    }
  };

  if (loading) {
    return (
      <OPage area="trainer" title="Hồ sơ huấn luyện viên">
        <div className="flex h-64 items-center justify-center">
          <div className="flex items-center gap-3 text-zinc-400">
            <Loader2 className="size-6 animate-spin text-primary" />
            <span className="text-sm">Đang tải hồ sơ huấn luyện viên...</span>
          </div>
        </div>
      </OPage>
    );
  }

  if (error && !profile) {
    return (
      <OPage area="trainer" title="Hồ sơ huấn luyện viên">
        <div className="flex items-center gap-3 rounded-xl border border-destructive/30 bg-destructive/10 p-5 text-destructive">
          <AlertCircle className="size-5 shrink-0" />
          <p className="text-sm">{error}</p>
        </div>
      </OPage>
    );
  }

  const data = profile!;

  return (
    <OPage area="trainer" title="Hồ sơ huấn luyện viên">
      {/* Banner thông báo trạng thái PENDING */}
      {data.approvalStatus === "PENDING" && (
        <div className="mb-6 rounded-2xl border border-amber-500/30 bg-amber-500/10 p-5 text-amber-200 backdrop-blur-md shadow-lg shadow-amber-950/20">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <Clock className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-base text-amber-300">
                  Hồ sơ Huấn luyện viên đang chờ Quản trị viên xét duyệt
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  Toàn bộ hồ sơ cá nhân, hình ảnh CCCD và các văn bằng chuyên môn bên dưới đã được gửi tới hội đồng thẩm định. Bạn vẫn có thể cập nhật thông tin hoặc bổ sung chứng chỉ bất kỳ lúc nào nếu cần sửa đổi.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2.5">
              <Link
                href="/trainer/profile/edit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500/20 px-3.5 py-2 text-xs font-semibold text-amber-200 hover:bg-amber-500/30 transition-colors border border-amber-500/40"
              >
                <Edit3 className="size-3.5" />
                Chỉnh sửa hồ sơ & CCCD
              </Link>
            </div>
          </div>
        </div>
      )}

      {/* Banner thông báo trạng thái REJECTED */}
      {data.approvalStatus === "REJECTED" && (
        <div className="mb-6 rounded-2xl border border-red-500/40 bg-red-500/10 p-5 text-red-200 backdrop-blur-md shadow-lg shadow-red-950/20">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <AlertCircle className="w-6 h-6 text-red-400 shrink-0 mt-0.5" />
              <div>
                <h3 className="font-bold text-base text-red-300">
                  Hồ sơ Huấn luyện viên chưa được duyệt - Cần cập nhật & nộp lại
                </h3>
                <p className="mt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                  Hồ sơ đăng ký của bạn chưa đạt yêu cầu kiểm duyệt (có thể do hình ảnh CCCD bị mờ, thiếu thông tin hoặc chứng chỉ chuyên môn chưa hợp lệ). Vui lòng rà soát lại các mục bên dưới, cập nhật lại hình ảnh hoặc bổ sung chứng chỉ, sau đó nhấn <strong>Nộp lại hồ sơ xét duyệt</strong>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap shrink-0 items-center gap-2.5">
              <Link
                href="/trainer/profile/edit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition-colors border border-zinc-700"
              >
                <Edit3 className="size-3.5" />
                Chỉnh sửa hồ sơ & CCCD
              </Link>
              <button
                type="button"
                onClick={handleResubmit}
                disabled={isResubmitting}
                className="inline-flex items-center gap-1.5 rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white hover:bg-red-500 transition-colors shadow-md shadow-red-600/30 disabled:opacity-50 cursor-pointer"
              >
                {isResubmitting ? (
                  <Loader2 className="size-3.5 animate-spin" />
                ) : (
                  <Send className="size-3.5" />
                )}
                Nộp lại hồ sơ xét duyệt
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Grid */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Left Column: Avatar, Status, CCCD Card */}
        <div className="space-y-6">
          <Panel>
            <div className="flex flex-col items-center text-center">
              <Avatar name={data.fullName} className="size-24 text-2xl" />
              <h2 className="mt-4 font-display text-2xl font-bold text-white">
                {data.fullName}
              </h2>
              <p className="mt-1 text-sm text-zinc-400">
                {data.specialization || "Huấn luyện viên cá nhân"}
              </p>

              <div className="mt-3 flex items-center gap-2">
                <Stars value={data.ratingAvg} />{" "}
                <span className="text-sm font-semibold text-zinc-300">
                  {data.ratingAvg > 0
                    ? `${data.ratingAvg} / 5.0`
                    : "Chưa có đánh giá"}
                </span>
              </div>

              <StatusBadge
                status={
                  data.approvalStatus === "APPROVED"
                    ? "approved"
                    : data.approvalStatus === "PENDING"
                    ? "pending"
                    : data.approvalStatus === "REJECTED"
                    ? "rejected"
                    : "inactive"
                }
                className="mt-3"
              />

              {/* Action buttons */}
              <div className="mt-4 flex w-full gap-2">
                <Link
                  href="/trainer/profile/edit"
                  className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors"
                >
                  <Edit3 className="size-3.5" />
                  Cập nhật hồ sơ
                </Link>
              </div>

              {/* BR-011: Chỉ số tổng số buổi dạy thực tế đã hoàn thành */}
              <div className="mt-5 w-full rounded-xl border border-primary/20 bg-primary/10 p-4 text-center">
                <div className="flex items-center justify-center gap-2 text-primary">
                  <Dumbbell className="size-4" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Tổng buổi đã hoàn thành
                  </span>
                </div>
                <p className="mt-1.5 font-display text-3xl font-extrabold text-white">
                  {data.completedSessions}
                </p>
                <p className="mt-0.5 text-xs text-zinc-400">
                  {data.activeClients} học viên đang hoạt động
                </p>
              </div>
            </div>
          </Panel>

          {/* Panel Hồ sơ Định danh & Căn cước công dân (CCCD) */}
          <Panel
            title={
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <CreditCard className="size-4 text-primary" />
                  Căn cước công dân (CCCD)
                </span>
                <Link
                  href="/trainer/profile/edit"
                  className="text-xs text-primary hover:underline font-normal"
                >
                  Thay đổi
                </Link>
              </div>
            }
          >
            <div className="space-y-4">
              <div>
                <span className="text-xs text-zinc-400">Số định danh CCCD:</span>
                <p className="mt-0.5 font-mono text-sm font-bold text-white tracking-wider">
                  {data.identityNumber || (
                    <span className="text-amber-400 font-sans text-xs italic">
                      Chưa cập nhật số CCCD
                    </span>
                  )}
                </p>
              </div>

              {/* Ảnh mặt trước & mặt sau CCCD */}
              <div className="grid grid-cols-2 gap-3">
                {/* Mặt trước */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-400">
                    Ảnh mặt trước:
                  </span>
                  {data.identityCardFront ? (
                    <div
                      onClick={() =>
                        setLightboxImage({
                          url: data.identityCardFront!,
                          title: "Ảnh mặt trước CCCD",
                        })
                      }
                      className="group relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 cursor-pointer transition-all hover:border-primary/50"
                    >
                      <img
                        src={data.identityCardFront}
                        alt="CCCD Mặt trước"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn className="size-5 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border border-dashed border-red-500/40 bg-red-500/5 p-2 text-center text-[11px] text-red-400">
                      <AlertCircle className="size-4 mb-1 text-red-400" />
                      <span>Thiếu mặt trước</span>
                    </div>
                  )}
                </div>

                {/* Mặt sau */}
                <div className="space-y-1.5">
                  <span className="text-[11px] font-medium text-zinc-400">
                    Ảnh mặt sau:
                  </span>
                  {data.identityCardBack ? (
                    <div
                      onClick={() =>
                        setLightboxImage({
                          url: data.identityCardBack!,
                          title: "Ảnh mặt sau CCCD",
                        })
                      }
                      className="group relative aspect-[3/2] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 cursor-pointer transition-all hover:border-primary/50"
                    >
                      <img
                        src={data.identityCardBack}
                        alt="CCCD Mặt sau"
                        className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity">
                        <ZoomIn className="size-5 text-white" />
                      </div>
                    </div>
                  ) : (
                    <div className="flex aspect-[3/2] w-full flex-col items-center justify-center rounded-xl border border-dashed border-red-500/40 bg-red-500/5 p-2 text-center text-[11px] text-red-400">
                      <AlertCircle className="size-4 mb-1 text-red-400" />
                      <span>Thiếu mặt sau</span>
                    </div>
                  )}
                </div>
              </div>

              {(!data.identityCardFront || !data.identityCardBack) && (
                <div className="rounded-lg bg-red-500/10 border border-red-500/25 p-2.5 text-xs text-red-300 flex items-center gap-2">
                  <AlertCircle className="size-4 shrink-0 text-red-400" />
                  <span>
                    Vui lòng tải đủ 2 mặt CCCD để hội đồng thẩm định xét duyệt hồ sơ.
                  </span>
                </div>
              )}
            </div>
          </Panel>
        </div>

        {/* Right Column: Detailed Sections */}
        <div className="space-y-6 lg:col-span-2">
          {/* Thông tin chung */}
          <Panel title="Thông tin cá nhân & Liên hệ">
            <InfoList
              items={[
                { label: "Email", value: data.email },
                {
                  label: "Số điện thoại",
                  value: (
                    <span className="font-mono font-semibold text-zinc-100">
                      {data.phone}
                    </span>
                  ),
                },
                {
                  label: "Kinh nghiệm",
                  value: `${data.experienceYears} năm thực tế`,
                },
                {
                  label: "Ngày nộp hồ sơ",
                  value: formatDate(data.joinedDate),
                },
                {
                  label: "Học viên hiện tại",
                  value: `${data.activeClients} người`,
                },
                {
                  label: "Buổi dạy hoàn thành",
                  value: `${data.completedSessions} buổi`,
                },
              ]}
            />
          </Panel>

          {/* Giới thiệu */}
          <Panel title="Giới thiệu bản thân & Chuyên môn">
            <div className="space-y-3">
              <div>
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Chuyên môn chính:
                </span>
                <p className="mt-1 text-sm font-medium text-emerald-400">
                  {data.specialization || "Chưa cập nhật chuyên môn"}
                </p>
              </div>
              <div className="border-t border-zinc-800/60 pt-3">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Tiểu sử / Kinh nghiệm:
                </span>
                <p className="mt-1 text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
                  {data.bio || "Huấn luyện viên chưa cập nhật phần giới thiệu bản thân."}
                </p>
              </div>
            </div>
          </Panel>

          {/* Văn bằng & Chứng chỉ chuyên môn đã nộp */}
          <Panel
            title={
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Award className="size-4 text-primary" />
                  Văn bằng & Chứng chỉ chuyên môn ({data.certificates.length})
                </span>
                <button
                  type="button"
                  onClick={() => setIsAddCertOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 border border-primary/30 px-2.5 py-1 text-xs font-semibold text-primary hover:bg-primary/20 transition-colors cursor-pointer"
                >
                  <Plus className="size-3.5" />
                  Bổ sung chứng chỉ
                </button>
              </div>
            }
          >
            {data.certificates.length === 0 ? (
              <div className="py-6 text-center text-sm text-zinc-400">
                <Award className="size-8 mx-auto mb-2 text-zinc-600" />
                <p className="text-zinc-300 font-medium">
                  Chưa có chứng chỉ nào trong hồ sơ.
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  OmniGym yêu cầu tối thiểu 1 chứng chỉ thể hình hợp lệ để duyệt hồ sơ ứng tuyển.
                </p>
                <button
                  type="button"
                  onClick={() => setIsAddCertOpen(true)}
                  className="mt-3 inline-flex items-center gap-1.5 rounded-xl bg-primary px-3.5 py-1.5 text-xs font-bold text-black hover:bg-primary/90 transition-colors"
                >
                  <Plus className="size-3.5" />
                  Thêm chứng chỉ ngay
                </button>
              </div>
            ) : (
              <ul className="space-y-3">
                {data.certificates.map((c) => (
                  <li
                    key={c.id}
                    className="flex flex-col gap-3 rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 transition-colors hover:border-zinc-700/80"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-start gap-3">
                        <Award className="mt-0.5 size-5 shrink-0 text-primary" />
                        <div>
                          <h4 className="text-sm font-bold text-white">
                            {c.name}
                          </h4>
                          <p className="text-xs text-zinc-400">{c.issuer}</p>
                          {c.issueDate ? (
                            <p className="mt-0.5 text-[11px] text-zinc-500">
                              Cấp ngày {formatDate(c.issueDate)}
                              {c.expiryDate
                                ? ` · Hết hạn ${formatDate(c.expiryDate)}`
                                : " · Vô thời hạn"}
                            </p>
                          ) : null}
                        </div>
                      </div>

                      {/* Trạng thái duyệt của chứng chỉ */}
                      <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                        {c.status === "APPROVED" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-medium text-emerald-400">
                            <ShieldCheck className="size-3.5" />
                            Đã xác thực
                          </span>
                        )}
                        {c.status === "PENDING" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-medium text-amber-400">
                            <Clock className="size-3.5" />
                            Đang thẩm định
                          </span>
                        )}
                        {c.status === "REJECTED" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-medium text-red-400">
                            <AlertCircle className="size-3.5" />
                            Bị từ chối
                          </span>
                        )}

                        {/* Nút xóa nếu chưa duyệt hoặc bị từ chối */}
                        {c.status !== "APPROVED" && (
                          <button
                            type="button"
                            onClick={() => handleDeleteCertificate(c.id, c.name)}
                            title="Xóa chứng chỉ này"
                            className="p-1.5 text-zinc-500 hover:text-red-400 hover:bg-red-500/10 rounded-lg transition-colors cursor-pointer"
                          >
                            <Trash2 className="size-3.5" />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Xem file đính kèm */}
                    {c.certificateUrl && (
                      <div className="flex items-center gap-2 border-t border-zinc-800/50 pt-2 text-xs">
                        <span className="text-zinc-500">Tệp đính kèm:</span>
                        <button
                          type="button"
                          onClick={() =>
                            setLightboxImage({
                              url: c.certificateUrl!,
                              title: `Chứng chỉ: ${c.name}`,
                            })
                          }
                          className="inline-flex items-center gap-1 font-medium text-primary hover:underline cursor-pointer"
                        >
                          <ZoomIn className="size-3.5" />
                          Xem bản scan chứng chỉ
                        </button>
                        <a
                          href={c.certificateUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-zinc-400 hover:text-zinc-200 transition-colors ml-1"
                          title="Mở tab mới"
                        >
                          <ExternalLink className="size-3.5" />
                        </a>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </Panel>

          {/* Gói tập PT mở bán */}
          {data.packages.length > 0 && (
            <Panel title="Gói tập PT mở bán">
              <div className="grid gap-3 sm:grid-cols-2">
                {data.packages.map((pkg) => (
                  <div
                    key={pkg.id}
                    className="flex flex-col justify-between rounded-xl border border-zinc-800/60 bg-zinc-900/30 p-4 transition-colors hover:border-zinc-700/60"
                  >
                    <div>
                      <h4 className="font-semibold text-white text-sm">
                        {pkg.name}
                      </h4>
                      <p className="mt-1 text-xs text-zinc-400">
                        {pkg.totalSessions
                          ? `${pkg.totalSessions} buổi tập · `
                          : ""}
                        Thời hạn {pkg.durationDays} ngày
                      </p>
                    </div>
                    <div className="mt-3 flex items-center justify-between border-t border-zinc-800/40 pt-2.5">
                      <span className="text-xs text-zinc-400">Đơn giá</span>
                      <span className="text-sm font-bold text-primary">
                        {formatCurrency(pkg.price)}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          )}
        </div>
      </div>

      {/* Lightbox Modal xem ảnh CCCD & Chứng chỉ full size */}
      {lightboxImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setLightboxImage(null)}
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-3 border-b border-zinc-800">
              <h3 className="font-bold text-sm text-zinc-200">
                {lightboxImage.title}
              </h3>
              <button
                type="button"
                onClick={() => setLightboxImage(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>
            <div className="mt-4 flex items-center justify-center max-h-[75vh] overflow-auto rounded-xl bg-black/60 p-2">
              <img
                src={lightboxImage.url}
                alt={lightboxImage.title}
                className="max-h-[70vh] w-auto max-w-full rounded-lg object-contain"
              />
            </div>
            <div className="mt-3 flex justify-end">
              <a
                href={lightboxImage.url}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-800 px-3 py-1.5 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors"
              >
                <ExternalLink className="size-3.5" />
                Mở ảnh gốc trong tab mới
              </a>
            </div>
          </div>
        </div>
      )}

      {/* Modal Bổ sung chứng chỉ mới */}
      {isAddCertOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setIsAddCertOpen(false)}
        >
          <div
            className="relative w-full max-w-lg rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Award className="size-5 text-primary" />
                Bổ sung chứng chỉ chuyên môn
              </h3>
              <button
                type="button"
                onClick={() => setIsAddCertOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <form onSubmit={handleAddCertificate} className="mt-4 space-y-4">
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Tên chứng chỉ <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: NASM Certified Personal Trainer"
                  value={certName}
                  onChange={(e) => setCertName(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-primary focus:outline-none"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Đơn vị cấp bằng / Hiệp hội <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: National Academy of Sports Medicine (NASM)"
                  value={certIssuer}
                  onChange={(e) => setCertIssuer(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs text-white placeholder:text-zinc-500 focus:border-primary focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Ngày cấp <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={certIssueDate}
                    onChange={(e) => setCertIssueDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs text-white focus:border-primary focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-300">
                    Ngày hết hạn (nếu có)
                  </label>
                  <input
                    type="date"
                    value={certExpiryDate}
                    onChange={(e) => setCertExpiryDate(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-zinc-800 bg-zinc-900/60 px-3 py-2 text-xs text-white focus:border-primary focus:outline-none"
                  />
                </div>
              </div>

              {/* Upload tệp scan */}
              <div>
                <label className="block text-xs font-medium text-zinc-300">
                  Tệp ảnh / Bản scan chứng chỉ <span className="text-red-400">*</span>
                </label>
                <input
                  ref={certFileInputRef}
                  type="file"
                  accept="image/*,.pdf"
                  onChange={handleCertFileUpload}
                  className="hidden"
                />

                <div className="mt-1.5 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => certFileInputRef.current?.click()}
                    disabled={isUploadingCert}
                    className="inline-flex items-center gap-2 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors disabled:opacity-50 cursor-pointer"
                  >
                    {isUploadingCert ? (
                      <Loader2 className="size-4 animate-spin text-primary" />
                    ) : (
                      <Upload className="size-4 text-primary" />
                    )}
                    {isUploadingCert ? "Đang tải tệp lên..." : "Tải ảnh từ thiết bị"}
                  </button>

                  {certFileUrl && (
                    <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                      <CheckCircle2 className="size-4" />
                      <span>Đã đính kèm tệp</span>
                    </div>
                  )}
                </div>

                {certFileUrl && (
                  <div className="mt-2 relative w-32 aspect-[3/2] rounded-lg overflow-hidden border border-zinc-700">
                    <img
                      src={certFileUrl}
                      alt="Xem trước chứng chỉ"
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2.5 pt-4 border-t border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsAddCertOpen(false)}
                  className="rounded-xl border border-zinc-700 px-4 py-2 text-xs font-semibold text-zinc-300 hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  Huỷ
                </button>
                <button
                  type="submit"
                  disabled={isSubmittingCert || isUploadingCert}
                  className="inline-flex items-center gap-2 rounded-xl bg-primary px-4 py-2 text-xs font-bold text-black hover:bg-primary/90 transition-colors disabled:opacity-50 cursor-pointer"
                >
                  {isSubmittingCert ? (
                    <Loader2 className="size-4 animate-spin" />
                  ) : (
                    <Plus className="size-4" />
                  )}
                  Lưu chứng chỉ
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </OPage>
  );
}
