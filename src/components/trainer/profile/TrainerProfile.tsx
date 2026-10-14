"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/app/AuthProvider";
import { api } from "@/lib/api-client";
import { Avatar, InfoList, OPage, Panel, Stars } from "@/components/ops/kit";
import { StatusBadge } from "@/components/shared/StatusBadge";
import { Button } from "@/components/ui/button";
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
  ExternalLink,
  ZoomIn,
  X,
  Plus,
  UploadCloud,
  CheckCircle2,
  FileCheck,
  Trash2,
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
  reviewedBy?: string | null;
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
  trainerTier?: string | null;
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
  const [profile, setProfile] = useState<TrainerProfileData | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const { user, getAccessToken } = useAuth();

  // Lightbox preview
  const [lightboxImage, setLightboxImage] = useState<{
    url: string;
    title: string;
  } | null>(null);

  // Chi tiết chứng chỉ (UC-44.2)
  const [selectedCert, setSelectedCert] = useState<CertificateItem | null>(
    null,
  );

  // Resubmit status
  const [isResubmitting, setIsResubmitting] = useState(false);

  // UC-44.4: Upload Certificate modal state
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [certToDelete, setCertToDelete] = useState<CertificateItem | null>(
    null,
  );
  const [isDeletingCert, setIsDeleteingCert] = useState(false);
  const [uploadFormData, setUploadFormData] = useState({
    name: "",
    issuer: "",
    issueDate: "",
    expiryDate: "",
  });
  const [certFile, setCertFile] = useState<File | null>(null);
  const [certFilePreview, setCertFilePreview] = useState<string | null>(null);
  const [uploadedCertUrl, setUploadedCertUrl] = useState<string | null>(null);
  const [isCheckingOcr, setIsCheckingOcr] = useState(false);
  const [ocrSuccess, setOcrSuccess] = useState(false);
  const [ocrError, setOcrError] = useState<string | null>(null);
  const [isSubmittingCert, setIsSubmittingCert] = useState(false);

  // Tải thông tin hồ sơ
  const fetchTrainerProfile = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await api.get<TrainerProfileData>("/api/trainers/profile");
      setProfile(data);
    } catch (err: any) {
      const errMsg =
        err.message ||
        (err.status === 401
          ? "Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."
          : err.status === 404
            ? "Không tìm thấy thông tin hồ sơ huấn luyện viên trong hệ thống."
            : "Không thể tải dữ liệu hồ sơ huấn luyện viên từ máy chủ.");
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTrainerProfile();
  }, []);

  // Nộp lại hồ sơ xét duyệt
  const handleResubmit = async () => {
    setIsResubmitting(true);
    try {
      const data = await api.post<{ message?: string }>(
        "/api/trainers/resubmit",
      );
      toast.success(
        data.message ||
          "Đã gửi lại hồ sơ thành công! Quản trị viên sẽ tiến hành thẩm định lại.",
      );
      setProfile((prev) =>
        prev ? { ...prev, approvalStatus: "PENDING" } : null,
      );
    } catch (err: any) {
      toast.error(err.message || "Lỗi khi nộp lại hồ sơ.");
    } finally {
      setIsResubmitting(false);
    }
  };

  // UC-44.4: Reset upload modal state
  const handleOpenUploadModal = () => {
    setUploadFormData({
      name: "",
      issuer: "",
      issueDate: "",
      expiryDate: "",
    });
    setCertFile(null);
    setCertFilePreview(null);
    setUploadedCertUrl(null);
    setOcrSuccess(false);
    setOcrError(null);
    setIsCheckingOcr(false);
    setIsUploadModalOpen(true);
  };

  // UC-44.4: Xử lý chọn tệp và kiểm tra sơ bộ OCR (Google Cloud Vision & Sharp)
  const handleCertFileSelect = async (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Kiểm tra định dạng tệp (EX-01)
    if (!file.type.match(/^image\/(jpeg|jpg|png|webp)$/)) {
      const err =
        "Định dạng tệp không được hỗ trợ. Vui lòng tải lên ảnh chứng chỉ JPG, PNG hoặc WEBP.";
      setOcrError(err);
      toast.error(err);
      return;
    }

    // Kiểm tra dung lượng tệp (EX-02: Tối đa 10MB)
    if (file.size > 10 * 1024 * 1024) {
      const err = "Dung lượng tệp vượt quá giới hạn 10MB cho phép.";
      setOcrError(err);
      toast.error(err);
      return;
    }

    setCertFile(file);
    setCertFilePreview(URL.createObjectURL(file));
    setOcrSuccess(false);
    setOcrError(null);
    setUploadedCertUrl(null);
    setIsCheckingOcr(true);

    try {
      // 1. Chuyển đổi tệp sang chuỗi Base64
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      // 2. BƯỚC 3/4: Gọi API Pre-check kiểm tra độ phân giải, độ màu sắc và OCR (Google Vision API)
      const token = getAccessToken();
      const checkHeaders: HeadersInit = { "Content-Type": "application/json" };
      if (token) checkHeaders["Authorization"] = `Bearer ${token}`;

      const checkRes = await fetch("/api/trainers/certificates/pre-check", {
        method: "POST",
        headers: checkHeaders,
        body: JSON.stringify({ file: base64 }),
      });

      const checkData = await checkRes.json().catch(() => ({}));

      if (!checkRes.ok || checkData.valid === false) {
        let reason = checkData.reason;
        if (!reason) {
          const rawMsg =
            typeof checkData.message === "string" ? checkData.message : "";
          if (
            rawMsg &&
            !rawMsg.includes("Cannot ") &&
            !rawMsg.includes("POST /")
          ) {
            reason = rawMsg;
          } else {
            reason =
              "Ảnh chứng chỉ không đáp ứng tiêu chuẩn kiểm định hoặc không thể nhận dạng ký tự rõ ràng.";
          }
        }
        setOcrError(reason);
        toast.error(reason);
        setIsCheckingOcr(false);
        return;
      }

      setOcrSuccess(true);
      toast.success("Ảnh chứng chỉ hợp lệ! Đã vượt qua kiểm tra OCR.");

      // 3. Tiến hành tải ảnh lên Cloudinary sau khi đã qua bước kiểm tra
      const uploadHeaders: HeadersInit = { "Content-Type": "application/json" };
      if (token) uploadHeaders["Authorization"] = `Bearer ${token}`;

      const uploadRes = await fetch("/api/trainers/upload", {
        method: "POST",
        headers: uploadHeaders,
        body: JSON.stringify({
          file: base64,
          folder: "omnigym/trainers/certificates",
        }),
      });

      const uploadData = await uploadRes.json().catch(() => ({}));
      if (!uploadRes.ok || !uploadData.url) {
        throw new Error(
          uploadData.message || "Tải ảnh lên máy chủ lưu trữ thất bại.",
        );
      }

      setUploadedCertUrl(uploadData.url);
      toast.success("Đã tải tệp chứng chỉ lên hệ thống thành công!");
    } catch (err: any) {
      let msg =
        (err instanceof Error ? err.message : String(err)) ||
        "Không thể kiểm tra hoặc tải ảnh chứng chỉ.";
      if (msg.includes("fetch failed") || msg.includes("Cannot ")) {
        msg =
          "Lỗi kết nối máy chủ khi kiểm tra ảnh chứng chỉ. Vui lòng thử lại.";
      }
      setOcrError(msg);
      toast.error(msg);
    } finally {
      setIsCheckingOcr(false);
    }
  };

  // UC-44.4: Nộp chứng chỉ chuyên môn mới
  const handleUploadCertificateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!uploadFormData.name.trim()) {
      toast.error("Vui lòng nhập tên chứng chỉ.");
      return;
    }
    if (!uploadFormData.issuer.trim()) {
      toast.error("Vui lòng nhập đơn vị cấp chứng chỉ.");
      return;
    }
    if (!uploadFormData.issueDate) {
      toast.error("Vui lòng chọn ngày cấp chứng chỉ.");
      return;
    }
    const todayStr = new Date().toISOString().split("T")[0];
    if (uploadFormData.issueDate > todayStr) {
      toast.error(
        "Ngày cấp chứng chỉ không hợp lệ (không được lớn hơn ngày hiện tại).",
      );
      return;
    }
    if (
      uploadFormData.expiryDate &&
      uploadFormData.expiryDate <= uploadFormData.issueDate
    ) {
      toast.error("Ngày hết hạn chứng chỉ không hợp lệ (phải sau ngày cấp).");
      return;
    }
    if (!uploadedCertUrl) {
      toast.error(
        "Vui lòng tải lên tệp ảnh chứng chỉ và hoàn tất kiểm tra OCR.",
      );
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
          name: uploadFormData.name.trim(),
          issuer: uploadFormData.issuer.trim(),
          certificateUrl: uploadedCertUrl,
          issueDate: uploadFormData.issueDate,
          expiryDate: uploadFormData.expiryDate
            ? uploadFormData.expiryDate
            : undefined,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(data.message || "Tải lên chứng chỉ thất bại.");
      }

      toast.success(
        "Tải lên chứng chỉ thành công! Chứng chỉ đang chờ Quản lý kiểm định.",
      );
      setIsUploadModalOpen(false);
      await fetchTrainerProfile();
    } catch (err: any) {
      toast.error(err.message || "Đã xảy ra lỗi khi lưu chứng chỉ.");
    } finally {
      setIsSubmittingCert(false);
    }
  };

  // UC-44.3 Delete Certificates chuyên môn
  const handleDeleteCertificate = async () => {
    if (!certToDelete) return;
    setIsDeleteingCert(true);
    try {
      const token = getAccessToken();
      const headers: HeadersInit = { "Content-Type": "application/json" };
      if (token) headers["Authorization"] = `Bearer ${token}`;
      const res = await fetch(`/api/trainers/certificates/${certToDelete.id}`, {
        method: "DELETE",
        headers,
      });
      const data = await res.json().catch(() => ({}));

      if (!res.ok) {
        throw new Error(data.message || "Xóa chứng chỉ thất bại.");
      }
      toast.success("Đã xóa chứng chỉ thành công khỏi hồ sơ!");
      setCertToDelete(null); //Dóng model xác nhận
      await fetchTrainerProfile(); //Tải lại danh sách chứng chỉ
    } catch (err: any) {
      toast.error(err.message || "Đã xảy ra lỗi khi xóa chứng chỉ.");
    } finally {
      setIsDeleteingCert(false);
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
          <div className="flex items-start gap-3.5">
            <Clock className="w-6 h-6 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <h3 className="font-bold text-base text-amber-300">
                Hồ sơ Huấn luyện viên đang chờ Quản trị viên xét duyệt
              </h3>
              <p className="mt-1 text-xs sm:text-sm text-zinc-300 leading-relaxed">
                Hồ sơ được quản trị viên xét duyệt
              </p>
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
                  Hồ sơ của bạn chưa đạt yêu cầu kiểm duyệt. Vui lòng kiểm tra
                  lại thông tin, cập nhật hồ sơ cá nhân và nhấn{" "}
                  <strong>Nộp lại hồ sơ xét duyệt</strong>.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap shrink-0 items-center gap-2.5">
              <Link
                href="/trainer/profile/edit"
                className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-800 px-3.5 py-2 text-xs font-semibold text-white hover:bg-zinc-700 transition-colors border border-zinc-700"
              >
                <Edit3 className="size-3.5" />
                Chỉnh sửa hồ sơ cá nhân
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
              {data.approvalStatus !== "PENDING" && (
                <div className="mt-4 flex w-full gap-2">
                  <Link
                    href="/trainer/profile/edit"
                    className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-zinc-700 bg-zinc-800/80 px-3 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 hover:text-white transition-colors"
                  >
                    <Edit3 className="size-3.5" />
                    Cập nhật hồ sơ
                  </Link>
                </div>
              )}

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
              <span className="flex items-center gap-2">
                <CreditCard className="size-4 text-primary" />
                Căn cước công dân (CCCD)
              </span>
            }
          >
            <div className="space-y-4">
              <div>
                <span className="text-xs text-zinc-400">
                  Số định danh CCCD:
                </span>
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
                    Vui lòng tải đủ 2 mặt CCCD để hội đồng thẩm định xét duyệt
                    hồ sơ.
                  </span>
                </div>
              )}
            </div>
          </Panel>
        </div>

        {/* Right Column: Detailed Sections */}
        <div className="space-y-6 lg:col-span-2">
          {/* Thông tin cá nhân & Chuyên môn (Gộp chung 1 Panel) */}
          <Panel title="Thông tin cá nhân & Chuyên môn">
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
                  label: "Cấp bậc HLV",
                  value:
                    data.trainerTier === "MASTER"
                      ? "Master"
                      : data.trainerTier === "SENIOR"
                      ? "Senior"
                      : "Junior",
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

            <div className="mt-5 space-y-4 border-t border-zinc-800/80 pt-5">
              <div>
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Chuyên môn chính:
                </span>
                <p className="mt-1 text-sm font-medium text-emerald-400">
                  {data.specialization || "Chưa cập nhật chuyên môn"}
                </p>
              </div>
              <div className="border-t border-zinc-800/60 pt-4">
                <span className="text-xs font-semibold text-zinc-400 uppercase tracking-wider">
                  Tiểu sử / Giới thiệu bản thân:
                </span>
                <p className="mt-1 text-sm leading-relaxed text-zinc-300 whitespace-pre-line">
                  {data.bio ||
                    "Huấn luyện viên chưa cập nhật phần giới thiệu bản thân."}
                </p>
              </div>
            </div>
          </Panel>

          {/* Văn bằng & Chứng chỉ chuyên môn đã nộp (UC-44.1, UC-44.4) */}
          <section className="card-surface p-5 bg-[#0c1424]/70 border border-[#1a2438] rounded-2xl backdrop-blur-sm">
            <header className="mb-4 flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-zinc-800/40">
              <h2 className="font-bold text-white text-base flex items-center gap-2">
                <Award className="size-4 text-primary" />
                Văn bằng & Chứng chỉ chuyên môn ({data.certificates.length})
              </h2>
              <Button
                type="button"
                size="sm"
                onClick={handleOpenUploadModal}
                className="gap-1.5"
              >
                <Plus className="size-3.5" />
                Tải chứng chỉ
              </Button>
            </header>
            {data.certificates.length === 0 ? (
              <div className="py-6 text-center text-sm text-zinc-400">
                <Award className="size-8 mx-auto mb-2 text-zinc-600" />
                <p className="text-zinc-300 font-medium">
                  Chưa có chứng chỉ nào trong hồ sơ.
                </p>
                <p className="text-xs text-zinc-500 mt-1">
                  Thông tin chứng chỉ và văn bằng chuyên môn do Quản lý phòng
                  gym kiểm định.
                </p>
                <Button
                  type="button"
                  size="sm"
                  onClick={handleOpenUploadModal}
                  className="mt-4 gap-1.5"
                >
                  <Plus className="size-3.5" />
                  Tải chứng chỉ ngay
                </Button>
              </div>
            ) : (
              <ul className="space-y-3">
                {data.certificates.map((c) => (
                  <li
                    key={c.id}
                    className="rounded-xl border border-zinc-800/80 bg-zinc-900/40 p-3.5 transition-colors hover:border-zinc-700/80"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <div className="flex items-start gap-3.5 min-w-0">
                        {c.certificateUrl ? (
                          <div
                            onClick={() =>
                              setLightboxImage({
                                url: c.certificateUrl!,
                                title: `Chứng chỉ: ${c.name}`,
                              })
                            }
                            className="group relative size-16 shrink-0 overflow-hidden rounded-xl border border-zinc-700/80 bg-zinc-950 cursor-pointer shadow-sm hover:border-primary transition-all"
                            title="Bấm để xem ảnh phóng to"
                          >
                            <img
                              src={c.certificateUrl}
                              alt={c.name}
                              className="size-full object-cover transition-transform group-hover:scale-105"
                            />
                            <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity">
                              <ZoomIn className="size-4 text-white" />
                            </div>
                          </div>
                        ) : (
                          <div className="flex size-14 shrink-0 items-center justify-center rounded-xl bg-primary/10 border border-primary/20 text-primary">
                            <Award className="size-6" />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h4 className="text-sm font-bold text-white truncate">
                            {c.name}
                          </h4>
                          <div className="mt-1.5 flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => setSelectedCert(c)}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-primary hover:underline cursor-pointer"
                            >
                              Xem chi tiết
                            </button>
                            <span className="text-zinc-600 text-xs">.</span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setCertToDelete(c);
                              }}
                              className="inline-flex items-center gap-1 text-[11px] font-medium text-red-400 hover:text-red-300 transition-colors cursor-pointer"
                            >
                              <Trash2 className="size-3" />
                              Xóa
                            </button>
                            {c.certificateUrl && (
                              <>
                                <span className="text-zinc-600 text-xs">·</span>
                                <button
                                  type="button"
                                  onClick={() =>
                                    setLightboxImage({
                                      url: c.certificateUrl!,
                                      title: `Chứng chỉ: ${c.name}`,
                                    })
                                  }
                                  className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-400 hover:text-zinc-200 cursor-pointer"
                                >
                                  <ZoomIn className="size-3" />
                                  Xem phóng to
                                </button>
                                <span className="text-zinc-600 text-xs">·</span>
                                <a
                                  href={c.certificateUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-zinc-200 transition-colors"
                                >
                                  <ExternalLink className="size-3" />
                                  Mở tab mới
                                </a>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Trạng thái duyệt của chứng chỉ */}
                      <div className="flex shrink-0 items-center gap-2 self-start sm:self-center">
                        {c.status === "APPROVED" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-1 text-xs font-semibold text-emerald-400">
                            <ShieldCheck className="size-3.5" />
                            Đã xác thực
                          </span>
                        )}
                        {c.status === "PENDING" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/20 bg-amber-500/10 px-2.5 py-1 text-xs font-semibold text-amber-400">
                            <Clock className="size-3.5" />
                            Đang thẩm định
                          </span>
                        )}
                        {c.status === "REJECTED" && (
                          <span className="inline-flex items-center gap-1 rounded-full border border-red-500/20 bg-red-500/10 px-2.5 py-1 text-xs font-semibold text-red-400">
                            <AlertCircle className="size-3.5" />
                            Bị từ chối
                          </span>
                        )}
                      </div>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </section>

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

      {/* Modal Xem chi tiết chứng chỉ (UC-44.2) */}
      {selectedCert && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => setSelectedCert(null)}
        >
          <div
            className="relative w-full max-w-2xl overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <h3 className="font-bold text-base text-white flex items-center gap-2">
                <Award className="size-5 text-primary" />
                Chi tiết văn bằng & Chứng chỉ
              </h3>
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer"
              >
                <X className="size-5" />
              </button>
            </div>

            <div className="mt-5 grid gap-6 md:grid-cols-2">
              {/* Cột trái: Ảnh scan chứng chỉ */}
              <div>
                <span className="block text-xs font-semibold text-zinc-400 uppercase tracking-wider mb-2">
                  Bản scan chứng chỉ
                </span>
                {selectedCert.certificateUrl ? (
                  <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border border-zinc-800 bg-zinc-950 flex items-center justify-center">
                    <img
                      src={selectedCert.certificateUrl}
                      alt={selectedCert.name}
                      className="size-full object-contain"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity gap-2">
                      <button
                        type="button"
                        onClick={() =>
                          setLightboxImage({
                            url: selectedCert.certificateUrl!,
                            title: `Chứng chỉ: ${selectedCert.name}`,
                          })
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg bg-zinc-900/90 border border-zinc-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-zinc-800 cursor-pointer"
                      >
                        <ZoomIn className="size-3.5" /> Phóng to
                      </button>
                      <a
                        href={selectedCert.certificateUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-lg bg-primary px-3 py-1.5 text-xs font-bold text-black hover:bg-primary/90"
                      >
                        <ExternalLink className="size-3.5" /> Mở ảnh gốc
                      </a>
                    </div>
                  </div>
                ) : (
                  <div className="aspect-[4/3] w-full rounded-xl border border-dashed border-zinc-800 bg-zinc-950/60 flex flex-col items-center justify-center text-zinc-600 text-xs gap-2">
                    <Award className="size-8" />
                    <span>Không có tệp ảnh đính kèm</span>
                  </div>
                )}
              </div>

              {/* Cột phải: Thông tin chi tiết */}
              <div className="space-y-4">
                <div>
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Tên chứng chỉ / Văn bằng
                  </span>
                  <p className="mt-1 text-sm font-bold text-white leading-snug">
                    {selectedCert.name}
                  </p>
                </div>

                <div>
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Đơn vị cấp bằng
                  </span>
                  <p className="mt-0.5 text-xs text-zinc-300">
                    {selectedCert.issuer}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-2 border-t border-zinc-800/60">
                  <div>
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Ngày cấp
                    </span>
                    <p className="mt-0.5 text-xs font-mono font-medium text-zinc-200">
                      {formatDate(selectedCert.issueDate)}
                    </p>
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider">
                      Thời hạn hiệu lực
                    </span>
                    <p className="mt-0.5 text-xs font-mono font-medium text-zinc-200">
                      {selectedCert.expiryDate
                        ? formatDate(selectedCert.expiryDate)
                        : "Vô thời hạn"}
                    </p>
                  </div>
                </div>

                <div className="pt-2 border-t border-zinc-800/60">
                  <span className="text-[11px] font-semibold text-zinc-400 uppercase tracking-wider block mb-1.5">
                    Trạng thái kiểm định
                  </span>
                  {selectedCert.status === "APPROVED" && (
                    <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-emerald-400">
                        <ShieldCheck className="size-4" />
                        Đã xác thực & Công nhận
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                        Chứng chỉ đã được Quản trị viên phòng gym thẩm định và
                        hiển thị công khai trên hồ sơ của bạn.
                      </p>
                      {selectedCert.reviewedBy && (
                        <p className="mt-1.5 text-[11px] font-semibold text-emerald-300">
                          Người thẩm định: {selectedCert.reviewedBy}
                        </p>
                      )}
                    </div>
                  )}
                  {selectedCert.status === "PENDING" && (
                    <div className="rounded-xl border border-amber-500/20 bg-amber-500/10 p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-amber-400">
                        <Clock className="size-4" />
                        Đang chờ xét duyệt
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                        Chứng chỉ đang trong quá trình đối soát và kiểm tra
                        chuyên môn bởi Quản lý phòng gym.
                      </p>
                    </div>
                  )}
                  {selectedCert.status === "REJECTED" && (
                    <div className="rounded-xl border border-red-500/20 bg-red-500/10 p-3">
                      <div className="flex items-center gap-2 text-xs font-bold text-red-400">
                        <AlertCircle className="size-4" />
                        Không đạt yêu cầu
                      </div>
                      <p className="mt-1 text-[11px] text-zinc-400 leading-relaxed">
                        Chứng chỉ chưa đáp ứng đủ tiêu chuẩn kiểm định của phòng
                        gym hoặc hình ảnh scan không rõ nét.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end border-t border-zinc-800 pt-4">
              <button
                type="button"
                onClick={() => setSelectedCert(null)}
                className="rounded-xl border border-zinc-700 bg-zinc-800 px-4 py-2 text-xs font-semibold text-zinc-200 hover:bg-zinc-700 transition-colors cursor-pointer"
              >
                Đóng
              </button>
            </div>
          </div>
        </div>
      )}
      {/* Modal Tải lên chứng chỉ mới với OCR Pre-Check (UC-44.4) */}
      {isUploadModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() =>
            !isSubmittingCert && !isCheckingOcr && setIsUploadModalOpen(false)
          }
        >
          <div
            className="relative w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between pb-4 border-b border-zinc-800">
              <div>
                <h3 className="font-bold text-base text-white flex items-center gap-2">
                  <UploadCloud className="size-5 text-primary" />
                  Tải lên chứng chỉ chuyên môn
                </h3>
                <p className="text-xs text-zinc-400 mt-1">
                  Chứng chỉ được quét tự động (Sharp + Google Vision OCR) trước
                  khi gửi Quản lý phê duyệt.
                </p>
              </div>
              <button
                type="button"
                disabled={isSubmittingCert || isCheckingOcr}
                onClick={() => setIsUploadModalOpen(false)}
                className="rounded-lg p-1.5 text-zinc-400 hover:bg-zinc-800 hover:text-white transition-colors cursor-pointer disabled:opacity-50"
              >
                <X className="size-5" />
              </button>
            </div>

            <form
              onSubmit={handleUploadCertificateSubmit}
              className="mt-5 space-y-4"
            >
              {/* Tên chứng chỉ */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Tên chứng chỉ / Văn bằng{" "}
                  <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: NASM Certified Personal Trainer"
                  value={uploadFormData.name}
                  onChange={(e) =>
                    setUploadFormData({
                      ...uploadFormData,
                      name: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              {/* Đơn vị cấp */}
              <div>
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Đơn vị cấp <span className="text-red-400">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="VD: National Academy of Sports Medicine (NASM)"
                  value={uploadFormData.issuer}
                  onChange={(e) =>
                    setUploadFormData({
                      ...uploadFormData,
                      issuer: e.target.value,
                    })
                  }
                  className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white placeholder-zinc-500 focus:border-primary focus:outline-none transition-colors"
                />
              </div>

              {/* Ngày cấp & Ngày hết hạn */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Ngày cấp <span className="text-red-400">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    max={new Date().toISOString().split("T")[0]}
                    value={uploadFormData.issueDate}
                    onChange={(e) =>
                      setUploadFormData({
                        ...uploadFormData,
                        issueDate: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none transition-colors"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                    Ngày hết hạn (Nếu có)
                  </label>
                  <input
                    type="date"
                    min={uploadFormData.issueDate || undefined}
                    value={uploadFormData.expiryDate}
                    onChange={(e) =>
                      setUploadFormData({
                        ...uploadFormData,
                        expiryDate: e.target.value,
                      })
                    }
                    className="w-full rounded-xl border border-zinc-800 bg-zinc-950/70 px-3.5 py-2.5 text-sm text-white focus:border-emerald-500 focus:outline-none transition-colors"
                  />
                </div>
              </div>

              {/* Khu vực Upload ảnh & OCR Check */}
              <div className="pt-2">
                <label className="block text-xs font-semibold text-zinc-300 uppercase tracking-wider mb-1.5">
                  Tệp ảnh scan chứng chỉ <span className="text-red-400">*</span>
                </label>

                <div className="relative">
                  <input
                    type="file"
                    id="trainer-cert-upload-input"
                    accept="image/png,image/jpeg,image/jpg,image/webp"
                    disabled={isCheckingOcr || isSubmittingCert}
                    onChange={handleCertFileSelect}
                    className="hidden"
                  />
                  <label
                    htmlFor="trainer-cert-upload-input"
                    className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-5 text-center cursor-pointer transition-all ${
                      ocrError
                        ? "border-red-500/50 bg-red-500/5 hover:border-red-500"
                        : ocrSuccess
                          ? "border-emerald-500/50 bg-emerald-500/5 hover:border-emerald-500"
                          : "border-zinc-700 bg-zinc-950/50 hover:border-primary/60 hover:bg-zinc-900/40"
                    } ${isCheckingOcr ? "pointer-events-none opacity-60" : ""}`}
                  >
                    {isCheckingOcr ? (
                      <div className="flex flex-col items-center py-3">
                        <Loader2 className="size-8 animate-spin text-primary mb-2" />
                        <span className="text-sm font-semibold text-primary">
                          Đang kiểm tra sơ bộ chứng chỉ...
                        </span>
                        <span className="text-xs text-zinc-400 mt-1 max-w-xs">
                          Sharp kiểm tra độ phân giải & màu sắc; Google Vision
                          OCR kiểm tra chữ ký tự.
                        </span>
                      </div>
                    ) : certFilePreview ? (
                      <div className="flex flex-col items-center gap-3 w-full">
                        <div className="relative max-h-44 max-w-full overflow-hidden rounded-xl border border-zinc-700 bg-zinc-900">
                          <img
                            src={certFilePreview}
                            alt="Preview chứng chỉ"
                            className="max-h-44 w-auto object-contain"
                          />
                        </div>
                        <div className="flex items-center gap-2 text-xs text-zinc-400">
                          <span>{certFile?.name}</span>
                          <span>·</span>
                          <span>
                            {certFile
                              ? (certFile.size / (1024 * 1024)).toFixed(2) +
                                " MB"
                              : ""}
                          </span>
                          <span className="text-primary hover:underline ml-2">
                            Bấm để đổi ảnh
                          </span>
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-center py-2">
                        <div className="flex size-12 items-center justify-center rounded-2xl bg-primary/10 text-primary mb-2.5">
                          <UploadCloud className="size-6" />
                        </div>
                        <span className="text-sm font-bold text-white">
                          Bấm để chọn ảnh chứng chỉ
                        </span>
                        <span className="text-xs text-zinc-400 mt-1">
                          Hỗ trợ JPG, PNG, WEBP tối đa 10MB
                        </span>
                        <span className="text-[11px] text-zinc-500 mt-1">
                          Yêu cầu: Ảnh rõ nét (tối thiểu 1200x800px), có màu,
                          chứa ít nhất 100 ký tự OCR
                        </span>
                      </div>
                    )}
                  </label>
                </div>

                {/* Trạng thái sau kiểm tra OCR */}
                {ocrSuccess && (
                  <div className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-3 text-emerald-300">
                    <CheckCircle2 className="size-4 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <span className="font-bold">Ảnh chứng chỉ hợp lệ!</span>{" "}
                      Đã vượt qua kiểm định độ phân giải, màu sắc và bóc tách
                      chữ ký tự OCR thành công.
                    </div>
                  </div>
                )}

                {ocrError && (
                  <div className="mt-2.5 flex items-start gap-2.5 rounded-xl border border-red-500/30 bg-red-500/10 p-3 text-red-300">
                    <AlertCircle className="size-4 shrink-0 mt-0.5" />
                    <div className="text-xs leading-relaxed">
                      <span className="font-bold">Không đạt tiêu chuẩn:</span>{" "}
                      {ocrError}
                    </div>
                  </div>
                )}
              </div>

              {/* Nút hành động */}
              <div className="mt-6 flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
                <Button
                  type="button"
                  variant="outline"
                  disabled={isSubmittingCert || isCheckingOcr}
                  onClick={() => setIsUploadModalOpen(false)}
                >
                  Hủy
                </Button>
                <Button
                  type="submit"
                  disabled={
                    isSubmittingCert ||
                    isCheckingOcr ||
                    !uploadedCertUrl ||
                    !ocrSuccess
                  }
                  className="gap-2"
                >
                  {isSubmittingCert ? (
                    <>
                      <Loader2 className="size-4 animate-spin" />
                      Đang lưu chứng chỉ...
                    </>
                  ) : (
                    <>
                      <FileCheck className="size-4" />
                      Gửi duyệt chứng chỉ
                    </>
                  )}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {/* Modal Xác nhận xóa chứng chỉ (UC-44.3) */}
      {certToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          onClick={() => !isDeletingCert && setCertToDelete(null)}
        >
          <div
            className="relative w-full max-w-md overflow-hidden rounded-2xl border border-zinc-800 bg-[#0c1220] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3 text-red-400">
              <div className="flex size-10 items-center justify-center rounded-xl bg-red-500/10 border border-red-500/20">
                <Trash2 className="size-5" />
              </div>
              <div>
                <h3 className="font-bold text-base text-white">
                  Xác nhận xóa chứng chỉ
                </h3>
                <p className="text-xs text-zinc-400">
                  Hành động này không thể hoàn tác
                </p>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-zinc-800 bg-zinc-950/60 p-3.5 text-xs text-zinc-300">
              <p>Bạn có chắc chắn muốn xóa chứng chỉ:</p>
              <p className="font-bold text-white mt-1 text-sm">
                {certToDelete.name}
              </p>
              {certToDelete.status === "APPROVED" && (
                <p className="mt-2 text-amber-400 text-[11px] leading-relaxed">
                  Lưu ý: Đây là chứng chỉ đã được Quản lý xác thực. Nếu xóa,
                  chứng chỉ sẽ bị gỡ bỏ khỏi hồ sơ công khai của bạn.
                </p>
              )}
            </div>

            <div className="mt-6 flex items-center justify-end gap-3 border-t border-zinc-800 pt-4">
              <Button
                type="button"
                variant="outline"
                disabled={isDeletingCert}
                onClick={() => setCertToDelete(null)}
              >
                Hủy
              </Button>
              <Button
                type="button"
                variant="destructive"
                disabled={isDeletingCert}
                onClick={handleDeleteCertificate}
                className="gap-2"
              >
                {isDeletingCert ? (
                  <>
                    <Loader2 className="size-4 animate-spin" />
                    Đang xóa...
                  </>
                ) : (
                  <>
                    <Trash2 className="size-4" />
                    Xác nhận xóa
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      )}
    </OPage>
  );
}
