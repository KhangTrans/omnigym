"use client";

import React, { useEffect, useState, useRef } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertTriangle,
  User,
  Calendar,
  Clock,
  ShieldCheck,
  ShieldAlert,
  Sparkles,
  ArrowRight,
  Phone,
  CreditCard,
  RotateCcw,
} from "lucide-react";
import { CheckInVerifyResponse } from "../types";

interface CheckInResultCardProps {
  result: CheckInVerifyResponse | null;
  error: string | null;
  isProcessing: boolean;
  onReset: () => void;
  autoDismissSeconds?: number;
}

export default function CheckInResultCard({
  result,
  error,
  isProcessing,
  onReset,
  autoDismissSeconds = 6,
}: CheckInResultCardProps) {
  const [countdown, setCountdown] = useState<number>(autoDismissSeconds);
  const onResetRef = useRef(onReset);

  useEffect(() => {
    onResetRef.current = onReset;
  }, [onReset]);

  // Auto-dismiss countdown khi có kết quả thành công hoặc báo lỗi
  useEffect(() => {
    const hasActiveDisplay = Boolean(result?.success || error);
    if (!hasActiveDisplay) {
      setCountdown(autoDismissSeconds);
      return;
    }

    const duration = error ? Math.max(autoDismissSeconds, 8) : autoDismissSeconds;
    setCountdown(duration);

    const timer = setTimeout(() => {
      onResetRef.current();
    }, duration * 1000);

    const interval = setInterval(() => {
      setCountdown((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => {
      clearTimeout(timer);
      clearInterval(interval);
    };
  }, [result, error, autoDismissSeconds]);

  // Loading state
  if (isProcessing) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[380px] bg-[#111827] border border-zinc-800 rounded-2xl p-8 text-center shadow-xl">
        <div className="relative mb-6">
          <div className="w-20 h-20 rounded-full border-4 border-emerald-500/20 border-t-emerald-500 animate-spin" />
          <div className="absolute inset-0 flex items-center justify-center text-emerald-400">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>
        </div>
        <h3 className="text-base font-extrabold text-white uppercase tracking-wider">
          Đang đối soát thông tin...
        </h3>
        <p className="text-xs text-zinc-400 mt-2 max-w-sm leading-relaxed">
          Hệ thống đang kiểm tra danh tính hội viên, trạng thái tài khoản và hạn sử dụng gói tập.
        </p>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="flex flex-col h-full bg-linear-to-b from-red-950/30 to-[#111827] border border-red-500/40 rounded-2xl p-6 shadow-2xl animate-fade-in">
        {/* Error Header */}
        <div className="flex items-center justify-between pb-4 border-b border-red-500/20">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-xl bg-red-500/20 border border-red-500/30 flex items-center justify-center text-red-400 shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-red-500/20 text-red-300 border border-red-500/30">
                Từ chối Check-in
              </span>
              <h3 className="text-sm font-black text-red-400 mt-1">CỔNG KHÔNG MỞ</h3>
            </div>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="p-2 text-zinc-400 hover:text-white hover:bg-zinc-800/60 rounded-xl transition-colors cursor-pointer"
            title="Đóng thông báo"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* Error Detail */}
        <div className="flex-1 flex flex-col justify-center py-6 text-center">
          <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center text-red-400 mx-auto mb-4">
            <XCircle className="w-10 h-10" />
          </div>
          <p className="text-sm font-bold text-white px-4 leading-relaxed">
            {error}
          </p>
          <div className="mt-4 p-3 bg-black/40 rounded-xl border border-zinc-800 text-[11px] text-zinc-400 max-w-md mx-auto text-left space-y-1">
            <p className="font-semibold text-zinc-300 flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              Lý do từ chối thường gặp:
            </p>
            <ul className="list-disc list-inside space-y-0.5 text-zinc-400 pl-1 text-[10.5px]">
              <li>Khách hàng chưa đăng ký hoặc chưa gia hạn gói tập còn hiệu lực.</li>
              <li>Hội viên đã điểm danh vào tập trong ngày hôm nay (mỗi tài khoản 1 lần/ngày).</li>
              <li>Tài khoản hội viên đang ở trạng thái Tạm khóa (LOCKED).</li>
              <li>Mã QR hoặc số điện thoại không khớp với hệ thống.</li>
            </ul>
          </div>
        </div>

        {/* Action button & countdown */}
        <div className="pt-4 border-t border-zinc-800 flex items-center justify-between">
          <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-red-400 animate-pulse" />
            Tự động đặt lại sau: <strong className="text-white">{countdown}s</strong>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2 bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs rounded-xl flex items-center gap-2 transition-colors cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            Quét mã tiếp theo
          </button>
        </div>
      </div>
    );
  }

  // Success state
  if (result?.success && result.customer) {
    const { customer, packageInfo, checkInTime, nextAllowedCheckInTime } = result;
    const formattedCheckInTime = checkInTime
      ? new Date(checkInTime).toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      : "";

    const initials = customer.fullName
      .split(" ")
      .filter(Boolean)
      .slice(-2)
      .map((w) => w[0])
      .join("")
      .toUpperCase() || "TV";

    return (
      <div className="flex flex-col h-full bg-linear-to-b from-emerald-950/30 to-[#111827] border-2 border-emerald-500/50 rounded-2xl p-6 shadow-2xl shadow-emerald-500/10 animate-fade-in">
        {/* Success Header */}
        <div className="flex items-center justify-between pb-4 border-b border-emerald-500/20">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
              <ShieldCheck className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 flex items-center gap-1.5 w-fit">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                Hợp Lệ - Cổng Turnstile Đã Mở
              </span>
              <h3 className="text-base font-black text-white mt-1">CHECK-IN THÀNH CÔNG</h3>
            </div>
          </div>

          <div className="text-right">
            <div className="text-xs font-bold text-emerald-400 flex items-center gap-1 justify-end">
              <Clock className="w-3.5 h-3.5" />
              {formattedCheckInTime}
            </div>
            <p className="text-[10px] text-zinc-400">Thời gian ghi nhận</p>
          </div>
        </div>

        {/* Member Profile Info */}
        <div className="py-5 space-y-4">
          <div className="flex items-center gap-4 p-4 bg-[#0c101d] rounded-2xl border border-zinc-800">
            {customer.avatarUrl ? (
              <img
                src={customer.avatarUrl}
                alt={customer.fullName}
                className="w-16 h-16 rounded-2xl object-cover border-2 border-emerald-500/40"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-emerald-500/20 border-2 border-emerald-500/40 flex items-center justify-center text-emerald-300 font-black text-xl">
                {initials}
              </div>
            )}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h4 className="text-base font-black text-white truncate">
                  {customer.fullName}
                </h4>
                <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shrink-0">
                  {customer.customerCode}
                </span>
              </div>
              {customer.phone && (
                <p className="text-xs text-zinc-400 flex items-center gap-1.5 mt-1">
                  <Phone className="w-3 h-3 text-zinc-500" />
                  {customer.phone}
                </p>
              )}
            </div>
          </div>

          {/* Package details */}
          {packageInfo && (
            <div className="grid grid-cols-2 gap-3">
              <div className="p-3.5 bg-[#0c101d] rounded-xl border border-zinc-800">
                <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
                  <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Gói dịch vụ</span>
                </div>
                <p className="text-xs font-black text-white truncate">
                  {packageInfo.packageName}
                </p>
                <p className="text-[10px] text-emerald-400 font-semibold mt-0.5 uppercase tracking-wider">
                  {packageInfo.tier === "TRAINER" ? "Gói Huấn Luyện Viên (PT)" : packageInfo.tier}
                </p>
              </div>

              <div className="p-3.5 bg-[#0c101d] rounded-xl border border-zinc-800">
                <div className="flex items-center gap-2 text-zinc-400 text-xs mb-1">
                  <Calendar className="w-3.5 h-3.5 text-blue-400" />
                  <span>Hạn sử dụng</span>
                </div>
                <p className="text-xs font-black text-white">
                  {packageInfo.endDate}
                </p>
                <p className="text-[10px] font-bold text-emerald-400 mt-0.5">
                  Còn lại: {packageInfo.remainingDays} ngày
                </p>
              </div>
            </div>
          )}

          {/* Daily check-in status */}
          <div className="p-3 bg-emerald-500/5 rounded-xl border border-emerald-500/20 flex items-center justify-between text-[11px] text-zinc-300">
            <span className="flex items-center gap-1.5 text-zinc-400">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
              Lượt check-in trong ngày:
            </span>
            <span className="font-mono font-bold text-emerald-400">
              1/1 lượt (Đã hoàn tất)
            </span>
          </div>
        </div>

        {/* Footer with auto-dismiss progress and action */}
        <div className="mt-auto pt-4 border-t border-zinc-800 flex items-center justify-between gap-3">
          <div className="text-[11px] text-zinc-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Tự động làm mới sau: <strong className="text-white">{countdown}s</strong>
          </div>
          <button
            type="button"
            onClick={onReset}
            className="px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer shadow-md shadow-emerald-500/10"
          >
            Quét tiếp theo
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    );
  }

  // Idle waiting state
  return (
    <div className="flex flex-col items-center justify-center h-full min-h-[380px] bg-[#111827] border border-zinc-800 rounded-2xl p-8 text-center shadow-xl">
      <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-5 relative group">
        <ShieldCheck className="w-10 h-10" />
        <span className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-emerald-500 rounded-full border-2 border-[#111827] animate-pulse" />
      </div>

      <h3 className="text-base font-black text-white uppercase tracking-wider">
        Sẵn sàng quét thẻ hội viên
      </h3>
      <p className="text-xs text-zinc-400 mt-2 max-w-xs leading-relaxed">
        Đưa mã QR trên ứng dụng của khách trước camera hoặc quét bằng máy đọc mã vạch tại quầy để mở cổng tự động.
      </p>

      <div className="mt-6 flex flex-wrap items-center justify-center gap-2">
        <span className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-[10.5px] font-semibold text-zinc-400">
          ✅ Xác thực thẻ hội viên
        </span>
        <span className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-[10.5px] font-semibold text-zinc-400">
          ✅ Kiểm tra gói thành viên
        </span>
        <span className="px-3 py-1 bg-zinc-900 border border-zinc-800 rounded-lg text-[10.5px] font-semibold text-zinc-400">
          ✅ Giới hạn 1 lượt vào mỗi ngày
        </span>
      </div>
    </div>
  );
}
