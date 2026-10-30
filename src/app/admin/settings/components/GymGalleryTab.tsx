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
    <div className="space-y-6">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-5 sm:p-6 shadow-xs space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
          <div>
            <h3 className="text-xs font-semibold text-white uppercase tracking-wider flex items-center gap-2">
              <Camera className="w-4 h-4 text-emerald-400" />
              Facility Photo Gallery
            </h3>
            <p className="text-xs text-zinc-400 mt-0.5">Showcase photos of OmniGym training spaces and facilities</p>
          </div>
          <button
            type="button"
            onClick={onOpenUploadModal}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-semibold rounded-lg transition-all cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" /> <span>Add New Photo</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          {gallery.map(img => (
            <div key={img.id} className="group relative rounded-xl overflow-hidden border border-white/[0.07] bg-[#090d14] shadow-xs">
              <div className="aspect-video w-full overflow-hidden bg-zinc-900">
                <img
                  src={img.url}
                  alt={img.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-2.5 flex items-center justify-between bg-[#111622] border-t border-white/[0.07]">
                <span className="text-xs font-medium text-zinc-200 truncate">{img.title}</span>
                <button
                  type="button"
                  onClick={() => setGallery(gallery.filter(g => g.id !== img.id))}
                  className="text-zinc-500 hover:text-rose-400 p-1 rounded-md transition-colors cursor-pointer"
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