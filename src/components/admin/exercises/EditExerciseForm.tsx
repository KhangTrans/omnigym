"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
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
  Save,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";

const MUSCLE_GROUPS = [
  { value: "Ngực", label: "Chest" },
  { value: "Lưng", label: "Back" },
  { value: "Bụng", label: "Abs" },
  { value: "Chân", label: "Legs" },
  { value: "Vai", label: "Shoulders" },
  { value: "Tay trước", label: "Biceps" },
  { value: "Tay sau", label: "Triceps" },
];

const EQUIPMENTS = [
  { value: "Tạ đơn", label: "Dumbbell" },
  { value: "Tạ đòn", label: "Barbell" },
  { value: "Máy khối", label: "Machine" },
  { value: "Dây cáp", label: "Cable" },
  { value: "Trọng lượng cơ thể", label: "Bodyweight" },
];

const LEVELS = [
  { value: "Mới bắt đầu", label: "Beginner" },
  { value: "Trung bình", label: "Intermediate" },
  { value: "Nâng cao", label: "Advanced" },
];

export interface ExerciseDetailResponse {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  level?: string | null;
  videoUrl: string | null;
  instruction: string | null;
  isCustom: boolean;
  acc_id: string | null;
}

/**
 * Parse technical instructions from database into 3 form fields
 */
function parseInstruction(rawInstruction: string | null | undefined) {
  if (!rawInstruction) return { steps: "", breathing: "", commonErrors: "" };

  const raw = rawInstruction.trim();

  const stepsMatch = raw.match(
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Các bước thực hiện|Tư thế chuẩn|Hướng dẫn thực hiện|Execution Steps|Step-by-Step Execution|Setup)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Nhịp thở|Kỹ thuật thở|Lỗi sai|Lưu ý|Chú ý|Breathing Pattern|Breathing|Common Mistakes)|$))/i
  );
  const breathingMatch = raw.match(
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Nhịp thở chuẩn|Kỹ thuật thở|Nhịp thở|Breathing Pattern|Breathing)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Lỗi sai|Lưu ý|Chú ý|Các bước|Common Mistakes|Execution Steps)|$))/i
  );
  const errorsMatch = raw.match(
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Lỗi sai thường gặp cần tránh|Lỗi sai thường gặp|Lỗi sai|Lỗi thường gặp|Lưu ý an toàn|Common Mistakes|Common Pitfalls)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Nhịp thở|Các bước|Breathing Pattern|Execution Steps)|$))/i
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

interface EditExerciseFormProps {
  initialExercise: ExerciseDetailResponse;
}

