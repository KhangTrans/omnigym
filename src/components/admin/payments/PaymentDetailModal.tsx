"use client";

import React, { useEffect, useState, useCallback } from "react";
import {
  X,
  Receipt,
  User,
  Phone,
  Mail,
  Calendar,
  CreditCard,
  Banknote,
  QrCode,
  Dumbbell,
  Clock,
  AlertCircle,
  RefreshCw,
  Award,
} from "lucide-react";
import { api, ApiError } from "@/lib/api-client";
import { Button } from "@/components/ui/button";

export interface PaymentDetailData {
  payId: string;
  invoiceCode: string;
  amount: number;
  paymentMethod: string;
  status: string;
  transactionRef: string | null;
  paymentTime: string;
  refundReason?: string | null;

  customerId: string;
  fullName: string;
  customerCode: string;
  phone: string | null;
  email: string | null;

  packageId: string;
  packageName: string;
  packageType: string;
  durationDays: number;
  totalSessions: number;
  startDate: string;
  endDate: string;
  actualPrice: number;

  trainerId?: string | null;
  trainerName?: string | null;
  trainerPhone?: string | null;
}

interface PaymentDetailModalProps {
  transactionId: string | null;
  isOpen: boolean;
  onClose: () => void;
}

export function PaymentDetailModal({
  transactionId,
  isOpen,
  onClose,
}: PaymentDetailModalProps) {
  const [data, setData] = useState<PaymentDetailData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const fetchDetail = useCallback(async (id: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await api.get<PaymentDetailData>(
        `/api/payments/transactions/${encodeURIComponent(id)}`
      );
      setData(res);
    } catch (err: unknown) {
      console.error("Lỗi khi tải chi tiết hóa đơn thanh toán:", err);
      setError(
        err instanceof ApiError
          ? err.message
          : "Không thể kết nối đến máy chủ hoặc hóa đơn không tồn tại."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isOpen && transactionId) {
      fetchDetail(transactionId);
    } else if (!isOpen) {
      setData(null);
      setError(null);
      setLoading(false);
    }
  }, [isOpen, transactionId, fetchDetail]);

  // Khóa cuộn trang nền khi mở modal
  useEffect(() => {
    if (!isOpen) return;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
    };
  }, [isOpen]);

  // Đóng modal khi nhấn phím ESC
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  // Định dạng tiền tệ VNĐ
  const formatCurrency = (amount?: number) => {
    if (amount === undefined || amount === null) return "0 ₫";
    return new Intl.NumberFormat("vi-VN", {
      style: "currency",
      currency: "VND",
    }).format(amount);
  };

  // Định dạng ngày giờ chuẩn Việt Nam (DD/MM/YYYY HH:mm)
  const formatDateTime = (dateStr?: string) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return String(dateStr);
      return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      }).format(d);
    } catch {
      return String(dateStr);
    }
  };

  // Định dạng ngày (DD/MM/YYYY)
  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    try {
      const d = new Date(dateStr);
      if (isNaN(d.getTime())) return String(dateStr);
      return new Intl.DateTimeFormat("vi-VN", {
        day: "2-digit",
        month: "2-digit",
        year: "numeric",
      }).format(d);
    } catch {
      return String(dateStr);
    }
  };

  // Badge trạng thái thanh toán
  const renderStatusBadge = (status?: string) => {
    switch (status?.toUpperCase()) {
      case "PAID":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 shadow-sm">
            <span className="size-2 rounded-full bg-emerald-400" />
            Đã thanh toán
          </span>
        );
      case "PENDING":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/10 text-amber-400 border border-amber-500/30 shadow-sm">
            <span className="size-2 rounded-full bg-amber-400 animate-pulse" />
            Chờ thanh toán
          </span>
        );
      case "REFUNDED":
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-rose-500/10 text-rose-400 border border-rose-500/30 shadow-sm">
            <span className="size-2 rounded-full bg-rose-400" />
            Đã hoàn tiền
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-zinc-800 text-zinc-400 border border-zinc-700">
            {status || "Không xác định"}
          </span>
        );
    }
  };

  // Badge phương thức thanh toán
  const renderPaymentMethod = (method?: string) => {
    switch (method?.toUpperCase()) {
      case "CASH":
        return (
          <span className="inline-flex items-center gap-1.5 text-amber-400 font-medium">
            <Banknote size={15} />
            Tiền mặt tại quầy
          </span>
        );
      case "PAYOS":
        return (
          <span className="inline-flex items-center gap-1.5 text-cyan-400 font-medium">
            <CreditCard size={15} />
            Cổng thanh toán PayOS
          </span>
        );
      case "VNPAY":
        return (
          <span className="inline-flex items-center gap-1.5 text-blue-400 font-medium">
            <QrCode size={15} />
            Cổng quét mã VNPay
          </span>
        );
      default:
        return <span className="text-zinc-300">{method || "Khác"}</span>;
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="modal-invoice-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/80 backdrop-blur-sm animate-fade-in overflow-y-auto overscroll-contain"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        className="bg-[#111622] border border-white/[0.08] rounded-xl w-full max-w-2xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto text-left text-zinc-100 duration-200 animate-in fade-in-0 zoom-in-95 overscroll-contain"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header Modal */}
        <div className="p-5 md:p-6 border-b border-white/[0.08] flex items-start justify-between bg-[#111622]">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                <Receipt className="w-5 h-5" />
              </span>
              <div>
                <h3
                  id="modal-invoice-title"
                  className="text-lg md:text-xl font-bold text-white tracking-tight flex items-center gap-2 flex-wrap"
                >
                  <span>Chi tiết hóa đơn giao dịch</span>
                  {data?.invoiceCode && (
                    <span className="font-mono text-emerald-400 bg-emerald-950/40 border border-emerald-800/50 px-2.5 py-0.5 rounded text-sm font-semibold tabular-nums">
                      {data.invoiceCode}
                    </span>
                  )}
                </h3>
              </div>
            </div>
            {data?.paymentTime && (
              <p className="text-xs text-zinc-400 flex items-center gap-1.5 pl-11">
                <Clock size={13} className="text-zinc-500" />
                Thời điểm ghi nhận:{" "}
                <span className="text-zinc-300 font-medium tabular-nums">
                  {formatDateTime(data.paymentTime)}
                </span>
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors shrink-0"
            title="Đóng modal"
            aria-label="Đóng"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-5 md:p-6 space-y-5 overflow-y-auto flex-1 custom-scrollbar overscroll-contain">
          {/* Trạng thái Loading */}
          {loading && (
            <div className="space-y-4 py-8">
              <div className="flex flex-col items-center justify-center gap-3 text-zinc-400">
                <RefreshCw size={28} className="animate-spin text-emerald-400" />
                <p className="text-sm">Đang tải thông tin chi tiết hóa đơn...</p>
              </div>
              <div className="space-y-3 pt-4">
                <div className="h-20 bg-white/[0.05] rounded-xl animate-pulse" />
                <div className="h-28 bg-white/[0.05] rounded-xl animate-pulse" />
                <div className="h-28 bg-white/[0.05] rounded-xl animate-pulse" />
              </div>
            </div>
          )}

          {/* Trạng thái Lỗi / Không tìm thấy */}
          {!loading && error && (
            <div className="py-8 space-y-4 text-center">
              <div className="inline-flex p-3 rounded-full bg-rose-500/10 text-rose-400 border border-rose-500/20 mb-1">
                <AlertCircle className="w-8 h-8" />
              </div>
              <div className="space-y-1">
                <h4 className="text-base font-semibold text-white">
                  Không thể truy xuất thông tin hóa đơn
                </h4>
                <p className="text-sm text-zinc-400 max-w-md mx-auto">{error}</p>
              </div>
              <div className="flex items-center justify-center gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => transactionId && fetchDetail(transactionId)}
                  className="bg-[#090d14] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.06]"
                >
                  <RefreshCw size={14} className="mr-1.5" />
                  Thử lại
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={onClose}
                  className="bg-white/[0.08] text-white hover:bg-white/[0.12]"
                >
                  Đóng
                </Button>
              </div>
            </div>
          )}

          {/* Dữ liệu hóa đơn chi tiết */}
          {!loading && !error && data && (
            <>
              {/* KHỐI 1: TÀI CHÍNH & THANH TOÁN (Prominent Card) */}
              <div className="rounded-xl border border-white/[0.08] bg-[#090d14] p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-white/[0.08]">
                  <div className="space-y-0.5">
                    <span className="text-xs uppercase font-medium tracking-wider text-zinc-400">
                      Tổng số tiền thanh toán
                    </span>
                    <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 tracking-tight tabular-nums">
                      {formatCurrency(data.amount)}
                    </div>
                  </div>
                  <div>{renderStatusBadge(data.status)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="space-y-1 p-2.5 rounded-lg bg-[#111622] border border-white/[0.06]">
                    <span className="text-zinc-400 block font-medium">
                      Phương thức thanh toán
                    </span>
                    <div>{renderPaymentMethod(data.paymentMethod)}</div>
                  </div>

                  <div className="space-y-1 p-2.5 rounded-lg bg-[#111622] border border-white/[0.06]">
                    <span className="text-zinc-400 block font-medium">
                      Mã giao dịch tham chiếu
                    </span>
                    <span className="font-mono text-zinc-200 block truncate font-medium tabular-nums">
                      {data.transactionRef || "Không có (Giao dịch tại quầy)"}
                    </span>
                  </div>
                </div>

                {data.refundReason && (
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-start gap-2">
                    <AlertCircle size={15} className="text-rose-400 shrink-0 mt-0.5" />
                    <div>
                      <span className="font-semibold block">Lý do hoàn tiền:</span>
                      <span>{data.refundReason}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* KHỐI 2: THÔNG TIN KHÁCH HÀNG */}
              <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#090d14] p-4 sm:p-5">
                <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <User className="w-4 h-4 text-emerald-400" />
                  Thông tin khách hàng
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Họ và tên</label>
                    <div className="text-sm font-semibold text-white">
                      {data.fullName}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Mã khách hàng / hội viên</label>
                    <div className="font-mono text-sm text-emerald-400 font-medium tabular-nums">
                      {data.customerCode}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Số điện thoại liên hệ</label>
                    <div className="text-sm text-zinc-200 flex items-center gap-1.5 tabular-nums">
                      <Phone size={13} className="text-zinc-500" />
                      <span>{data.phone || "Chưa cập nhật"}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Email liên hệ</label>
                    <div className="text-sm text-zinc-200 flex items-center gap-1.5">
                      <Mail size={13} className="text-zinc-500" />
                      <span className="truncate">{data.email || "Chưa cập nhật"}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* KHỐI 3: THÔNG TIN GÓI DỊCH VỤ & HỢP ĐỒNG */}
              <div className="space-y-3 rounded-xl border border-white/[0.08] bg-[#090d14] p-4 sm:p-5">
                <h4 className="text-xs font-semibold text-zinc-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Dumbbell className="w-4 h-4 text-emerald-400" />
                  Dịch vụ & Gói tập đã mua
                </h4>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                  <div className="sm:col-span-2 space-y-1">
                    <label className="text-xs text-zinc-400">Tên gói dịch vụ</label>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-sm font-semibold text-white">
                        {data.packageName}
                      </span>
                      <span
                        className={`inline-block px-2 py-0.5 text-[10px] rounded font-medium ${
                          data.packageType === "PT"
                            ? "bg-purple-500/10 text-purple-400 border border-purple-500/20"
                            : "bg-blue-500/10 text-blue-400 border border-blue-500/20"
                        }`}
                      >
                        {data.packageType === "PT"
                          ? "Huấn luyện viên cá nhân (PT 1-1)"
                          : "Thẻ hội viên phòng tập"}
                      </span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Thời hạn gói</label>
                    <div className="text-sm font-medium text-zinc-200 flex items-center gap-1.5 tabular-nums">
                      <Clock size={13} className="text-zinc-500" />
                      <span>{data.durationDays} ngày</span>
                    </div>
                  </div>

                  {data.packageType === "PT" && (
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Tổng số buổi tập kèm</label>
                      <div className="text-sm font-medium text-purple-300 flex items-center gap-1.5 tabular-nums">
                        <Award size={13} className="text-purple-400" />
                        <span>{data.totalSessions} buổi tập</span>
                      </div>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Ngày bắt đầu</label>
                    <div className="text-sm text-zinc-200 flex items-center gap-1.5 tabular-nums">
                      <Calendar size={13} className="text-zinc-500" />
                      <span>{formatDate(data.startDate)}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Ngày kết thúc / Hết hạn</label>
                    <div className="text-sm text-zinc-200 flex items-center gap-1.5 tabular-nums">
                      <Calendar size={13} className="text-zinc-500" />
                      <span>{formatDate(data.endDate)}</span>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs text-zinc-400">Giá áp dụng thực tế</label>
                    <div className="text-sm font-semibold text-zinc-200 tabular-nums">
                      {formatCurrency(data.actualPrice)}
                    </div>
                  </div>
                </div>
              </div>

              {/* KHỐI 4: HUẤN LUYỆN VIÊN PHỤ TRÁCH (NẾU CÓ) */}
              {data.trainerName && (
                <div className="space-y-3 rounded-xl border border-purple-500/20 bg-[#090d14] p-4 sm:p-5">
                  <h4 className="text-xs font-semibold text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
                    <Award className="w-4 h-4 text-purple-400" />
                    Huấn luyện viên phụ trách
                  </h4>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Họ và tên HLV</label>
                      <div className="text-sm font-semibold text-white">
                        {data.trainerName}
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="text-xs text-zinc-400">Số điện thoại liên hệ</label>
                      <div className="text-sm text-zinc-200 flex items-center gap-1.5 tabular-nums">
                        <Phone size={13} className="text-zinc-500" />
                        <span>{data.trainerPhone || "Chưa cập nhật"}</span>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer Modal */}
        <div className="p-4 md:p-5 border-t border-white/[0.08] flex items-center justify-end gap-2.5 bg-[#111622]">
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onClose}
            className="h-9 px-4 bg-[#090d14] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.06]"
          >
            Đóng
          </Button>
        </div>
      </div>
    </div>
  );
}
export default PaymentDetailModal;
