"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Flame,
  Upload,
  Video,
  Play,
  X,
  CheckCircle2,
  AlertTriangle,
  Loader2,
  Dumbbell,
  Info,
  Sparkles,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";

const MUSCLE_GROUPS = [
  "Ngực",
  "Lưng / Xô",
  "Chân / Đùi",
  "Vai",
  "Tay trước",
  "Tay sau",
  "Cơ bụng / Core",
  "Cardio / Toàn thân",
];

const EQUIPMENTS = [
  "Tạ đơn (Dumbbell)",
  "Tạ đòn (Barbell)",
  "Máy khối (Machine)",
  "Máy cáp (Cable)",
  "Dây kháng lực (Resistance Band)",
  "Trọng lượng cơ thể (Bodyweight)",
  "Bóng tập (Gym Ball)",
  "Không dụng cụ",
];

const LEVELS = ["Mới bắt đầu", "Trung bình", "Nâng cao"];

export default function AdminExerciseCreatePage() {
  const router = useRouter();
  const { getAccessToken } = useAuth();
  const { toast } = useToast();

  // Form State
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("Ngực");
  const [equipment, setEquipment] = useState("Tạ đòn (Barbell)");
  const [customEquipment, setCustomEquipment] = useState("");
  const [level, setLevel] = useState("Trung bình");
  const [steps, setSteps] = useState("");
  const [breathing, setBreathing] = useState("");
  const [commonErrors, setCommonErrors] = useState("");

  // Video Upload State
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Xử lý chọn video từ thiết bị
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

    // Bắt đầu quá trình tải lên CDN Cloudinary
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
            "Video đã sẵn sàng trên hệ thống lưu trữ đám mây."
          );
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Không thể kết nối đến máy chủ.";
          toast.error("Lỗi tải video", message);
          setVideoPreviewUrl(null);
          setVideoFile(null);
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

  const handleRemoveVideo = () => {
    setVideoFile(null);
    setVideoUrl("");
    if (videoPreviewUrl && videoPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoPreviewUrl(null);
    setUploadProgress(0);
  };

  // Validate Form Client-side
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Thông tin chưa đầy đủ",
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

      const res = await fetch("/api/exercises", {
        method: "POST",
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
            "Tên bài tập đã tồn tại trong hệ thống. Vui lòng kiểm tra lại hoặc đổi tên khác."
          );
          setFieldErrors((prev) => ({
            ...prev,
            name: "Tên bài tập này đã có trong kho dữ liệu chung.",
          }));
        } else {
          toast.error("Lỗi khởi tạo bài tập", data.message || "Không thể lưu bài tập.");
        }
        return;
      }

      toast.success(
        "Thêm bài tập thành công",
        "Bài tập chuẩn mới đã được lưu vào kho hệ thống và hiển thị công khai cho toàn thể phòng gym."
      );

      // Chuyển hướng về trang danh sách bài tập
      router.push("/admin/exercises");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Lỗi kết nối máy chủ.";
      toast.error("Lỗi lưu dữ liệu", message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <Link
            href="/admin/exercises"
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            title="Quay lại danh sách bài tập"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-emerald-400" />
              Khai Báo Bài Tập Chuẩn Mới
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Thêm bài tập mẫu vào kho dữ liệu chung của toàn hệ thống phòng gym
            </p>
          </div>
        </div>

        <Link
          href="/admin/exercises"
          className="text-xs text-zinc-400 hover:text-zinc-200 transition"
        >
          Hủy bỏ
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
                  Tải video ngắn hướng dẫn trực tiếp lên máy chủ lưu trữ đám mây CDN
                </p>
              </div>

              {/* Uploader Box */}
              {!videoPreviewUrl ? (
                <div className="border-2 border-dashed border-zinc-800 hover:border-zinc-700 rounded-2xl p-6 text-center transition flex flex-col items-center justify-center space-y-3 bg-zinc-900/30">
                  <div className="p-3 rounded-full bg-purple-500/10 text-purple-400">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-zinc-200">
                      Chọn video thị phạm từ thiết bị
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Hỗ trợ MP4, WEBM, MOV (Tối đa 50MB)
                    </p>
                  </div>

                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition">
                    <span>Chọn tệp video</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/mov"
                      onChange={handleVideoSelect}
                      className="hidden"
                      disabled={isUploadingVideo}
                    />
                  </label>
                </div>
              ) : (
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
                      title="Gỡ bỏ video này"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  {videoFile && (
                    <div className="p-3 rounded-xl bg-zinc-900/80 border border-zinc-800 flex items-center justify-between text-xs">
                      <div className="truncate max-w-[200px]">
                        <p className="text-zinc-200 font-medium truncate">{videoFile.name}</p>
                        <p className="text-[10px] text-zinc-500">
                          {(videoFile.size / (1024 * 1024)).toFixed(2)} MB
                        </p>
                      </div>
                      <span className="text-[11px] font-medium text-emerald-400 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Đã sẵn sàng
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* Upload Progress Bar */}
              {isUploadingVideo && (
                <div className="space-y-2 p-3 rounded-xl bg-purple-500/5 border border-purple-500/20">
                  <div className="flex items-center justify-between text-xs text-purple-300">
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Đang đẩy video lên Cloudinary CDN...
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
                    setVideoPreviewUrl(e.target.value);
                  }}
                  placeholder="https://res.cloudinary.com/... hoặc link video"
                  className="w-full px-3 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Publish Notice Card */}
            <div className="p-5 rounded-2xl border border-blue-500/20 bg-blue-500/5 space-y-3">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-300 space-y-1 leading-relaxed">
                  <p className="font-semibold text-blue-400">Quyền riêng tư & Bản quyền</p>
                  <p className="text-zinc-400">
                    Bài tập do Quản lý tạo sẽ mang cờ chuẩn chung của toàn hệ thống, ngay lập tức xuất hiện trong thư viện tra cứu cho toàn bộ Huấn luyện viên và Hội viên.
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
                    Đang lưu bài tập...
                  </>
                ) : (
                  <>
                    <Flame className="w-4 h-4" />
                    Lưu Bài Tập Vào Kho Chung
                  </>
                )}
              </button>

              <Link
                href="/admin/exercises"
                className="block text-center w-full py-2.5 px-4 rounded-xl text-xs font-medium text-zinc-400 bg-zinc-900 hover:bg-zinc-800 hover:text-white transition"
              >
                Quay lại danh sách bài tập
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
