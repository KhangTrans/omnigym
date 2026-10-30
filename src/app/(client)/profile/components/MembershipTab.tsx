"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import QRCode from "qrcode";
import {
  QrCode,
  Download,
  Receipt,
  ExternalLink,
  ChevronRight,
  CheckCircle2,
  Clock,
  AlertCircle,
  Dumbbell,
  Sparkles,
} from "lucide-react";
import { api } from "@/lib/api-client";
import { formatCurrency } from "@/lib/format";
import { useAuth } from "../../../AuthProvider";
import { ActivePackageInfo } from "../types";

interface MembershipTabProps {
  fullName: string;
  activePackage?: ActivePackageInfo | null;
  onToast: (msg: string) => void;
}

export default function MembershipTab({ fullName, activePackage, onToast }: MembershipTabProps) {
  const { user } = useAuth();
  const [checkInQrData, setCheckInQrData] = useState<any>(null);
  const [qrCodeUrl, setQrCodeUrl] = useState<string>("");
  const [isLoadingQr, setIsLoadingQr] = useState<boolean>(false);

  // Purchased packages list from API (UC-20)
  const [purchasedPackages, setPurchasedPackages] = useState<any[]>([]);
  const [isLoadingPackages, setIsLoadingPackages] = useState<boolean>(false);

  // Load check-in QR code
  useEffect(() => {
    async function fetchCheckInQr() {
      setIsLoadingQr(true);
      try {
        const res = await api.get<any>("/api/check-in/dynamic-qr");
        if (res) {
          setCheckInQrData(res);
          if (res.qrCodeDataUrl) {
            setQrCodeUrl(res.qrCodeDataUrl);
          }
        }
      } catch (err) {
        console.warn("Failed to load membership card QR code:", err);
      } finally {
        setIsLoadingQr(false);
      }
    }

    fetchCheckInQr();
  }, []);

  // Load purchased packages
  useEffect(() => {
    async function fetchPurchased() {
      setIsLoadingPackages(true);
      try {
        const res = await api.get<any>("/api/payments/my-purchased-packages");
        if (res?.data?.packages) {
          setPurchasedPackages(res.data.packages);
        }
      } catch (err) {
        console.warn("Failed to load purchased packages:", err);
      } finally {
        setIsLoadingPackages(false);
      }
    }

    fetchPurchased();
  }, []);

  // Generate fallback QR on client if image is not returned
  useEffect(() => {
    async function generateFallback() {
      const code =
        checkInQrData?.customer?.customerCode ||
        user?.customerCode ||
        (user as any)?.code ||
        "CUS-924169";
      if (code && !qrCodeUrl) {
        try {
          const url = await QRCode.toDataURL(code, {
            width: 320,
            margin: 2,
            color: { dark: "#051329", light: "#FFFFFF" },
          });
          setQrCodeUrl(url);
        } catch {
          // ignore
        }
      }
    }
    generateFallback();
  }, [checkInQrData, user, qrCodeUrl]);

  return (
    <div className="space-y-6">
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight">
            Digital Membership Card
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Scan this QR code or tap your NFC card to check in at the front desk
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-around gap-6 py-4">
          {/* DIGITAL MEMBERSHIP CARD */}
          <div className="w-full max-w-sm sm:w-84 h-52 rounded-xl bg-gradient-to-br from-zinc-950 via-[#111622] to-emerald-950/30 p-5 relative border border-emerald-500/20 shadow-xl flex flex-col justify-between overflow-hidden group hover:scale-[1.01] transition-transform duration-300">
            <div className="flex justify-between items-start relative z-10">
              <div className="text-left">
                <p className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
                  OMNIGYM
                </p>
                <p className="text-[9px] text-zinc-400 uppercase tracking-wider mt-0.5">
                  Premium Fitness Center
                </p>
              </div>
              <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center border border-emerald-500/20">
                <QrCode className="w-4 h-4 text-emerald-400" />
              </div>
            </div>

            <div className="flex items-center justify-between my-2 relative z-10">
              <div className="space-y-0.5 text-left">
                <p className="text-[9px] text-zinc-400 font-medium uppercase tracking-wider">
                  Card Number
                </p>
                <p className="text-sm sm:text-base font-semibold tracking-wider text-emerald-300 font-mono tabular-nums">
                  {checkInQrData?.customer?.customerCode || user?.customerCode || "CUS-924169"}
                </p>
                {(checkInQrData?.activePackage?.packageName || activePackage?.packageName) && (
                  <p className="text-[11px] text-zinc-300 font-medium truncate max-w-[200px]">
                    {checkInQrData?.activePackage?.packageName || activePackage?.packageName}
                  </p>
                )}
              </div>
              <div className="text-emerald-400 text-xs flex items-center gap-1.5 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="text-[8px] font-medium uppercase tracking-wider">
                  NFC Ready
                </span>
              </div>
            </div>

            <div className="flex justify-between items-end border-t border-white/[0.08] pt-2.5 relative z-10">
              <div className="text-left">
                <p className="text-[8px] text-zinc-400 uppercase tracking-wider font-medium">
                  Cardholder
                </p>
                <p className="text-xs font-semibold text-white uppercase truncate max-w-[160px]">
                  {checkInQrData?.customer?.fullName || fullName || user?.fullName || "Member"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[8px] text-zinc-400 uppercase tracking-wider font-medium">
                  Expiration Date
                </p>
                <p className="text-[11px] font-medium text-emerald-400 font-mono tabular-nums">
                  {checkInQrData?.activePackage?.endDate || activePackage?.endDate
                    ? new Date(
                        (checkInQrData?.activePackage?.endDate ||
                          activePackage?.endDate) as string
                      ).toLocaleDateString("en-US")
                    : "12/31/2026"}
                </p>
              </div>
            </div>
          </div>

          {/* REAL CHECK-IN QR BLOCK */}
          <div className="text-center space-y-3">
            <div className="w-36 h-36 sm:w-40 sm:h-40 bg-white p-3 rounded-xl shadow-lg flex items-center justify-center mx-auto border border-white/10 relative group">
              {qrCodeUrl ? (
                <img
                  src={qrCodeUrl}
                  alt="Check-in QR Code"
                  className="w-full h-full object-contain rounded-lg select-none pointer-events-none"
                />
              ) : isLoadingQr ? (
                <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              ) : (
                <QrCode className="w-16 h-16 text-zinc-400" />
              )}
            </div>
            <div>
              <p className="text-xs font-medium text-white">
                Check-in QR Code
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Fixed QR code for gym entry
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* PURCHASE HISTORY */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-400" />
              Package & Service Purchase History
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              History of purchased membership passes and 1:1 personal training packages
            </p>
          </div>

          <Link
            href="/lich-su-giao-dich"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white text-xs font-medium transition-colors"
          >
            <span>View Full History & Invoices</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto w-full border border-white/[0.08] rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#090d14]">
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Invoice Code
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Package / Service
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Sessions / Validity
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Amount
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Status
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px] text-right">
                  Details
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {purchasedPackages.length > 0 ? (
                purchasedPackages.slice(0, 5).map((pkg) => {
                  const isPT = pkg.packageType === "PT";
                  const invoice = pkg.latestInvoice;
                  const isPaid = invoice?.paymentStatus === "PAID";

                  return (
                    <tr key={pkg.id} className="hover:bg-white/[0.02] transition-colors">
                      <td className="p-3 sm:p-3.5 font-mono font-medium text-emerald-400 tabular-nums">
                        {invoice?.invoiceCode || `#INV-${pkg.id.slice(0, 8)}`}
                      </td>
                      <td className="p-3 sm:p-3.5">
                        <p className="font-medium text-white">{pkg.packageName}</p>
                        <p className="text-[11px] text-zinc-400">
                          {isPT ? "1:1 PT Package" : "Membership Card"}
                          {pkg.trainer ? ` • Trainer: ${pkg.trainer.fullName}` : ""}
                        </p>
                      </td>
                      <td className="p-3 sm:p-3.5 text-zinc-300">
                        {isPT ? (
                          <span className="font-medium text-emerald-400 tabular-nums">
                            {pkg.remainingSessions}/{pkg.totalSessions} sessions left
                          </span>
                        ) : (
                          <span className="tabular-nums">Until {new Date(pkg.endDate).toLocaleDateString("en-US")}</span>
                        )}
                      </td>
                      <td className="p-3 sm:p-3.5 text-zinc-200 font-medium tabular-nums">
                        {formatCurrency(pkg.actualPrice)}
                      </td>
                      <td className="p-3 sm:p-3.5">
                        <span
                          className={`px-2 py-0.5 text-[10px] font-medium rounded-full border ${
                            pkg.status === "ACTIVE"
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              : pkg.status === "PENDING"
                              ? "bg-amber-500/10 border-amber-500/20 text-amber-400"
                              : "bg-white/[0.04] border-white/[0.08] text-zinc-400"
                          }`}
                        >
                          {pkg.status === "ACTIVE"
                            ? "Active"
                            : pkg.status === "PENDING"
                            ? "Pending Payment"
                            : "Expired"}
                        </span>
                      </td>
                      <td className="p-3 sm:p-3.5 text-right">
                        <Link
                          href="/profile?tab=transactions"
                          className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium"
                        >
                          <span>View</span>
                          <ChevronRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-zinc-400">
                    No purchased packages found. Explore our memberships and PT packages at{" "}
                    <Link href="/goi-tap" className="text-emerald-400 underline font-medium">
                      Package Store
                    </Link>
                    .
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
