"use client";

import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import {
  QrCode,
  RefreshCw,
  ShieldCheck,
  Clock,
  AlertTriangle,
  CheckCircle2,
  Sparkles,
  Smartphone,
  Wifi,
  DoorOpen,
  ArrowRight,
  Info,
  CreditCard,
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

interface DynamicQrData {
  qrPayload: string;
  qrCodeDataUrl: string;
  fixedQrCodeDataUrl: string;
  fixedCustomerCode: string;
  expiresAt: number;
  expiresInSeconds: number;
  refreshInterval: number;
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
  const [qrData, setQrData] = useState<DynamicQrData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Chế độ hiển thị: "dynamic" (Mã động 45s - BR-031) hoặc "fixed" (Mã thẻ cố định theo gói thành viên)
  const [qrMode, setQrMode] = useState<"dynamic" | "fixed">("dynamic");

  // BR-031 Countdown: 45s auto-refresh
  const [countdown, setCountdown] = useState<number>(45);

  // BR-033 Cooldown: 5 phút cooldown timer
  const [cooldownSec, setCooldownSec] = useState<number>(0);

  // Simulation test state
  const [simulating, setSimulating] = useState(false);
  const [simulationResult, setSimulationResult] = useState<{
    success: boolean;
    message: string;
  } | null>(null);

  // Live clock for anti-screenshot watermark
  const [liveTime, setLiveTime] = useState<string>("");

  // Helper sinh đúng chuẩn URL API có tiền tố /api
  const getApiUrl = useCallback((path: string) => {
    const raw = (process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000").replace(/\/+$/, "");
    const prefix = raw.endsWith("/api") ? "" : "/api";
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    return `${raw}${prefix}${cleanPath}`;
  }, []);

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

  // Fetch QR từ Backend
  const fetchQr = useCallback(
    async (isManual = false) => {
      if (!isSignedIn) {
        setLoading(false);
        return;
      }

      if (isManual) setRefreshing(true);
      setError(null);

      try {
        const url = getApiUrl("/check-in/dynamic-qr");
        const res = await authFetch(url);
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.message || `Lỗi tải mã QR (${res.status})`);
        }

        const data: DynamicQrData = await res.json();
        setQrData(data);
        setCountdown(data.expiresInSeconds || 45);

        if (!data.cooldown.canCheckIn && data.cooldown.remainingSeconds > 0) {
          setCooldownSec(data.cooldown.remainingSeconds);
        } else {
          setCooldownSec(0);
        }
      } catch (err: any) {
        console.error("Lỗi lấy mã QR:", err);
        setError(err.message || "Đã xảy ra lỗi khi tạo mã QR");
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [getApiUrl, isSignedIn]
  );

  // Khởi tạo
  useEffect(() => {
    fetchQr();
  }, [fetchQr]);

  // BR-031: Countdown timer 45s cho chế độ động
  useEffect(() => {
    if (!qrData || loading || qrMode !== "dynamic") return;

    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          // Hết 45s -> Tự động sinh mã mới (BR-031)
          fetchQr();
          return 45;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [qrData, loading, qrMode, fetchQr]);

  // BR-033: Cooldown timer đếm lùi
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

  // Quét thử tại cổng Turnstile (Simulation Scanner)
  const handleSimulateScan = async () => {
    if (!qrData) return;
    setSimulating(true);
    setSimulationResult(null);

    // Gửi mã động nếu đang ở tab dynamic, hoặc gửi mã thẻ cố định nếu ở tab fixed
    const payloadToSend =
      qrMode === "dynamic" ? qrData.qrPayload : qrData.fixedCustomerCode;

    try {
      const url = getApiUrl("/check-in/verify");
      const res = await authFetch(url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          qrPayload: payloadToSend,
          gateId: "GATE-SIMULATOR-01",
          notes: `Quét thử tại cổng (${qrMode === "dynamic" ? "Mã động BR-031" : "Mã cố định gói thành viên"})`,
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setSimulationResult({
          success: false,
          message: data.message || "Quét mã không thành công",
        });
      } else {
        setSimulationResult({
          success: true,
          message: data.message || "Điểm danh mở cổng turnstile thành công!",
        });
        // Kích hoạt ngay 5 phút cooldown (BR-033)
        setCooldownSec(300);
        // Refresh lại dữ liệu
        fetchQr();
      }
    } catch (err: any) {
      setSimulationResult({
        success: false,
        message: err.message || "Lỗi kết nối tới máy chủ",
      });
    } finally {
      setSimulating(false);
    }
  };

  const formatCooldown = (seconds: number) => {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m < 10 ? "0" : ""}${m}:${s < 10 ? "0" : ""}${s}`;
  };

  const progressRatio = Math.max(0, Math.min(1, countdown / 45));
  const strokeDashoffset = 100 - progressRatio * 100;

  if (!isSignedIn) {
    return (
      <div className="p-6 rounded-2xl bg-[#0d1527] border border-[#1a2438] text-center space-y-4">
        <div className="w-12 h-12 rounded-full bg-emerald-500/10 text-emerald-400 flex items-center justify-center mx-auto">
          <QrCode className="w-6 h-6" />
        </div>
        <div className="space-y-1">
          <h3 className="text-white font-bold text-base">Mã Check-in Cá Nhân</h3>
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

  const hasActivePackage = qrData?.activePackage?.hasActivePackage ?? false;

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

      {/* Header Thẻ: Check-in ID & Đồng hồ thực */}
      <div className="w-full flex justify-between items-center text-zinc-400 text-[11px] font-extrabold uppercase tracking-wider px-1">
        <span className="flex items-center gap-1.5 text-emerald-400">
          <Smartphone className="w-3.5 h-3.5 text-emerald-400" />
          <span>Mã Hội Viên (UC-21)</span>
        </span>
        <span className="flex items-center gap-1 text-[10px] text-zinc-400 bg-zinc-800/80 px-2 py-0.5 rounded-full border border-zinc-700/60 font-mono">
          <Wifi className="w-3 h-3 text-emerald-400 animate-pulse" />
          {liveTime || "--:--:--"}
        </span>
      </div>

      {/* Thông tin hội viên & gói tập gắn liền */}
      <div className="w-full bg-[#0d162b]/90 border border-[#1b2742] rounded-xl p-3 flex items-center justify-between text-left">
        <div className="flex items-center gap-2.5 overflow-hidden">
          <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-xs font-black text-emerald-400 shrink-0">
            {qrData?.customer.fullName?.slice(0, 2).toUpperCase() ||
              user?.fullName?.slice(0, 2).toUpperCase() ||
              "OG"}
          </div>
          <div className="overflow-hidden">
            <h4 className="text-xs font-bold text-white truncate">
              {qrData?.customer.fullName || user?.fullName || "Hội viên OmniGym"}
            </h4>
            <div className="flex items-center gap-1 mt-0.5">
              <span className="text-[10px] text-zinc-400">Mã cố định:</span>
              <span className="text-[11px] text-emerald-400 font-mono font-bold tracking-wider">
                {qrData?.customer.customerCode || user?.customerCode || "CUS-2026"}
              </span>
            </div>
          </div>
        </div>

        {/* Thông tin gói tập đã mua */}
        <div className="text-right shrink-0">
          {hasActivePackage ? (
            <div>
              <span className="inline-block px-2 py-0.5 rounded text-[9px] font-black uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
                {qrData?.activePackage?.packageName}
              </span>
              {qrData?.activePackage?.remainingDays !== null &&
                qrData?.activePackage?.remainingDays !== undefined && (
                  <p className="text-[9px] text-zinc-400 mt-0.5">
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

      {/* Tabs chuyển đổi giữa Mã Động HMAC (BR-031) và Mã Cố Định Gói Thành Viên */}
      <div className="w-full grid grid-cols-2 p-1 bg-[#070c17] rounded-xl border border-[#17223b] gap-1">
        <button
          onClick={() => setQrMode("dynamic")}
          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            qrMode === "dynamic"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          <span>Mã Động 45s (BR-031)</span>
        </button>

        <button
          onClick={() => setQrMode("fixed")}
          className={`py-1.5 px-2 rounded-lg text-[11px] font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
            qrMode === "fixed"
              ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 shadow-sm"
              : "text-zinc-400 hover:text-zinc-200"
          }`}
        >
          <CreditCard className="w-3.5 h-3.5 text-emerald-400" />
          <span>Mã Thẻ Cố Định</span>
        </button>
      </div>

      {/* KHUNG MÃ QR CODE */}
      <div className="relative my-auto py-1 flex flex-col items-center">
        {loading ? (
          <div className="w-48 h-48 sm:w-52 sm:h-52 bg-zinc-900/60 rounded-2xl flex flex-col items-center justify-center gap-3 border border-zinc-800">
            <div className="w-8 h-8 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
            <p className="text-[11px] text-zinc-400 font-medium">Đang tạo mã QR...</p>
          </div>
        ) : error ? (
          <div className="w-48 h-48 sm:w-52 sm:h-52 bg-red-950/20 border border-red-800/40 rounded-2xl flex flex-col items-center justify-center p-4 text-center">
            <AlertTriangle className="w-8 h-8 text-red-400 mb-2" />
            <p className="text-xs text-red-300 font-semibold mb-3">{error}</p>
            <button
              onClick={() => fetchQr(true)}
              className="px-3 py-1 bg-red-500/20 hover:bg-red-500/30 text-red-300 text-xs rounded-lg border border-red-500/40"
            >
              Thử lại
            </button>
          </div>
        ) : (
          <div className="relative p-3 bg-white rounded-2xl shadow-2xl shadow-emerald-500/10 inline-block border-2 border-emerald-500/40 group">
            {/* Ảnh mã QR hiển thị theo chế độ đã chọn */}
            <img
              src={
                qrMode === "dynamic"
                  ? qrData?.qrCodeDataUrl
                  : qrData?.fixedQrCodeDataUrl || qrData?.qrCodeDataUrl
              }
              alt="Check-in QR Code"
              className="w-44 h-44 sm:w-48 sm:h-48 object-contain rounded-lg select-none pointer-events-none"
            />

            {/* Tia quét laser chuyển động cho mã động */}
            {qrMode === "dynamic" && (
              <div className="absolute inset-x-2 h-0.5 bg-gradient-to-r from-transparent via-emerald-400 to-transparent shadow-[0_0_8px_#10b981] animate-laser pointer-events-none" />
            )}

            {/* Dấu bản quyền watermark chìm */}
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none opacity-10">
              <span className="text-[24px] font-black text-black tracking-widest rotate-[-30deg]">
                {qrMode === "dynamic" ? "OMNIGYM DYNAMIC" : "OMNIGYM MEMBER"}
              </span>
            </div>
          </div>
        )}

        {/* BR-031 Countdown Ring nếu ở chế độ động */}
        {qrMode === "dynamic" ? (
          <div className="mt-3 w-full flex items-center justify-between px-2 gap-3">
            <div className="flex items-center gap-2">
              <div className="relative w-8 h-8 flex items-center justify-center">
                <svg className="w-8 h-8 -rotate-90" viewBox="0 0 36 36">
                  <path
                    className="text-zinc-800"
                    strokeWidth="3"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                  <path
                    className={
                      countdown > 15
                        ? "text-emerald-400"
                        : countdown > 5
                        ? "text-amber-400"
                        : "text-rose-400 animate-pulse"
                    }
                    strokeDasharray="100, 100"
                    strokeDashoffset={strokeDashoffset}
                    strokeWidth="3.5"
                    strokeLinecap="round"
                    stroke="currentColor"
                    fill="none"
                    d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                  />
                </svg>
                <span className="absolute text-[10px] font-black text-white font-mono">
                  {countdown}s
                </span>
              </div>
              <div className="text-left">
                <p className="text-[10px] font-bold text-zinc-300">
                  Đổi mới sau {countdown}s
                </p>
                <p className="text-[9px] text-zinc-500 font-semibold">
                  Mã hóa HMAC (BR-031)
                </p>
              </div>
            </div>

            {/* Nút bấm làm mới thủ công */}
            <button
              onClick={() => fetchQr(true)}
              disabled={refreshing}
              className="flex items-center gap-1.5 px-3 py-1.5 bg-[#141e33] hover:bg-[#1c2a47] text-zinc-300 hover:text-emerald-400 border border-[#223254] rounded-xl text-[11px] font-bold transition-all cursor-pointer disabled:opacity-50"
              title="Đổi mã ngay"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${refreshing ? "animate-spin text-emerald-400" : ""}`}
              />
              <span>{refreshing ? "Đang đổi..." : "Làm mới"}</span>
            </button>
          </div>
        ) : (
          <div className="mt-3 w-full flex items-center justify-between px-2 text-left">
            <div>
              <p className="text-[10px] font-bold text-emerald-400">
                Mã cố định: {qrData?.customer.customerCode}
              </p>
              <p className="text-[9px] text-zinc-400">
                Gắn liền với gói: {qrData?.activePackage?.packageName || "Gói thành viên"}
              </p>
            </div>
            <span className="px-2 py-0.5 rounded text-[9px] font-bold bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Định Danh Cố Định
            </span>
          </div>
        )}
      </div>

      {/* CẢNH BÁO NẾU CHƯA CÓ GÓI TẬP (BR-032) */}
      {!hasActivePackage && (
        <div className="w-full p-2.5 rounded-xl bg-amber-950/30 border border-amber-500/30 text-left text-xs space-y-1">
          <p className="font-bold text-amber-300 flex items-center gap-1">
            <Lock className="w-3.5 h-3.5" /> Chưa kích hoạt gói thành viên (BR-032)
          </p>
          <p className="text-[10px] text-amber-200/80">
            Theo quy định <strong>BR-032</strong>, cửa turnstile chỉ mở khi bạn sở hữu gói tập còn hiệu lực.
          </p>
        </div>
      )}

      {/* BR-033: THÔNG BÁO COOLDOWN GIÃN CÁCH QUÉT MÃ 5 PHÚT */}
      {cooldownSec > 0 ? (
        <div className="w-full p-3 rounded-xl bg-amber-950/30 border border-amber-500/30 text-left space-y-1.5 animate-pulse">
          <div className="flex items-center justify-between text-amber-400 text-xs font-bold">
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" /> Cooldown chống quét hộ (BR-033)
            </span>
            <span className="font-mono text-sm bg-amber-500/20 px-2 py-0.5 rounded-lg border border-amber-500/40 text-amber-300">
              {formatCooldown(cooldownSec)}
            </span>
          </div>
          <p className="text-[10px] text-amber-200/80 leading-relaxed">
            Mã vừa được check-in thành công. Theo quy định <strong>BR-033</strong>, hai lần quét liên tiếp của cùng một tài khoản phải cách nhau tối thiểu 5 phút để tránh quét hộ người khác.
          </p>
        </div>
      ) : hasActivePackage ? (
        <div className="w-full p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-left flex items-center gap-2.5">
          <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping shrink-0" />
          <div className="overflow-hidden">
            <p className="text-xs font-bold text-emerald-300">Sẵn sàng Check-in</p>
            <p className="text-[10px] text-zinc-400 truncate">
              Đưa mã trước máy quét camera tại quầy lễ tân hoặc turnstile
            </p>
          </div>
        </div>
      ) : null}

      {/* SIMULATOR TEST: Quét thử tại cổng (Dành cho kiểm thử & chấm đồ án) */}
      <div className="w-full pt-2 border-t border-[#17223b]/80 flex flex-col gap-2">
        <button
          onClick={handleSimulateScan}
          disabled={simulating || loading}
          className="w-full py-2 bg-gradient-to-r from-emerald-600/30 via-teal-600/30 to-emerald-600/30 hover:from-emerald-600/50 hover:to-teal-600/50 border border-emerald-500/40 rounded-xl text-emerald-300 text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer shadow-sm disabled:opacity-50"
        >
          <DoorOpen className="w-4 h-4 text-emerald-400" />
          <span>
            {simulating
              ? "Đang gửi tín hiệu mở cổng..."
              : `Mô phỏng máy quét tại cổng (${qrMode === "dynamic" ? "Quét mã động" : "Quét mã cố định"})`}
          </span>
        </button>

        {simulationResult && (
          <div
            className={`p-2.5 rounded-xl text-xs text-left font-medium border transition-all ${
              simulationResult.success
                ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-300"
                : "bg-rose-950/40 border-rose-500/50 text-rose-300"
            }`}
          >
            <div className="flex items-start gap-2">
              {simulationResult.success ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="flex-1">
                <p className="font-bold">
                  {simulationResult.success
                    ? "Cổng Turnstile Đã Mở!"
                    : "Từ chối mở cổng"}
                </p>
                <p className="text-[11px] opacity-90 mt-0.5">
                  {simulationResult.message}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Footer chú thích quy định nghiệp vụ */}
      <div className="w-full flex items-center justify-between text-[10px] text-zinc-500 pt-1">
        <span className="flex items-center gap-1">
          <Info className="w-3 h-3 text-zinc-400" /> Quy định BR-031, BR-032 & BR-033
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
