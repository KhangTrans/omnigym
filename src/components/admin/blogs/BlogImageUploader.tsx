"use client";

import React, { useState, useRef } from "react";
import { Upload, X, Loader2, RefreshCw } from "lucide-react";
import { GymLoader } from "@/components/ui/gym-loader";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { BlogImagePreview } from "./BlogImagePreview";

interface BlogImageUploaderProps {
  value: string;
  onChange: (url: string) => void;
  error?: string;
}

export function BlogImageUploader({
  value,
  onChange,
  error,
}: BlogImageUploaderProps) {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate MIME type
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    if (!validTypes.includes(file.type)) {
      toast.error(
        "Invalid Image Format",
        "Only JPG, PNG, and WEBP image formats are supported."
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    // Validate size (max 5MB)
    const maxSize = 5 * 1024 * 1024;
    if (file.size > maxSize) {
      toast.error(
        "Image Too Large",
        "The selected image exceeds the maximum allowed size of 5 MB."
      );
      if (fileInputRef.current) fileInputRef.current.value = "";
      return;
    }

    setIsUploading(true);

    try {
      const base64 = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(file);
      });

      const res = await api.post<{ url: string }>("/api/blogs/upload-thumbnail", {
        file: base64,
      });

      if (res?.url) {
        onChange(res.url);
        toast.success("Cover image uploaded successfully!");
      }
    } catch (err: any) {
      console.error("Cover image upload failed:", err);
      toast.error(
        "Upload Failed",
        err?.message || "Failed to upload image. Please try again."
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="hidden"
      />

      {!value ? (
        <button
          type="button"
          disabled={isUploading}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "w-full py-8 px-4 border border-dashed rounded-2xl flex flex-col items-center justify-center gap-2.5 transition cursor-pointer text-center group",
            error
              ? "border-rose-500/60 bg-rose-950/10 hover:bg-rose-950/20"
              : "border-zinc-700 bg-zinc-900/40 hover:bg-zinc-900/80 hover:border-emerald-500"
          )}
        >
          {isUploading ? (
            <>
              <div className="p-3 rounded-full bg-emerald-500/10 text-emerald-400">
                <GymLoader size="sm" variant="plate" />
              </div>
              <div className="space-y-1">
                <p className="text-xs font-semibold text-emerald-400">
                  Uploading to Cloud CDN...
                </p>
                <p className="text-[11px] text-zinc-500">
                  Optimizing and securing image asset
                </p>
              </div>
            </>
          ) : (
            <>
              <div className="p-3 rounded-full bg-zinc-800 text-zinc-400 group-hover:bg-emerald-500/10 group-hover:text-emerald-400 transition-colors">
                <Upload className="w-6 h-6" />
              </div>
              <div className="space-y-0.5">
                <p className="text-xs font-semibold text-zinc-200 group-hover:text-emerald-400 transition-colors">
                  Upload Cover Image from Device
                </p>
                <p className="text-[11px] text-zinc-500">
                  JPG, PNG, or WEBP (Max 5MB)
                </p>
              </div>
            </>
          )}
        </button>
      ) : (
        <div className="space-y-2">
          {/* Visual Preview */}
          <div className="relative rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950">
            <BlogImagePreview url={value} />
            <button
              type="button"
              onClick={() => onChange("")}
              title="Remove cover image"
              className="absolute top-2 right-2 p-1.5 rounded-lg bg-zinc-950/80 hover:bg-rose-600 text-zinc-300 hover:text-white transition cursor-pointer backdrop-blur-xs"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Action button to replace image */}
          <div className="flex items-center justify-end">
            <button
              type="button"
              disabled={isUploading}
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition cursor-pointer disabled:opacity-50"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  <span>Uploading replacement...</span>
                </>
              ) : (
                <>
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>Change Image</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error && <p className="text-xs text-rose-400">{error}</p>}
    </div>
  );
}
