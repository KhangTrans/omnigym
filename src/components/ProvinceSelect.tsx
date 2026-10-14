"use client";

import React, { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Search } from "lucide-react";
import { VIETNAM_PROVINCES, normalizeProvince } from "@/constants/provinces";

export interface ProvinceSelectProps {
  value?: string;
  onChange: (value: string) => void;
  placeholder?: string;
  className?: string;
  hasError?: boolean;
  disabled?: boolean;
}

/**
 * Reusable Custom Province Select Dropdown Component
 * Giới hạn chiều cao popup (max-h-56), có thanh cuộn mượt mà và tìm kiếm nhanh
 * Không bị tràn toàn màn hình như thẻ select mặc định của trình duyệt
 */
export default function ProvinceSelect({
  value = "",
  onChange,
  placeholder = "-- Chọn tỉnh / thành phố --",
  className = "",
  hasError = false,
  disabled = false,
}: ProvinceSelectProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const searchInputRef = useRef<HTMLInputElement>(null);

  const normalizedValue = normalizeProvince(value);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
        setSearchQuery("");
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Tự động focus vào ô tìm kiếm khi mở dropdown
  useEffect(() => {
    if (isOpen && searchInputRef.current) {
      searchInputRef.current.focus();
    }
  }, [isOpen]);

  // Lọc danh sách tỉnh thành theo từ khóa tìm kiếm
  const filteredProvinces = VIETNAM_PROVINCES.filter((prov) =>
    prov.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  const handleSelect = (prov: string) => {
    onChange(prov);
    setIsOpen(false);
    setSearchQuery("");
  };

  const borderClass = hasError
    ? "border-rose-500 ring-1 ring-rose-500"
    : isOpen
    ? "border-emerald-500 ring-1 ring-emerald-500"
    : "border-[#1e293b] hover:border-zinc-600";

  return (
    <div ref={containerRef} className={`relative w-full ${className}`}>
      {/* Trigger Button */}
      <button
        type="button"
        disabled={disabled}
        onClick={() => {
          if (!disabled) {
            setIsOpen(!isOpen);
            setSearchQuery("");
          }
        }}
        className={`w-full h-10 px-3.5 rounded-lg bg-[#0f172a] border text-xs text-left flex items-center justify-between transition-all cursor-pointer ${borderClass} ${
          disabled ? "opacity-50 cursor-not-allowed" : ""
        }`}
      >
        <span
          className={`truncate ${
            normalizedValue ? "text-white font-medium" : "text-zinc-500"
          }`}
        >
          {normalizedValue || placeholder}
        </span>
        <ChevronDown
          size={14}
          className={`text-zinc-400 shrink-0 transition-transform duration-200 ${
            isOpen ? "rotate-180 text-emerald-400" : ""
          }`}
        />
      </button>

      {/* Floating Dropdown Menu (Giới hạn chiều cao max-h-56 ~ 220px, luôn đổ xuống gọn gàng) */}
      {isOpen && (
        <div className="absolute top-full left-0 right-0 mt-1.5 z-50 rounded-xl border border-[#1e293b] bg-[#0b1329] shadow-2xl overflow-hidden animate-in fade-in-0 zoom-in-95 duration-100">
          {/* Search Box */}
          <div className="p-2 border-b border-[#1e293b] bg-[#0c1424]">
            <div className="relative">
              <Search
                size={13}
                className="absolute left-2.5 top-1/2 -translate-y-1/2 text-zinc-500"
              />
              <input
                ref={searchInputRef}
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Tìm nhanh tỉnh, thành..."
                className="w-full h-8 pl-8 pr-2.5 bg-[#121c32] border border-[#1e293b] rounded-md text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-emerald-500 transition-colors"
                onClick={(e) => e.stopPropagation()}
              />
            </div>
          </div>

          {/* Options List với thanh cuộn mượt */}
          <div className="max-h-52 overflow-y-auto divide-y divide-[#1e293b]/40 py-1">
            {filteredProvinces.length === 0 ? (
              <div className="px-3 py-4 text-center text-xs text-zinc-500">
                Không tìm thấy tỉnh thành phù hợp
              </div>
            ) : (
              filteredProvinces.map((prov) => {
                const isSelected = prov === normalizedValue;
                return (
                  <button
                    key={prov}
                    type="button"
                    onClick={() => handleSelect(prov)}
                    className={`w-full px-3.5 py-2 text-xs text-left flex items-center justify-between transition-colors cursor-pointer ${
                      isSelected
                        ? "bg-emerald-500/15 text-emerald-400 font-semibold"
                        : "text-zinc-300 hover:bg-[#121c32] hover:text-white"
                    }`}
                  >
                    <span>{prov}</span>
                    {isSelected && (
                      <Check size={14} className="text-emerald-400 shrink-0" />
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>
      )}
    </div>
  );
}
