"use client";

import React, { useState, useEffect } from "react";
import {
  QrCode,
  History,
  ShieldCheck,
  CheckCircle2,
  Smartphone,
  RefreshCw,
} from "lucide-react";
import CheckInQrCard from "@/components/customer/CheckInQrCard";
import { authFetch, useAuth } from "@/app/AuthProvider";

interface CheckInLog {
  chkId: string;
  checkInTime: string;
  checkOutTime: string | null;
  method: string;
  status: string;
  staffName: string | null;
}

export default function CheckInPage() {
  const { isSignedIn } = useAuth();
  const [activeTab, setActiveTab] = useState<"qr" | "history" | "rules">("qr");
  const [historyLogs, setHistoryLogs] = useState<CheckInLog[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const rawBackendUrl = (
    process.env.NEXT_PUBLIC_BACKEND_URL || "http://localhost:5000"
  ).replace(/\/+$/, "");
  const backendApiUrl = rawBackendUrl.endsWith("/api")
    ? rawBackendUrl
    : `${rawBackendUrl}/api`;

  // Lấy lịch sử check-in
  const fetchHistory = async () => {
    if (!isSignedIn) return;
    setLoadingHistory(true);
    try {
      let res: Response | null = null;
      try {
        res = await authFetch("/api/check-in/history?limit=30");
      } catch {
        res = await authFetch(`${backendApiUrl}/check-in/history?limit=30`);
      }
      if (res && res.ok) {
        const data = await res.json();
        setHistoryLogs(data);
      }
    } catch (err) {
      console.error("Lỗi lấy lịch sử check-in:", err);
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (activeTab === "history") {
      fetchHistory();
    }
  }, [activeTab]);

  return (
    <div className="max-w-4xl mx-auto space-y-5 sm:space-y-6 animate-fade-in text-zinc-300 w-full">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4 border-b border-[#17223b] pb-4 sm:pb-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              Hội Viên OmniGym
            </span>
            <span className="text-zinc-500 text-xs font-semibold">•</span>
            <span className="text-xs text-zinc-400 font-medium">
              Kiểm Soát Ra Vào
            </span>
          </div>
          <h1 className="text-xl sm:text-2xl font-black text-white tracking-tight mt-1">
            Check-in Vào Phòng Tập
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5 line-clamp-2">
            Xuất trình mã QR thành viên tại cổng quét tự động hoặc quầy lễ tân để vào phòng tập.
          </p>
        </div>

        {/* Tab Navigation Buttons - Responsive co giãn theo màn hình */}
        <div className="flex items-center bg-[#0a101f] p-1 rounded-xl border border-[#1b2742] w-full sm:w-auto justify-between sm:justify-start gap-1">
          <button
            onClick={() => setActiveTab("qr")}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex-1 sm:flex-initial ${
              activeTab === "qr"
                ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <QrCode className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Mã QR Vào Cửa</span>
            <span className="sm:hidden text-[11px]">Mã QR</span>
          </button>

          <button
            onClick={() => setActiveTab("history")}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex-1 sm:flex-initial ${
              activeTab === "history"
                ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <History className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Lịch Sử Ra Vào</span>
            <span className="sm:hidden text-[11px]">Lịch Sử</span>
          </button>

          <button
            onClick={() => setActiveTab("rules")}
            className={`flex items-center justify-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-lg text-xs font-bold transition-all cursor-pointer flex-1 sm:flex-initial ${
              activeTab === "rules"
                ? "bg-emerald-500 text-zinc-950 shadow-md shadow-emerald-500/20"
                : "text-zinc-400 hover:text-white"
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
            <span className="hidden sm:inline">Nội Quy Vào Cửa</span>
            <span className="sm:hidden text-[11px]">Nội Quy</span>
          </button>
        </div>
      </div>

      {/* TAB 1: MÃ QR CHECK-IN */}
      {activeTab === "qr" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5 sm:gap-6 items-start">
          {/* Cột Trái: Thẻ mã QR */}
          <div className="lg:col-span-2 w-full">
            <CheckInQrCard onOpenHistory={() => setActiveTab("history")} />
          </div>

          {/* Cột Phải: Hướng dẫn nhanh & Lưu ý an toàn */}
          <div className="space-y-4 w-full">
            <div className="p-4 sm:p-5 rounded-2xl bg-[#0a101f] border border-[#17223b] space-y-3">
              <h3 className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-2">
                <Smartphone className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>Quy trình vào cửa</span>
              </h3>

              <div className="space-y-2.5 text-xs text-zinc-400">
                <div className="flex gap-2.5 items-start">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    1
                  </span>
                  <p>Mở ứng dụng OmniGym và chọn mục Mã Check-in.</p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    2
                  </span>
                  <p>
                    Hướng màn hình có mã QR trước mắt đọc cổng turnstile hoặc đưa cho
                    nhân viên lễ tân quét.
                  </p>
                </div>
                <div className="flex gap-2.5 items-start">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                    3
                  </span>
                  <p>
                    Cổng tự động mở khóa kèm đèn xanh báo hiệu xác thực thành
                    công.
                  </p>
                </div>
              </div>
            </div>

            {/* Thẻ Lưu ý an toàn */}
            <div className="p-4 sm:p-5 rounded-2xl bg-[#0e172a]/60 border border-emerald-500/20 space-y-2.5">
              <div className="flex items-center gap-2 text-emerald-400 text-xs font-bold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Lưu ý an toàn hội viên</span>
              </div>
              <ul className="text-[11px] text-zinc-400 space-y-2 list-disc list-inside">
                <li>
                  Mã QR thành viên gắn liền với gói tập đã mua. Vui lòng không chia sẻ cho người khác.
                </li>
                <li>
                  Sau mỗi lượt check-in, hệ thống áp dụng thời gian giãn cách 5 phút giữa 2 lần quét để đảm bảo an ninh phòng tập.
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: LỊCH SỬ CHECK-IN */}
      {activeTab === "history" && (
        <div className="p-4 sm:p-6 rounded-2xl bg-[#0a101f] border border-[#17223b] space-y-4">
          <div className="flex items-center justify-between border-b border-[#17223b] pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <History className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Nhật Ký Check-in Gần Đây</span>
            </h3>
            <button
              onClick={fetchHistory}
              disabled={loadingHistory}
              className="text-xs text-zinc-400 hover:text-emerald-400 flex items-center gap-1 transition cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 ${loadingHistory ? "animate-spin" : ""}`}
              />
              <span>Cập nhật</span>
            </button>
          </div>

          {loadingHistory ? (
            <div className="py-12 flex flex-col items-center justify-center gap-2 text-zinc-400">
              <div className="w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-xs">Đang tải lịch sử...</p>
            </div>
          ) : historyLogs.length === 0 ? (
            <div className="py-12 text-center text-zinc-500 space-y-2">
              <History className="w-10 h-10 mx-auto opacity-30" />
              <p className="text-xs font-medium">Chưa có lượt check-in nào được ghi nhận.</p>
              <button
                onClick={() => setActiveTab("qr")}
                className="text-xs text-emerald-400 hover:underline font-bold"
              >
                Mở mã QR để check-in ngay
              </button>
            </div>
          ) : (
            <div className="divide-y divide-[#17223b]/60">
              {historyLogs.map((log) => {
                const inDate = new Date(log.checkInTime);
                const formattedTime = inDate.toLocaleTimeString("vi-VN", {
                  hour: "2-digit",
                  minute: "2-digit",
                  second: "2-digit",
                });
                const formattedDate = inDate.toLocaleDateString("vi-VN", {
                  day: "2-digit",
                  month: "2-digit",
                  year: "numeric",
                });

                return (
                  <div
                    key={log.chkId}
                    className="py-3 flex sm:py-3.5 items-center justify-between hover:bg-[#0e1629]/40 px-2 rounded-xl transition-colors gap-2"
                  >
                    <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 flex-1">
                      <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 sm:gap-2">
                          <p className="text-xs font-bold text-white truncate">
                            Check-in Thành Công
                          </p>
                          <span className="px-1.5 py-0.2 rounded text-[9px] font-black uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 shrink-0">
                            {log.method}
                          </span>
                        </div>
                        <p className="text-[10px] text-zinc-400 mt-0.5 truncate">
                          {log.staffName
                            ? `Tiếp nhận: ${log.staffName}`
                            : "Cổng tự động Turnstile"}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-xs font-mono font-bold text-emerald-400">
                        {formattedTime}
                      </p>
                      <p className="text-[10px] text-zinc-500">{formattedDate}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: NỘI QUY VÀO CỬA */}
      {activeTab === "rules" && (
        <div className="p-4 sm:p-6 rounded-2xl bg-[#0a101f] border border-[#17223b] space-y-5">
          <div className="border-b border-[#17223b] pb-3">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Nội Quy Ra Vào Phòng Tập</span>
            </h3>
            <p className="text-xs text-zinc-400 mt-1">
              Thông tin hướng dẫn và quy định vào cửa dành cho hội viên OmniGym.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
            {/* Thẻ 1: Mã hội viên */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-[#0e1629] border border-emerald-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
                  Mã Hội Viên
                </span>
                <span className="text-[10px] text-zinc-400 font-semibold">
                  Mã QR Vào Cửa
                </span>
              </div>
              <h4 className="text-xs font-bold text-white">
                Mã cố định theo gói thành viên
              </h4>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Mã QR vào cửa gắn liền với gói tập của hội viên, giúp thực hiện thủ tục vào phòng tập nhanh chóng và bảo mật.
              </p>
            </div>

            {/* Thẻ 2: Giãn cách */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-[#0e1629] border border-amber-500/30 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-500/20 text-amber-400 border border-amber-500/40">
                  Giãn Cách
                </span>
                <span className="text-[10px] text-zinc-400 font-semibold">
                  Thời Gian Chờ 5 Phút
                </span>
              </div>
              <h4 className="text-xs font-bold text-white">
                Khoảng cách giữa hai lần check-in
              </h4>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Hai lần quét mã liên tiếp của cùng một tài khoản tại phòng gym phải cách nhau tối thiểu 5 phút để đảm bảo an ninh phòng tập.
              </p>
            </div>

            {/* Thẻ 3: Điều kiện gói tập */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-[#0e1629] border border-zinc-700/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-zinc-800 text-zinc-300 border border-zinc-700">
                  Gói Tập
                </span>
                <span className="text-[10px] text-zinc-400 font-semibold">
                  Hiệu Lực Thẻ
                </span>
              </div>
              <h4 className="text-xs font-bold text-white">
                Điều kiện mở cổng vào tập
              </h4>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Cổng kiểm soát ra vào chỉ mở khi hội viên sở hữu gói tập còn hạn và đúng khung giờ được phép tập theo quyền lợi thẻ.
              </p>
            </div>

            {/* Thẻ 4: Tủ đồ cá nhân */}
            <div className="p-3.5 sm:p-4 rounded-xl bg-[#0e1629] border border-zinc-700/50 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2 py-0.5 rounded text-[10px] font-black bg-zinc-800 text-zinc-300 border border-zinc-700">
                  Tủ Đồ
                </span>
                <span className="text-[10px] text-zinc-400 font-semibold">
                  Locker Thông Minh
                </span>
              </div>
              <h4 className="text-xs font-bold text-white">
                Tự động cấp phát và giải phóng
              </h4>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Tủ đồ thông minh được gán trực tiếp theo phiên check-in của hội viên và tự động giải phóng khi hội viên check-out ra về.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
