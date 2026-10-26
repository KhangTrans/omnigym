"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  Video,
  X,
  Loader2,
  CheckCircle2,
  AlertTriangle,
  Info,
} from "lucide-react";

import { ButtonLink, Field, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";

const EX = { label: "Bài tập", to: "/trainer/exercises" };

const MUSCLE_GROUPS = [
  "Ngực",
  "Lưng",
  "Bụng",
  "Chân",
  "Vai",
  "Tay trước",
  "Tay sau",
  "Toàn thân",
];

const EQUIPMENTS = [
  "Tạ đơn",
  "Tạ đòn",
  "Máy khối",
  "Dây cáp",
  "Trọng lượng cơ thể",
  "Ghế tập",
  "Dây kháng lực",
  "Khác",
];

const LEVELS = ["Mới bắt đầu", "Trung bình", "Nâng cao"];

export function TrainerExerciseCreate() {
  const router = useRouter();
  const { toast } = useToast();

  // Form State
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("Ngực");
  const [equipment, setEquipment] = useState("Tạ đòn");
  const [customEquipment, setCustomEquipment] = useState("");
  const [level, setLevel] = useState("Mới bắt đầu");
  const [steps, setSteps] = useState("");
  const [breathing, setBreathing] = useState("");
  const [safetyNotes, setSafetyNotes] = useState("");

  // Video State
  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // Xử lý tải video thị phạm lên CDN Cloudinary
  const handleVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Kiểm tra định dạng video
    const validTypes = ["video/mp4", "video/webm", "video/quicktime", "video/mov"];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp4|webm|mov)$/i)) {
      toast.error(
        "Định dạng video không hợp lệ",
        "Hệ thống chỉ hỗ trợ tệp video định dạng MP4, WEBM hoặc MOV."
      );
      return;
    }

    // Kiểm tra dung lượng (tối đa 50MB)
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

    setIsUploadingVideo(true);
    setUploadProgress(15);

    try {
      const reader = new FileReader();
      reader.onload = async (event) => {
        const base64Data = event.target?.result as string;
        setUploadProgress(45);

        try {
          setUploadProgress(70);
          const data = await api.post("/api/exercises/upload-video", {
            video: base64Data,
            folder: "omnigym/exercises/videos",
          });

          setUploadProgress(90);
          setVideoUrl(data.videoUrl);
          setVideoPreviewUrl(data.videoUrl);
          setUploadProgress(100);
          toast.success(
            "Tải video thị phạm thành công",
            "Video đã được tải lên máy chủ lưu trữ và sẵn sàng hiển thị."
          );
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "Không thể kết nối đến máy chủ.";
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

  // Kiểm tra tính hợp lệ dữ liệu
  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!name.trim()) {
      errors.name = "Vui lòng nhập tên bài tập tùy chỉnh.";
    } else if (name.trim().length < 3) {
      errors.name = "Tên bài tập phải có độ dài tối thiểu 3 ký tự.";
    } else if (name.trim().length > 100) {
      errors.name = "Tên bài tập không được vượt quá 100 ký tự.";
    }

    if (!muscleGroup.trim()) {
      errors.muscleGroup = "Vui lòng chọn nhóm cơ chính.";
    }

    if (!steps.trim()) {
      errors.steps = "Vui lòng nhập các bước thực hiện kỹ thuật.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (ev: React.FormEvent) => {
    ev.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Thông tin chưa đầy đủ",
        "Vui lòng kiểm tra lại các trường bắt buộc có đánh dấu cảnh báo."
      );
      return;
    }

    if (isUploadingVideo) {
      toast.warning(
        "Đang xử lý video",
        "Vui lòng chờ quá trình tải video lên máy chủ hoàn tất trước khi lưu bài tập."
      );
      return;
    }

    // Ghép nối cấu trúc nội dung hướng dẫn chuẩn (tương thích parseExerciseInstruction)
    const combinedInstructions = [
      "1. Các bước thực hiện:",
      steps.trim(),
      breathing.trim() ? `\n2. Nhịp thở chuẩn:\n${breathing.trim()}` : "",
      safetyNotes.trim()
        ? `\n3. Lưu ý an toàn & Lỗi sai thường gặp:\n${safetyNotes.trim()}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    const determinedEquipment =
      equipment === "Khác" && customEquipment.trim()
        ? customEquipment.trim()
        : equipment;

    setIsSubmitting(true);

    try {
      await api.post("/api/exercises/custom", {
        name: name.trim(),
        muscle_group: muscleGroup.trim(),
        equipment: determinedEquipment,
        level: level.trim() || "Mới bắt đầu",
        videoUrl: videoUrl.trim() || undefined,
        instruction: combinedInstructions,
      });

      toast.success(
        "Tạo bài tập thành công",
        "Bài tập tùy chỉnh mới đã được thêm vào danh mục bài tập cá nhân của bạn."
      );

      router.push("/trainer/exercises");
    } catch (err: any) {
      if (err.status === 409 || err.message?.includes("trùng") || err.message?.includes("đã có")) {
        toast.error(
          "Tên bài tập đã tồn tại",
          "Bạn đã có một bài tập tùy chỉnh với tên này trong danh mục cá nhân. Vui lòng đổi tên khác."
        );
        setFieldErrors((prev) => ({
          ...prev,
          name: "Bạn đã có một bài tập tùy chỉnh mang tên này.",
        }));
      } else {
        toast.error(
          "Lỗi khởi tạo bài tập",
          err.message || "Không thể lưu bài tập tùy chỉnh. Vui lòng thử lại sau."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <OPage area="trainer" title="Tạo bài tập tùy chỉnh" parent={EX}>
      <form className="grid gap-6 lg:grid-cols-3" onSubmit={handleSubmit}>
        {/* Cột 1 & 2: Thông tin bài tập chi tiết */}
        <Panel title="Thông tin bài tập tùy chỉnh" className="lg:col-span-2 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Tên bài tập"
              hint={fieldErrors.name ? undefined : "Tối thiểu 3 ký tự (Ví dụ: Hip thrust với ghế)"}
            >
              <Input
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (fieldErrors.name) {
                    setFieldErrors((prev) => ({ ...prev, name: "" }));
                  }
                }}
                placeholder="VD: Hip thrust với ghế"
                className={
                  fieldErrors.name
                    ? "border-rose-500/80 bg-rose-950/20 text-rose-200 focus:border-rose-500"
                    : ""
                }
              />
              {fieldErrors.name && (
                <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.name}</p>
              )}
            </Field>

            <Field label="Nhóm cơ chính">
              <Select value={muscleGroup} onValueChange={(val) => setMuscleGroup(val)}>
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                  <SelectValue placeholder="Chọn nhóm cơ" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  {MUSCLE_GROUPS.map((mg) => (
                    <SelectItem key={mg} value={mg}>
                      {mg}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>

            <Field label="Dụng cụ tập luyện">
              <Select value={equipment} onValueChange={(val) => setEquipment(val)}>
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                  <SelectValue placeholder="Chọn dụng cụ" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  {EQUIPMENTS.map((eq) => (
                    <SelectItem key={eq} value={eq}>
                      {eq}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {equipment === "Khác" && (
                <Input
                  value={customEquipment}
                  onChange={(e) => setCustomEquipment(e.target.value)}
                  placeholder="Nhập tên dụng cụ khác..."
                  className="mt-2 text-xs"
                />
              )}
            </Field>

            <Field label="Mức độ vận động">
              <Select value={level} onValueChange={(val) => setLevel(val)}>
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                  <SelectValue placeholder="Chọn cấp độ" />
                </SelectTrigger>
                <SelectContent>
                  {LEVELS.map((l) => (
                    <SelectItem key={l} value={l}>
                      {l}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </Field>
          </div>

          <div className="space-y-4 pt-2 border-t border-zinc-800/40">
            <Field
              label="Các bước thực hiện kỹ thuật"
              hint={fieldErrors.steps ? undefined : "Mỗi dòng là một bước chuyển động hoặc tư thế chuẩn."}
            >
              <Textarea
                rows={5}
                required
                value={steps}
                onChange={(e) => {
                  setSteps(e.target.value);
                  if (fieldErrors.steps) {
                    setFieldErrors((prev) => ({ ...prev, steps: "" }));
                  }
                }}
                placeholder="Bước 1: Tựa lưng trên vào ghế, đặt tạ ngang hông...&#10;Bước 2: Gập gối 90 độ, đẩy hông lên cao siết chặt mông...&#10;Bước 3: Hạ hông có kiểm soát về vị trí ban đầu..."
                className={
                  fieldErrors.steps
                    ? "border-rose-500/80 bg-rose-950/20 text-rose-200 focus:border-rose-500"
                    : ""
                }
              />
              {fieldErrors.steps && (
                <p className="text-[11px] text-rose-400 mt-1">{fieldErrors.steps}</p>
              )}
            </Field>

            <Field
              label="Kỹ thuật nhịp thở chuẩn"
              hint="Hướng dẫn học viên nhịp hít thở đúng theo pha động tác."
            >
              <Input
                value={breathing}
                onChange={(e) => setBreathing(e.target.value)}
                placeholder="VD: Hít sâu khi hạ hông, thở mạnh dứt khoát khi đẩy tạ lên đỉnh..."
              />
            </Field>

            <Field
              label="Lưu ý an toàn & Lỗi sai thường gặp"
              hint="Những điểm học viên cần lưu ý để tránh chấn thương."
            >
              <Textarea
                rows={3}
                value={safetyNotes}
                onChange={(e) => setSafetyNotes(e.target.value)}
                placeholder="VD: Không ưỡn thắt lưng quá mức, giữ cổ thẳng cùng trục cột sống, không để đầu gối khép vào trong..."
              />
            </Field>
          </div>
        </Panel>

        {/* Cột 3: Video minh họa & Nút hành động */}
        <div className="space-y-6">
          <Panel title="Video thị phạm minh họa" className="space-y-4">
            {/* Vùng xem trước video hoặc tải lên */}
            {videoPreviewUrl || videoUrl ? (
              <div className="space-y-3">
                <div className="relative rounded-xl overflow-hidden border border-zinc-800 bg-black aspect-video flex items-center justify-center">
                  <video
                    src={videoPreviewUrl || videoUrl}
                    controls
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={handleRemoveVideo}
                    className="absolute top-2 right-2 p-1.5 rounded-full bg-zinc-900/80 hover:bg-rose-600 text-zinc-300 hover:text-white transition"
                    title="Xóa video"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Video đã sẵn sàng liên kết</span>
                </div>
              </div>
            ) : (
              <div className="space-y-3">
                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-white/[0.08] hover:border-white/20 rounded-xl cursor-pointer bg-[#090d14] hover:bg-white/[0.02] transition text-center group">
                  <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400 group-hover:scale-105 transition mb-2 border border-emerald-500/20">
                    {isUploadingVideo ? (
                      <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                    ) : (
                      <Upload className="w-6 h-6" />
                    )}
                  </div>
                  <span className="text-xs font-semibold text-zinc-300">
                    {isUploadingVideo ? "Đang tải video..." : "Tải video từ thiết bị"}
                  </span>
                  <span className="text-[11px] text-zinc-500 mt-1">
                    MP4, WEBM, MOV (Tối đa 50MB)
                  </span>
                  <input
                    type="file"
                    accept="video/mp4,video/webm,video/quicktime,video/mov"
                    className="hidden"
                    disabled={isUploadingVideo}
                    onChange={handleVideoSelect}
                  />
                </label>

                {isUploadingVideo && (
                  <div className="space-y-1.5">
                    <div className="flex justify-between text-[11px] text-zinc-400 tabular-nums">
                      <span>Đang tải lên Cloudinary CDN...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="w-full bg-zinc-800 rounded-full h-1.5 overflow-hidden">
                      <div
                        className="bg-emerald-500 h-1.5 rounded-full transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            <div className="rounded-lg border border-white/[0.08] bg-[#090d14] p-3 flex gap-2.5">
              <Info className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-xs text-zinc-400 leading-relaxed">
                Bài tập tùy chỉnh sẽ được lưu vào danh mục riêng của bạn và dùng để xây dựng giáo án cho học viên cá nhân.
              </p>
            </div>
          </Panel>

          {/* Hành động lưu */}
          <Panel className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <ButtonLink
                variant="outline"
                to="/trainer/exercises"
                className="flex-1 justify-center"
              >
                Hủy
              </ButtonLink>
              <Button
                type="submit"
                disabled={isSubmitting || isUploadingVideo}
                className="flex-1 justify-center bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                    Đang lưu...
                  </>
                ) : (
                  "Lưu bài tập"
                )}
              </Button>
            </div>
          </Panel>
        </div>
      </form>
    </OPage>
  );
}
