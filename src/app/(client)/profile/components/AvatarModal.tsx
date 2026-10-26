"use client";

import React, { useState } from "react";
import { Camera, X } from "lucide-react";
import { api } from "@/lib/api-client";
import { useAuth } from "../../../AuthProvider";

interface AvatarModalProps {
  isOpen: boolean;
  onClose: () => void;
  activeAvatar: string;
  onAvatarUpdated: (newAvatarUrl: string) => void;
  onToast: (msg: string) => void;
}

export default function AvatarModal({
  isOpen,
  onClose,
  activeAvatar,
  onAvatarUpdated,
  onToast,
}: AvatarModalProps) {
  const { updateUser } = useAuth();
  const [avatarZoom, setAvatarZoom] = useState(50);
  const [selectedAvatarFile, setSelectedAvatarFile] = useState<string>(
    "/avatar-placeholder.png",
  );
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);

  if (!isOpen) return null;

  const handleSaveAvatar = async () => {
    if (selectedAvatarFile === "/avatar-placeholder.png") {
      onClose();
      return;
    }

    setIsUploadingAvatar(true);
    try {
      const data = await api.post<{ avatarUrl?: string }>("/api/auth/profile/avatar", {
        avatar: selectedAvatarFile,
      });

      const newAvatar = data.avatarUrl || selectedAvatarFile;
      onAvatarUpdated(newAvatar);
      updateUser({ avatarUrl: newAvatar });
      onClose();
      onToast("Cập nhật ảnh đại diện thành công!");
    } catch (error: any) {
      alert(error.message || "Lỗi kết nối khi tải ảnh đại diện lên máy chủ.");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl w-full max-w-[480px] overflow-hidden shadow-2xl animate-scale-up text-left">
        <div className="p-5 border-b border-white/[0.08] flex items-center justify-between">
          <h3 className="text-sm font-semibold uppercase text-white tracking-wider">
            Cập Nhật Ảnh Đại Diện
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="p-1 hover:bg-white/[0.06] rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4.5 h-4.5" />
          </button>
        </div>

        <div className="p-6 space-y-6">
          <div className="border-2 border-dashed border-white/[0.12] hover:border-white/30 rounded-xl p-6 bg-[#090d14] text-center space-y-2 cursor-pointer transition-colors relative group">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) {
                  const reader = new FileReader();
                  reader.onload = (event) => {
                    setSelectedAvatarFile(event.target?.result as string);
                  };
                  reader.readAsDataURL(file);
                }
              }}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
            <div className="w-12 h-12 bg-white/[0.05] rounded-full flex items-center justify-center mx-auto text-zinc-400 group-hover:text-emerald-400 transition-colors">
              <Camera className="w-6 h-6" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">
                Nhấp để tải ảnh lên
              </p>
              <p className="text-[10px] text-zinc-400 mt-1">
                Hỗ trợ PNG, JPG hoặc WEBP. Dung lượng tối đa 5MB
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex justify-center">
              <div className="w-36 h-36 rounded-full overflow-hidden border-2 border-white/20 bg-white/[0.05] flex items-center justify-center relative">
                <img
                  src={
                    selectedAvatarFile === "/avatar-placeholder.png"
                      ? activeAvatar
                      : selectedAvatarFile
                  }
                  alt="Crop Preview"
                  className="w-full h-full object-cover"
                  style={{ transform: `scale(${1 + avatarZoom / 100})` }}
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[10px] font-medium text-zinc-400">
                <span>Phóng to / Thu nhỏ:</span>
                <span className="tabular-nums">{avatarZoom}%</span>
              </div>
              <input
                type="range"
                min="0"
                max="100"
                value={avatarZoom}
                onChange={(e) => setAvatarZoom(Number(e.target.value))}
                className="w-full h-1 bg-white/[0.1] rounded-lg appearance-none cursor-pointer accent-emerald-500"
              />
            </div>
          </div>
        </div>

        <div className="p-4 bg-[#111622] border-t border-white/[0.08] flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 font-medium text-xs rounded-lg transition-colors cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            disabled={isUploadingAvatar}
            onClick={handleSaveAvatar}
            className="px-5 py-2 bg-zinc-100 hover:bg-white disabled:opacity-50 disabled:cursor-not-allowed text-zinc-950 font-semibold text-xs rounded-lg shadow-xs transition-colors cursor-pointer"
          >
            {isUploadingAvatar ? "Đang lưu ảnh..." : "Lưu ảnh"}
          </button>
        </div>
      </div>
    </div>
  );
}
