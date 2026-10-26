"use client";

import { Search, Calendar, RotateCcw, Activity } from "lucide-react";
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
  paymentMethod?: string;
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
    filters.status !== "ALL" ||
    Boolean(filters.startDate) ||
    Boolean(filters.endDate);

  return (
    <div className="relative z-30 bg-[#111622] border border-white/[0.07] rounded-xl p-3.5 shadow-xs space-y-3">
      {/* Hàng 1: Tìm kiếm & Lọc trạng thái */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-center">
        {/* Tìm kiếm */}
        <div className="md:col-span-8 relative">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
          />
          <Input
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Tìm theo mã hóa đơn, tên khách hàng hoặc mã hội viên..."
            className="pl-9 bg-[#090d14] border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-white/25 rounded-lg"
          />
        </div>

        {/* Lọc trạng thái */}
        <div className="md:col-span-4 relative z-40">
          <Select
            value={filters.status}
            onValueChange={(val) => onChange({ status: val })}
          >
            <SelectTrigger className="bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
              <div className="flex items-center gap-1.5 truncate">
                <Activity size={14} className="text-zinc-400 shrink-0" />
                <SelectValue placeholder="Trạng thái giao dịch" />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-[#111622] border-white/[0.08] text-xs shadow-xl">
              <SelectItem value="ALL">Tất cả trạng thái</SelectItem>
              <SelectItem value="PAID">Đã thanh toán thành công</SelectItem>
              <SelectItem value="PENDING">Chờ thanh toán</SelectItem>
              <SelectItem value="REFUNDED">Đã hoàn tiền</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* Hàng 2: Khoảng ngày & Thao tác */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-white/[0.07]">
        <div className="flex flex-wrap items-center gap-2 text-xs">
          <div className="flex items-center gap-1.5">
            <Calendar size={14} className="text-zinc-400 shrink-0" />
            <Input
              type="date"
              value={filters.startDate}
              onChange={(e) => onChange({ startDate: e.target.value })}
              className="w-32 sm:w-36 h-8 text-xs bg-[#090d14] border-white/[0.08] text-zinc-300 [color-scheme:dark] rounded-lg"
              title="Từ ngày"
            />
            <span className="text-zinc-500">—</span>
            <Input
              type="date"
              value={filters.endDate}
              onChange={(e) => onChange({ endDate: e.target.value })}
              className="w-32 sm:w-36 h-8 text-xs bg-[#090d14] border-white/[0.08] text-zinc-300 [color-scheme:dark] rounded-lg"
              title="Đến ngày"
            />
          </div>

          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-0.5">
            {/* Nút lọc nhanh: Hôm nay */}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                const today = new Date().toISOString().split("T")[0];
                onChange({ startDate: today, endDate: today });
              }}
              className="h-8 text-xs px-2.5 bg-[#090d14] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.05] shrink-0 cursor-pointer rounded-lg"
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
              className="h-8 text-xs px-2.5 bg-[#090d14] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.05] shrink-0 cursor-pointer rounded-lg"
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
              className="h-8 text-xs px-2.5 bg-[#090d14] border-white/[0.08] text-zinc-300 hover:text-white hover:bg-white/[0.05] shrink-0 cursor-pointer rounded-lg"
            >
              Tháng này
            </Button>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="flex items-center gap-2 shrink-0">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={onReset}
              className="h-8 text-xs text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 gap-1.5 cursor-pointer"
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
