import React from "react";

export default function AdminBillingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-50">Doanh thu & Hoa hồng PT</h1>
        <p className="text-zinc-500 dark:text-zinc-400">Xem hóa đơn thanh toán và chiết khấu hoa hồng tự động cho Huấn luyện viên</p>
      </div>

      <div className="bg-white dark:bg-zinc-900 rounded-xl border border-zinc-200 dark:border-zinc-800 p-6 shadow-sm">
        <h2 className="text-xl font-semibold mb-4 text-zinc-900 dark:text-zinc-50">Tính toán hoa hồng PT tháng này</h2>
        
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-850">
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Tên PT</th>
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Số buổi đã dạy</th>
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Đơn giá / buổi</th>
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Tổng hoa hồng nhận</th>
              <th className="p-4 font-semibold text-sm text-zinc-700 dark:text-zinc-300">Hành động</th>
            </tr>
          </thead>
          <tbody>
            <tr className="border-b border-zinc-200 dark:border-zinc-800">
              <td className="p-4 font-medium text-zinc-900 dark:text-zinc-50">Nguyễn Văn A</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">32 buổi</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">150,000đ</td>
              <td className="p-4 font-bold text-zinc-900 dark:text-zinc-50">4,800,000đ</td>
              <td className="p-4">
                <button className="text-sm font-semibold text-zinc-900 hover:text-zinc-700 dark:text-zinc-100 dark:hover:text-zinc-300">Thanh toán</button>
              </td>
            </tr>
            <tr className="border-b border-zinc-200 dark:border-zinc-800">
              <td className="p-4 font-medium text-zinc-900 dark:text-zinc-50">Phạm Hoàng D</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">10 buổi</td>
              <td className="p-4 text-zinc-700 dark:text-zinc-300">150,000đ</td>
              <td className="p-4 font-bold text-zinc-900 dark:text-zinc-50">1,500,000đ</td>
              <td className="p-4">
                <button className="text-sm font-semibold text-zinc-900 hover:text-zinc-700 dark:text-zinc-100 dark:hover:text-zinc-300">Thanh toán</button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
