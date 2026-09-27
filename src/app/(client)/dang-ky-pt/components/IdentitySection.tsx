"use client";

import React from "react";
import {
  CreditCard,
  Check,
  UploadCloud,
  Loader2,
  RefreshCw,
} from "lucide-react";

interface IdentitySectionProps {
  identityNumber: string;
  setIdentityNumber: (val: string) => void;
  identityCardFront: string;
  isUploadingFront: boolean;
  frontInputRef: React.RefObject<HTMLInputElement | null>;
  onFrontFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
  identityCardBack: string;
  isUploadingBack: boolean;
  backInputRef: React.RefObject<HTMLInputElement | null>;
  onBackFile: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

export function IdentitySection({
  identityNumber,
  setIdentityNumber,
  identityCardFront,
  isUploadingFront,
  frontInputRef,
  onFrontFile,
  identityCardBack,
  isUploadingBack,
  backInputRef,
  onBackFile,
}: IdentitySectionProps) {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
      <div className="flex items-start sm:items-center gap-3 mb-5 sm:mb-6 pb-4 border-b border-zinc-800">
        <div className="w-9 h-9 shrink-0 rounded-xl bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center">
          <CreditCard className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-base sm:text-lg font-bold text-white flex flex-wrap items-center gap-2">
            2. Xác thực định danh Căn cước công dân (CCCD)
            <span className="text-[11px] px-2 py-0.5 rounded bg-red-500/10 text-red-400 border border-red-500/30">
              Bắt buộc
            </span>
          </h3>
          <p className="text-xs text-zinc-400 mt-0.5">
            Tải lên ảnh 2 mặt thẻ CCCD từ thiết bị để phục vụ xác minh danh tính
          </p>
        </div>
      </div>

      <div className="mb-5">
        <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
          Số Căn cước công dân (12 chữ số) <span className="text-red-400">*</span>
        </label>
        <div className="relative">
          <CreditCard className="w-4 h-4 text-zinc-500 absolute left-3.5 top-3.5 sm:top-3" />
          <input
            type="text"
            required
            maxLength={12}
            value={identityNumber}
            onChange={(e) => setIdentityNumber(e.target.value)}
            placeholder="001201012345"
            className="w-full pl-10 pr-4 py-2.5 sm:py-2.5 bg-zinc-950/60 border border-zinc-700/60 rounded-xl text-base sm:text-sm text-zinc-100 placeholder-zinc-600 focus:outline-none focus:border-emerald-500 transition font-mono"
          />
        </div>
      </div>

      {/* Hidden inputs */}
      <input
        type="file"
        ref={frontInputRef}
        accept="image/*"
        className="hidden"
        onChange={onFrontFile}
      />
      <input
        type="file"
        ref={backInputRef}
        accept="image/*"
        className="hidden"
        onChange={onBackFile}
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
        {/* Mặt trước CCCD */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-950/50 border border-zinc-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-300">
                Ảnh CCCD Mặt Trước <span className="text-red-400">*</span>
              </label>
              {identityCardFront && (
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  <Check className="w-3 h-3 shrink-0" /> Đã tải lên
                </span>
              )}
            </div>

            <div
              onClick={() => !isUploadingFront && frontInputRef.current?.click()}
              className="h-44 sm:h-36 rounded-lg bg-zinc-900 border border-dashed border-zinc-700 hover:border-emerald-500/50 cursor-pointer flex items-center justify-center overflow-hidden transition relative group mb-3"
            >
              {isUploadingFront ? (
                <div className="flex flex-col items-center gap-2 text-emerald-400">
                  <Loader2 className="w-7 h-7 animate-spin" />
                  <span className="text-xs font-medium">Đang tải lên...</span>
                </div>
              ) : identityCardFront ? (
                <>
                  <img
                    src={identityCardFront}
                    alt="CCCD Mặt trước"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold gap-1">
                    <RefreshCw className="w-4 h-4" /> Bấm để đổi ảnh
                  </div>
                </>
              ) : (
                <div className="text-center p-3">
                  <UploadCloud className="w-8 h-8 text-zinc-500 mx-auto mb-1 group-hover:text-emerald-400 transition" />
                  <p className="text-xs font-semibold text-zinc-300">
                    Tải ảnh mặt trước từ thiết bị
                  </p>
                  <span className="text-[11px] text-zinc-500 block mt-0.5">
                    Nhấp để chọn tệp (tối đa 5 MB)
                  </span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={isUploadingFront}
            onClick={() => frontInputRef.current?.click()}
            className="w-full py-2.5 sm:py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs font-semibold text-zinc-200 transition cursor-pointer"
          >
            {identityCardFront ? "Chọn ảnh khác" : "Chọn ảnh từ máy"}
          </button>
        </div>

        {/* Mặt sau CCCD */}
        <div className="p-3.5 sm:p-4 rounded-xl bg-zinc-950/50 border border-zinc-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-xs font-semibold text-zinc-300">
                Ảnh CCCD Mặt Sau <span className="text-red-400">*</span>
              </label>
              {identityCardBack && (
                <span className="text-[10px] text-emerald-400 flex items-center gap-1 bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                  <Check className="w-3 h-3 shrink-0" /> Đã tải lên
                </span>
              )}
            </div>

            <div
              onClick={() => !isUploadingBack && backInputRef.current?.click()}
              className="h-44 sm:h-36 rounded-lg bg-zinc-900 border border-dashed border-zinc-700 hover:border-emerald-500/50 cursor-pointer flex items-center justify-center overflow-hidden transition relative group mb-3"
            >
              {isUploadingBack ? (
                <div className="flex flex-col items-center gap-2 text-emerald-400">
                  <Loader2 className="w-7 h-7 animate-spin" />
                  <span className="text-xs font-medium">Đang tải lên...</span>
                </div>
              ) : identityCardBack ? (
                <>
                  <img
                    src={identityCardBack}
                    alt="CCCD Mặt sau"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-semibold gap-1">
                    <RefreshCw className="w-4 h-4" /> Bấm để đổi ảnh
                  </div>
                </>
              ) : (
                <div className="text-center p-3">
                  <UploadCloud className="w-8 h-8 text-zinc-500 mx-auto mb-1 group-hover:text-emerald-400 transition" />
                  <p className="text-xs font-semibold text-zinc-300">
                    Tải ảnh mặt sau từ thiết bị
                  </p>
                  <span className="text-[11px] text-zinc-500 block mt-0.5">
                    Nhấp để chọn tệp (tối đa 5 MB)
                  </span>
                </div>
              )}
            </div>
          </div>

          <button
            type="button"
            disabled={isUploadingBack}
            onClick={() => backInputRef.current?.click()}
            className="w-full py-2.5 sm:py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-700/60 rounded-lg text-xs font-semibold text-zinc-200 transition cursor-pointer"
          >
            {identityCardBack ? "Chọn ảnh khác" : "Chọn ảnh từ máy"}
          </button>
        </div>
      </div>
    </div>
  );
}
