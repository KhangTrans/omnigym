"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  Flame,
  Upload,
  Video,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Dumbbell,
  Info,
  Sparkles,
  RotateCcw,
  Trash2,
  Inbox,
  Save,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";

const MUSCLE_GROUPS = [
  "Ngực",
  "Lưng",
  "Bụng",
  "Chân",
  "Vai",
  "Tay trước",
  "Tay sau",
];

const EQUIPMENTS = [
  "Tạ đơn",
  "Tạ đòn",
  "Máy khối",
  "Dây cáp",
  "Trọng lượng cơ thể",
];

const LEVELS = ["Mới bắt đầu", "Trung bình", "Nâng cao"];

interface ExerciseDetailResponse {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  videoUrl: string | null;
  instruction: string | null;
  isCustom: boolean;
  acc_id: string | null;
}

/**
 * Phân tách nội dung kỹ thuật từ cơ sở dữ liệu thành 3 khối nhập liệu
 */
function parseInstruction(rawInstruction: string | null | undefined) {
  if (!rawInstruction) return { steps: "", breathing: "", commonErrors: "" };

  const raw = rawInstruction.trim();

  const stepsMatch = raw.match(
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Các bước thực hiện|Tư thế chuẩn|Hướng dẫn thực hiện)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Nhịp thở|Kỹ thuật thở|Lỗi sai|Lưu ý|Chú ý)|$))/i
  );
  const breathingMatch = raw.match(
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Nhịp thở chuẩn|Kỹ thuật thở|Nhịp thở)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Lỗi sai|Lưu ý|Chú ý|Các bước)|$))/i
  );
  const errorsMatch = raw.match(
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Lỗi sai thường gặp cần tránh|Lỗi sai thường gặp|Lỗi sai|Lỗi thường gặp|Lưu ý an toàn)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Nhịp thở|Các bước)|$))/i
  );

  if (stepsMatch || breathingMatch || errorsMatch) {
    return {
      steps: stepsMatch ? stepsMatch[1].trim() : "",
      breathing: breathingMatch ? breathingMatch[1].trim() : "",
      commonErrors: errorsMatch ? errorsMatch[1].trim() : "",
    };
  }

  return {
    steps: raw,
    breathing: "",
    commonErrors: "",
  };
}

