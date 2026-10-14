"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowLeft, QrCode } from "lucide-react";
import CheckInHistoryTab from "../profile/components/CheckInHistoryTab";
import CheckInQrModal from "@/components/customer/CheckInQrModal";

export default function CheckInHistoryPage() {
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const handleToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(""), 3000);
  };

  return (
    <div className="min-h-screen bg-[#070c18] text-white pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between">
          <Link
            href="/profile"
            className="inline-flex items-center gap-2 text-xs font-semibold text-zinc-400 hover:text-emerald-400 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Quay lại hồ sơ cá nhân</span>
          </Link>

          <button
            onClick={() => setIsQrModalOpen(true)}
            className="px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 border border-emerald-500/30 text-emerald-400 text-xs font-bold flex items-center gap-1.5 transition cursor-pointer"
          >
            <QrCode className="w-3.5 h-3.5" />
            <span>Mở Mã Check-in</span>
          </button>
        </div>

        {/* Toast Alert */}
        {toastMsg && (
          <div className="fixed top-20 right-4 z-50 p-4 rounded-xl bg-emerald-950/90 border border-emerald-500/50 text-emerald-300 text-xs font-semibold shadow-2xl animate-fade-in">
            {toastMsg}
          </div>
        )}

        {/* Main Check-in History Content */}
        <CheckInHistoryTab
          onToast={handleToast}
          onOpenQrModal={() => setIsQrModalOpen(true)}
        />
      </div>

      {/* QR Modal */}
      <CheckInQrModal
        isOpen={isQrModalOpen}
        onClose={() => setIsQrModalOpen(false)}
      />
    </div>
  );
}
