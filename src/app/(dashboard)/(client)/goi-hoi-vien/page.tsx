import React from "react";

export default function ClientMembershipPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Thẻ hội viên & Thanh toán</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Xem thẻ thành viên điện tử (Digital Pass) hoặc gia hạn gói tập của bạn</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm flex flex-col items-center text-center">
          <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">Thẻ Thành Viên Điện Tử (Digital Pass)</h2>
          {/* QR Code Placeholder */}
          <div className="bg-white p-4 border border-zinc-200 rounded-lg shadow-inner mb-4">
            <div className="w-48 h-48 bg-zinc-100 flex items-center justify-center font-mono text-zinc-400">
              [ Mã QR Cá Nhân ]
            </div>
          </div>
          <p className="text-sm font-medium text-zinc-900 dark:text-zinc-50">Mã thẻ: OMG-8492049</p>
          <p className="text-xs text-zinc-500 mt-1">Đưa mã này trước camera quét tại cổng phòng tập để Check-in tự động.</p>
        </div>

        <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl border border-zinc-200 dark:border-zinc-800 shadow-sm space-y-4">
          <h2 className="text-xl font-semibold text-zinc-900 dark:text-zinc-50">Các gói thẻ đang sở hữu</h2>
          <div className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-zinc-900 dark:text-zinc-50">Thẻ Hội Viên Vàng - 12 Tháng</p>
                <p className="text-xs text-zinc-500 mt-1">Hạn sử dụng: 15/09/2026 đến 15/09/2027</p>
              </div>
              <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs font-semibold rounded-full">Đang kích hoạt</span>
            </div>
          </div>

          <div className="p-4 border border-zinc-200 dark:border-zinc-800 rounded-lg bg-zinc-50 dark:bg-zinc-850">
            <div className="flex justify-between items-start">
              <div>
                <p className="font-bold text-zinc-900 dark:text-zinc-50">Gói tập PT 1-1 Cá Nhân</p>
                <p className="text-xs text-zinc-500 mt-1">Tổng số buổi: 24 | Đã dạy: 6 | Còn lại: 18</p>
              </div>
              <span className="px-2 py-1 bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200 text-xs font-semibold rounded-full">Còn hạn</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
