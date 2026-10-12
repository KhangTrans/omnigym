"use client";

import React, { useState } from "react";

interface NotificationsTabProps {
  onToast: (msg: string) => void;
}

export default function NotificationsTab({ onToast }: NotificationsTabProps) {
  const [notifications, setNotifications] = useState({
    workoutReminder: true,
    renewalAlert: true,
    billingReport: false,
    blogApproval: true,
    directMessages: true,
  });

  return (
    <div className="bg-[#1e293b] border border-zinc-800/40 rounded-2xl p-4 sm:p-6 space-y-6 shadow-md">
      <div>
        <h3 className="text-base sm:text-lg font-extrabold text-white">
          🔔 Cài Đặt Nhận Thông Báo
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Cấu hình các kênh thông báo đẩy (Push/SMS) về điện thoại của bạn
        </p>
      </div>

      <div className="space-y-3.5">
        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-bold text-white">
              Thông báo nhắc lịch tập trước 2 tiếng
            </p>
            <p className="text-[10px] text-zinc-400">
              Hệ thống gửi tin nhắn nhắc lịch tập hoặc lịch hẹn PT của bạn.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={notifications.workoutReminder}
              onChange={(e) =>
                setNotifications({
                  ...notifications,
                  workoutReminder: e.target.checked,
                })
              }
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-bold text-white">
              Cảnh báo gia hạn / hết hạn gói tập
            </p>
            <p className="text-[10px] text-zinc-400">
              Nhận thông báo khi gói thẻ thành viên sắp hết thời gian sử dụng.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={notifications.renewalAlert}
              onChange={(e) =>
                setNotifications({
                  ...notifications,
                  renewalAlert: e.target.checked,
                })
              }
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-bold text-white">
              Báo cáo doanh thu & hoa hồng hàng tháng
            </p>
            <p className="text-[10px] text-zinc-400">
              Bản tóm tắt lương và hoa hồng PT cá nhân (Chỉ dành cho Admin / HLV).
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={notifications.billingReport}
              onChange={(e) =>
                setNotifications({
                  ...notifications,
                  billingReport: e.target.checked,
                })
              }
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-bold text-white">
              Thông báo bài viết blog mới được phê duyệt
            </p>
            <p className="text-[10px] text-zinc-400">
              Nhận cảnh báo khi các bài viết kiến thức hoặc dinh dưỡng được đăng tải.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={notifications.blogApproval}
              onChange={(e) =>
                setNotifications({
                  ...notifications,
                  blogApproval: e.target.checked,
                })
              }
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#0f172a]/60 border border-zinc-800/60 rounded-xl gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-bold text-white">
              Tin nhắn trực tiếp từ học viên / PT
            </p>
            <p className="text-[10px] text-zinc-400">
              Thông báo đẩy khi có tin nhắn trò chuyện mới trên hệ thống.
            </p>
          </div>
          <label className="relative inline-flex items-center cursor-pointer select-none shrink-0">
            <input
              type="checkbox"
              checked={notifications.directMessages}
              onChange={(e) =>
                setNotifications({
                  ...notifications,
                  directMessages: e.target.checked,
                })
              }
              className="sr-only peer"
            />
            <div className="w-10 h-6 bg-zinc-800 rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-zinc-800/40">
        <button
          type="button"
          onClick={() => onToast("Đã cập nhật cài đặt thông báo!")}
          className="px-6 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-lg shadow-emerald-500/20 transition-all cursor-pointer"
        >
          Lưu Tùy Chọn
        </button>
      </div>
    </div>
  );
}
