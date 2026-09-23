"use client";

import React from "react";
import { Camera, Plus, Trash2 } from "lucide-react";

interface GymGalleryTabProps {
  gallery: any[];
  setGallery: React.Dispatch<React.SetStateAction<any[]>>;
  onOpenUploadModal: () => void;
}

export default function GymGalleryTab({ gallery, setGallery, onOpenUploadModal }: GymGalleryTabProps) {
  return (
    <div className="space-y-6 animate-fade-in">
      <div className="bg-[#1e293b] border border-zinc-800/80 rounded-2xl p-6 shadow-md space-y-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="text-sm font-black text-white uppercase tracking-wider flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-400" />
              Bộ Sưu Tập Hình Ảnh Phòng Tập
            </h3>
            <p className="text-xs text-zinc-400">Hình ảnh quảng bá không gian tập luyện OmniGym</p>
          </div>
          <button
            type="button"
            onClick={onOpenUploadModal}
            className="flex items-center gap-1.5 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black rounded-xl shadow-md transition-all cursor-pointer uppercase tracking-wider"
          >
            <Plus className="w-4 h-4" /> Thêm Ảnh Mới
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-2">
          {gallery.map(img => (
            <div key={img.id} className="group relative rounded-xl overflow-hidden border border-zinc-800 bg-[#0f172a] shadow-md">
              <div className="aspect-video w-full overflow-hidden bg-zinc-900">
                <img
                  src={img.url}
                  alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-3 flex items-center justify-between bg-[#1e293b]/90 backdrop-blur-sm">
                <span className="text-xs font-bold text-zinc-200 truncate">{img.title}</span>
                <button
                  type="button"
                  onClick={() => setGallery(gallery.filter(g => g.id !== img.id))}
                  className="text-zinc-500 hover:text-rose-400 p-1 rounded-lg transition-colors cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