export default function AdminExerciseEditPage() {
  const params = useParams();
  const router = useRouter();
  const rawId = (params?.id as string) || undefined;
  const id = rawId ? decodeURIComponent(rawId).replace(/^\$/, "") : undefined;

  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  // Loading state
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Form State
  const [originalName, setOriginalName] = useState("");
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("Ngực");
  const [equipment, setEquipment] = useState("Tạ đòn");
  const [customEquipment, setCustomEquipment] = useState("");
  const [level, setLevel] = useState("Trung bình");
  const [steps, setSteps] = useState("");
  const [breathing, setBreathing] = useState("");
  const [commonErrors, setCommonErrors] = useState("");

  // Video State
  const [originalVideoUrl, setOriginalVideoUrl] = useState<string | null>(null);
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Submit State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // 1. Nạp dữ liệu ban đầu từ API
  useEffect(() => {
    let ignore = false;

    async function loadData() {
      if (!id) return;
      try {
        const token = await getAccessToken();
        const res = await fetch(`/api/exercises/${id}`, {
          headers: {
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });

        if (!res.ok) {
          throw new Error("Không tìm thấy thông tin bài tập cần cập nhật.");
        }

        const data: ExerciseDetailResponse = await res.json();
        if (ignore) return;

        setOriginalName(data.name);
        setName(data.name);
        setMuscleGroup(data.muscle_group || "Ngực");

        // Handle Equipment
        if (data.equipment) {
          if (EQUIPMENTS.includes(data.equipment)) {
            setEquipment(data.equipment);
            setCustomEquipment("");
          } else {
            setEquipment("Khác");
            setCustomEquipment(data.equipment);
          }
        } else {
          setEquipment("Tạ đòn");
          setCustomEquipment("");
        }

        // Parse instructions
        const parsed = parseInstruction(data.instruction);
        setSteps(parsed.steps);
        setBreathing(parsed.breathing);
        setCommonErrors(parsed.commonErrors);

        // Handle Video
        setOriginalVideoUrl(data.videoUrl);
        setVideoUrl(data.videoUrl || "");
        setVideoPreviewUrl(data.videoUrl || null);
      } catch (err: unknown) {
        if (ignore) return;
        const message =
          err instanceof Error
            ? err.message
            : "Không tìm thấy thông tin bài tập cần cập nhật.";
        setLoadError(message);
        toast.error("Lỗi tải dữ liệu", message);
      } finally {
        if (!ignore) {
          setIsLoading(false);
        }
      }
    }

    loadData();

    return () => {
      ignore = true;
    };
  }, [id, getAccessToken, toast]);

  // 2. Xử lý tải lên video mới từ thiết bị
  const handleVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate video format
    const validTypes = ["video/mp4", "video/webm", "video/quicktime", "video/mov"];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp4|webm|mov)$/i)) {
      toast.error(
        "Định dạng video không hợp lệ",
        "Hệ thống chỉ hỗ trợ tệp định dạng MP4, WEBM hoặc MOV."
      );
      return;
    }

    // Validate size (max 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(
        "Dung lượng video vượt quá giới hạn",
        "Video thị phạm không được vượt quá 50MB."
      );
      return;
    }

    setVideoFile(file);
    const localUrl = URL.createObjectURL(file);
    setVideoPreviewUrl(localUrl);

    // Bắt đầu upload lên Cloudinary
    setIsUploadingVideo(true);
    setUploadProgress(15);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = event.target?.result as string;
        setUploadProgress(45);

        try {
          const token = await getAccessToken();
          setUploadProgress(70);

          const res = await fetch("/api/exercises/upload-video", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              ...(token ? { Authorization: `Bearer ${token}` } : {}),
            },
            body: JSON.stringify({
              video: base64Data,
              folder: "omnigym/exercises/videos",
            }),
          });

          setUploadProgress(90);
          const data = await res.json();

          if (!res.ok) {
            throw new Error(data.message || "Tải video lên máy chủ thất bại.");
          }

          setVideoUrl(data.videoUrl);
          setVideoPreviewUrl(data.videoUrl);
          setUploadProgress(100);
          toast.success(
            "Tải video thị phạm thành công",
            "Video mới đã sẵn sàng trên hệ thống lưu trữ đám mây."
          );
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "Không thể kết nối đến máy chủ.";
          toast.error("Lỗi tải video", message);
          setVideoPreviewUrl(originalVideoUrl);
          setVideoFile(null);
          setVideoUrl(originalVideoUrl || "");
        } finally {
          setIsUploadingVideo(false);
        }
      };

      reader.readAsDataURL(file);
    } catch {
      setIsUploadingVideo(false);
      toast.error("Lỗi đọc tệp", "Không thể xử lý tệp video đã chọn.");
    }
  };

  // Xóa video hiện tại
  const handleRemoveVideo = () => {
    setVideoFile(null);
    setVideoUrl("");
    if (videoPreviewUrl && videoPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoPreviewUrl(null);
    setUploadProgress(0);
  };

  // Khôi phục video ban đầu
  const handleRestoreOriginalVideo = () => {
    setVideoFile(null);
    setVideoUrl(originalVideoUrl || "");
    setVideoPreviewUrl(originalVideoUrl || null);
    setUploadProgress(0);
    toast.info("Đã khôi phục video", "Đã khôi phục về video ban đầu của bài tập.");
  };

  // 3. Kiểm tra dữ liệu hợp lệ phía client
  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!name.trim()) {
      errors.name = "Vui lòng nhập tên bài tập.";
    } else if (name.trim().length < 3) {
      errors.name = "Tên bài tập phải có độ dài tối thiểu 3 ký tự.";
    } else if (name.trim().length > 100) {
      errors.name = "Tên bài tập không được vượt quá 100 ký tự.";
    }

    if (!muscleGroup.trim()) {
      errors.muscleGroup = "Vui lòng chọn nhóm cơ chính.";
    }

    if (!steps.trim()) {
      errors.steps = "Vui lòng nhập các bước chuyển động kỹ thuật chuẩn.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 4. Submit form cập nhật
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Thông tin chưa hợp lệ",
        "Vui lòng kiểm tra lại các trường thông tin bắt buộc được đánh dấu đỏ."
      );
      return;
    }

    if (isUploadingVideo) {
      toast.warning(
        "Đang xử lý video",
        "Vui lòng chờ quá trình tải video lên máy chủ hoàn tất trước khi lưu."
      );
      return;
    }

    // Ghép nối nội dung hướng dẫn hoàn chỉnh
    const combinedInstructions = [
      "1. Các bước thực hiện:",
      steps.trim(),
      breathing.trim() ? `\n2. Nhịp thở chuẩn:\n${breathing.trim()}` : "",
      commonErrors.trim() ? `\n3. Lỗi sai thường gặp cần tránh:\n${commonErrors.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const determinedEquipment =
      equipment === "Khác" && customEquipment.trim()
        ? customEquipment.trim()
        : equipment;

    setIsSubmitting(true);

    try {
      const token = await getAccessToken();

      const res = await fetch(`/api/exercises/${id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          name: name.trim(),
          muscle_group: muscleGroup.trim(),
          equipment: determinedEquipment,
          level: level.trim(),
          videoUrl: videoUrl.trim() || undefined,
          instruction: combinedInstructions,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (res.status === 409 || data.message?.includes("tồn tại")) {
          toast.error(
            "Tên bài tập đã tồn tại",
            "Tên bài tập đã tồn tại trong hệ thống. Vui lòng chọn tên khác."
          );
          setFieldErrors((prev) => ({
            ...prev,
            name: "Tên bài tập này đã có trong kho dữ liệu chung.",
          }));
        } else {
          toast.error("Lỗi cập nhật bài tập", data.message || "Không thể cập nhật bài tập.");
        }
        return;
      }

      toast.success(
        "Cập nhật thành công",
        "Cập nhật bài tập thành công!"
      );

      // Chuyển hướng về trang chi tiết bài tập
      router.push(`/admin/exercises/${id}`);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Lỗi kết nối máy chủ.";
      toast.error("Lỗi lưu dữ liệu", message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Kho bài tập chuẩn
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Chỉnh sửa bài tập</span>
        </div>
        <div className="p-20 flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-zinc-400">Đang truy xuất thông tin bài tập từ hệ thống...</p>
        </div>
      </div>
    );
  }

  if (loadError || !name) {
    return (
      <div className="space-y-6 pb-12 max-w-5xl mx-auto">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
            Kho bài tập chuẩn
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Không tìm thấy bài tập</span>
        </div>
        <div className="p-16 rounded-xl border border-zinc-800 bg-zinc-900/30 text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Không tìm thấy thông tin bài tập cần cập nhật.
            </h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              Bài tập này có thể đã bị xóa hoặc đường dẫn liên kết không chính xác.
            </p>
          </div>
          <Link
            href="/admin/exercises"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 rounded-lg transition"
          >
            <ArrowLeft className="w-4 h-4" />
            Quay lại kho bài tập
          </Link>
        </div>
      </div>
    );
  }

  const isVideoChanged = videoUrl !== (originalVideoUrl || "");

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/exercises/${id}`}
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            title="Quay lại trang chi tiết bài tập"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
              <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
                Kho bài tập
              </Link>
              <span>/</span>
              <Link href={`/admin/exercises/${id}`} className="hover:text-zinc-200 transition">
                {originalName}
              </Link>
              <span>/</span>
              <span className="text-emerald-400">Chỉnh sửa</span>
            </div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-emerald-400" />
              Chỉnh Sửa Bài Tập: {originalName}
            </h1>
          </div>
        </div>

        <Link
          href={`/admin/exercises/${id}`}
          className="text-xs text-zinc-400 hover:text-zinc-200 transition px-3 py-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-900"
        >
          Hủy / Quay lại
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Info Column (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* General Info Card */}
            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-5">
              <div className="border-b border-zinc-800/80 pb-3 flex items-center justify-between">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Dumbbell className="w-4 h-4 text-emerald-400" />
                  Thông Tin Bài Tập
                </h2>
                <span className="text-[11px] text-zinc-500 font-medium">Bắt buộc nhập</span>
              </div>

              {/* Tên bài tập */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
                  <span>
                    Tên bài tập <span className="text-rose-500">*</span>
                  </span>
                  <span className="text-[11px] text-zinc-500">{name.length}/100 ký tự</span>
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    if (fieldErrors.name) {
                      setFieldErrors((prev) => ({ ...prev, name: "" }));
                    }
                  }}
                  placeholder="Ví dụ: Barbell Bench Press (Đẩy ngực ngang tạ đòn)..."
                  maxLength={100}
                  className={`w-full px-3.5 py-2.5 text-xs bg-zinc-900 border rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none transition ${
                    fieldErrors.name
                      ? "border-rose-500 focus:border-rose-500 bg-rose-500/5"
                      : "border-zinc-800 focus:border-emerald-500"
                  }`}
                />
                {fieldErrors.name && (
                  <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                    <AlertTriangle className="w-3 h-3" />
                    {fieldErrors.name}
                  </p>
                )}
              </div>

              {/* Nhóm cơ & Dụng cụ */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">
                    Nhóm cơ chính <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={muscleGroup}
                    onChange={(e) => setMuscleGroup(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-500"
                  >
                    {MUSCLE_GROUPS.map((mg) => (
                      <option key={mg} value={mg}>
                        {mg}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">
                    Thiết bị / Dụng cụ tập luyện
                  </label>
                  <select
                    value={equipment}
                    onChange={(e) => setEquipment(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-500"
                  >
                    {EQUIPMENTS.map((eq) => (
                      <option key={eq} value={eq}>
                        {eq}
                      </option>
                    ))}
                    <option value="Khác">Dụng cụ khác...</option>
                  </select>
                </div>
              </div>

              {equipment === "Khác" && (
                <div className="space-y-1.5 animate-in fade-in">
                  <label className="text-xs font-medium text-zinc-300">Nhập tên dụng cụ khác</label>
                  <input
                    type="text"
                    value={customEquipment}
                    onChange={(e) => setCustomEquipment(e.target.value)}
                    placeholder="Nhập tên dụng cụ chuyên biệt..."
                    className="w-full px-3.5 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              {/* Mức độ vận động */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-300">Mức độ vận động khuyến nghị</label>
                <div className="grid grid-cols-3 gap-3">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setLevel(lvl)}
                      className={`py-2 px-3 text-xs rounded-xl border font-medium transition text-center ${
                        level === lvl
                          ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-400"
                          : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {lvl}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Technical Instructions Card */}
            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-5">
              <div className="border-b border-zinc-800/80 pb-3">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-emerald-400" />
                  Kỹ Thuật Thực Hiện Chi Tiết
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Cung cấp các bước chuyển động chuẩn, nhịp thở và các lỗi sai thường gặp để bảo đảm an toàn
                </p>
              </div>

              {/* Các bước thực hiện */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Các bước thực hiện chuẩn <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={4}
                  value={steps}
                  onChange={(e) => {
                    setSteps(e.target.value);
                    if (fieldErrors.steps) {
                      setFieldErrors((prev) => ({ ...prev, steps: "" }));
                    }
                  }}
                  placeholder="Bước 1: Nằm ngửa trên ghế, hai chân chạm sàn chắc chắn...&#10;Bước 2: Nắm thanh đòn rộng hơn vai, hạ tạ kiểm soát xuống ngang ngực...&#10;Bước 3: Dùng cơ ngực đẩy tạ thẳng lên về vị trí ban đầu."
                  className={`w-full px-3.5 py-2.5 text-xs bg-zinc-900 border rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none transition ${
                    fieldErrors.steps
                      ? "border-rose-500 focus:border-rose-500 bg-rose-500/5"
                      : "border-zinc-800 focus:border-emerald-500"
                  }`}
                />
                {fieldErrors.steps && (
                  <p className="text-[11px] text-rose-400 flex items-center gap-1 mt-1">
                    <AlertTriangle className="w-3 h-3" />
                    {fieldErrors.steps}
                  </p>
                )}
              </div>

              {/* Nhịp thở chuẩn */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Kỹ thuật nhịp thở</label>
                <textarea
                  rows={2}
                  value={breathing}
                  onChange={(e) => setBreathing(e.target.value)}
                  placeholder="Ví dụ: Hít sâu bằng mũi trong pha hạ tạ xuống ngực; Thở dứt khoát bằng miệng khi đẩy tạ lên đỉnh chuyển động."
                  className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Lỗi sai thường gặp */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Lỗi sai thường gặp & Cảnh báo chấn thương
                </label>
                <textarea
                  rows={2}
                  value={commonErrors}
                  onChange={(e) => setCommonErrors(e.target.value)}
                  placeholder="Ví dụ: Cong võng lưng dưới quá đà; Cổ tay bị gập ra sau; Thả tạ rơi tự do đập vào xương ức..."
                  className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
              </div>
            </div>
          </div>

          {/* Video Demonstration Column (1 col) */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-5">
              <div className="border-b border-zinc-800/80 pb-3">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Video className="w-4 h-4 text-purple-400" />
                  Video Thị Phạm Chuẩn
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Xem và cập nhật video thị phạm trên máy chủ lưu trữ đám mây CDN
                </p>
              </div>

              {/* Video Player or Empty Box */}
              {videoPreviewUrl ? (
                <div className="space-y-3">
                  <div className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-black aspect-video flex items-center justify-center">
                    <video
                      src={videoPreviewUrl}
                      controls
                      className="w-full h-full object-contain"
                      preload="metadata"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveVideo}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-zinc-300 hover:text-white hover:bg-rose-600 transition"
                      title="Xóa video hiện tại"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {videoFile && (
                    <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between text-xs">
                      <div className="truncate max-w-[180px]">
                        <p className="text-zinc-200 font-medium truncate">{videoFile.name}</p>
                        <p className="text-[10px] text-zinc-500">
                          {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                      <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Video mới
                      </span>
                    </div>
                  )}

                  {/* Video Control Buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 transition">
                      <Upload className="w-3.5 h-3.5 text-purple-400" />
                      <span>Thay đổi video</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/mov"
                        onChange={handleVideoSelect}
                        className="hidden"
                        disabled={isUploadingVideo}
                      />
                    </label>

                    <button
                      type="button"
                      onClick={handleRemoveVideo}
                      className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/30 text-xs font-medium text-zinc-400 hover:text-rose-400 transition flex items-center gap-1.5"
                      title="Xóa video hiện tại"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Xóa</span>
                    </button>

                    {isVideoChanged && originalVideoUrl && (
                      <button
                        type="button"
                        onClick={handleRestoreOriginalVideo}
                        className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-400 hover:text-white transition flex items-center gap-1.5"
                        title="Khôi phục video ban đầu"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                        <span>Khôi phục</span>
                      </button>
                    )}
                  </div>
                </div>
              ) : (
                <div className="border-2 border-dashed border-zinc-800 hover:border-zinc-700 rounded-2xl p-6 text-center transition flex flex-col items-center justify-center space-y-3 bg-zinc-900/30">
                  <div className="p-3 rounded-full bg-purple-500/10 text-purple-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-200">
                      Chưa có video thị phạm
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Hỗ trợ MP4, WEBM, MOV (Tối đa 50MB)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition">
                      <span>Tải lên video</span>
                      <input
                        type="file"
                        accept="video/mp4,video/webm,video/quicktime,video/mov"
                        onChange={handleVideoSelect}
                        className="hidden"
                        disabled={isUploadingVideo}
                      />
                    </label>

                    {originalVideoUrl && (
                      <button
                        type="button"
                        onClick={handleRestoreOriginalVideo}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                        <span>Khôi phục cũ</span>
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* Upload Progress Bar */}
              {isUploadingVideo && (
                <div className="space-y-2 p-3 rounded-xl bg-purple-500/5 border border-purple-500/20">
                  <div className="flex items-center justify-between text-xs text-purple-300">
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Đang tải video mới lên Cloudinary CDN...
                    </span>
                    <span className="font-semibold">{uploadProgress}%</span>
                  </div>
                  <div className="w-full h-1.5 bg-zinc-800 rounded-full overflow-hidden">
                    <div
                      className="h-full bg-purple-500 transition-all duration-300 rounded-full"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}

              {/* Optional URL input */}
              <div className="pt-2 border-t border-zinc-800/80 space-y-1.5">
                <label className="text-[11px] font-medium text-zinc-400">
                  Hoặc dán trực tiếp đường dẫn video (nếu có sẵn)
                </label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => {
                    setVideoUrl(e.target.value);
                    setVideoPreviewUrl(e.target.value || null);
                  }}
                  placeholder="https://res.cloudinary.com/... hoặc link video"
                  className="w-full px-3 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Sync Notice Card */}
            <div className="p-5 rounded-2xl border border-blue-500/20 bg-blue-500/5 space-y-3">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-300 space-y-1 leading-relaxed">
                  <p className="font-semibold text-blue-400">Đồng bộ tức thì</p>
                  <p className="text-zinc-400">
                    Thông tin sau khi cập nhật sẽ ngay lập tức được áp dụng cho toàn bộ Huấn luyện viên và Hội viên đang tham chiếu bài tập này trong hệ thống.
                  </p>
                </div>
              </div>
            </div>

            {/* Actions Card */}
            <div className="p-5 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-3">
              <button
                type="submit"
                disabled={isSubmitting || isUploadingVideo}
                className="w-full py-3 px-4 rounded-xl text-xs font-semibold text-zinc-950 bg-emerald-500 hover:bg-emerald-400 active:scale-[0.98] transition shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Đang lưu thay đổi...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Lưu Thay Đổi
                  </>
                )}
              </button>

              <Link
                href={`/admin/exercises/${id}`}
                className="block text-center w-full py-2.5 px-4 rounded-xl text-xs font-medium text-zinc-400 bg-zinc-900 hover:bg-zinc-800 hover:text-white transition"
              >
                Hủy / Quay lại
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
