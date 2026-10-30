"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/AuthProvider";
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

export function CreateExerciseForm() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  // Role check: Only Manager / Admin can create standard exercises
  useEffect(() => {
    if (!authLoading && user) {
      const role = (user.role || "").toUpperCase();
      const roles = (user.roles || []).map((r) => r.toUpperCase());
      const allRoles = Array.from(new Set([role, ...roles]));
      const isAllowed =
        allRoles.includes("MANAGER") ||
        allRoles.includes("ADMIN") ||
        allRoles.includes("SYSTEM_ADMIN");

      if (!isAllowed) {
        toast.error("Access Denied", "You do not have permission to declare new exercises.");
        router.replace("/admin/dashboard");
      }
    }
  }, [authLoading, user, router, toast]);

  // Form State
  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("Ngực");
  const [equipment, setEquipment] = useState("Tạ đòn");
  const [customEquipment, setCustomEquipment] = useState("");
  const [level, setLevel] = useState("Mới bắt đầu");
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

  // Handle video upload from device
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
            "Demo video is now uploaded to cloud storage."
          );
        } catch (err: unknown) {
          const message = err instanceof Error ? err.message : "Unable to connect to server.";
          toast.error("Video Upload Failed", message);
          setVideoPreviewUrl(null);
          setVideoFile(null);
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

  const handleRemoveVideo = () => {
    setVideoFile(null);
    setVideoUrl("");
    if (videoPreviewUrl && videoPreviewUrl.startsWith("blob:")) {
      URL.revokeObjectURL(videoPreviewUrl);
    }
    setVideoPreviewUrl(null);
    setUploadProgress(0);
  };

  // Client-side form validation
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Incomplete Information",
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
      await api.post("/api/exercises", {
        name: name.trim(),
        muscle_group: muscleGroup.trim(),
        equipment: determinedEquipment,
        level: level.trim(),
        videoUrl: videoUrl.trim() || undefined,
        instruction: combinedInstructions,
      });

      toast.success(
        "Exercise Created Successfully",
        "The standard exercise has been saved to the library and is now available across the gym."
      );

      router.push("/admin/exercises");
    } catch (err: any) {
      if (err.status === 409 || err.message?.includes("tồn tại") || err.message?.includes("already exists")) {
        toast.error(
          "Exercise Already Exists",
          "An exercise with this name already exists in the system. Please use a different name."
        );
        setFieldErrors((prev) => ({
          ...prev,
          name: "This exercise name already exists in the library.",
        }));
      } else {
        toast.error("Creation Failed", err.message || "Could not save the exercise.");
      }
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
            title="Back to exercise library"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div>
            <h1 className="text-xl font-bold text-white flex items-center gap-2">
              <Flame className="w-5 h-5 text-emerald-400" />
              Declare New Standard Exercise
            </h1>
            <p className="text-xs text-zinc-400 mt-0.5">
              Add a reference exercise to the shared library for the entire gym system
            </p>
          </div>
        </div>

        <Link
          href="/admin/exercises"
          className="text-xs text-zinc-400 hover:text-zinc-200 transition"
        >
          Cancel
        </Link>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Form (2 cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Info Card */}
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

            {/* Instruction Card */}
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

          {/* Video Section (1 col) */}
          <div className="space-y-6">
            <div className="p-6 rounded-2xl border border-zinc-800 bg-zinc-950 space-y-5">
              <div className="border-b border-zinc-800/80 pb-3">
                <h2 className="text-sm font-semibold text-white flex items-center gap-2">
                  <Video className="w-4 h-4 text-purple-400" />
                  Standard Demo Video
                </h2>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Upload exercise demonstration video to CDN cloud storage
                </p>
              </div>

              {/* Video Player or Upload box */}
              {videoPreviewUrl ? (
                <div className="space-y-3">
                  <div className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-black aspect-video flex items-center justify-center">
                    <video
                      src={videoPreviewUrl}
                      controls
                      className="w-full h-full object-contain"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveVideo}
                      className="absolute top-2 right-2 p-1.5 rounded-full bg-black/70 text-zinc-300 hover:text-white hover:bg-rose-600 transition cursor-pointer"
                      title="Remove video"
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
                        Uploaded
                      </span>
                    </div>
                  )}

                  <label className="cursor-pointer flex items-center justify-center gap-2 w-full px-3 py-2 rounded-xl bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-xs font-medium text-zinc-300 transition">
                    <Upload className="w-3.5 h-3.5 text-purple-400" />
                    <span>Choose another video</span>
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

                  <label className="cursor-pointer inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-800 hover:bg-zinc-700 text-xs font-medium text-white transition">
                    <span>Select video file</span>
                    <input
                      type="file"
                      accept="video/mp4,video/webm,video/quicktime,video/mov"
                      onChange={handleVideoSelect}
                      className="hidden"
                      disabled={isUploadingVideo}
                    />
                  </label>
                </div>
              )}

              {/* Upload Progress Bar */}
              {isUploadingVideo && (
                <div className="space-y-2 p-3 rounded-xl bg-purple-500/5 border border-purple-500/20">
                  <div className="flex items-center justify-between text-xs text-purple-300">
                    <span className="flex items-center gap-1.5">
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      Uploading video to server...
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

            {/* System Standards Info */}
            <div className="p-5 rounded-2xl border border-zinc-800/80 bg-zinc-950 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-white">
                <Info className="w-4 h-4 text-emerald-400" />
                System Exercise Standards
              </div>
              <ul className="text-[11px] text-zinc-400 space-y-2 list-disc pl-4 leading-relaxed">
                <li>Exercises created by managers automatically become standard system-wide exercises.</li>
                <li>All trainers and members in the gym can look up and build workout plans with this exercise.</li>
                <li>Demo videos and instructions should be clear and adhere to proper form to prevent injury.</li>
              </ul>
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
                    Saving exercise...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4" />
                    Save Standard Exercise
                  </>
                )}
              </button>

              <Link
                href="/admin/exercises"
                className="block text-center w-full py-2.5 px-4 rounded-xl text-xs font-medium text-zinc-400 bg-zinc-900 hover:bg-zinc-800 hover:text-white transition"
              >
                Cancel
              </Link>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
