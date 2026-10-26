"use client";

import React from "react";
import { Layers, Upload, X } from "lucide-react";

interface WorkoutZoneModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingZoneId: string | null;
  zoneForm: {
    name: string;
    area: string;
    tag: string;
    image: string;
    description: string;
    highlights: string;
    equipments: string;
  };
  setZoneForm: React.Dispatch<React.SetStateAction<any>>;
  zoneImagePreview: string | null;
  setZoneImagePreview: React.Dispatch<React.SetStateAction<string | null>>;
  onFileSelect: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function WorkoutZoneModal({
  isOpen,
  onClose,
  editingZoneId,
  zoneForm,
  setZoneForm,
  zoneImagePreview,
  setZoneImagePreview,
  onFileSelect,
  onSubmit,
}: WorkoutZoneModalProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        className="absolute inset-0 bg-black/80 backdrop-blur-md"
        onClick={onClose}
      />
      <div className="relative w-full max-w-2xl max-h-[90vh] bg-[#111622] border border-white/[0.08] rounded-2xl shadow-2xl overflow-hidden z-10 animate-scale-up flex flex-col">
        <div className="p-6 border-b border-white/[0.07] flex justify-between items-center bg-[#111622] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-white/[0.06] border border-white/[0.08] text-white flex items-center justify-center">
              <Layers className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-white">
                {editingZoneId ? "Chỉnh Sửa Không Gian Tập Luyện" : "Thêm Không Gian Tập Luyện Mới"}
              </h3>
              <p className="text-[10px] text-zinc-400">
                Cập nhật chi tiết sàn tập, trang thiết bị và ảnh quảng bá
              </p>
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

        <form onSubmit={onSubmit} className="p-6 space-y-4 overflow-y-auto flex-1">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Tên khu vực tập luyện *</label>
              <input
                type="text"
                required
                placeholder="Ví dụ: Khu Tạ Tự Do (Free Weights)"
                value={zoneForm.name}
                onChange={e => setZoneForm({ ...zoneForm, name: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-semibold text-zinc-300">Diện tích sàn</label>
              <input
                type="text"
                placeholder="Ví dụ: 800 m², 500 m²..."
                value={zoneForm.area}
                onChange={e => setZoneForm({ ...zoneForm, area: e.target.value })}
                className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Phân loại khu vực</label>
            <select
              value={zoneForm.tag}
              onChange={e => setZoneForm({ ...zoneForm, tag: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
            >
              <option value="weights">Khu tạ & Kháng lực (weights)</option>
              <option value="cardio">Khu máy Cardio (cardio)</option>
              <option value="studio">Studio Yoga & GroupX (studio)</option>
              <option value="recovery">Xông hơi & Phục hồi (recovery)</option>
              <option value="ai-lab">Phòng đo chỉ số AI (ai-lab)</option>
              <option value="combat">Võ thuật & Boxing (combat)</option>
              <option value="lounge">Khu thư giãn & Bar (lounge)</option>
            </select>
          </div>

          {/* Image Upload for Zone */}
          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Hình ảnh đại diện khu vực</label>
            <div className="flex flex-col sm:flex-row gap-3">
              <label className="flex-1 flex flex-col items-center justify-center p-4 border border-dashed border-white/[0.08] hover:border-white/20 rounded-xl cursor-pointer bg-[#090d14] hover:bg-white/[0.02] transition-all group">
                <Upload className="w-5 h-5 text-zinc-500 group-hover:text-zinc-200 mb-1 transition-colors" />
                <span className="text-xs font-medium text-zinc-400 group-hover:text-zinc-200">
                  Tải ảnh lên từ máy tính
                </span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={onFileSelect}
                  className="hidden"
                />
              </label>
              <input
                type="url"
                placeholder="Hoặc dán URL ảnh tại đây..."
                value={zoneForm.image.startsWith("data:") ? "" : zoneForm.image}
                onChange={e => {
                  setZoneForm({ ...zoneForm, image: e.target.value });
                  setZoneImagePreview(e.target.value);
                }}
                className="flex-1 bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25 font-mono"
              />
            </div>

            {zoneImagePreview && (
              <div className="relative w-full h-32 rounded-xl overflow-hidden border border-white/[0.08] bg-[#090d14] mt-2">
                <img src={zoneImagePreview} alt="Zone Preview" className="w-full h-full object-cover" />
              </div>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">Mô tả chi tiết khu vực</label>
            <textarea
              rows={3}
              placeholder="Giới thiệu không gian, hệ thống đối lưu khí, công năng tập luyện..."
              value={zoneForm.description}
              onChange={e => setZoneForm({ ...zoneForm, description: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 leading-relaxed focus:outline-none focus:border-white/25"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">
              Đặc điểm nổi bật (Mỗi dòng là một đặc điểm)
            </label>
            <textarea
              rows={3}
              placeholder="10+ Giàn Squat & Power Racks cao cấp&#10;Dàn Dumbbell thép 1kg - 60kg&#10;Sàn Deadlift gỗ tự nhiên chống rung"
              value={zoneForm.highlights}
              onChange={e => setZoneForm({ ...zoneForm, highlights: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-zinc-300 font-mono focus:outline-none focus:border-white/25"
            />
          </div>

          <div className="space-y-1.5">
            <label className="text-xs font-semibold text-zinc-300">
              Danh sách trang thiết bị (Phân cách bởi dấu phẩy)
            </label>
            <input
              type="text"
              placeholder="Eleiko Olympic Barbell, Rogue Squat Rack, Flat Bench Technogym"
              value={zoneForm.equipments}
              onChange={e => setZoneForm({ ...zoneForm, equipments: e.target.value })}
              className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3.5 py-2.5 text-xs text-white focus:outline-none focus:border-white/25"
            />
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.07] shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white text-xs font-semibold rounded-xl transition-all cursor-pointer"
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-all cursor-pointer"
            >
              Lưu Không Gian
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
