"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import { createPortal } from "react-dom";
import { GymLoader } from "@/components/ui/gym-loader";
import {
  X,
  ShieldCheck,
  CheckCircle2,
  Award,
  Loader2,
  KeyRound,
  QrCode,
  Clock,
  User,
  AlertCircle,
  ArrowRight,
  Camera,
  CameraOff,
} from "lucide-react";
import { Html5Qrcode, Html5QrcodeScannerState } from "html5-qrcode";
import { formatDate } from "@/lib/format";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { CustomerScheduleSession } from "./CustomerScheduleCalendar";

interface CustomerSessionVerifyModalProps {
  isOpen: boolean;
  onClose: () => void;
  session: CustomerScheduleSession;
  onSuccess: () => void;
  onViewFeedback?: (session: CustomerScheduleSession) => void;
}

export function CustomerSessionVerifyModal({
  isOpen,
  onClose,
  session,
  onSuccess,
  onViewFeedback,
}: CustomerSessionVerifyModalProps) {
  const [activeTab, setActiveTab] = useState<"otp" | "qr">("otp");
  const [otpDigits, setOtpDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [loading, setLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successData, setSuccessData] = useState<{
    remainingSessions: number;
    totalSessions: number;
    completedAt: string;
  } | null>(null);

  // Camera QR Scanner state
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [cameraError, setCameraError] = useState<string | null>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const readerElementId = "customer-qr-reader-viewport";

  const inputRefs = useRef<Array<HTMLInputElement | null>>([]);

  // Auto focus first OTP input when modal opens in OTP mode
  useEffect(() => {
    if (isOpen && activeTab === "otp" && !successData) {
      setTimeout(() => {
        inputRefs.current[0]?.focus();
      }, 100);
    }
  }, [isOpen, activeTab, successData]);

  // Stop camera scanner safely
  const stopScanner = useCallback(async () => {
    if (scannerRef.current) {
      try {
        const state = scannerRef.current.getState();
        if (state === Html5QrcodeScannerState.SCANNING || state === Html5QrcodeScannerState.PAUSED) {
          await scannerRef.current.stop();
        }
        await scannerRef.current.clear();
      } catch (err) {
        console.warn("Failed to stop scanner:", err);
      } finally {
        scannerRef.current = null;
        setIsScanning(false);
      }
    }
  }, []);

  // Cleanup camera scanner on unmount or modal close or tab switch
  useEffect(() => {
    if (!isOpen || activeTab !== "qr" || successData) {
      stopScanner();
    }
  }, [isOpen, activeTab, successData, stopScanner]);

  // Execute verification API call
  const executeVerification = useCallback(
    async (payload: { otp?: string; qrPayload?: string }) => {
      setLoading(true);
      setErrorMessage(null);
      try {
        const res = await api.post<{
          statusCode?: number;
          message?: string;
          data?: {
            remainingSessions: number;
            totalSessions: number;
            completedAt: string;
          };
        }>(`/api/workout-plans/sessions/${session.id}/verify-completion`, payload);

        const responseData = (res && "data" in res && res.data ? res.data : res) as any;

        setSuccessData({
          remainingSessions: responseData.remainingSessions ?? 0,
          totalSessions: responseData.totalSessions ?? 0,
          completedAt: responseData.completedAt || new Date().toISOString(),
        });
        await stopScanner();
        onSuccess();
      } catch (err: any) {
        const msg =
          err?.response?.data?.message ||
          err?.message ||
          "Verification failed. Please check the code and try again.";
        setErrorMessage(typeof msg === "string" ? msg : JSON.stringify(msg));
      } finally {
        setLoading(false);
      }
    },
    [session.id, onSuccess, stopScanner]
  );

  // Start camera scanner
  const startScanner = useCallback(async () => {
    setCameraError(null);
    setErrorMessage(null);

    try {
      await stopScanner();

      // Resolve available camera: prefer rear/environment camera on phones, or default webcam on laptops
      let cameraIdOrConfig: string | { facingMode: string } = {
        facingMode: "environment",
      };
      try {
        const devices = await Html5Qrcode.getCameras();
        if (devices && devices.length > 0) {
          const backCam = devices.find(
            (d) =>
              d.label.toLowerCase().includes("back") ||
              d.label.toLowerCase().includes("rear") ||
              d.label.toLowerCase().includes("environment")
          );
          cameraIdOrConfig = backCam ? backCam.id : devices[0].id;
        }
      } catch {
        cameraIdOrConfig = { facingMode: "environment" };
      }

      const html5QrCode = new Html5Qrcode(readerElementId);
      scannerRef.current = html5QrCode;

      await html5QrCode.start(
        cameraIdOrConfig,
        {
          fps: 12,
          qrbox: (viewfinderWidth: number, viewfinderHeight: number) => {
            const edge = Math.floor(
              Math.min(viewfinderWidth, viewfinderHeight) * 0.75
            );
            return {
              width: Math.max(edge, 50),
              height: Math.max(edge, 50),
            };
          },
          aspectRatio: 1.0,
        },
        async (decodedText: string) => {
          if (typeof navigator !== "undefined" && navigator.vibrate) {
            navigator.vibrate(100);
          }
          await stopScanner();
          executeVerification({ qrPayload: decodedText });
        },
        () => {
          // Ignore frame decode errors
        }
      );
      setIsScanning(true);
    } catch (err: any) {
      const msg = err instanceof Error ? err.message : String(err);
      setCameraError(
        `Unable to access camera (${msg}). Please allow camera permissions or enter OTP instead.`
      );
      setIsScanning(false);
      await stopScanner();
    }
  }, [stopScanner, executeVerification]);

  if (!isOpen) return null;

  const handleOtpChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      const next = [...otpDigits];
      next[index] = "";
      setOtpDigits(next);
      return;
    }

    const char = cleaned.slice(-1);
    const next = [...otpDigits];
    next[index] = char;
    setOtpDigits(next);
    setErrorMessage(null);

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    e: React.KeyboardEvent<HTMLInputElement>
  ) => {
    if (e.key === "Backspace" && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent<HTMLInputElement>) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "");
    if (pasted.length >= 6) {
      const digits = pasted.slice(0, 6).split("");
      setOtpDigits(digits);
      inputRefs.current[5]?.focus();
      setErrorMessage(null);
    }
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (activeTab === "otp") {
      const fullOtp = otpDigits.join("");
      if (fullOtp.length !== 6) {
        setErrorMessage("Please enter all 6 digits of the verification code.");
        return;
      }
      executeVerification({ otp: fullOtp });
    }
  };

  if (typeof document === "undefined") return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[10000] flex items-center justify-center p-3 sm:p-4 bg-black/75 backdrop-blur-sm animate-fade-in"
      style={{ isolation: "isolate" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-3xl border border-white/[0.08] bg-[#0c1424] shadow-2xl text-white p-5 sm:p-7 space-y-5 text-left animate-zoom-in"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          className="absolute right-4 top-4 rounded-xl p-2 text-zinc-400 hover:bg-white/[0.06] hover:text-white transition cursor-pointer"
        >
          <X className="size-5" />
        </button>

        {successData ? (
          /* SUCCESS VIEW */
          <div className="text-center py-4 space-y-5">
            <div className="size-16 rounded-full bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center mx-auto shadow-lg shadow-emerald-500/10">
              <CheckCircle2 className="size-9" />
            </div>

            <div className="space-y-1.5">
              <h3 className="text-2xl font-black text-white tracking-tight">
                Workout Session Verified
              </h3>
              <p className="text-xs text-zinc-400 max-w-sm mx-auto">
                Your workout session with Coach{" "}
                <span className="text-white font-semibold">
                  {session.trainerName}
                </span>{" "}
                has been verified and completed successfully.
              </p>
            </div>

            {/* Package Balance Card */}
            <div className="bg-[#090d14] border border-white/[0.08] rounded-2xl p-4 max-w-xs mx-auto text-left space-y-2">
              <span className="text-[10px] uppercase font-bold text-zinc-500 tracking-wider block">
                Updated Package Balance
              </span>
              <div className="flex items-baseline justify-between">
                <span className="text-xs text-zinc-300">Remaining Sessions</span>
                <span className="text-xl font-black text-emerald-400 font-mono">
                  {successData.remainingSessions}
                  <span className="text-xs text-zinc-500 font-normal ml-1">
                    / {successData.totalSessions}
                  </span>
                </span>
              </div>
            </div>

            <div className="pt-2 flex flex-col sm:flex-row gap-2.5">
              {onViewFeedback ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onViewFeedback(session);
                    }}
                    className="flex-1 py-3 px-4 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-black transition-all cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                  >
                    <Award className="size-4 shrink-0" />
                    <span>View Feedback</span>
                    <ArrowRight className="size-4 shrink-0" />
                  </button>
                  <button
                    type="button"
                    onClick={onClose}
                    className="py-3 px-5 rounded-xl font-bold text-xs bg-zinc-800 hover:bg-zinc-700 text-zinc-300 hover:text-white transition-all cursor-pointer border border-zinc-700"
                  >
                    Close
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-3 rounded-xl font-bold text-xs bg-emerald-500 hover:bg-emerald-400 text-black transition-all cursor-pointer shadow-lg shadow-emerald-500/20 flex items-center justify-center gap-2"
                >
                  <span>Done</span>
                  <ArrowRight className="size-4" />
                </button>
              )}
            </div>
          </div>
        ) : (
          /* FORM VIEW */
          <>
            {/* Modal Header */}
            <div className="flex items-start gap-3.5 pr-8">
              <div className="size-11 rounded-2xl bg-emerald-500/15 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                <ShieldCheck className="size-6" />
              </div>
              <div>
                <h3 className="text-lg font-black text-white tracking-tight">
                  Verify Session Completion
                </h3>
                <p className="text-xs text-zinc-400 mt-0.5">
                  Confirm attendance with your trainer to finalize your workout
                </p>
              </div>
            </div>

            {/* Session Card Info: 3 cleanly separated rows (No overflow) */}
            <div className="bg-[#090d14] border border-white/[0.07] rounded-2xl p-3.5 text-xs space-y-2">
              {/* Row 1: Plan Name */}
              <h4
                className="font-bold text-white text-sm truncate"
                title={session.planName}
              >
                {session.planName}
              </h4>

              {/* Row 2: Date & Time in clean emerald mono format (DD/MM/YYYY · HH:mm - HH:mm) */}
              <div className="flex items-center gap-1.5 font-mono text-xs text-emerald-400 font-medium">
                <Clock className="size-3.5 shrink-0" />
                <span>
                  {formatDate(session.date)} · {session.startTime} - {session.endTime}
                </span>
              </div>

              {/* Row 3: Trainer on its own dedicated row */}
              <div className="flex items-center gap-2 text-zinc-400 text-xs pt-1 border-t border-white/[0.05]">
                <User className="size-3.5 text-zinc-500 shrink-0" />
                <span>Coach:</span>
                <span className="font-semibold text-white truncate">
                  {session.trainerName}
                </span>
              </div>
            </div>

            {/* Tabs Selector */}
            <div className="flex rounded-xl bg-[#090d14] p-1 border border-white/[0.06] text-xs font-semibold">
              <button
                type="button"
                onClick={() => {
                  stopScanner();
                  setActiveTab("otp");
                  setErrorMessage(null);
                }}
                className={cn(
                  "flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer",
                  activeTab === "otp"
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                <KeyRound className="size-3.5" />
                <span>6-Digit OTP</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("qr");
                  setErrorMessage(null);
                }}
                className={cn(
                  "flex-1 py-2 rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer",
                  activeTab === "qr"
                    ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                    : "text-zinc-400 hover:text-white"
                )}
              >
                <QrCode className="size-3.5" />
                <span>Scan QR Code</span>
              </button>
            </div>

            {/* Error Banner */}
            {errorMessage && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-xs text-red-400 flex items-start gap-2.5">
                <AlertCircle className="size-4 shrink-0 mt-0.5" />
                <span className="leading-relaxed">{errorMessage}</span>
              </div>
            )}

            <form onSubmit={handleFormSubmit} className="space-y-4">
              {activeTab === "otp" ? (
                /* OTP INPUT CELLS */
                <div className="space-y-2">
                  <label className="text-xs font-medium text-zinc-300 block text-center">
                    Enter the 6-digit code shown by your personal trainer
                  </label>
                  <div className="flex justify-center gap-2 sm:gap-2.5">
                    {otpDigits.map((digit, index) => (
                      <input
                        key={index}
                        ref={(el) => {
                          inputRefs.current[index] = el;
                        }}
                        type="text"
                        inputMode="numeric"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(index, e.target.value)}
                        onKeyDown={(e) => handleKeyDown(index, e)}
                        onPaste={handlePaste}
                        className={cn(
                          "size-12 sm:size-13 text-center text-xl font-bold font-mono rounded-xl bg-[#090d14] border text-white transition-all outline-none",
                          digit
                            ? "border-emerald-500/50 bg-emerald-500/5 shadow-sm shadow-emerald-500/10"
                            : "border-white/[0.1] focus:border-emerald-500/50"
                        )}
                      />
                    ))}
                  </div>
                  <p className="text-[11px] text-zinc-500 text-center pt-1">
                    Code expires in 10 minutes from when trainer generated it.
                  </p>
                </div>
              ) : (
                /* QR CAMERA SCANNER */
                <div className="space-y-3">
                  <div className="relative rounded-2xl border border-white/[0.08] bg-black overflow-hidden min-h-[260px] flex items-center justify-center">
                    {/* Viewport for html5-qrcode video element */}
                    <div
                      id={readerElementId}
                      className="w-full h-full max-w-[280px] aspect-square flex items-center justify-center [&_video]:rounded-xl [&_video]:object-cover [&_video]:w-full [&_video]:h-full [&>div]:hidden [&_span]:hidden"
                    />

                    {/* Overlay when camera is inactive */}
                    {!isScanning && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center p-4 bg-[#090d14] text-center space-y-2.5 z-10">
                        <div className="size-12 rounded-2xl bg-zinc-800/80 border border-zinc-700 flex items-center justify-center mx-auto text-zinc-400">
                          <Camera className="size-6" />
                        </div>
                        <p className="text-xs text-zinc-300 font-medium">
                          Point your device camera at the trainer&apos;s QR code
                        </p>
                        {cameraError ? (
                          <div className="space-y-1.5 pt-1">
                            <p className="text-[11px] text-amber-400 max-w-xs mx-auto">
                              {cameraError}
                            </p>
                            <button
                              type="button"
                              onClick={() => {
                                stopScanner();
                                setActiveTab("otp");
                                setErrorMessage(null);
                              }}
                              className="text-xs text-emerald-400 hover:underline font-semibold block mx-auto cursor-pointer"
                            >
                              Enter 6-digit OTP instead →
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={startScanner}
                            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition cursor-pointer flex items-center gap-1.5 mx-auto shadow-md shadow-emerald-500/20"
                          >
                            <Camera className="size-3.5" />
                            <span>Start Camera Scanner</span>
                          </button>
                        )}
                      </div>
                    )}

                    {/* Stop button when camera is active */}
                    {isScanning && (
                      <div className="absolute bottom-3 left-0 right-0 flex items-center justify-center z-20">
                        <button
                          type="button"
                          onClick={stopScanner}
                          className="px-3.5 py-1.5 rounded-lg text-xs font-medium bg-black/80 hover:bg-black text-white backdrop-blur-sm border border-white/20 transition cursor-pointer flex items-center gap-1.5 shadow-lg"
                        >
                          <CameraOff className="size-3.5" />
                          <span>Stop Camera</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Action Buttons */}
              <div className="pt-2 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={loading}
                  className="px-4 py-2.5 rounded-xl text-xs font-semibold bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 transition cursor-pointer"
                >
                  Cancel
                </button>
                {activeTab === "otp" && (
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-5 py-2.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-black transition-all cursor-pointer shadow-md shadow-emerald-500/20 flex items-center gap-2 disabled:opacity-50"
                  >
                    {loading ? (
                      <>
                        <GymLoader size="sm" variant="plate" />
                        <span>Verifying...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="size-4" />
                        <span>Confirm Completion</span>
                      </>
                    )}
                  </button>
                )}
              </div>
            </form>
          </>
        )}
      </div>
    </div>,
    document.body
  );
}
