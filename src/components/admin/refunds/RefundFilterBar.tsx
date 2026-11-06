"use client";

import { Search, RotateCcw, Activity } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { RefundFilters, RefundStatus } from "./types";

interface RefundFilterBarProps {
  filters: RefundFilters;
  onChange: (updated: Partial<RefundFilters>) => void;
  onReset: () => void;
  loading?: boolean;
}

export function RefundFilterBar({
  filters,
  onChange,
  onReset,
  loading,
}: RefundFilterBarProps) {
  const hasActiveFilters = Boolean(filters.search) || filters.status !== "ALL";

  return (
    <div className="relative z-30 bg-[#111622] border border-white/[0.07] rounded-xl p-3.5 shadow-xs">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        {/* Tìm kiếm */}
        <div className="relative flex-1">
          <Search
            size={14}
            className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-zinc-500"
          />
          <Input
            value={filters.search}
            onChange={(e) => onChange({ search: e.target.value })}
            placeholder="Search by refund code (RF-), customer name, or phone number..."
            className="h-9 pl-9 bg-[#090d14] border-white/[0.08] text-xs text-zinc-200 placeholder:text-zinc-500 focus:border-white/25 rounded-lg"
          />
        </div>

        {/* Lọc trạng thái */}
        <div className="w-full sm:w-56 shrink-0">
          <Select
            value={filters.status}
            onValueChange={(val) => onChange({ status: val as RefundStatus | "ALL" })}
          >
            <SelectTrigger className="h-9 bg-[#090d14] border-white/[0.08] hover:border-white/20 text-xs text-zinc-200 rounded-lg">
              <div className="flex items-center gap-1.5 truncate">
                <Activity size={13} className="text-zinc-400 shrink-0" />
                <SelectValue placeholder="All Statuses" />
              </div>
            </SelectTrigger>
            <SelectContent className="bg-[#111622] border-white/[0.08] text-zinc-200 text-xs shadow-xl">
              <SelectItem value="ALL">All Statuses</SelectItem>
              <SelectItem value="PENDING">Pending Review (Chờ duyệt)</SelectItem>
              <SelectItem value="APPROVED">Pre-Approved (Đã sơ duyệt)</SelectItem>
              <SelectItem value="PROCESSED">Disbursed (Đã giải ngân)</SelectItem>
              <SelectItem value="REJECTED">Declined (Bị từ chối)</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Nút reset */}
        {hasActiveFilters && (
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={onReset}
            disabled={loading}
            className="h-9 px-3 text-xs gap-1.5 bg-white/[0.04] border-white/[0.08] hover:bg-white/[0.08] text-zinc-400 hover:text-white rounded-lg transition-colors cursor-pointer shrink-0"
          >
            <RotateCcw size={13} />
            <span>Reset</span>
          </Button>
        )}
      </div>
    </div>
  );
}
