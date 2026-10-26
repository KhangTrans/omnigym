"use client";

import React, { useState } from "react";
import { Sparkles, CheckCircle2, X } from "lucide-react";

interface BookingTrialModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function BookingTrialModal({ isOpen, onClose }: BookingTrialModalProps) {
  const [form, setForm] = useState({
    fullName: "",
    phone: "",
    goal: "Tăng cơ & Giảm mỡ",
    preferredTime: "18:00 - 19:30",
    date: new Date().toISOString().split("T")[0],
  });
  const [isSuccess, setIsSuccess] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.fullName || !form.phone) return;
    setIsSuccess(true);
    setTimeout(() => {
      setIsSuccess(false);
      onClose();
      setForm({
        fullName: "",
        phone: "",
        goal: "Tăng cơ & Giảm mỡ",
        preferredTime: "18:00 - 19:30",
        date: new Date().toISOString().split("T")[0],
      });
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
      <div className="bg-[#111622] border border-white/[0.08] rounded-xl w-full max-w-lg overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
        <div className="p-5 md:p-6 border-b border-white/[0.08] flex justify-between items-center bg-[#111622]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-semibold text-base text-white">Đăng Ký Tập Thử Miễn Phí</h3>
              <p className="text-xs text-zinc-400">Trải nghiệm 01 buổi tập chuẩn 5 sao tại OmniGym</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 md:p-6">
          {isSuccess ? (
            <div className="py-8 text-center space-y-3 animate-fade-in">
              <div className="w-14 h-14 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-7 h-7" />
              </div>
              <h4 className="text-base font-semibold text-white">Đăng Ký Thành Công!</h4>
              <p className="text-xs text-zinc-400 max-w-xs mx-auto">
                Chuyên viên tư vấn OmniGym sẽ liên hệ lại qua SĐT <strong className="text-zinc-200">{form.phone}</strong> trong vòng 15 phút để xác nhận lịch tập.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-medium text-zinc-400">Họ và tên của bạn</label>
                <input
                  type="text"
                  required
                  placeholder="VD: Nguyễn Văn A"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-white/25"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-medium text-zinc-400">Số điện thoại liên hệ</label>
                <input
                  type="tel"
                  required
                  placeholder="VD: 0912 345 678"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3.5 py-2.5 text-white focus:outline-none focus:border-white/25"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-400">Mục tiêu tập luyện</label>
                  <select
                    value={form.goal}
                    onChange={(e) => setForm({ ...form, goal: e.target.value })}
                    className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/25"
                  >
                    <option value="Tăng cơ & Giảm mỡ">Tăng cơ & Giảm mỡ</option>
                    <option value="Giảm cân cấp tốc">Giảm cân cấp tốc</option>
                    <option value="Tăng sức mạnh">Tăng sức mạnh</option>
                    <option value="Yoga & Trị liệu">Yoga & Trị liệu</option>
                  </select>
                </div>

                <div className="space-y-1.5">
                  <label className="font-medium text-zinc-400">Khung giờ mong muốn</label>
                  <select
                    value={form.preferredTime}
                    onChange={(e) => setForm({ ...form, preferredTime: e.target.value })}
                    className="w-full bg-[#090d14] border border-white/[0.08] rounded-lg px-3 py-2.5 text-white focus:outline-none focus:border-white/25"
                  >
                    <option value="06:30 - 08:00">06:30 - 08:00 (Sáng)</option>
                    <option value="11:30 - 13:00">11:30 - 13:00 (Trưa)</option>
                    <option value="18:00 - 19:30">18:00 - 19:30 (Tối)</option>
                    <option value="20:00 - 21:30">20:00 - 21:30 (Tối muộn)</option>
                  </select>
                </div>
              </div>

              <div className="p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-lg text-xs text-emerald-400 leading-relaxed">
                Miễn phí đo chỉ số cơ thể InBody 770 & Khăn tập + Nước uống ion kiềm trong buổi trải nghiệm.
              </div>

              <div className="flex justify-end gap-3 pt-3 border-t border-white/[0.08]">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 bg-[#090d14] border border-white/[0.08] text-zinc-300 font-medium rounded-lg cursor-pointer hover:bg-white/[0.06] hover:text-white transition-colors"
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold rounded-lg shadow-xs transition-colors cursor-pointer"
                >
                  Xác nhận đăng ký
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
