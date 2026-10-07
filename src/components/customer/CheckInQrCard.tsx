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

  // Cooldown: 5 phút cooldown timer khi vừa check-in
  const [cooldownSec, setCooldownSec] = useState<number>(0);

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

        if (!data.cooldown.canCheckIn && data.cooldown.remainingSeconds > 0) {
          setCooldownSec(data.cooldown.remainingSeconds);
        } else {
          setCooldownSec(0);
        }
      } else if (res && !res.ok) {
        const errData = await res.json().catch(() => ({}));
        // Nếu đã có fallback QR thì không hiển thị lỗi gây hoang mang cho người dùng
        if (!fallbackQrUrl) {
          setError(errData.message || `Không thể tải dữ liệu thẻ (${res.status})`);
        }
      } else if (!fallbackQrUrl) {
        // Có lỗi mạng và chưa có fallback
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

  // Cooldown timer đếm lùi
  useEffect(() => {
    if (cooldownSec <= 0) return;

    const timer = setInterval(() => {
      setCooldownSec((prev) => {
        if (prev <= 1) {
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [cooldownSec]);

  const formatCooldown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  if (!isSignedIn) {
    return (
      <div className="p-6 rounded-2xl bg-[#0d1527] border border-[#1a2438] text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
          <QrCode className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-white font-bold text-base">Thẻ Hội Viên Điện Tử</h3>
          <p className="text-xs text-zinc-400">
            Vui lòng đăng nhập tài khoản hội viên để hiển thị mã QR vào cửa.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-block px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md transition-all"
        >
          Đăng Nhập Ngay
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
      className={`glass-panel rounded-2xl flex flex-col justify-between items-center text-center bg-[#0a101f] border border-[#17223b] relative overflow-hidden shadow-xl ${
        compact ? "p-4 space-y-3" : "p-6 space-y-4"
      }`}
    >
      {/* Nền hiệu ứng nhận diện */}
      <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none select-none">
        <ShieldCheck className="w-36 h-36 fill-emerald-500 stroke-none" />
      </div>

      {/* Header Thẻ: Thẻ hội viên & Đồng hồ thực */}
      <div className="w-full flex justify-between items-center text-zinc-400 text-[11px] font-extrabold uppercase tracking-wider px-1">
        <span className="flex items-center gap-1.5 text-emerald-400">
          <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
          <span>THẺ HỘI VIÊN ĐIỆN TỬ</span>
        </span>
        <span className="flex items-center gap-1 text-[10px] text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded-full border border-zinc-700/60 font-mono">
          <Wifi className="w-3 h-3 text-emerald-400 animate-pulse" />
          {liveTime || "--:--:--"}
        </span>
      </div>

      {/* Thông tin hội viên & gói tập */}
      <div className="w-full bg-[#0d162b]/90 border border-[#1b2742] rounded-xl p-3 flex items-center justify-between text-left">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs font-black text-emerald-400 shrink-0">
            {displayMemberName.slice(0, 2).toUpperCase()}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-white truncate">
              {displayMemberName}
            </h4>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-[10px] text-zinc-400">Mã hội viên:</span>
              <span className="text-[11px] text-emerald-400 font-mono font-bold tracking-wider">
                {displayMemberCode}
              </span>
            </div>
          </div>
        </div>

        {/* Thông tin gói tập đã mua */}
        <div className="text-right shrink-0">
          {hasActivePackage ? (
            <div>
              <span className="inline-block px-2.5 py-1 rounded-lg text-[10px] font-black uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {qrData?.activePackage?.packageName || "GÓI THÀNH VIÊN"}
              </span>
              {qrData?.activePackage?.remainingDays !== null &&
                qrData?.activePackage?.remainingDays !== undefined && (
                  <p className="text-[9px] text-zinc-400 mt-1">
                    Còn {qrData.activePackage.remainingDays} ngày (Hết hạn {qrData.activePackage.endDate})
                  </p>
                )}
            </div>
          ) : (
            <div>
              <span className="inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase bg-amber-500/15 text-amber-400 border border-amber-500/30">
                Chưa có gói tập
              </span>
              <Link
                href="/goi-tap"
                className="block text-[9px] text-emerald-400 hover:underline font-bold mt-0.5"
              >
                Mua gói ngay &rarr;
              </Link>
            </div>
          )}
        </div>
      </div>

      {/* KHUNG MÃ QR CỐ ĐỊNH THEO GÓI THÀNH VIÊN */}
      <div className="relative my-auto py-1 flex flex-col items-center">
        {loading && !qrImageSrc ? (
          <div className="w-48 h-48 sm:w-52 sm:h-52 bg-zinc-900/60 rounded-2xl flex flex-col items-center justify-center gap-3 border border-zinc-800">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-[11px] text-zinc-400 font-medium">Đang tải mã QR hội viên...</p>
          </div>
        ) : error && !qrImageSrc ? (
          <div className="w-48 h-48 sm:w-52 sm:h-52 bg-red-950/20 border border-red-800/40 rounded-2xl flex flex-col items-center justify-center p-4 text-center">
            <AlertTriangle className="w-8 h-8 text-red-400 mb-2" />
            <p className="text-xs text-red-300 font-semibold mb-3">{error}</p>
            <button
              onClick={() => fetchQr()}
              className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs rounded-lg border border-red-500/40 cursor-pointer"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <div className="relative p-3 bg-white rounded-2xl shadow-2xl shadow-emerald-500/10 inline-block border-2 border-emerald-500/40 group">
            {/* Ảnh mã QR cố định theo mã hội viên */}
            {qrImageSrc ? (
              <img
                src={qrImageSrc}
                alt="Member Check-in QR"
                className="w-48 h-48 sm:w-52 sm:h-52 object-contain rounded-lg select-none pointer-events-none"
              />
            ) : (
              <div className="w-48 h-48 sm:w-52 sm:h-52 flex items-center justify-center bg-zinc-100">
                <QrCode className="w-16 h-16 text-zinc-400" />
              </div>
            )}

            {/* Dấu watermark chìm */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-10">
              <span className="text-[26px] font-black text-black tracking-widest rotate-[-30deg]">
                OMNIGYM MEMBER
              </span>
            </div>
          </div>
        )}

        {/* Chú thích mã hội viên */}
        <div className="mt-3 w-full flex items-center justify-between px-2 text-left">
          <div>
            <p className="text-xs font-mono font-bold text-white tracking-widest">
              {displayMemberCode}
            </p>
            <p className="text-[10px] text-zinc-400 mt-0.5">
              Mã QR cố định theo gói thành viên
            </p>
          </div>
          <span className="px-2.5 py-1 rounded-lg text-[9px] font-extrabold uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
            Thẻ Cố Định
          </span>
        </div>
      </div>

      {/* CẢNH BÁO NẾU CHƯA CÓ GÓI TẬP */}
      {!hasActivePackage && (
        <div className="w-full p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-left text-xs space-y-1">
          <p className="font-bold text-amber-300 flex items-center gap-1.5">
            <Lock className="w-4 h-4" /> Chưa kích hoạt gói thành viên
          </p>
          <p className="text-[11px] text-amber-200/80">
            Cửa chỉ mở khi bạn sở hữu gói tập còn hiệu lực. Vui lòng đăng ký gói tập để vào phòng gym.
          </p>
          <Link
            href="/goi-tap"
            className="inline-block mt-1 text-xs text-emerald-400 hover:underline font-bold"
          >
            Đăng ký gói tập ngay &rarr;
          </Link>
        </div>
      )}

      {/* THÔNG BÁO COOLDOWN GIÃN CÁCH QUÉT MÃ 5 PHÚT */}
      {cooldownSec > 0 ? (
        <div className="w-full p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-left space-y-1.5 animate-pulse">
          <div className="flex items-center justify-between text-amber-400 text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Thời gian chờ giữa 2 lần vào cửa
            </span>
            <span className="font-mono text-sm bg-amber-500/20 px-2 py-0.5 rounded-lg border border-amber-500/40 text-amber-300">
              {formatCooldown(cooldownSec)}
            </span>
          </div>
          <p className="text-[10px] text-amber-200/80 leading-relaxed">
            Mã vừa được check-in thành công. Hai lần quét liên tiếp của cùng một tài khoản tại phòng tập phải cách nhau tối thiểu 5 phút để tránh quét hộ người khác.
          </p>
        </div>
      ) : hasActivePackage ? (
        <div className="w-full p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-left flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-emerald-300">Sẵn sàng Check-in</p>
            <p className="text-[10px] text-zinc-400 truncate">
              Đưa mã trước máy quét camera tại quầy lễ tân hoặc cổng tự động
            </p>
          </div>
        </div>
      ) : null}

      {/* Footer hướng dẫn */}
      <div className="w-full flex items-center justify-between text-[10px] text-zinc-500 pt-1">
        <span className="flex items-center gap-1">
          <Info className="w-3 h-3 text-zinc-400" /> Xuất trình mã tại cổng check-in hoặc quầy lễ tân
        </span>
        {onOpenHistory && (
          <button
            onClick={onOpenHistory}
            className="text-emerald-400 hover:text-emerald-300 font-bold flex items-center gap-1 transition cursor-pointer"
          >
            Lịch sử check-in <ArrowRight className="w-3 h-3" />
          </button>
        )}
      </div>
    </div>
  );
}
