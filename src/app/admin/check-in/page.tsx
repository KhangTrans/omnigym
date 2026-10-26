"use client";

import React, { useState, useEffect, useCallback, useRef } from "react";
import Link from "next/link";
import {
  QrCode,
  Volume2,
  VolumeX,
  Keyboard,
  Camera,
  RotateCcw,
  CheckCircle2,
  Users,
  ShieldCheck,
  Zap,
  Sparkles,
  ArrowRight,
  Search,
  TrendingUp,
  Activity,
  Clock,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { useToast } from "@/components/ToastProvider";
import {
  CheckInVerifyResponse,
  TodayLogItem,
  TodayLogsResponse,
} from "./types";
import QrCameraScanner from "./components/QrCameraScanner";
import CheckInResultCard from "./components/CheckInResultCard";
import TodayCheckInTable from "./components/TodayCheckInTable";

export default function AdminStaffCheckInPage() {
  const { toast } = useToast();

  // Verification state
  const [manualInput, setManualInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [result, setResult] = useState<CheckInVerifyResponse | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Sound settings
  const [soundEnabled, setSoundEnabled] = useState(true);

  // Today logs & stats
  const [logs, setLogs] = useState<TodayLogItem[]>([]);
  const [stats, setStats] = useState({ totalToday: 0, uniqueMembers: 0 });
  const [isLogsLoading, setIsLogsLoading] = useState(false);

  // Input ref for barcode scanner focus
  const inputRef = useRef<HTMLInputElement>(null);

  // Sound effect function
  const playSound = useCallback(
    (type: "success" | "error") => {
      if (!soundEnabled || typeof window === "undefined") return;
      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain);
        gain.connect(ctx.destination);

        if (type === "success") {
          osc.type = "sine";
          osc.frequency.setValueAtTime(880, ctx.currentTime);
          osc.frequency.exponentialRampToValueAtTime(1760, ctx.currentTime + 0.15);
          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.35);
        } else {
          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(220, ctx.currentTime);
          osc.frequency.setValueAtTime(180, ctx.currentTime + 0.15);
          gain.gain.setValueAtTime(0.25, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);
          osc.start(ctx.currentTime);
          osc.stop(ctx.currentTime + 0.35);
        }
      } catch {
        // audio policy fallback
      }
    },
    [soundEnabled]
  );

  // Lấy danh sách điểm danh hôm nay
  const fetchTodayLogs = useCallback(async () => {
    try {
      setIsLogsLoading(true);
      const res = await api.get<TodayLogsResponse>("/api/check-in/today-logs");
      if (res) {
        setLogs(res.logs || []);
        setStats(res.stats || { totalToday: 0, uniqueMembers: 0 });
      }
    } catch (err: unknown) {
      console.error("Lỗi khi tải nhật ký điểm danh hôm nay:", err);
    } finally {
      setIsLogsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodayLogs();
  }, [fetchTodayLogs]);

  // Xử lý gửi mã xác thực check-in
  const handleVerify = useCallback(
    async (codeToVerify: string) => {
      const trimmed = codeToVerify.trim();
      if (!trimmed) {
        toast.warning(
          "Thiếu dữ liệu",
          "Vui lòng nhập hoặc quét mã hội viên / SĐT."
        );
        return;
      }

      setIsProcessing(true);
      setErrorMsg(null);
      setResult(null);

      try {
        const res = await api.post<CheckInVerifyResponse>(
          "/api/check-in/verify",
          {
            qrPayload: trimmed,
          }
        );

        setResult(res);
        playSound("success");
        toast.success(
          "Check-in thành công!",
          `Chào mừng ${res.customer?.fullName || "hội viên"} vào tập.`
        );

        // Tự động xóa text input sau khi điểm danh
        setManualInput("");

        // Cập nhật lại bảng nhật ký hôm nay
        fetchTodayLogs();
      } catch (err: unknown) {
        let msg = "Không thể xác thực lượt check-in của hội viên.";
        if (err instanceof ApiError) {
          msg = err.message;
        } else if (err instanceof Error) {
          msg = err.message;
        }

        setErrorMsg(msg);
        playSound("error");
        toast.error("Từ chối Check-in", msg);
      } finally {
        setIsProcessing(false);
      }
    },
    [playSound, toast, fetchTodayLogs]
  );

  // Xử lý submit từ form bàn phím / máy đọc mã vạch
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    handleVerify(manualInput);
  };

  // Reset kết quả để sẵn sàng cho khách tiếp theo
  const handleReset = useCallback(() => {
    setResult(null);
    setErrorMsg(null);
    setManualInput("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Banner & Control Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111622] border border-white/[0.08] p-4 sm:p-5 rounded-xl shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-white">
              Cổng soát vé & Điểm danh
            </span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-900 border border-zinc-800 text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Turnstile Online
            </div>
          </div>
          <p className="text-xs text-zinc-400">
            Hệ thống đối soát tự động điều kiện gói tập thành viên và giới hạn 1 lượt vào mỗi ngày.
          </p>
        </div>

        {/* Quick controls */}
        <div className="flex items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
              soundEnabled
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
            title={soundEnabled ? "Tắt âm thanh thông báo" : "Bật âm thanh thông báo"}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-3.5 h-3.5" />
                <span>Âm thanh: Bật</span>
              </>
            ) : (
              <>
                <VolumeX className="w-3.5 h-3.5" />
                <span>Âm thanh: Tắt</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Làm mới</span>
          </button>
        </div>
      </div>

      {/* Navigation Tabs Switcher */}
      <div className="flex border-b border-white/[0.08] gap-4">
        <div className="flex items-center gap-2 pb-2.5 text-xs sm:text-sm font-semibold text-white border-b-2 border-emerald-500">
          <QrCode className="w-4 h-4 text-emerald-400" />
          <span>Quét mã & Điểm danh trực tiếp</span>
        </div>
        <Link
          href="/admin/check-in/statistics"
          className="flex items-center gap-2 pb-2.5 text-xs sm:text-sm font-medium text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent transition-colors"
        >
          <TrendingUp className="w-4 h-4 text-zinc-400" />
          <span>Mật độ & Khung giờ cao điểm</span>
        </Link>
      </div>

      {/* KPI Stats Row (Clean 4 metrics, no rainbow boxes) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span className="font-medium">Lượt vào hôm nay</span>
            <Activity className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-2">
            <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
              {stats.totalToday} <span className="text-xs font-normal text-zinc-400">lượt</span>
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">Thời gian thực trong ngày</p>
          </div>
        </div>

        <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span className="font-medium">Hội viên duy nhất</span>
            <Users className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-2">
            <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
              {stats.uniqueMembers} <span className="text-xs font-normal text-zinc-400">người</span>
            </p>
            <p className="text-[11px] text-zinc-500 mt-0.5">Khách hàng đến tập</p>
          </div>
        </div>

        <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span className="font-medium">Chế độ kiểm soát</span>
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="mt-2">
            <p className="text-lg font-bold tracking-tight text-white">
              1 lượt / ngày
            </p>
            <p className="text-[11px] text-emerald-400 font-medium mt-0.5">Tự động đối soát</p>
          </div>
        </div>

        <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 flex flex-col justify-between">
          <div className="flex items-center justify-between text-zinc-400 text-xs">
            <span className="font-medium">Độ trễ đối soát</span>
            <Clock className="w-4 h-4 text-zinc-500" />
          </div>
          <div className="mt-2">
            <p className="text-lg font-bold tracking-tight text-white tabular-nums">
              &lt; 100ms
            </p>
            <p className="text-[11px] text-emerald-400 font-medium mt-0.5">Xác thực tức thì</p>
          </div>
        </div>
      </div>

      {/* Main Interactive Check-in Split: Scanner & Manual on Left | Result HUD on Right */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        {/* Left Column (7 cols on XL): Camera Scanner + Fast Barcode Input */}
        <div className="xl:col-span-7 flex flex-col gap-4">
          {/* Camera Scanner Viewport */}
          <div className="w-full">
            <QrCameraScanner
              onScanSuccess={(code) => handleVerify(code)}
              isProcessing={isProcessing}
              isPaused={Boolean(result || errorMsg || isProcessing)}
              disabled={isProcessing}
              onResumeScan={handleReset}
            />
          </div>

          {/* Fast Manual / Gun Barcode Input */}
          <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 shadow-xs">
            <div className="flex items-center justify-between mb-2.5">
              <div className="flex items-center gap-2">
                <Keyboard className="w-4 h-4 text-zinc-400" />
                <h3 className="text-xs font-semibold text-zinc-200">
                  Nhập thủ công hoặc quét súng barcode USB
                </h3>
              </div>
              <span className="text-[10px] text-zinc-500 font-mono hidden sm:inline">Phím tắt: Enter</span>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-2">
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Quét mã vạch hoặc nhập mã CUS-... / SĐT..."
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  disabled={isProcessing}
                  className="w-full bg-[#090d14] border border-zinc-800 focus:border-emerald-500/60 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder:text-zinc-500 transition-colors"
                />
                <button
                  type="submit"
                  disabled={isProcessing || !manualInput.trim()}
                  className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-zinc-100 hover:bg-white disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 text-xs font-semibold rounded-md transition-colors cursor-pointer"
                >
                  {isProcessing ? "Đang xử lý..." : "Xác nhận"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column (5 cols on XL): Dynamic Result HUD Card */}
        <div className="xl:col-span-5 flex flex-col">
          <CheckInResultCard
            result={result}
            error={errorMsg}
            isProcessing={isProcessing}
            onReset={handleReset}
            autoDismissSeconds={6}
          />
        </div>
      </div>

      {/* Bottom Section: Real-time Today's Check-in Log Table */}
      <TodayCheckInTable
        logs={logs}
        isLoading={isLogsLoading}
        onRefresh={fetchTodayLogs}
      />
    </div>
  );
}
