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

  // Danh sách gói đã mua thật từ Database (UC-20)
  const [purchasedPackages, setPurchasedPackages] = useState<any[]>([]);
  const [isLoadingPackages, setIsLoadingPackages] = useState<boolean>(false);

  // Tải dữ liệu QR thẻ thành viên từ backend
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
        console.warn("Lỗi tải thông tin mã QR thẻ thành viên:", err);
      } finally {
        setIsLoadingQr(false);
      }
    }

    fetchCheckInQr();
  }, []);

  // Tải danh sách gói tập đã mua thực tế
  useEffect(() => {
    async function fetchPurchased() {
      setIsLoadingPackages(true);
      try {
        const res = await api.get<any>("/api/payments/my-purchased-packages");
        if (res?.data?.packages) {
          setPurchasedPackages(res.data.packages);
        }
      } catch (err) {
        console.warn("Lỗi tải danh sách gói đã mua:", err);
      } finally {
        setIsLoadingPackages(false);
      }
    }

    fetchPurchased();
  }, []);

  // Sinh mã QR dự phòng phía client từ customerCode nếu chưa có ảnh từ server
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

  const formatVND = (amount: number) => {
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
      maximumFractionDigits: 0,
    }).format(amount);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-6 space-y-5">
        <div>
          <h3 className="text-base sm:text-lg font-semibold text-white tracking-tight">
            Thẻ thành viên điện tử
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Dùng mã QR hoặc chip NFC trên thẻ điện tử để check-in tại quầy lễ tân
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-around gap-6 py-4">
          {/* THẺ THÀNH VIÊN ĐIỆN TỬ */}
          <div className="w-full max-w-sm sm:w-84 h-52 rounded-xl bg-gradient-to-br from-zinc-950 via-[#111622] to-emerald-950/30 p-5 relative border border-emerald-500/20 shadow-xl flex flex-col justify-between overflow-hidden group hover:scale-[1.01] transition-transform duration-300">
            <div className="flex justify-between items-start relative z-10">
              <div className="text-left">
                <p className="text-xs font-bold tracking-widest text-emerald-400 uppercase">
                  OMNIGYM
                </p>
                <p className="text-[9px] text-zinc-400 uppercase tracking-wider mt-0.5">
                  Hệ thống phòng tập cao cấp
                </p>
              </div>
              <div className="w-8 h-8 bg-emerald-500/10 rounded-lg flex items-center justify-center border border-emerald-500/20">
                <QrCode className="w-4 h-4 text-emerald-400" />
              </div>
            </div>

            <div className="flex items-center justify-between my-2 relative z-10">
              <div className="space-y-0.5 text-left">
                <p className="text-[9px] text-zinc-400 font-medium uppercase tracking-wider">
                  Mã số thẻ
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
                  NFC Sẵn sàng
                </span>
              </div>
            </div>

            <div className="flex justify-between items-end border-t border-white/[0.08] pt-2.5 relative z-10">
              <div className="text-left">
                <p className="text-[8px] text-zinc-400 uppercase tracking-wider font-medium">
                  Chủ thẻ
                </p>
                <p className="text-xs font-semibold text-white uppercase truncate max-w-[160px]">
                  {checkInQrData?.customer?.fullName || fullName || user?.fullName || "Hội viên"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[8px] text-zinc-400 uppercase tracking-wider font-medium">
                  Ngày hết hạn
                </p>
                <p className="text-[11px] font-medium text-emerald-400 font-mono tabular-nums">
                  {checkInQrData?.activePackage?.endDate || activePackage?.endDate
                    ? new Date(
                        (checkInQrData?.activePackage?.endDate ||
                          activePackage?.endDate) as string
                      ).toLocaleDateString("vi-VN")
                    : "31/12/2026"}
                </p>
              </div>
            </div>
          </div>

          {/* KHỐI QR CODE CHECK-IN THẬT */}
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
                QR Code Check-in
              </p>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Mã QR cố định vào cửa
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* LỊCH SỬ MUA GÓI & GIA HẠN THỰC TẾ */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-xl p-4 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="text-sm font-semibold text-white tracking-wide flex items-center gap-2">
              <Receipt className="w-4 h-4 text-emerald-400" />
              Lịch sử mua gói & dịch vụ
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Danh sách các gói thẻ hội viên và gói huấn luyện viên 1:1 đã mua
            </p>
          </div>

          <Link
            href="/lich-su-giao-dich"
            className="self-start sm:self-auto inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#090d14] hover:bg-white/[0.06] border border-white/[0.08] text-zinc-300 hover:text-white text-xs font-medium transition-colors"
          >
            <span>Tra cứu đầy đủ & Xem hóa đơn</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        <div className="overflow-x-auto w-full border border-white/[0.08] rounded-lg">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-white/[0.08] bg-[#090d14]">
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Mã hóa đơn
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Gói dịch vụ
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Số buổi / Hạn dùng
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Số tiền
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px]">
                  Trạng thái
                </th>
                <th className="p-3 sm:p-3.5 font-medium text-zinc-400 uppercase tracking-wider text-[11px] text-right">
                  Chi tiết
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
                          {isPT ? "Gói PT 1:1" : "Thẻ Hội Viên"}
                          {pkg.trainer ? ` • HLV: ${pkg.trainer.fullName}` : ""}
                        </p>
                      </td>
                      <td className="p-3 sm:p-3.5 text-zinc-300">
                        {isPT ? (
                          <span className="font-medium text-emerald-400 tabular-nums">
                            {pkg.remainingSessions}/{pkg.totalSessions} buổi còn lại
                          </span>
                        ) : (
                          <span className="tabular-nums">Đến {new Date(pkg.endDate).toLocaleDateString("vi-VN")}</span>
                        )}
                      </td>
                      <td className="p-3 sm:p-3.5 text-zinc-200 font-medium tabular-nums">
                        {formatVND(pkg.actualPrice)}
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
                            ? "Đang kích hoạt"
                            : pkg.status === "PENDING"
                            ? "Chờ thanh toán"
                            : "Hết hạn"}
                        </span>
                      </td>
                      <td className="p-3 sm:p-3.5 text-right">
                        <Link
                          href="/lich-su-giao-dich"
                          className="inline-flex items-center gap-1 text-emerald-400 hover:text-emerald-300 font-medium"
                        >
                          <span>Xem</span>
                          <ChevronRight className="w-3 h-3" />
                        </Link>
                      </td>
                    </tr>
                  );
                })
              ) : (
                <tr>
                  <td colSpan={6} className="p-6 text-center text-zinc-400">
                    Chưa có gói tập nào. Hãy khám phá các gói tập hội viên và PT tại{" "}
                    <Link href="/goi-tap" className="text-emerald-400 underline font-medium">
                      Cửa hàng gói tập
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
