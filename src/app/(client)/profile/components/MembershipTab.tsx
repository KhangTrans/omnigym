"use client";

import React, { useState, useEffect } from "react";
import QRCode from "qrcode";
import { QrCode, Download } from "lucide-react";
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

  return (
    <div className="space-y-6">
      <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-4 sm:p-6 space-y-5 shadow-md">
        <div>
          <h3 className="text-base sm:text-lg font-extrabold text-white">
            💳 Thẻ Thành Viên Điện Tử
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Dùng mã QR hoặc chip NFC trên thẻ điện tử để check-in tại quầy lễ tân
          </p>
        </div>

        <div className="flex flex-col md:flex-row items-center justify-around gap-6 py-4">
          {/* THẺ THÀNH VIÊN ĐIỆN TỬ */}
          <div className="w-full max-w-sm sm:w-84 h-52 rounded-2xl bg-gradient-to-br from-zinc-950 via-slate-900 to-[#0c2417] p-5 relative border border-emerald-500/30 shadow-2xl flex flex-col justify-between overflow-hidden group hover:scale-[1.02] transition-transform duration-300">
            <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#22c55e_1px,transparent_1px)] [background-size:12px_12px]" />
            <div className="absolute top-0 -left-full w-full h-full bg-gradient-to-r from-transparent via-white/5 to-transparent skew-x-12 group-hover:left-full transition-all duration-1000 ease-out" />

            <div className="flex justify-between items-start relative z-10">
              <div className="text-left">
                <p className="text-xs font-black tracking-widest text-emerald-400 uppercase">
                  OMNIGYM
                </p>
                <p className="text-[8px] text-zinc-400 uppercase tracking-widest mt-0.5">
                  HỆ THỐNG PHÒNG TẬP CAO CẤP
                </p>
              </div>
              <div className="w-8 h-8 bg-emerald-500/15 rounded-lg flex items-center justify-center border border-emerald-500/30 shadow-sm">
                <QrCode className="w-4 h-4 text-emerald-400" />
              </div>
            </div>

            <div className="flex items-center justify-between my-2 relative z-10">
              <div className="space-y-0.5 text-left">
                <p className="text-[8px] text-zinc-400 font-bold uppercase tracking-widest">
                  Mã số thẻ
                </p>
                <p className="text-sm sm:text-base font-black tracking-wider text-emerald-300 font-mono">
                  {checkInQrData?.customer?.customerCode || user?.customerCode || "CUS-924169"}
                </p>
                {(checkInQrData?.activePackage?.packageName || activePackage?.packageName) && (
                  <p className="text-[10px] text-zinc-300 font-bold truncate max-w-[200px]">
                    {checkInQrData?.activePackage?.packageName || activePackage?.packageName}
                  </p>
                )}
              </div>
              <div className="text-emerald-500 animate-pulse text-xs flex items-center gap-1 shrink-0">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                <span className="text-[7px] font-bold uppercase tracking-widest">
                  NFC Active
                </span>
              </div>
            </div>

            <div className="flex justify-between items-end border-t border-zinc-800/80 pt-2.5 relative z-10">
              <div className="text-left">
                <p className="text-[7px] text-zinc-400 uppercase tracking-widest">
                  Chủ thẻ
                </p>
                <p className="text-xs font-bold text-white uppercase truncate max-w-[160px]">
                  {checkInQrData?.customer?.fullName || fullName || user?.fullName || "Hội viên"}
                </p>
              </div>
              <div className="text-right">
                <p className="text-[7px] text-zinc-400 uppercase tracking-widest">
                  Ngày hết hạn
                </p>
                <p className="text-[10px] sm:text-[11px] font-black text-emerald-400 font-mono">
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
            <div className="w-36 h-36 sm:w-40 sm:h-40 bg-white p-3 rounded-2xl shadow-xl flex items-center justify-center mx-auto border-4 border-zinc-800 relative group">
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
              <p className="text-xs font-bold text-white">
                QR Code Check-in
              </p>
              <p className="text-[10px] text-zinc-400 mt-0.5">
                Mã QR cố định vào cửa
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* LỊCH SỬ MUA GÓI & GIA HẠN */}
      <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-4 sm:p-6 space-y-4 shadow-md overflow-hidden">
        <div>
          <h3 className="text-sm font-extrabold text-white uppercase tracking-wider">
            Lịch Sử Mua Gói & Gia Hạn
          </h3>
          <p className="text-xs text-zinc-400 mt-1">
            Lịch sử thanh toán dịch vụ phòng tập và huấn luyện viên cá nhân
          </p>
        </div>

        <div className="overflow-x-auto w-full border border-zinc-800/80 rounded-xl">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-zinc-800/80 bg-slate-900/30">
                <th className="p-3 sm:p-4 font-bold text-zinc-400 uppercase tracking-wider">
                  Mã đơn hàng
                </th>
                <th className="p-3 sm:p-4 font-bold text-zinc-400 uppercase tracking-wider">
                  Gói dịch vụ
                </th>
                <th className="p-3 sm:p-4 font-bold text-zinc-400 uppercase tracking-wider">
                  Ngày thanh toán
                </th>
                <th className="p-3 sm:p-4 font-bold text-zinc-400 uppercase tracking-wider">
                  Số tiền
                </th>
                <th className="p-3 sm:p-4 font-bold text-zinc-400 uppercase tracking-wider">
                  Trạng thái
                </th>
                <th className="p-3 sm:p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">
                  Tải về
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-850">
              <tr className="hover:bg-slate-900/20 transition-colors">
                <td className="p-3 sm:p-4 font-bold text-emerald-400">
                  #OG-98214
                </td>
                <td className="p-3 sm:p-4 font-semibold text-white">
                  Gói Platinum Hội Viên 1 Năm
                </td>
                <td className="p-3 sm:p-4 text-zinc-350">12/01/2025</td>
                <td className="p-3 sm:p-4 text-zinc-200 font-extrabold">
                  9,600,000 đ
                </td>
                <td className="p-3 sm:p-4">
                  <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-black rounded-md uppercase">
                    Thành công
                  </span>
                </td>
                <td className="p-3 sm:p-4 text-right">
                  <button
                    type="button"
                    onClick={() => onToast("Đang tải hóa đơn PDF...")}
                    className="p-1.5 hover:bg-emerald-500/15 text-zinc-500 hover:text-emerald-400 rounded-lg transition-all"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </td>
              </tr>
              <tr className="hover:bg-slate-900/20 transition-colors">
                <td className="p-3 sm:p-4 font-bold text-emerald-400">
                  #OG-81722
                </td>
                <td className="p-3 sm:p-4 font-semibold text-white">
                  Giáo án PT 1:1 Kèm Riêng (24 Buổi)
                </td>
                <td className="p-3 sm:p-4 text-zinc-350">05/11/2024</td>
                <td className="p-3 sm:p-4 text-zinc-200 font-extrabold">
                  12,000,000 đ
                </td>
                <td className="p-3 sm:p-4">
                  <span className="px-2 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-black rounded-md uppercase">
                    Thành công
                  </span>
                </td>
                <td className="p-3 sm:p-4 text-right">
                  <button
                    type="button"
                    onClick={() => onToast("Đang tải hóa đơn PDF...")}
                    className="p-1.5 hover:bg-emerald-500/15 text-zinc-500 hover:text-emerald-400 rounded-lg transition-all"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
