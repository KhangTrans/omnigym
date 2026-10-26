"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  QrCode,
  ShieldCheck,
  Clock,
  AlertTriangle,
  Smartphone,
  Wifi,
  ArrowRight,
  Info,
  Lock,
  CreditCard,
  UserCheck,
} from "lucide-react";
import { authFetch, useAuth } from "@/app/AuthProvider";

interface ActivePackage {
  hasActivePackage: boolean;
  packageName: string | null;
  tier: string | null;
  endDate: string | null;
  remainingDays: number | null;
}

interface CooldownInfo {
  canCheckIn: boolean;
  remainingSeconds: number;
  lastCheckInTime: string | null;
  message: string;
  todayCheckedIn?: boolean;
}

interface CheckInQrData {
  qrPayload: string;
  qrCodeDataUrl: string;
  isStatic: boolean;
  customer: {
    customerId: string;
    customerCode: string;
    fullName: string;
    avatarUrl: string | null;
  };
  activePackage: ActivePackage;
  cooldown: CooldownInfo;
}

interface CheckInQrCardProps {
  compact?: boolean;
  onOpenHistory?: () => void;
}

export default function CheckInQrCard({
  compact = false,
  onOpenHistory,
}: CheckInQrCardProps) {
  const { isSignedIn, user } = useAuth();
  const [qrData, setQrData] = useState<CheckInQrData | null>(null);
  const [fallbackQrUrl, setFallbackQrUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Live clock
  const [liveTime, setLiveTime] = useState<string>("");

  // Cập nhật đồng hồ thời gian thực
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setLiveTime(
        now.toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  // Tạo mã QR dự phòng phía client từ customerCode nếu backend chậm hoặc mất mạng
  const generateClientQr = useCallback(async (code: string) => {
    try {
      const url = await QRCode.toDataURL(code, {
        width: 400,
        margin: 2,
        color: {
          dark: "#051329",
          light: "#FFFFFF",
        },
        errorCorrectionLevel: "H",
      });
      setFallbackQrUrl(url);
    } catch {
      // Bỏ qua lỗi fallback
    }
  }, []);

  // Fetch QR cố định từ Backend (Ưu tiên gọi Next.js proxy nội bộ /api/check-in/dynamic-qr)
  const fetchQr = useCallback(async () => {
    if (!isSignedIn) {
      setLoading(false);
      return;
    }

    setError(null);

    // Chuẩn bị fallback mã từ thông tin user hiện tại
    const memberCode = user?.customerCode || (user as any)?.code || "OMNIGYM-MEMBER";
    generateClientQr(memberCode);

    try {
      let res: Response | null = null;
      let lastErrorMsg = "";

      // 1. Thử gọi qua endpoint tương đối cùng origin (/api/check-in/dynamic-qr)
      try {
        res = await authFetch("/api/check-in/dynamic-qr");
      } catch (err: any) {
        lastErrorMsg = err?.message || "";
      }

      // 2. Nếu thất bại, thử gọi trực tiếp backend URL
      if (!res || !res.ok) {
        try {
          const rawBackend = (
            process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"
          ).replace(/\/+$/, "");
          const directUrl = `${rawBackend}/api/check-in/dynamic-qr`;
          const directRes = await authFetch(directUrl);
          if (directRes.ok) {
            res = directRes;
          }
        } catch {
          // Bỏ qua
        }
      }

      if (res && res.ok) {
        const data: CheckInQrData = await res.json();
        setQrData(data);
      } else if (res && !res.ok) {
        const errData = await res.json().catch(() => ({}));
        if (!fallbackQrUrl) {
          setError(errData.message || `Không thể tải dữ liệu thẻ (${res.status})`);
        }
      } else if (!fallbackQrUrl) {
        setError(lastErrorMsg || "Không thể kết nối đến máy chủ.");
      }
    } catch (err: any) {
      console.error("Lỗi lấy thông tin check-in:", err);
      if (!fallbackQrUrl) {
        setError(err.message || "Đã xảy ra lỗi khi lấy mã check-in");
      }
    } finally {
      setLoading(false);
    }
  }, [isSignedIn, user, generateClientQr, fallbackQrUrl]);

  useEffect(() => {
    fetchQr();
  }, [fetchQr]);

  if (!isSignedIn) {
    return (
      <div className="p-6 rounded-xl bg-[#111622] border border-white/[0.08] text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
          <QrCode className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-white font-semibold text-base">Thẻ hội viên điện tử</h3>
          <p className="text-xs text-zinc-400">
            Vui lòng đăng nhập tài khoản hội viên để hiển thị mã QR vào cửa.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-block px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-semibold text-xs rounded-lg transition-all"
        >
          Đăng nhập ngay
        </Link>
      </div>
    );
  }

  const hasActivePackage = qrData?.activePackage?.hasActivePackage ?? true;
  const qrImageSrc = qrData?.qrCodeDataUrl || fallbackQrUrl;
  const displayMemberCode =
    qrData?.customer?.customerCode || user?.customerCode || "CUS-MEMBER";
  const displayMemberName =
    qrData?.customer?.fullName || user?.fullName || "Hội viên OmniGym";

  return (
    <div
      className={`rounded-xl flex flex-col justify-between items-center text-center bg-[#111622] border border-white/[0.08] relative overflow-hidden shadow-xs w-full ${
        compact ? "p-3 sm:p-4 space-y-3" : "p-4 sm:p-5 space-y-4"
      }`}
    >
      {/* Header Thẻ: Thẻ hội viên & Đồng hồ thực */}
      <div className="w-full flex justify-between items-center text-zinc-400 text-xs px-1">
        <span className="flex items-center gap-1.5 font-medium text-zinc-200">
          <Smartphone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
          <span>Thẻ hội viên</span>
        </span>
        <span className="flex items-center gap-1 text-[11px] text-zinc-400 bg-[#090d14] px-2 py-0.5 rounded-md border border-white/[0.07] tabular-nums shrink-0">
          {liveTime || "--:--:--"}
        </span>
      </div>

      {/* Thông tin hội viên & gói tập */}
      <div className="w-full bg-[#090d14] border border-white/[0.07] rounded-lg p-3 text-left space-y-2">
        {/* Hàng 1: Avatar + Tên + Huy hiệu hội viên */}
        <div className="flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5 min-w-0 flex-1">
            <div className="w-8 h-8 rounded-full bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xs font-bold text-emerald-400 shrink-0">
              {displayMemberName.slice(0, 2).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <h4 className="text-xs sm:text-sm font-semibold text-white truncate">
                {displayMemberName}
              </h4>
              <div className="flex items-center gap-1 mt-0.5">
                <span className="text-[10px] text-zinc-500 shrink-0">Mã:</span>
                <span className="text-[11px] text-zinc-300 font-medium tracking-wide truncate">
                  {displayMemberCode}
                </span>
              </div>
            </div>
          </div>
          <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center gap-1">
            <UserCheck className="w-3 h-3 text-emerald-400" />
            <span>Hội viên</span>
          </span>
        </div>

        {/* Hàng 2: Thông tin gói tập đang sở hữu */}
        <div className="pt-2 border-t border-white/[0.07] flex flex-wrap items-center justify-between gap-1.5 text-left">
          {hasActivePackage ? (
            <>
              <div className="flex items-center gap-1.5 min-w-0 flex-1">
                <CreditCard className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-xs font-medium text-zinc-200 truncate max-w-[200px] sm:max-w-none">
                  {qrData?.activePackage?.packageName || "Gói thành viên"}
                </span>
              </div>
              {qrData?.activePackage?.remainingDays !== null &&
                qrData?.activePackage?.remainingDays !== undefined && (
                  <span className="text-[10px] text-zinc-400 shrink-0 whitespace-nowrap bg-[#111622] px-2 py-0.5 rounded border border-white/[0.07]">
                    Còn <strong className="text-emerald-400 font-semibold tabular-nums">{qrData.activePackage.remainingDays}</strong> ngày
                  </span>
                )}
            </>
          ) : (
            <div className="flex items-center justify-between w-full">
              <span className="text-[11px] text-amber-400 font-medium">
                Chưa đăng ký gói tập
              </span>
              <Link
                href="/goi-tap"
                className="text-[11px] text-emerald-400 hover:text-emerald-300 font-semibold"
              >
                Mua gói ngay
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* KHUNG MÃ QR CỐ ĐỊNH THEO GÓI THÀNH VIÊN */}
      <div className="relative my-auto py-1 flex flex-col items-center w-full">
        {loading && !qrImageSrc ? (
          <div className="w-44 h-44 sm:w-48 sm:h-48 md:w-52 md:h-52 bg-[#090d14] rounded-xl flex flex-col items-center justify-center gap-3 border border-white/[0.07]">
            <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-xs text-zinc-400">Đang tải mã QR...</p>
          </div>
        ) : error && !qrImageSrc ? (
          <div className="w-44 h-44 sm:w-48 sm:h-48 md:w-52 md:h-52 bg-rose-950/20 border border-rose-800/30 rounded-xl flex flex-col items-center justify-center p-4 text-center">
            <AlertTriangle className="w-6 h-6 text-rose-400 mb-2" />
            <p className="text-xs text-rose-300 font-medium mb-3">{error}</p>
            <button
              onClick={() => fetchQr()}
              className="px-3 py-1 bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 text-xs rounded-lg border border-rose-500/40 cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <div className="p-3 bg-white rounded-xl inline-block border border-zinc-200 shadow-sm max-w-full">
            {/* Ảnh mã QR */}
            {qrImageSrc ? (
              <img
                src={qrImageSrc}
                alt="Member Check-in QR"
                className="w-44 h-44 sm:w-48 sm:h-48 md:w-52 md:h-52 aspect-square object-contain rounded-sm select-none pointer-events-none"
              />
            ) : (
              <div className="w-44 h-44 sm:w-48 sm:h-48 md:w-52 md:h-52 flex items-center justify-center bg-zinc-100 rounded-sm">
                <QrCode className="w-14 h-14 text-zinc-400" />
              </div>
            )}
          </div>
        )}

        {/* Chú thích mã hội viên */}
        <div className="mt-3 w-full flex items-center justify-between gap-2 px-1 text-left">
          <div className="min-w-0 flex-1">
            <p className="text-xs font-medium text-zinc-200 tracking-wider truncate">
              {displayMemberCode}
            </p>
            <p className="text-[10px] text-zinc-500 mt-0.5 truncate">
              Quét mã tại quầy lễ tân hoặc cổng tự động
            </p>
          </div>
          <span className="shrink-0 px-2 py-0.5 rounded text-[10px] font-medium bg-[#090d14] text-zinc-400 border border-white/[0.07]">
            Mã định danh
          </span>
        </div>
      </div>

      {/* CẢNH BÁO NẾU CHƯA CÓ GÓI TẬP */}
      {!hasActivePackage && (
        <div className="w-full p-3 rounded-lg bg-amber-950/20 border border-amber-500/20 text-left text-xs space-y-1">
          <p className="font-semibold text-amber-300 flex items-center gap-1.5">
            <Lock className="w-3.5 h-3.5 shrink-0" /> Chưa kích hoạt gói thành viên
          </p>
          <p className="text-[11px] text-zinc-400">
            Cửa chỉ mở khi bạn có gói tập còn hiệu lực. Vui lòng đăng ký gói tập để vào phòng gym.
          </p>
          <Link
            href="/goi-tap"
            className="inline-block mt-1 text-xs text-emerald-400 hover:underline font-semibold"
          >
            Đăng ký gói tập ngay
          </Link>
        </div>
      )}

      {/* TRẠNG THÁI CHECK-IN TRONG NGÀY */}
      {hasActivePackage && (
        qrData?.cooldown?.todayCheckedIn ? (
          <div className="w-full p-2.5 rounded-lg bg-blue-950/20 border border-blue-500/20 text-left space-y-1">
            <div className="flex items-center justify-between text-blue-400 text-xs font-semibold">
              <span className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                Đã điểm danh hôm nay
              </span>
              <span className="text-[10px] bg-blue-500/10 px-2 py-0.5 rounded border border-blue-500/20 text-blue-300 font-medium">
                1/1 lượt
              </span>
            </div>
            <p className="text-[11px] text-zinc-400 leading-relaxed">
              {qrData.cooldown.message || "Hội viên đã điểm danh hôm nay. Mỗi tài khoản được phép check-in 1 lần mỗi ngày."}
            </p>
          </div>
        ) : (
          <div className="w-full p-2.5 rounded-lg bg-emerald-950/15 border border-emerald-500/20 text-left flex items-center gap-2.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 shrink-0" />
            <div className="overflow-hidden min-w-0 flex-1">
              <p className="text-xs font-semibold text-emerald-300">Sẵn sàng check-in</p>
              <p className="text-[10px] text-zinc-400 truncate">
                Đưa mã trước máy quét camera tại quầy lễ tân
              </p>
            </div>
          </div>
        )
      )}

      {/* Footer hướng dẫn */}
      <div className="w-full flex items-center justify-between gap-2 text-[11px] text-zinc-500 pt-1">
        <span className="flex items-center gap-1 truncate">
          <Info className="w-3 h-3 text-zinc-400 shrink-0" /> Xuất trình mã tại cổng check-in
        </span>
        {onOpenHistory && (
          <button
            onClick={onOpenHistory}
            className="text-emerald-400 hover:text-emerald-300 font-medium flex items-center gap-1 transition cursor-pointer shrink-0"
          >
            Lịch sử
          </button>
        )}
      </div>
    </div>
  );
}
