"use client";

import React from "react";
import { VIETNAM_PROVINCES } from "@/constants/provinces";

export interface ProvinceSelectProps
  extends Omit<React.SelectHTMLAttributes<HTMLSelectElement>, "onChange"> {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  hasError?: boolean;
}

/**
 * Reusable Province Select Component
 * Dùng chung cho toàn bộ các Form nhập liệu Quê quán / Tỉnh thành trong hệ thống OmniGym
 */
export default function ProvinceSelect({
  value = "",
  onChange,
  placeholder = "-- Chọn tỉnh / thành phố --",
  className = "",
  hasError = false,
  disabled = false,
  ...rest
}: ProvinceSelectProps) {
  const baseClasses =
    "w-full h-10 px-3.5 rounded-lg bg-[#0f172a] border text-white text-xs focus:outline-none transition-all cursor-pointer";
  const borderClasses = hasError
    ? "border-rose-500 focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
    : "border-[#1e293b] focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500";
  const disabledClasses = disabled ? "opacity-50 cursor-not-allowed" : "";

  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      className={`${baseClasses} ${borderClasses} ${disabledClasses} ${className}`}
      {...rest}
    >
      <option value="" className="bg-[#0b1329] text-zinc-400">
        {placeholder}
      </option>
      {VIETNAM_PROVINCES.map((prov) => (
        <option key={prov} value={prov} className="bg-[#0b1329] text-white">
          {prov}
        </option>
      ))}
    </select>
  );
}
