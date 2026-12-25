"use client";

import React, { useState, useEffect, useCallback, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  QrCode,
  Volume2,
  VolumeX,
  Keyboard,
  Camera,
  RotateCcw,
  TrendingUp,
  Activity,
  Users,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { useToast } from "@/components/ToastProvider";
import { GymLoader } from "@/components/ui/gym-loader";
import {
  CheckInInspectResponse,
  CheckInVerifyResponse,
  TodayLogItem,
  TodayLogsResponse,
} from "@/components/admin/check-in/types";
import QrCameraScanner from "@/components/admin/check-in/QrCameraScanner";
import CheckInResultCard, { formatCheckInError } from "@/components/admin/check-in/CheckInResultCard";
import TodayCheckInTable from "@/components/admin/check-in/TodayCheckInTable";
import CheckInStatisticsTab from "@/components/admin/check-in/CheckInStatisticsTab";

function CheckInDashboardContent() {
  const { toast } = useToast();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get("tab");

  // Tab State: "checkin" (Quét mã) hoặc "statistics" (Mật độ)
  const [activeTab, setActiveTab] = useState<"checkin" | "statistics">(
    tabParam === "statistics" ? "statistics" : "checkin"
  );

  // Đồng bộ tab từ URL nếu có thay đổi bên ngoài
  useEffect(() => {
    if (tabParam === "statistics") {
      setActiveTab("statistics");
    } else if (tabParam === "checkin") {
      setActiveTab("checkin");
    }
  }, [tabParam]);

  const handleTabChange = (tab: "checkin" | "statistics") => {
    setActiveTab(tab);
    if (typeof window !== "undefined") {
      const url =
        tab === "statistics"
          ? "/admin/check-in?tab=statistics"
          : "/admin/check-in";
      window.history.replaceState(null, "", url);
    }
  };

  // Verification state
  const [manualInput, setManualInput] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);
  const [inspectPreview, setInspectPreview] =
    useState<CheckInInspectResponse | null>(null);
  const [pendingPayload, setPendingPayload] = useState<string>("");
  const [pendingManualOverride, setPendingManualOverride] = useState(false);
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

        if (type === "success") {
          // Âm thanh hai nốt ping tươi sáng (800Hz -> 1200Hz)
          const osc1 = ctx.createOscillator();
          const osc2 = ctx.createOscillator();
          const gain = ctx.createGain();

          osc1.type = "sine";
          osc1.frequency.setValueAtTime(800, ctx.currentTime);
          osc2.type = "sine";
          osc2.frequency.setValueAtTime(1200, ctx.currentTime + 0.08);

          gain.gain.setValueAtTime(0.15, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.25);

          osc1.connect(gain);
          osc2.connect(gain);
          gain.connect(ctx.destination);

          osc1.start();
          osc1.stop(ctx.currentTime + 0.08);
          osc2.start(ctx.currentTime + 0.08);
          osc2.stop(ctx.currentTime + 0.25);
        } else {
          // Âm trầm báo lỗi (220Hz -> 150Hz)
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();

          osc.type = "sawtooth";
          osc.frequency.setValueAtTime(220, ctx.currentTime);
          osc.frequency.linearRampToValueAtTime(150, ctx.currentTime + 0.3);

          gain.gain.setValueAtTime(0.2, ctx.currentTime);
          gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.35);

          osc.connect(gain);
          gain.connect(ctx.destination);

          osc.start();
          osc.stop(ctx.currentTime + 0.35);
        }
      } catch (e) {
        console.warn("Lỗi phát âm thanh check-in:", e);
      }
    },
    [soundEnabled]
  );

  // Fetch danh sách check-in hôm nay
  const fetchTodayLogs = useCallback(async () => {
    try {
      setIsLogsLoading(true);
      const res = await api.get<TodayLogsResponse>("/api/check-in/today-logs");
      if (res) {
        setLogs(res.logs || []);
        setStats({
          totalToday: res.stats?.totalToday || 0,
          uniqueMembers: res.stats?.uniqueMembers || 0,
        });
      }
    } catch (err: unknown) {
      console.error("Lỗi khi tải nhật ký check-in:", err);
    } finally {
      setIsLogsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTodayLogs();
  }, [fetchTodayLogs]);

  // Bước 1: Inspect QR động hoặc tra cứu thủ công để đối chiếu ảnh hội viên
  const handleInspect = async (payload: string, manualOverride = false) => {
    const trimmed = payload.trim();
    if (!trimmed || isProcessing) return;

    try {
      setIsProcessing(true);
      setErrorMsg(null);
      setResult(null);

      const preview = await api.post<CheckInInspectResponse>(
        "/api/check-in/inspect",
        { qrPayload: trimmed, manualOverride }
      );

      setInspectPreview(preview);
      setPendingPayload(trimmed);
      setPendingManualOverride(manualOverride);
      setManualInput("");
    } catch (err: unknown) {
      let msg = "Unable to verify check-in credentials.";
      if (err instanceof ApiError) {
        msg = err.message;
      } else if (err instanceof Error) {
        msg = err.message;
      }

      const formatted = formatCheckInError(msg);
      setErrorMsg(formatted);
      setInspectPreview(null);
      setResult(null);
      playSound("error");

      toast.error("Check-in Denied", formatted);
    } finally {
      setIsProcessing(false);
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  // Bước 2A: Lễ tân xác nhận đúng người -> mở cổng và ghi nhận CheckInLog
  const handleConfirmEntry = async () => {
    if (!pendingPayload || isProcessing) return;

    try {
      setIsProcessing(true);
      setErrorMsg(null);

      const res = await api.post<CheckInVerifyResponse>(
        "/api/check-in/verify",
        {
          qrPayload: pendingPayload,
          challengeId: inspectPreview?.challengeId ?? undefined,
          manualOverride: pendingManualOverride,
        }
      );

      setInspectPreview(null);
      setPendingPayload("");
      setResult(res);
      playSound("success");
      fetchTodayLogs();
    } catch (err: unknown) {
      let msg = "Unable to confirm check-in.";
      if (err instanceof ApiError) {
        msg = err.message;
      } else if (err instanceof Error) {
        msg = err.message;
      }

      const formatted = formatCheckInError(msg);
      setInspectPreview(null);
      setErrorMsg(formatted);
      setResult(null);
      playSound("error");
      toast.error("Check-in Denied", formatted);
    } finally {
      setIsProcessing(false);
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  // Bước 2B: Lễ tân từ chối do sai người -> ghi log REJECTED & đốt nonce QR
  const handleRejectEntry = async (reason: string) => {
    if (!inspectPreview?.customer?.customerId || isProcessing) return;

    try {
      setIsProcessing(true);
      await api.post("/api/check-in/reject", {
        challengeId: inspectPreview.challengeId ?? undefined,
        qrPayload: pendingPayload || undefined,
        customerId: inspectPreview.customer.customerId,
        reason,
        manualOverride: pendingManualOverride,
      });

      setInspectPreview(null);
      setPendingPayload("");
      setResult(null);
      setErrorMsg(reason);
      playSound("error");
      toast.error("Entry Rejected", reason);
      fetchTodayLogs();
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : "Failed to log rejection.";
      toast.error("Error", msg);
    } finally {
      setIsProcessing(false);
    }
  };

  // Submit từ form gõ tay (tra cứu thủ công)
  const handleManualSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!manualInput.trim()) return;
    handleInspect(manualInput, true);
  };

  // Poll trạng thái xác nhận 2 bước trên App hội viên khi đang chờ duyệt
  useEffect(() => {
    const challengeId = inspectPreview?.challengeId;
    if (!challengeId || inspectPreview?.challengeStatus !== "PENDING") return;

    let cancelled = false;
    const pollStatus = async () => {
      try {
        const res = await api.get<{ challengeId: string; status: string }>(
          `/api/check-in/challenges/${challengeId}`
        );
        if (cancelled || !res) return;

        if (res.status === "APPROVED") {
          setInspectPreview((prev) =>
            prev ? { ...prev, challengeStatus: "APPROVED" } : null
          );
        } else if (res.status === "REJECTED") {
          const msg =
            "Member rejected this check-in request on their OmniGym app (unauthorized QR reuse blocked).";
          setInspectPreview(null);
          setPendingPayload("");
          setErrorMsg(msg);
          playSound("error");
          toast.error("Entry Blocked by Member", msg);
        } else if (res.status === "EXPIRED") {
          const msg =
            "2-step app confirmation timed out (60s). Please scan the QR code again.";
          setInspectPreview(null);
          setPendingPayload("");
          setErrorMsg(msg);
          playSound("error");
        }
      } catch {
        // Bỏ qua lỗi mạng tạm thời
      }
    };

    const timer = setInterval(pollStatus, 1500);
    return () => {
      cancelled = true;
      clearInterval(timer);
    };
  }, [inspectPreview?.challengeId, inspectPreview?.challengeStatus, playSound, toast]);

  // Reset kết quả để sẵn sàng cho khách tiếp theo
  const handleReset = useCallback(() => {
    setInspectPreview(null);
    setPendingPayload("");
    setPendingManualOverride(false);
    setResult(null);
    setErrorMsg(null);
    setManualInput("");
    if (inputRef.current) {
      inputRef.current.focus();
    }
  }, []);

  return (
    <div className="space-y-6 w-full">
      {/* Top Banner & Control Actions (Stationary Header) */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#111622] border border-white/[0.08] p-4 sm:p-5 rounded-xl shadow-xs">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-white tracking-wide">
              Attendance & QR Check-in
            </span>
            <div className="flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[10px] font-medium bg-zinc-900 border border-zinc-800 text-zinc-300">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Turnstile Online
            </div>
          </div>
          <p className="text-xs text-zinc-400">
            Automated verification of member package eligibility and real-time visitor traffic monitoring.
          </p>
        </div>

        {/* Quick controls for Check-in mode */}
        {activeTab === "checkin" && (
          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={() => setSoundEnabled((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors flex items-center gap-1.5 cursor-pointer ${
                soundEnabled
                  ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                  : "bg-zinc-900 border-zinc-800 text-zinc-400 hover:text-zinc-200"
              }`}
              title={soundEnabled ? "Mute notification sound" : "Unmute notification sound"}
            >
              {soundEnabled ? (
                <>
                  <Volume2 className="w-3.5 h-3.5" />
                  <span>Sound: On</span>
                </>
              ) : (
                <>
                  <VolumeX className="w-3.5 h-3.5" />
                  <span>Sound: Off</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleReset}
              className="px-3 py-1.5 bg-zinc-900 hover:bg-zinc-800 border border-zinc-800 text-zinc-300 hover:text-white text-xs font-medium rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Refresh</span>
            </button>
          </div>
        )}
      </div>

      {/* Navigation Tabs Switcher */}
      <div className="flex border-b border-white/[0.08] gap-4">
        <button
          type="button"
          onClick={() => handleTabChange("checkin")}
          className={`flex items-center gap-2 pb-2.5 text-xs sm:text-sm font-semibold transition-colors border-b-2 cursor-pointer ${
            activeTab === "checkin"
              ? "text-white border-emerald-500"
              : "text-zinc-400 hover:text-zinc-200 border-transparent"
          }`}
        >
          <QrCode
            className={`w-4 h-4 ${
              activeTab === "checkin" ? "text-emerald-400" : "text-zinc-400"
            }`}
          />
          <span>Scan & Live Check-in</span>
        </button>

        <button
          type="button"
          onClick={() => handleTabChange("statistics")}
          className={`flex items-center gap-2 pb-2.5 text-xs sm:text-sm font-semibold transition-colors border-b-2 cursor-pointer ${
            activeTab === "statistics"
              ? "text-white border-emerald-500"
              : "text-zinc-400 hover:text-zinc-200 border-transparent"
          }`}
        >
          <TrendingUp
            className={`w-4 h-4 ${
              activeTab === "statistics" ? "text-emerald-400" : "text-zinc-400"
            }`}
          />
          <span>Traffic Density & Peak Hours</span>
        </button>
      </div>

      {/* TAB CONTENT */}
      {activeTab === "checkin" ? (
        <div className="space-y-6 animate-fade-in">
          {/* KPI Stats Row */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span className="font-medium">Today's Entries</span>
                <Activity className="w-4 h-4 text-zinc-500" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
                  {stats.totalToday}{" "}
                  <span className="text-xs font-normal text-zinc-400">entries</span>
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Real-time today</p>
              </div>
            </div>

            <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span className="font-medium">Unique Members</span>
                <Users className="w-4 h-4 text-zinc-500" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold tracking-tight text-white tabular-nums">
                  {stats.uniqueMembers}{" "}
                  <span className="text-xs font-normal text-zinc-400">members</span>
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Unique daily visitors</p>
              </div>
            </div>

            <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span className="font-medium">Validation Rate</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold tracking-tight text-emerald-400 tabular-nums">
                  {stats.totalToday > 0
                    ? Math.round(
                        (logs.filter((l) => l.status === "SUCCESS").length /
                          stats.totalToday) *
                          100
                      )
                    : 100}
                  %
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">Valid membership packages</p>
              </div>
            </div>

            <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 flex flex-col justify-between">
              <div className="flex items-center justify-between text-zinc-400 text-xs">
                <span className="font-medium">Scanner Gate Status</span>
                <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              </div>
              <div className="mt-2">
                <p className="text-2xl font-bold tracking-tight text-emerald-400">
                  Ready
                </p>
                <p className="text-[11px] text-zinc-500 mt-0.5">
                  Camera + Barcode Scanner
                </p>
              </div>
            </div>
          </div>

          {/* Main Working Area: Split 7:5 Scanner and HUD Card */}
          <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 sm:gap-6 items-start">
            {/* Left Column (7 cols on XL): Scanner + Manual Input */}
            <div className="xl:col-span-7 space-y-4">
              {/* QR Camera Scanner Box */}
              <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-5 shadow-xs space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Camera className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-semibold text-white">
                      Member QR Camera Scanner
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-400">
                    Auto-detects within 0.2s
                  </span>
                </div>

                <div className="overflow-hidden rounded-lg bg-black/40 border border-zinc-800">
                  <QrCameraScanner
                    onScanSuccess={(payload) => handleInspect(payload, false)}
                    isProcessing={isProcessing}
                    isPaused={
                      isProcessing ||
                      Boolean(inspectPreview || result || errorMsg)
                    }
                    onResumeScan={handleReset}
                  />
                </div>
              </div>

              {/* Manual Barcode / Member Code / Phone Input */}
              <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 shadow-xs">
                <form onSubmit={handleManualSubmit} className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-medium text-zinc-300 flex items-center gap-1.5">
                      <Keyboard className="w-3.5 h-3.5 text-zinc-400" />
                      <span>Enter Member Code / Phone Number / Card ID</span>
                    </label>
                    <span className="text-[10px] text-zinc-500">
                      Supports USB laser barcode scanners
                    </span>
                  </div>

                  <div className="relative">
                    <input
                      ref={inputRef}
                      type="text"
                      placeholder="Scan barcode or enter CUS-... / Phone number..."
                      value={manualInput}
                      onChange={(e) => setManualInput(e.target.value)}
                      disabled={isProcessing}
                      className="w-full bg-[#090d14] border border-zinc-800 focus:border-emerald-500/60 rounded-lg px-3.5 py-2.5 text-xs text-white focus:outline-none placeholder:text-zinc-500 transition-colors"
                    />
                    <button
                      type="submit"
                      disabled={isProcessing || !manualInput.trim()}
                      className="absolute right-1.5 top-1/2 -translate-y-1/2 px-3 py-1.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 text-zinc-950 disabled:opacity-50 disabled:text-white/60 text-xs font-semibold rounded-md transition-colors cursor-pointer"
                    >
                      {isProcessing ? "Processing..." : "Verify"}
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Right Column (5 cols on XL): Dynamic Result HUD Card */}
            <div className="xl:col-span-5 flex flex-col">
              <CheckInResultCard
                inspectPreview={inspectPreview}
                result={result}
                error={errorMsg}
                isProcessing={isProcessing}
                onConfirmEntry={handleConfirmEntry}
                onRejectEntry={handleRejectEntry}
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
      ) : (
        <CheckInStatisticsTab />
      )}
    </div>
  );
}

export default function AdminStaffCheckInPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-[400px] flex items-center justify-center text-zinc-400">
          <GymLoader size="lg" label="Loading check-in station..." />
        </div>
      }
    >
      <CheckInDashboardContent />
    </Suspense>
  );
}
