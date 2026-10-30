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
    <div className="bg-[#111622] border border-white/[0.08] rounded-xl p-4 sm:p-6 space-y-6 shadow-md">
      <div>
        <h3 className="text-base sm:text-lg font-semibold text-white">
          Notification Preferences
        </h3>
        <p className="text-xs text-zinc-400 mt-1">
          Configure push and SMS notification channels for your account
        </p>
      </div>

      <div className="space-y-3">
        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#090d14] border border-white/[0.08] rounded-lg gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-semibold text-white">
              2-Hour Workout Reminder
            </p>
            <p className="text-[10px] text-zinc-400">
              Receive reminders 2 hours before scheduled gym sessions or PT appointments.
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
            <div className="w-10 h-6 bg-white/[0.08] rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#090d14] border border-white/[0.08] rounded-lg gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-semibold text-white">
              Membership Expiration & Renewal Alerts
            </p>
            <p className="text-[10px] text-zinc-400">
              Receive alerts when your membership package is approaching expiration.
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
            <div className="w-10 h-6 bg-white/[0.08] rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#090d14] border border-white/[0.08] rounded-lg gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-semibold text-white">
              Monthly Revenue & Commission Reports
            </p>
            <p className="text-[10px] text-zinc-400">
              Summary of monthly earnings and PT commission (Admin / PT only).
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
            <div className="w-10 h-6 bg-white/[0.08] rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#090d14] border border-white/[0.08] rounded-lg gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-semibold text-white">
              Article & Blog Approval Notifications
            </p>
            <p className="text-[10px] text-zinc-400">
              Receive alerts when fitness or nutrition knowledge articles are approved and published.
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
            <div className="w-10 h-6 bg-white/[0.08] rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>

        <div className="flex items-center justify-between p-3.5 sm:p-4 bg-[#090d14] border border-white/[0.08] rounded-lg gap-3">
          <div className="text-left space-y-0.5 min-w-0 flex-1">
            <p className="text-xs font-semibold text-white">
              Direct Messages from Members / Trainers
            </p>
            <p className="text-[10px] text-zinc-400">
              Push notifications when you receive direct chat messages.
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
            <div className="w-10 h-6 bg-white/[0.08] rounded-full peer peer-focus:ring-0 peer-checked:after:translate-x-full after:content-[''] after:absolute after:top-0.5 after:left-[2px] after:bg-zinc-400 peer-checked:after:bg-emerald-500 after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-emerald-500/20"></div>
          </label>
        </div>
      </div>

      <div className="flex justify-end pt-4 border-t border-white/[0.08]">
        <button
          type="button"
          onClick={() => onToast("Notification preferences saved successfully!")}
          className="px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-lg shadow-xs transition-colors cursor-pointer"
        >
          Save Preferences
        </button>
      </div>
    </div>
  );
}
