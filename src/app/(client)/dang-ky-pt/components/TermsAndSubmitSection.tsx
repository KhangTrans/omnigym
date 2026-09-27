"use client";

import React from "react";
import { ShieldCheck, Loader2, Send } from "lucide-react";

interface TermsAndSubmitSectionProps {
  agreeTerms: boolean;
  setAgreeTerms: (val: boolean) => void;
  loading: boolean;
  isUploadingAny: boolean;
}

export function TermsAndSubmitSection({
  agreeTerms,
  setAgreeTerms,
  loading,
  isUploadingAny,
}: TermsAndSubmitSectionProps) {
  return (
    <div className="bg-zinc-900/60 border border-zinc-800 rounded-xl sm:rounded-2xl p-4 sm:p-6 backdrop-blur-md">
      <label className="flex items-start gap-2.5 sm:gap-3 cursor-pointer">
        <input
          type="checkbox"
          checked={agreeTerms}
          onChange={(e) => setAgreeTerms(e.target.checked)}
          className="mt-1 w-4 h-4 shrink-0 rounded border-zinc-700 bg-zinc-950 text-emerald-600 focus:ring-emerald-500 focus:ring-offset-zinc-900"
        />
        <span className="text-xs text-zinc-300 leading-relaxed select-none">
          Tôi cam kết toàn bộ thông tin cá nhân, ảnh CCCD/CMND và bằng cấp, chứng
          chỉ thể hình cung cấp trên là hoàn toàn chính xác và trung thực. Tôi
          đồng ý để Ban Quản lý OmniGym tiến hành thẩm định và liên hệ qua
          email/số điện thoại đã đăng ký.
        </span>
      </label>

      <div className="mt-5 sm:mt-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 pt-4 border-t border-zinc-800">
        <p className="text-xs text-zinc-400 flex items-start sm:items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            Thông tin và giấy tờ tùy thân của bạn được bảo mật tuyệt đối theo
            chính sách tuyển dụng OmniGym.
          </span>
        </p>

        <button
          type="submit"
          disabled={loading || isUploadingAny}
          className="w-full sm:w-auto px-8 py-3.5 sm:py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-semibold text-sm shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2 transition disabled:opacity-50 disabled:cursor-not-allowed shrink-0 cursor-pointer"
        >
          {loading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin shrink-0" />
              <span>Đang gửi hồ sơ...</span>
            </>
          ) : (
            <>
              <Send className="w-4 h-4 shrink-0" />
              <span>Nộp Hồ Sơ Đăng Ký</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
