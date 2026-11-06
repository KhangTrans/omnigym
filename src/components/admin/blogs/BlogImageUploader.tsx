"use client";

import React, { useState, useRef } from "react";
import { Upload, Link as LinkIcon, X, Loader2, Image as ImageIcon } from "lucide-react";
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
  const [mode, setMode] = useState<"upload" | "url">("upload");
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
        err?.message || "Failed to upload image. Please try again or use an image URL."
      );
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      {/* Mode Switcher */}
      <div className="flex items-center gap-1 bg-zinc-900/90 border border-zinc-800 p-1 rounded-xl">
        <button
          type="button"
          onClick={() => setMode("upload")}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer",
            mode === "upload"
              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
              : "text-zinc-400 hover:text-white"
          )}
        >
          <Upload className="w-3.5 h-3.5" />
          Upload Image
        </button>
        <button
          type="button"
          onClick={() => setMode("url")}
          className={cn(
            "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition cursor-pointer",
            mode === "url"
              ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
              : "text-zinc-400 hover:text-white"
          )}
        >
          <LinkIcon className="w-3.5 h-3.5" />
          Image URL
        </button>
      </div>

      {/* Upload Mode */}
      {mode === "upload" ? (
        <div className="space-y-2">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleFileChange}
            className="hidden"
          />

          <button
            type="button"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className={cn(
              "w-full py-3 px-4 border border-dashed rounded-xl flex items-center justify-center gap-2 text-xs font-semibold transition cursor-pointer",
              isUploading
                ? "bg-zinc-900/50 border-zinc-700 text-zinc-400"
                : "bg-zinc-900/60 border-zinc-700 hover:border-emerald-500 text-zinc-300 hover:text-emerald-400"
            )}
          >
            {isUploading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-emerald-400" />
                <span>Uploading to Cloud CDN...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 text-emerald-400" />
                <span>Choose Image from Device (Max 5MB)</span>
              </>
            )}
          </button>
        </div>
      ) : (
        /* URL Input Mode */
        <div>
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder="https://images.unsplash.com/photo-..."
            className={cn(
              "w-full bg-zinc-900/80 text-white rounded-xl px-3.5 py-2 text-xs border focus:outline-hidden transition",
              error
                ? "border-rose-500/60 focus:border-rose-500"
                : "border-zinc-800 focus:border-emerald-500"
            )}
          />
        </div>
      )}

      {error && <p className="text-xs text-rose-400">{error}</p>}

      {/* Visual Preview Card */}
      <div className="relative">
        <BlogImagePreview url={value} />
        {value && (
          <button
            type="button"
            onClick={() => onChange("")}
            title="Remove cover image"
            className="absolute top-2 right-2 p-1.5 rounded-lg bg-zinc-950/80 hover:bg-rose-500/80 text-zinc-300 hover:text-white transition cursor-pointer backdrop-blur-xs"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    </div>
  );
}
