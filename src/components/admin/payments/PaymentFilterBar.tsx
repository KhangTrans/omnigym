"use client";

import { Search, Calendar, RotateCcw, CreditCard, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface PaymentFilters {
  search: string;
  paymentMethod: string;
  status: string;
  startDate: string;
  endDate: string;
}

interface PaymentFilterBarProps {
  filters: PaymentFilters;
  onChange: (updated: Partial<PaymentFilters>) => void;
  onReset: () => void;
  onRefresh?: () => void;
  loading?: boolean;
}

export function PaymentFilterBar({
  filters,
  onChange,
  onReset,
}: PaymentFilterBarProps) {
  const hasActiveFilters =
    Boolean(filters.search) ||
    filters.paymentMethod !== "ALL" ||
    filters.status !== "ALL" ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate);

  return (
    <div className="relative z-30 bg-[#0c1424] border border-[#1a2438] rounded-2xl p-4 shadow-xl space-y-3">
      {/* Hàng 1: Tìm kiếm & Các dropdown bộ lọc */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-center">
        {/* Tìm kiếm */}
        <div className="lg:col-span-5 relative">
          <Search
            size={16}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
          />
          <Input
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Tìm theo mã hóa đơn, tên khách hàng hoặc mã hội viên..."
            className="pl-9 bg-[#070b13] border-[#1a2438] text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-emerald-500/50"
          />
        </div>

        {/* Lọc phương thức thanh toán */}
        <div className="lg:col-span-3 relative z-40">
          <Select
            value={filters.paymentMethod}
            onValueChange={(val) => onChange({ paymentMethod: val })}
          >
            <SelectTrigger className="bg-[#070b13] border-[#1a2438] hover:border-zinc-700 text-xs text-zinc-200">
              <div className="flex items-center gap-1.5 truncate">
                <CreditCard size={14} className="text-zinc-400 shrink-0" />
                <SelectValue placeholder="Phương thức thanh toán" />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-[#0c1424] border-[#1a2438] text-xs shadow-2xl">
              <SelectItem value="ALL">Tất cả phương thức</SelectItem>
              <SelectItem value="CASH">Tiền mặt tại quầy (CASH)</SelectItem>
              <SelectItem value="PAYOS">Cổng thanh toán PayOS</SelectItem>
              <SelectItem value="VNPAY">Cổng quét mã VNPay</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Lọc trạng thái */}
        <div className="lg:col-span-4 relative z-40">
          <Select
            value={filters.status}
            onValueChange={(val) => onChange({ status: val })}
          >
            <SelectTrigger className="bg-[#070b13] border-[#1a2438] hover:border-zinc-700 text-xs text-zinc-200">
              <div className="flex items-center gap-1.5 truncate">
                <Activity size={14} className="text-zinc-400 shrink-0" />
                <SelectValue placeholder="Trạng thái giao dịch" />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-[#0c1424] border-[#1a2438] text-xs shadow-2xl">
              <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
              <SelectItem value="PAID">Đã thanh toán thành công</SelectItem>
              <SelectItem value="PENDING">Chờ thanh toán</SelectItem>
              <SelectItem value="REFUNDED">Đã hoàn tiền</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Hàng 2: Khoảng ngày & Thao tác */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#1a2438]/60">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-emerald-400 shrink-0" />
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => onChange({ startDate: e.target.value })}
              className="w-36 h-8 text-xs bg-[#070b13] border-[#1a2438] text-zinc-300 [color-scheme:dark]"
              title="Từ ngày"
            />
            <span className="text-zinc-500">—</span>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => onChange({ endDate: e.target.value })}
              className="w-36 h-8 text-xs bg-[#070b13] border-[#1a2438] text-zinc-300 [color-scheme:dark]"
              title="Đến ngày"
            />
          </div>

          {/* Nút lọc nhanh: Hôm nay */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const today = new Date().toISOString().split("T")[0];
              onChange({ startDate: today, endDate: today });
            }}
            className="h-8 text-xs px-2.5 bg-[#070b13] border-[#1a2438] text-zinc-300 hover:text-white hover:bg-zinc-800"
          >
            Hôm nay
          </Button>

          {/* Nút lọc nhanh: Tuần này */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const now = new Date();
              const day = now.getDay();
              const diffToMonday = (day === 0 ? -6 : 1) - day;
              const monday = new Date(now);
              monday.setDate(now.getDate() + diffToMonday);
              const sunday = new Date(monday);
              sunday.setDate(monday.getDate() + 6);
              const startOfWeek = monday.toISOString().split("T")[0];
              const endOfWeek = sunday.toISOString().split("T")[0];
              onChange({ startDate: startOfWeek, endDate: endOfWeek });
            }}
            className="h-8 text-xs px-2.5 bg-[#070b13] border-[#1a2438] text-zinc-300 hover:text-white hover:bg-zinc-800"
          >
            Tuần này
          </Button>

          {/* Nút lọc nhanh: Tháng này */}
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => {
              const now = new Date();
              const firstDay = new Date(now.getFullYear(), now.getMonth(), 1)
                .toISOString()
                .split("T")[0];
              const lastDay = new Date(now.getFullYear(), now.getMonth() + 1, 0)
                .toISOString()
                .split("T")[0];
              onChange({ startDate: firstDay, endDate: lastDay });
            }}
            className="h-8 text-xs px-2.5 bg-[#070b13] border-[#1a2438] text-zinc-300 hover:text-white hover:bg-zinc-800"
          >
            Tháng này
          </Button>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-8 text-xs text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 gap-1.5"
            >
              <RotateCcw size={13} />
              Đặt lại bộ lọc
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