export function EditExerciseForm({ initialExercise }: EditExerciseFormProps) {
  const router = useRouter();
  const { toast } = useToast();

  const id = initialExercise.id;
  const originalName = initialExercise.name;
  const originalVideoUrl = initialExercise.videoUrl;

  // Form State
  const [name, setName] = useState(initialExercise.name);
  const [muscleGroup, setMuscleGroup] = useState(initialExercise.muscle_group || "Ngực");

  const knownEquipmentValues = EQUIPMENTS.map((e) => e.value);
  const initialEquipmentIsKnown =
    initialExercise.equipment && knownEquipmentValues.includes(initialExercise.equipment);
  const [equipment, setEquipment] = useState(
    initialExercise.equipment
      ? initialEquipmentIsKnown
        ? initialExercise.equipment
        : "Khác"
      : "Tạ đòn"
  );
  const [customEquipment, setCustomEquipment] = useState(
    initialExercise.equipment && !initialEquipmentIsKnown
      ? initialExercise.equipment
      : ""
  );

  const [level, setLevel] = useState(
    initialExercise.level?.trim() || "Mới bắt đầu"
  );

  // Instruction parsed state
  const parsedInstructions = parseInstruction(initialExercise.instruction);
  const [steps, setSteps] = useState(parsedInstructions.steps);
  const [breathing, setBreathing] = useState(parsedInstructions.breathing);
  const [commonErrors, setCommonErrors] = useState(parsedInstructions.commonErrors);

  // Video State
  const [videoUrl, setVideoUrl] = useState(initialExercise.videoUrl || "");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(
    initialExercise.videoUrl || null
  );
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  // Submit State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  // 1. Upload new video from device
  const handleVideoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate video format
    const validTypes = ["video/mp4", "video/webm", "video/quicktime", "video/mov"];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp4|webm|mov)$/i)) {
      toast.error(
        "Invalid Video Format",
        "The system only supports MP4, WEBM, or MOV video files."
      );
      return;
    }

    // Validate size (max 50MB)
    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(
        "File Size Exceeded",
        "Demo video size must not exceed 50MB."
      );
      return;
    }

    setVideoFile(file);
    const localUrl = URL.createObjectURL(file);
    setVideoPreviewUrl(localUrl);

    // Upload to Cloudinary CDN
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
            "Video Upload Successful",
            "New video is now uploaded to cloud storage."
          );
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Unable to connect to server.";
          toast.error("Video Upload Failed", message);
          setVideoPreviewUrl(originalVideoUrl || null);
          setVideoFile(null);
          setVideoUrl(originalVideoUrl || "");
        } finally {
          setIsUploadingVideo(false);
        }
      };

      reader.readAsDataURL(file);
    } catch {
      setIsUploadingVideo(false);
      toast.error("File Read Error", "Could not process the selected video file.");
    }
  };

  // Remove current video
  const handleRemoveVideo = () => {
    setVideoFile(null);
    setVideoUrl("");
    if (videoPreviewUrl && videoPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoPreviewUrl(null);
    setUploadProgress(0);
  };

  // Restore original video
  const handleRestoreOriginalVideo = () => {
    setVideoFile(null);
    setVideoUrl(originalVideoUrl || "");
    setVideoPreviewUrl(originalVideoUrl || null);
    setUploadProgress(0);
    toast.info("Video Restored", "Restored to the exercise's original video.");
  };

  // 2. Validate form client-side
  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!name.trim()) {
      errors.name = "Please enter the exercise name.";
    } else if (name.trim().length < 3) {
      errors.name = "Exercise name must be at least 3 characters long.";
    } else if (name.trim().length > 100) {
      errors.name = "Exercise name must not exceed 100 characters.";
    }

    if (!muscleGroup.trim()) {
      errors.muscleGroup = "Please select the primary muscle group.";
    }

    if (!steps.trim()) {
      errors.steps = "Please enter step-by-step movement instructions.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // 3. Submit update form
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Invalid Information",
        "Please check the required fields marked in red."
      );
      return;
    }

    if (isUploadingVideo) {
      toast.warning(
        "Processing Video",
        "Please wait for the video upload to complete before saving."
      );
      return;
    }

    // Assemble structured instructions
    const combinedInstructions = [
      "1. Execution Steps:",
      steps.trim(),
      breathing.trim() ? `\n2. Breathing Pattern:\n${breathing.trim()}` : "",
      commonErrors.trim() ? `\n3. Common Mistakes to Avoid:\n${commonErrors.trim()}` : "",
    ]
      .filter(Boolean)
      .join("\n");

    const determinedEquipment =
      equipment === "Khác" && customEquipment.trim()
        ? customEquipment.trim()
        : equipment;

    setIsSubmitting(true);

    try {
      await api.patch(`/api/exercises/${id}`, {
        name: name.trim(),
        muscle_group: muscleGroup.trim(),
        equipment: determinedEquipment,
        level: level.trim(),
        videoUrl: videoUrl.trim() || null,
        instruction: combinedInstructions,
      });

      toast.success(
        "Update Successful",
        "Exercise updated successfully!"
      );

      router.push(`/admin/exercises/${id}`);
    } catch (err: any) {
      if (err.status === 409 || err.message?.includes("tồn tại") || err.message?.includes("already exists")) {
        toast.error(
          "Exercise Already Exists",
          "An exercise with this name already exists in the system. Please choose another name."
        );
        setFieldErrors((prev) => ({
          ...prev,
          name: "This exercise name already exists in the library.",
        }));
      } else if (err.status === 404) {
        toast.error("Not Found", "Exercise does not exist in the system.");
      } else {
        toast.error("Update Failed", err.message || "Could not save exercise updates.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const isVideoChanged = videoUrl !== (originalVideoUrl || "");

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16">
      {/* Top Navigation */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-5">
        <div className="flex items-center gap-3">
          <Link
            href={`/admin/exercises/${id}`}
            className="p-2 rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white hover:bg-zinc-800 transition"
            title="Back to exercise details"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <div className="flex items-center gap-2 text-xs text-zinc-400 mb-1">
              <Link href="/admin/exercises" className="hover:text-zinc-200 transition">
                Exercise Library
              </Link>
              <span>/</span>
              <Link href={`/admin/exercises/${id}`} className="hover:text-zinc-200 transition">
                {originalName}
              </Link>
              <span>/</span>
              <span className="text-emerald-400">Edit</span>
            </div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-emerald-400" />
              Edit Exercise: {originalName}
            </h1>
          </div>
        </div>

        <Link
          href={`/admin/exercises/${id}`}
          className="text-xs text-zinc-400 hover:text-zinc-200 transition px-3 py-1.5 rounded-lg border border-zinc-800 hover:bg-zinc-900"
        >
          Cancel / Go Back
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
                  Exercise Information
                </h2>
                <span className="text-[11px] text-zinc-500 font-medium">Required fields</span>
              </div>

              {/* Exercise Name */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300 flex items-center justify-between">
                  <span>
                    Exercise Name <span className="text-rose-500">*</span>
                  </span>
                  <span className="text-[11px] text-zinc-500">{name.length}/100 characters</span>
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
                  placeholder="e.g. Barbell Bench Press..."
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

              {/* Muscle & Equipment */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">
                    Primary Target Muscle <span className="text-rose-500">*</span>
                  </label>
                  <select
                    value={muscleGroup}
                    onChange={(e) => setMuscleGroup(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-500"
                  >
                    {MUSCLE_GROUPS.map((mg) => (
                      <option key={mg.value} value={mg.value}>
                        {mg.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-medium text-zinc-300">
                    Equipment / Apparatus
                  </label>
                  <select
                    value={equipment}
                    onChange={(e) => setEquipment(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-500"
                  >
                    {EQUIPMENTS.map((eq) => (
                      <option key={eq.value} value={eq.value}>
                        {eq.label}
                      </option>
                    ))}
                    <option value="Khác">Other equipment...</option>
                  </select>
                </div>
              </div>

              {equipment === "Khác" && (
                <div className="space-y-1.5 animate-in fade-in">
                  <label className="text-xs font-medium text-zinc-300">Custom Equipment Name</label>
                  <input
                    type="text"
                    value={customEquipment}
                    onChange={(e) => setCustomEquipment(e.target.value)}
                    placeholder="Enter custom equipment name..."
                    className="w-full px-3.5 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 focus:outline-none focus:border-emerald-500"
                  />
                </div>
              )}

              {/* Difficulty Level */}
              <div className="space-y-2">
                <label className="text-xs font-medium text-zinc-300">Recommended Difficulty Level</label>
                <div className="grid grid-cols-3 gap-3">
                  {LEVELS.map((lvl) => (
                    <button
                      key={lvl.value}
                      type="button"
                      onClick={() => setLevel(lvl.value)}
                      className={`py-2 px-3 text-xs rounded-xl border font-medium transition text-center cursor-pointer ${
                        level === lvl.value
                          ? "border-emerald-500/60 bg-emerald-500/10 text-emerald-400"
                          : "border-zinc-800 bg-zinc-900 text-zinc-400 hover:text-zinc-200"
                      }`}
                    >
                      {lvl.label}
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
                  Detailed Movement Execution
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Provide standard movement sequence, breathing pattern, and common mistakes to ensure safety
                </p>
              </div>

              {/* Execution steps */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Step-by-Step Execution <span className="text-rose-500">*</span>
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
                  placeholder="Step 1: Lie flat on bench with feet planted firmly on the floor...&#10;Step 2: Grip barbell slightly wider than shoulder width, lower bar with control to mid-chest...&#10;Step 3: Press barbell upwards by engaging chest muscles back to start position."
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

              {/* Breathing */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">Breathing Pattern</label>
                <textarea
                  rows={2}
                  value={breathing}
                  onChange={(e) => setBreathing(e.target.value)}
                  placeholder="e.g. Inhale through nose on eccentric descent; Exhale forcefully through mouth when pressing weight upward."
                  className="w-full px-3.5 py-2.5 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-200 placeholder-zinc-500 focus:outline-none focus:border-emerald-500"
                />
              </div>

              {/* Common mistakes */}
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-zinc-300">
                  Common Mistakes & Injury Prevention
                </label>
                <textarea
                  rows={2}
                  value={commonErrors}
                  onChange={(e) => setCommonErrors(e.target.value)}
                  placeholder="e.g. Excessive lower back arching; Bending wrists backward; Bouncing weight off chest bone..."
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
                  Standard Demo Video
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  View and update demonstration video on CDN cloud storage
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
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-zinc-300 hover:text-white hover:bg-rose-600 transition cursor-pointer"
                      title="Remove current video"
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
                        New video uploaded
                      </span>
                    </div>
                  )}

                  {/* Video Control Buttons */}
                  <div className="flex items-center gap-2 pt-1">
                    <label className="flex-1 cursor-pointer inline-flex items-center justify-center gap-2 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-200 transition">
                      <Upload className="w-3.5 h-3.5 text-purple-400" />
                      <span>Change Video</span>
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
                      className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-rose-500/10 border border-zinc-800 hover:border-rose-500/30 text-xs font-medium text-zinc-400 hover:text-rose-400 transition flex items-center gap-1.5 cursor-pointer"
                      title="Delete current video"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Delete</span>
                    </button>

                    {isVideoChanged && originalVideoUrl && (
                      <button
                        type="button"
                        onClick={handleRestoreOriginalVideo}
                        className="px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-400 hover:text-white transition flex items-center gap-1.5 cursor-pointer"
                        title="Restore original video"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                        <span>Restore</span>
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
                      No demo video attached
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-1">
                      Supports MP4, WEBM, MOV (Max 50MB)
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition">
                      <span>Upload video</span>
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
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5 text-blue-400" />
                        <span>Restore original</span>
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
                      Uploading new video to Cloudinary CDN...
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
                  Or paste direct video URL (if available)
                </label>
                <input
                  type="text"
                  value={videoUrl}
                  onChange={(e) => {
                    setVideoUrl(e.target.value);
                    setVideoPreviewUrl(e.target.value || null);
                  }}
                  placeholder="https://res.cloudinary.com/... or video link"
                  className="w-full px-3 py-2 text-xs bg-zinc-900 border border-zinc-800 rounded-xl text-zinc-300 placeholder-zinc-600 focus:outline-none focus:border-purple-500"
                />
              </div>
            </div>

            {/* Sync Notice Card */}
            <div className="p-5 rounded-2xl border border-blue-500/20 bg-blue-500/5 space-y-3">
              <div className="flex items-start gap-2.5">
                <Info className="w-4 h-4 text-blue-400 shrink-0 mt-0.5" />
                <div className="text-xs text-zinc-300 space-y-1 leading-relaxed">
                  <p className="font-semibold text-blue-400">Instant Synchronization</p>
                  <p className="text-zinc-400">
                    Updated details will immediately take effect for all trainers and members referencing this exercise across the gym.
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
                    Saving changes...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Changes
                  </>
                )}
              </button>

              <Link
                href={`/admin/exercises/${id}`}
                className="block text-center w-full py-2.5 px-4 rounded-xl text-xs font-medium text-zinc-400 bg-zinc-900 hover:bg-zinc-800 hover:text-white transition"
              >
                Cancel / Go Back
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
