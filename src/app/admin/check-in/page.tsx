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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#111827] border border-zinc-800 p-5 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
              CỔNG CHECK-IN LỄ TÂN
            </span>
            <div className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-zinc-900 border border-zinc-800 text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
              Turnstile Online
            </div>
          </div>
          <h1 className="text-xl font-black text-white tracking-wide">
            Cổng Soát Vé & Điểm Danh Hội Viên
          </h1>
          <p className="text-xs text-zinc-400">
            Hệ thống đối soát tự động điều kiện gói tập thành viên và giới hạn 1 lượt vào mỗi ngày.
          </p>
        </div>

        {/* Quick controls */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setSoundEnabled((prev) => !prev)}
            className={`px-3 py-2 rounded-xl text-xs font-bold border transition-colors flex items-center gap-2 cursor-pointer ${
              soundEnabled
                ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
            }`}
            title={soundEnabled ? "Tắt âm thanh thông báo" : "Bật âm thanh thông báo"}
          >
            {soundEnabled ? (
              <>
                <Volume2 className="w-4 h-4" />
                <span>Âm thanh: Bật</span>
              </>
            ) : (
              <>
                <VolumeX className="w-4 h-4" />
                <span>Âm thanh: Tắt</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-bold rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Làm mới lượt quét
          </button>
        </div>
      </div>

      {/* Navigation Tabs Switcher */}
      <div className="flex border-b border-zinc-800">
        <div className="flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-bold text-white border-b-2 border-emerald-500 bg-emerald-500/5">
          <QrCode className="w-4 h-4 text-emerald-400" />
          <span>Quét Mã & Điểm Danh Trực Tiếp</span>
        </div>
        <Link
          href="/admin/check-in/statistics"
          className="flex items-center gap-2 px-5 py-3 text-xs sm:text-sm font-semibold text-zinc-400 hover:text-zinc-200 border-b-2 border-transparent transition-colors"
        >
          <TrendingUp className="w-4 h-4 text-zinc-400" />
          <span>Mật Độ & Khung Giờ Cao Điểm</span>
        </Link>
      </div>

      {/* KPI Stats Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-4 flex items-center gap-3 shadow-lg">
          <div className="p-3 bg-emerald-500/10 text-emerald-400 rounded-xl">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Lượt vào hôm nay
            </p>
            <p className="text-xl font-black text-white mt-0.5">
              {stats.totalToday} <span className="text-xs font-normal text-zinc-400">lượt</span>
            </p>
          </div>
        </div>

        <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-4 flex items-center gap-3 shadow-lg">
          <div className="p-3 bg-blue-500/10 text-blue-400 rounded-xl">
            <Users className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Hội viên duy nhất
            </p>
            <p className="text-xl font-black text-white mt-0.5">
              {stats.uniqueMembers} <span className="text-xs font-normal text-zinc-400">người</span>
            </p>
          </div>
        </div>

        <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-4 flex items-center gap-3 shadow-lg">
          <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Chế độ kiểm soát
            </p>
            <p className="text-xs font-black text-purple-300 mt-1">
              Tự động đối soát
            </p>
          </div>
        </div>

        <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-4 flex items-center gap-3 shadow-lg">
          <div className="p-3 bg-amber-500/10 text-amber-400 rounded-xl">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <p className="text-[11px] font-bold text-zinc-400 uppercase tracking-wider">
              Thời gian đối soát
            </p>
            <p className="text-sm font-black text-emerald-400 mt-1">
              Tức thì (&lt; 0.1s)
            </p>
          </div>
        </div>
      </div>

      {/* Main Interactive Check-in Split: Scanner & Manual on Left | Result HUD on Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left Column (7 cols): Camera Scanner + Fast Barcode Input */}
        <div className="lg:col-span-7 flex flex-col gap-5">
          {/* Camera Scanner Viewport */}
          <div className="flex-1 min-h-[380px]">
            <QrCameraScanner
              onScanSuccess={(code) => handleVerify(code)}
              isProcessing={isProcessing}
              isPaused={Boolean(result || errorMsg || isProcessing)}
              disabled={isProcessing}
              onResumeScan={handleReset}
            />
          </div>

          {/* Fast Manual / Gun Barcode Input */}
          <div className="bg-[#111827] border border-zinc-800 rounded-2xl p-5 shadow-xl">
            <div className="flex items-center gap-2 mb-3">
              <Keyboard className="w-4 h-4 text-emerald-400" />
              <h3 className="text-xs font-black uppercase text-white tracking-wider">
                Nhập Thủ Công / Quét Súng Barcode (USB)
              </h3>
            </div>

            <form onSubmit={handleManualSubmit} className="space-y-3">
              <div className="relative">
                <input
                  ref={inputRef}
                  type="text"
                  placeholder="Quét mã vạch hoặc nhập mã CUS-... / SĐT..."
                  value={manualInput}
                  onChange={(e) => setManualInput(e.target.value)}
                  disabled={isProcessing}
                  className="w-full bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/60 rounded-xl px-4 py-3 text-xs text-white focus:outline-none placeholder:text-zinc-500 transition-colors"
                />
                <button
                  type="submit"
                  disabled={isProcessing || !manualInput.trim()}
                  className="absolute right-2 top-1/2 -translate-y-1/2 px-4 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 text-xs font-black rounded-lg transition-colors cursor-pointer shadow-md shadow-emerald-500/10"
                >
                  {isProcessing ? "Đang xử lý..." : "Xác nhận"}
                </button>
              </div>
            </form>
          </div>
        </div>

        {/* Right Column (5 cols): Dynamic Result HUD Card */}
        <div className="lg:col-span-5 flex flex-col">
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
