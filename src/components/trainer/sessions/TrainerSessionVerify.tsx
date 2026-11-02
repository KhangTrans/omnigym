"use client";

import { useState, useEffect, useCallback } from "react";
import { QrCode, RefreshCw, Loader2, Clock } from "lucide-react";
import QRCode from "qrcode";
import { toast } from "@/lib/toast";

import { ButtonLink, OPage, Panel } from "@/components/ops/kit";
import { Button } from "@/components/ui/button";
import { formatDate, formatTime } from "@/lib/format";
import { api } from "@/lib/api-client";
import { useId } from "../useId";

interface VerificationData {
  sessionId: string;
  otp: string;
  qrPayload: string;
  expiresInSeconds: number;
  customerName: string;
  planName: string;
  startTime: string;
  endTime: string;
}

export function TrainerSessionVerify() {
  const sessionId = useId();
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState<VerificationData | null>(null);
  const [qrImageUrl, setQrImageUrl] = useState<string | null>(null);
  const [timeLeft, setTimeLeft] = useState<number>(0);

  // Generate OTP and dynamic QR verification code (UC-40.3)
  const handleInitiateCompletion = useCallback(async () => {
    if (!sessionId) return;
    setLoading(true);
    try {
      const res = await api.post<any>(
        `/api/workout-plans/sessions/${sessionId}/initiate-completion`
      );
      const payload = (
        res && typeof res === "object" && "data" in res && res.data
          ? res.data
          : res
      ) as VerificationData;
      setData(payload);
      setTimeLeft(payload.expiresInSeconds || 600);

      if (payload.qrPayload) {
        const url = await QRCode.toDataURL(payload.qrPayload, {
          width: 240,
          margin: 2,
          color: {
            dark: "#000000",
            light: "#ffffff",
          },
        });
        setQrImageUrl(url);
      }
      toast.success("Verification code generated successfully.");
    } catch (err: any) {
      toast.error(err?.message || "Failed to initiate session verification.");
    } finally {
      setLoading(false);
    }
  }, [sessionId]);

  // Countdown timer for 10-minute expiration window (BR-041)
  useEffect(() => {
    if (!data || timeLeft <= 0) return;

    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [data, timeLeft]);

  const formatCountdown = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, "0")}:${secs.toString().padStart(2, "0")}`;
  };

  const isExpired = data !== null && timeLeft <= 0;

  return (
    <OPage
      area="trainer"
      title="Verify Session Completion"
      parent={{ label: "Training Schedule", to: "/trainer/calendar" }}
      description={
        data
          ? `${data.customerName} · ${formatDate(data.startTime)} ${formatTime(data.startTime)}–${formatTime(data.endTime)}`
          : "Initiate session completion verification for student attendance sign-off."
      }
    >
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Left Panel: Verification Method (QR & OTP) */}
        <Panel title="Verification Method">
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-700 bg-zinc-900/30 p-8 text-center min-h-[360px]">
            {data && qrImageUrl ? (
              <div className="flex flex-col items-center space-y-4">
                <div className="rounded-xl overflow-hidden bg-white p-2 shadow-lg border border-zinc-200">
                  <img
                    src={qrImageUrl}
                    alt="Session Verification QR Code"
                    className="w-48 h-48 object-contain"
                  />
                </div>

                <div className="space-y-1">
                  <p className="text-xs uppercase font-semibold text-zinc-400 tracking-wider">
                    One-Time Verification OTP
                  </p>
                  <p className="font-mono text-3xl font-extrabold tracking-widest text-emerald-400">
                    {data.otp}
                  </p>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-zinc-400 font-medium">
                  <Clock className="size-3.5 text-zinc-400" />
                  <span>
                    {isExpired ? (
                      <span className="text-red-400 font-semibold">
                        Verification code expired
                      </span>
                    ) : (
                      <>
                        Expires in:{" "}
                        <span className="text-zinc-200 font-mono font-bold">
                          {formatCountdown(timeLeft)}
                        </span>
                      </>
                    )}
                  </span>
                </div>

                <p className="text-xs text-zinc-400 max-w-xs pt-1">
                  Instruct member {data.customerName} to scan this QR code or
                  input the 6-digit OTP in their mobile app to confirm
                  attendance.
                </p>

                {isExpired && (
                  <Button
                    onClick={handleInitiateCompletion}
                    disabled={loading}
                    className="mt-2 text-xs"
                    variant="outline"
                  >
                    <RefreshCw className="size-3.5 mr-1.5" />
                    Regenerate Verification Code
                  </Button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div className="mx-auto flex size-24 items-center justify-center rounded-full bg-zinc-800/60 border border-zinc-700">
                  <QrCode className="size-12 text-zinc-400" />
                </div>
                <div>
                  <p className="font-bold text-white text-base">
                    Session Attendance Verification
                  </p>
                  <p className="mt-1.5 text-xs text-zinc-400 max-w-sm mx-auto">
                    Click the button below to generate a dynamic QR code and
                    6-digit OTP with a 10-minute expiration window for member
                    sign-off.
                  </p>
                </div>
                <Button
                  onClick={handleInitiateCompletion}
                  disabled={loading}
                  className="bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold"
                >
                  {loading ? (
                    <>
                      <Loader2 className="size-4 mr-2 animate-spin" />
                      Generating Code...
                    </>
                  ) : (
                    "Generate Verification Code"
                  )}
                </Button>
              </div>
            )}
          </div>
        </Panel>

        {/* Right Panel: Session Information & Verification Checklist */}
        <Panel title="Session Information">
          <div className="space-y-6">
            <div className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4 space-y-3">
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-400">Workout Plan:</span>
                <span className="font-semibold text-white">
                  {data?.planName || "Personal Training Session"}
                </span>
              </div>
              <div className="flex justify-between items-center text-sm">
                <span className="text-zinc-400">Assigned Member:</span>
                <span className="font-semibold text-white">
                  {data?.customerName || "Member"}
                </span>
              </div>
              {data && (
                <div className="flex justify-between items-center text-sm">
                  <span className="text-zinc-400">Scheduled Time:</span>
                  <span className="font-medium text-emerald-400">
                    {formatDate(data.startTime)} · {formatTime(data.startTime)}{" "}
                    - {formatTime(data.endTime)}
                  </span>
                </div>
              )}
            </div>

            <div className="pt-4 border-t border-zinc-800 flex flex-wrap gap-3">
              <ButtonLink variant="outline" to="/trainer/calendar">
                Back to Schedule
              </ButtonLink>
              {data && !isExpired && (
                <Button
                  variant="outline"
                  onClick={handleInitiateCompletion}
                  disabled={loading}
                  className="text-xs"
                >
                  <RefreshCw className="size-3.5 mr-1.5" />
                  Regenerate Code
                </Button>
              )}
            </div>
          </div>
        </Panel>
      </div>
    </OPage>
  );
}
