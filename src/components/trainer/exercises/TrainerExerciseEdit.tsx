"use client";

import { useState, useEffect, useCallback, type ChangeEvent, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  Upload,
  X,
  Loader2,
  CheckCircle2,
  Info,
  ArrowLeft,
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
import { useId } from "../useId";
import { parseExerciseInstruction } from "@/components/shared/ExerciseComponents";

const EX = { label: "Exercises", to: "/trainer/exercises" };

const MUSCLE_GROUPS = [
  "Chest",
  "Back",
  "Abs / Core",
  "Legs",
  "Shoulders",
  "Biceps",
  "Triceps",
  "Full Body",
];

const EQUIPMENTS = [
  "Dumbbells",
  "Barbell",
  "Weight Machine",
  "Cable Machine",
  "Bodyweight",
  "Workout Bench",
  "Resistance Band",
  "Other",
];

const LEVELS = ["Beginner", "Intermediate", "Advanced"];

interface ExerciseDetailResponse {
  id: string;
  name: string;
  muscle_group: string;
  equipment: string | null;
  level: string | null;
  videoUrl: string | null;
  instruction: string | null;
  isCustom: boolean;
  acc_id: string | null;
}

export function TrainerExerciseEdit() {
  const router = useRouter();
  const id = useId();
  const { toast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [name, setName] = useState("");
  const [muscleGroup, setMuscleGroup] = useState("Chest");
  const [equipment, setEquipment] = useState("Barbell");
  const [customEquipment, setCustomEquipment] = useState("");
  const [level, setLevel] = useState("Beginner");
  const [steps, setSteps] = useState("");
  const [breathing, setBreathing] = useState("");
  const [safetyNotes, setSafetyNotes] = useState("");

  const [videoUrl, setVideoUrl] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [videoPreviewUrl, setVideoPreviewUrl] = useState<string | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  const fetchExerciseDetail = useCallback(async () => {
    if (!id) {
      setLoadError("Invalid exercise ID.");
      setIsLoading(false);
      return;
    }

    setIsLoading(true);
    setLoadError(null);

    try {
      const data = await api.get<ExerciseDetailResponse>(`/api/exercises/${id}`);

      if (!data.isCustom) {
        setLoadError("This is a system standard exercise. You only have permission to edit custom exercises you created.");
        setIsLoading(false);
        return;
      }

      setName(data.name || "");
      setMuscleGroup(data.muscle_group || "Chest");

      if (data.equipment) {
        if (EQUIPMENTS.includes(data.equipment)) {
          setEquipment(data.equipment);
        } else {
          setEquipment("Other");
          setCustomEquipment(data.equipment);
        }
      } else {
        setEquipment("Bodyweight");
      }

      setLevel(data.level || "Beginner");

      const parsed = parseExerciseInstruction(data.instruction);
      setSteps(parsed.steps.join("\n"));
      setBreathing(parsed.breathing || "");
      setSafetyNotes(parsed.mistakes.join("\n"));

      if (data.videoUrl) {
        setVideoUrl(data.videoUrl);
        setVideoPreviewUrl(data.videoUrl);
      }
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Failed to load exercise details.";
      setLoadError(message);
      toast.error("Error loading exercise", message);
    } finally {
      setIsLoading(false);
    }
  }, [id, toast]);

  useEffect(() => {
    fetchExerciseDetail();
  }, [fetchExerciseDetail]);

  const handleVideoSelect = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const validTypes = ["video/mp4", "video/webm", "video/quicktime", "video/mov"];
    if (!validTypes.includes(file.type) && !file.name.match(/\.(mp4|webm|mov)$/i)) {
      toast.error(
        "Invalid Video Format",
        "Only MP4, WEBM, or MOV files are supported."
      );
      return;
    }

    const maxSize = 50 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(
        "File Size Exceeded",
        "Video must not exceed 50MB."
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
            "Video Uploaded Successfully",
            "New video has been uploaded to CDN."
          );
        } catch (err: unknown) {
          const message =
            err instanceof Error ? err.message : "Failed to connect to media server.";
          toast.error("Upload Error", message);
          setVideoPreviewUrl(videoUrl || null);
          setVideoFile(null);
        } finally {
          setIsUploadingVideo(false);
        }
      };

      reader.readAsDataURL(file);
    } catch {
      setIsUploadingVideo(false);
      toast.error("File Read Error", "Unable to process the selected video file.");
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

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!name.trim()) {
      errors.name = "Please enter custom exercise name.";
    } else if (name.trim().length < 3) {
      errors.name = "Exercise name must be at least 3 characters.";
    } else if (name.trim().length > 100) {
      errors.name = "Exercise name cannot exceed 100 characters.";
    }

    if (!muscleGroup.trim()) {
      errors.muscleGroup = "Please select a primary muscle group.";
    }

    if (!steps.trim()) {
      errors.steps = "Please enter movement execution steps.";
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (ev: FormEvent<HTMLFormElement>) => {
    ev.preventDefault();

    if (!validateForm()) {
      toast.error(
        "Missing Required Information",
        "Please review the form for highlighted required fields."
      );
      return;
    }

    if (isUploadingVideo) {
      toast.warning(
        "Video Upload in Progress",
        "Please wait for video upload to complete before saving."
      );
      return;
    }

    const combinedInstructions = [
      "1. Movement Steps:",
      steps.trim(),
      breathing.trim() ? `\n2. Breathing Technique:\n${breathing.trim()}` : "",
      safetyNotes.trim()
        ? `\n3. Safety Cautions & Common Mistakes:\n${safetyNotes.trim()}`
        : "",
    ]
      .filter(Boolean)
      .join("\n");

    const determinedEquipment =
      equipment === "Other" && customEquipment.trim()
        ? customEquipment.trim()
        : equipment;

    setIsSubmitting(true);

    try {
      await api.patch(`/api/exercises/custom/${id}`, {
        name: name.trim(),
        muscle_group: muscleGroup.trim(),
        equipment: determinedEquipment,
        level: level.trim() || "Beginner",
        videoUrl: videoUrl.trim() || undefined,
        instruction: combinedInstructions,
      });

      toast.success(
        "Update Successful",
        "Custom exercise details have been updated."
      );

      router.push("/trainer/exercises");
    } catch (err: any) {
      if (err.status === 409 || err.message?.includes("trùng") || err.message?.includes("exists")) {
        toast.error(
          "Exercise Already Exists",
          "You already have another custom exercise with this name in your personal library. Please choose a different name."
        );
        setFieldErrors((prev) => ({
          ...prev,
          name: "Another custom exercise already has this name.",
        }));
      } else if (err.status === 403) {
        toast.error(
          "Permission Denied",
          "You only have permission to edit custom exercises you authored."
        );
      } else {
        toast.error(
          "Update Error",
          err.message || "Failed to update exercise. Please try again."
        );
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <OPage area="trainer" title="Edit Custom Exercise" parent={EX}>
        <div className="p-16 flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-xs text-zinc-400">Loading exercise details...</p>
        </div>
      </OPage>
    );
  }

  if (loadError) {
    return (
      <OPage area="trainer" title="Edit Custom Exercise" parent={EX}>
        <div className="p-16 rounded-xl border border-white/[0.08] bg-[#111622] text-center space-y-4">
          <p className="text-sm text-zinc-300">{loadError}</p>
          <div className="pt-2">
            <ButtonLink variant="outline" to="/trainer/exercises" className="border-white/[0.08] bg-[#090d14] text-zinc-300 rounded-lg">
              <ArrowLeft className="w-4 h-4 mr-1.5" />
              Back to Exercise Library
            </ButtonLink>
          </div>
        </div>
      </OPage>
    );
  }

  return (
    <OPage
      area="trainer"
      title="Edit Custom Exercise"
      parent={EX}
      description={name || undefined}
    >
      <form className="grid gap-6 lg:grid-cols-3" onSubmit={handleSubmit}>
        <Panel title="Custom Exercise Information" className="lg:col-span-2 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              label="Exercise Name"
              hint={fieldErrors.name ? undefined : "Minimum 3 characters (e.g., Hip Thrust with Bench)"}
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
                placeholder="e.g., Hip Thrust with Bench"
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

            <Field label="Primary Muscle Group">
              <Select value={muscleGroup} onValueChange={(val) => setMuscleGroup(val)}>
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                  <SelectValue placeholder="Select muscle group" />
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

            <Field label="Workout Equipment">
              <Select value={equipment} onValueChange={(val) => setEquipment(val)}>
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                  <SelectValue placeholder="Select equipment" />
                </SelectTrigger>
                <SelectContent className="max-h-80 overflow-y-auto">
                  {EQUIPMENTS.map((eq) => (
                    <SelectItem key={eq} value={eq}>
                      {eq}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {equipment === "Other" && (
                <Input
                  value={customEquipment}
                  onChange={(e) => setCustomEquipment(e.target.value)}
                  placeholder="Enter other equipment..."
                  className="mt-2 text-xs"
                />
              )}
            </Field>

            <Field label="Difficulty Level">
              <Select value={level} onValueChange={(val) => setLevel(val)}>
                <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
                  <SelectValue placeholder="Select difficulty" />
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
              label="Step-by-step Movement Execution"
              hint={fieldErrors.steps ? undefined : "Each line represents a key movement phase or posture setup."}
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
                placeholder="Step 1: ...&#10;Step 2: ...&#10;Step 3: ..."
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
              label="Breathing Technique (Optional)"
              hint="Guide client on proper inhalation and exhalation rhythm."
            >
              <Input
                value={breathing}
                onChange={(e) => setBreathing(e.target.value)}
                placeholder="e.g., Inhale on eccentric lower, exhale forcefully on concentric drive..."
              />
            </Field>

            <Field
              label="Safety Cautions & Common Mistakes (Optional)"
              hint="Key points to avoid injury and maintain proper form."
            >
              <Textarea
                rows={3}
                value={safetyNotes}
                onChange={(e) => setSafetyNotes(e.target.value)}
                placeholder="e.g., Avoid hyperextending lumbar spine, keep neck neutral with spine..."
              />
            </Field>
          </div>
        </Panel>

        <div className="space-y-6">
          <Panel title="Demonstration Video" className="space-y-4">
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
                    title="Remove video"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-emerald-400">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Video ready</span>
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
                    {isUploadingVideo ? "Uploading video..." : "Upload new video from device"}
                  </span>
                  <span className="text-[11px] text-zinc-500 mt-1">
                    MP4, WEBM, MOV (Max 50MB)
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
                      <span>Uploading to CDN...</span>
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
                Custom exercises are only visible to your assigned clients and immediately update in linked workout plans.
              </p>
            </div>
          </Panel>

          <Panel className="space-y-3">
            <div className="flex flex-col sm:flex-row gap-2">
              <ButtonLink
                variant="outline"
                to="/trainer/exercises"
                className="flex-1 justify-center"
              >
                Cancel
              </ButtonLink>
              <Button
                type="submit"
                disabled={isSubmitting || isUploadingVideo}
                className="flex-1 justify-center bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-1.5" />
                    Saving...
                  </>
                ) : (
                  "Save Changes"
                )}
              </Button>
            </div>
          </Panel>
        </div>
      </form>
    </OPage>
  );
}
