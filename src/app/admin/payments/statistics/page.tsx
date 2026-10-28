"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function PaymentStatisticsRedirectPage() {
  const router = useRouter();

  useEffect(() => {
    router.replace("/admin/payments?tab=statistics");
  }, [router]);

  return (
    <div className="min-h-[400px] flex items-center justify-center text-zinc-400">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 border-2 border-emerald-500/40 border-t-emerald-500 rounded-full animate-spin" />
        <p className="text-xs font-medium tracking-wide text-zinc-400">
          Đang chuyển tới Báo cáo doanh thu & dòng tiền...
        </p>
      </div>
    </div>
  );
}
