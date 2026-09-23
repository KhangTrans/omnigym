"use client";

import React from "react";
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

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-lg bg-[#0e1628] border border-zinc-800 rounded-3xl shadow-2xl overflow-hidden z-10 animate-scale-up">
        <div className="p-6 border-b border-zinc-800 flex justify-between items-center bg-[#070b13]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center">
              <Camera className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-black text-sm text-white">Thêm Hình Ảnh Phòng Tập</h3>
              <p className="text-[10px] text-zinc-400">Tải ảnh từ máy tính hoặc dán đường dẫn ảnh</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-lg bg-zinc-900 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-6 space-y-4">
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Tiêu đề hình ảnh</label>
            <input
              type="text"
              required
              placeholder="Ví dụ: Khu máy chạy Technogym, Sảnh tiếp đón..."
              value={imageForm.title}
              onChange={e => setImageForm({ ...imageForm, title: e.target.value })}
              className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500"
            />
          </div>

          {/* File upload from device */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-zinc-300">Chọn ảnh từ máy tính (Tối đa 5MB)</label>
            <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-zinc-800 hover:border-emerald-500/60 rounded-2xl cursor-pointer bg-[#070b13] hover:bg-[#0c1424] transition-all group">
              <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <Upload className="w-7 h-7 text-zinc-500 group-hover:text-emerald-400 mb-2 transition-colors" />
                <p className="text-xs text-zinc-400 font-bold group-hover:text-zinc-200">
                  Bấm để chọn file hoặc kéo thả ảnh vào đây
                </p>
                <p className="text-[10px] text-zinc-500 mt-1">Hỗ trợ PNG, JPG, JPEG, WEBP</p>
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
            <label className="text-xs font-bold text-zinc-400">Hoặc nhập liên kết URL ảnh</label>
            <input
              type="url"
              placeholder="https://images.unsplash.com/..."
              value={imageForm.url.startsWith("data:") ? "" : imageForm.url}
              onChange={e => {
                setImageForm({ ...imageForm, url: e.target.value });
                setImagePreview(e.target.value);
              }}
              className="w-full bg-[#070b13] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-emerald-500 font-mono"
            />
          </div>

          {/* Live Preview */}
          {(imagePreview || imageForm.url) && (
            <div className="space-y-1.5 pt-1">
              <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Xem trước ảnh:</span>
              <div className="w-full h-36 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 relative">
                <img
                  src={imagePreview || imageForm.url}
                  alt="Preview"
                  className="w-full h-full object-cover"
                />
              </div>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-3 border-t border-zinc-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-zinc-900 hover:bg-zinc-800 text-zinc-400 hover:text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/20 uppercase tracking-wider transition-all cursor-pointer"
            >
              Lưu Hình Ảnh
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
