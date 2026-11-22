"use client";

import React from "react";
import { createPortal } from "react-dom";
import { Camera, Upload, X } from "lucide-react";

interface UploadImageModalProps {
  isOpen: boolean;
  onClose: () => void;
  imageForm: { title: string; url: string };
  setImageForm: React.Dispatch<React.SetStateAction<{ title: string; url: string }>>;
  imagePreview: string | null;
  setImagePreview: React.Dispatch<React.SetStateAction<string | null>>;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function UploadImageModal({
  isOpen,
  onClose,
  imageForm,
  setImageForm,
  imagePreview,
  setImagePreview,
  onFileSelect,
  onSubmit,
}: UploadImageModalProps) {
  if (!isOpen) return null;

  return createPortal(
    <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-[#111622] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden z-10 animate-scale-up">
        <div className="p-6 border-b border-white/[0.07] flex justify-between items-center bg-[#111622]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">Add Facility Photo</h3>
              <p className="text-[10px] text-zinc-400">Upload an image from your device or paste an image URL</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Image Title / Caption</label>
            <input
              type="text"
              required
              placeholder="e.g., Technogym Treadmill Zone, Reception Lobby..."
              value={imageForm.title}
              onChange={e => setImageForm({ ...imageForm, title: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
            />
          </div>

          {/* File upload from device */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Select Image from Device (Max 5MB)</label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-white/[0.08] hover:border-white/20 rounded-xl cursor-pointer bg-[#090d14] hover:bg-white/[0.02] transition-all group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-6 h-6 text-zinc-500 group-hover:text-zinc-200 mb-2 transition-colors" />
                <p className="text-xs text-zinc-400 font-medium group-hover:text-zinc-200">
                  Click to browse or drag and drop image here
                </p>
                <p className="text-[10px] text-zinc-500 mt-1">Supports PNG, JPG, JPEG, WEBP</p>
              </div>
              <input
                type="file"
                accept="image/*"
                onChange={onFileSelect}
                className="hidden"
              />
            </label>
          </div>

          {/* Or URL input */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-400">Or Enter Image URL</label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={imageForm.url.startsWith("data:") ? "" : imageForm.url}
              onChange={e => {
                setImageForm({ ...imageForm, url: e.target.value });
                setImagePreview(e.target.value);
              }}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 font-mono"
            />
          </div>

          {/* Live Preview */}
          {(imagePreview || imageForm.url) && (
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Image Preview:</span>
              <div className="w-full h-36 rounded-xl overflow-hidden border border-white/[0.08] bg-[#090d14] relative">
                <img
                  src={imagePreview || imageForm.url}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.07]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
            >
              Save Image
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body,
  );
}