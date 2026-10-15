"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Calendar,
  Clock,
  Plus,
  Trash2,
  AlertCircle,
  CheckCircle2,
  Loader2,
  Info,
  Sparkles,
  HelpCircle,
  ShieldAlert,
  HeartPulse,
  X,
  ArrowRight,
} from "lucide-react";
import { api } from "@/lib/api-client";

export interface AvailabilitySlot {
  id?: string;
  dayOfWeek: number;
  dayLabel?: string;
  startTime: string;
  endTime: string;
  note?: string;
}

const DAY_OPTIONS = [
  { value: 2, label: "Thứ 2" },
  { value: 3, label: "Thứ 3" },
  { value: 4, label: "Thứ 4" },
  { value: 5, label: "Thứ 5" },
  { value: 6, label: "Thứ 6" },
  { value: 7, label: "Thứ 7" },
  { value: 8, label: "Chủ nhật" },
];

// Các mốc thời gian phổ biến (mỗi 30 phút từ 05:30 đến 22:00)
const TIME_OPTIONS: string[] = [];
for (let h = 5; h <= 22; h++) {
  const pad = (n: number) => String(n).padStart(2, "0");
  if (h === 5) {
    TIME_OPTIONS.push("05:30");
  } else if (h === 22) {
    TIME_OPTIONS.push("22:00");
  } else {
    TIME_OPTIONS.push(`${pad(h)}:00`);
    TIME_OPTIONS.push(`${pad(h)}:30`);
  }
}

interface AvailabilityTabProps {
  onToast: (msg: string) => void;
  hasCompletedAssessment?: boolean;
}

export default function AvailabilityTab({
  onToast,
  hasCompletedAssessment = false,
}: AvailabilityTabProps) {
  const router = useRouter();
  const [slots, setSlots] = useState<AvailabilitySlot[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  // Precondition & Gatekeeper State
  const [isAssessmentCompleted, setIsAssessmentCompleted] = useState<boolean>(
    Boolean(hasCompletedAssessment)
  );
  const [checkingAssessment, setCheckingAssessment] = useState(true);
  const [showGatekeeperModal, setShowGatekeeperModal] = useState(false);

  // Form thêm slot mới
  const [newDay, setNewDay] = useState<number>(2);
  const [newStartTime, setNewStartTime] = useState<string>("18:00");
  const [newEndTime, setNewEndTime] = useState<string>("19:30");
  const [newNote, setNewNote] = useState<string>("");

  // Đồng bộ prop hasCompletedAssessment
  useEffect(() => {
    if (hasCompletedAssessment !== undefined) {
      setIsAssessmentCompleted(Boolean(hasCompletedAssessment));
    }
  }, [hasCompletedAssessment]);

  // Kiểm tra trạng thái khảo sát từ API để luôn đảm bảo dữ liệu mới nhất
  useEffect(() => {
    let isMounted = true;

    async function checkAssessmentStatus() {
      try {
        const res = await api.get<any>("/api/customers/me/assessment");
        if (isMounted && res?.data) {
          setIsAssessmentCompleted(Boolean(res.data.isCompleted));
        }
      } catch (e) {
        // Fallback to prop
      } finally {
        if (isMounted) setCheckingAssessment(false);
      }
    }

    checkAssessmentStatus();

    return () => {
      isMounted = false;
    };
  }, []);

  // Khóa cuộn trang khi Gatekeeper Modal mở
  useEffect(() => {
    if (showGatekeeperModal) {
      const originalOverflow = document.body.style.overflow;
      document.body.style.overflow = "hidden";
      return () => {
        document.body.style.overflow = originalOverflow || "unset";
      };
    }
  }, [showGatekeeperModal]);

  // Tải danh sách lịch rảnh từ database
  useEffect(() => {
    let isMounted = true;

    async function fetchAvailability() {
      try {
        setLoading(true);
        setErrorMsg("");
        const res = await api.get<any>(
          "/api/customer-availabilities/my-availability"
        );
        if (isMounted && res?.data && Array.isArray(res.data)) {
          setSlots(res.data);
        }
      } catch (err: any) {
        console.error("Lỗi khi tải lịch rảnh hội viên:", err);
        if (isMounted) {
          setErrorMsg(
            err?.message ||
              "Không thể tải lịch trình khả dụng. Vui lòng thử lại sau."
          );
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    fetchAvailability();

    return () => {
      isMounted = false;
    };
  }, []);

  // Chuyển đổi "HH:mm" thành số phút để so sánh
  const timeToMinutes = (t: string) => {
    const [h, m] = t.split(":").map(Number);
    return (h || 0) * 60 + (m || 0);
  };

  // Xử lý thêm 1 slot và tự động lưu ngay vào hệ thống
  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg("");

    // Kiểm tra điều kiện tiên quyết: Bắt buộc hoàn tất Khảo sát thể trạng ban đầu
    if (!isAssessmentCompleted) {
      setShowGatekeeperModal(true);
      return;
    }

    // Tối đa 3 slot
    if (slots.length >= 3) {
      setErrorMsg(
        "Bạn chỉ được thiết lập tối đa 3 khung giờ rảnh ưu tiên trong tuần."
      );
      return;
    }

    const startMin = timeToMinutes(newStartTime);
    const endMin = timeToMinutes(newEndTime);

    if (startMin >= endMin) {
      setErrorMsg("Thời gian bắt đầu phải trước thời gian kết thúc.");
      return;
    }

    if (endMin - startMin < 30) {
      setErrorMsg("Mỗi khung giờ rảnh phải kéo dài tối thiểu 30 phút.");
      return;
    }

    // Kiểm tra trùng lặp với slot cùng ngày hiện có
    const overlap = slots.find((s) => {
      if (s.dayOfWeek !== newDay) return false;
      const sStart = timeToMinutes(s.startTime);
      const sEnd = timeToMinutes(s.endTime);
      return !(endMin <= sStart || startMin >= sEnd);
    });

    if (overlap) {
      const dayLabel =
        DAY_OPTIONS.find((d) => d.value === newDay)?.label || `Thứ ${newDay}`;
      setErrorMsg(
        `Khung giờ này bị trùng lặp với một khung giờ đã có trong ngày ${dayLabel} (${overlap.startTime} - ${overlap.endTime}).`
      );
      return;
    }

    const dayName =
      DAY_OPTIONS.find((d) => d.value === newDay)?.label || `Thứ ${newDay}`;
    const addedSlot: AvailabilitySlot = {
      dayOfWeek: newDay,
      dayLabel: dayName,
      startTime: newStartTime,
      endTime: newEndTime,
      note: newNote.trim() || undefined,
    };

    const updatedSlots = [...slots, addedSlot].sort((a, b) => {
      if (a.dayOfWeek === b.dayOfWeek) {
        return timeToMinutes(a.startTime) - timeToMinutes(b.startTime);
      }
      return a.dayOfWeek - b.dayOfWeek;
    });

    try {
      setSaving(true);
      const payload = {
        slots: updatedSlots.map((s) => ({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          note: s.note || undefined,
        })),
      };

      const res = await api.put<any>(
        "/api/customer-availabilities/my-availability",
        payload
      );

      if (res?.data && Array.isArray(res.data)) {
        setSlots(res.data);
      } else {
        setSlots(updatedSlots);
      }

      setNewNote("");
      onToast(`Đã lưu khung giờ rảnh ${dayName} (${newStartTime} - ${newEndTime}) vào hệ thống!`);
    } catch (err: any) {
      console.error("Lỗi khi lưu khung giờ rảnh:", err);
      let msg = "Không thể lưu khung giờ rảnh. Vui lòng thử lại.";
      if (err?.data?.message) {
        msg = Array.isArray(err.data.message)
          ? err.data.message.join(", ")
          : err.data.message;
      } else if (err?.message) {
        msg = err.message;
      }
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  // Xóa slot và tự động đồng bộ ngay vào hệ thống
  const handleRemoveSlot = async (index: number) => {
    const updatedSlots = slots.filter((_, idx) => idx !== index);
    setErrorMsg("");

    try {
      setSaving(true);
      const payload = {
        slots: updatedSlots.map((s) => ({
          dayOfWeek: s.dayOfWeek,
          startTime: s.startTime,
          endTime: s.endTime,
          note: s.note || undefined,
        })),
      };

      const res = await api.put<any>(
        "/api/customer-availabilities/my-availability",
        payload
      );

      if (res?.data && Array.isArray(res.data)) {
        setSlots(res.data);
      } else {
        setSlots(updatedSlots);
      }

      onToast("Đã xóa khung giờ rảnh khỏi hệ thống.");
    } catch (err: any) {
      console.error("Lỗi khi xóa khung giờ rảnh:", err);
      let msg = "Không thể cập nhật sau khi xóa. Vui lòng thử lại.";
      if (err?.data?.message) {
        msg = Array.isArray(err.data.message)
          ? err.data.message.join(", ")
          : err.data.message;
      } else if (err?.message) {
        msg = err.message;
      }
      setErrorMsg(msg);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[350px] text-zinc-400">
        <Loader2 className="w-7 h-7 text-emerald-500 animate-spin mb-3" />
        <p className="text-xs font-semibold uppercase tracking-wider">
          Đang tải thông tin lịch rảnh của bạn...
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Hiển thị lỗi nếu có */}
      {errorMsg && (
        <div className="flex items-start gap-2.5 p-3.5 rounded-xl border border-rose-500/30 bg-rose-500/10 text-rose-300 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* Banner nhắc nhở an toàn y tế nếu chưa hoàn tất khảo sát */}
      {!isAssessmentCompleted && !checkingAssessment && (
        <div className="p-4 sm:p-5 rounded-2xl bg-gradient-to-r from-amber-950/30 via-[#0c101d] to-[#070b13] border border-amber-500/30 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm animate-fade-in">
          <div className="flex items-start gap-3">
            <div className="p-2.5 rounded-xl bg-amber-500/10 border border-amber-500/20 text-amber-400 shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="space-y-1">
              <h4 className="text-xs font-bold text-amber-300 uppercase tracking-wider flex items-center gap-2">
                <span>Yêu cầu an toàn thể chất trước khi đặt lịch</span>
              </h4>
              <p className="text-xs text-zinc-300 leading-relaxed max-w-xl">
                Huấn luyện viên cần nắm rõ tiền sử bệnh lý, chấn thương xương khớp và mục tiêu thể hình của bạn để xây dựng giáo án an toàn và loại trừ các động tác nguy hiểm.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              const returnUrl = encodeURIComponent("/profile?tab=availability");
              router.push(`/khao-sat-suc-khoe?returnUrl=${returnUrl}`);
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-zinc-950 text-xs font-bold transition shrink-0 flex items-center gap-1.5 shadow-md shadow-amber-500/10 cursor-pointer w-full sm:w-auto justify-center"
          >
            <span>Làm khảo sát ngay</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* Danh sách các khung giờ rảnh hiện tại */}
      <div className="bg-[#1e293b] border border-zinc-800/60 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center justify-between border-b border-zinc-800/80 pb-3">
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-white">
              Khung Giờ Rảnh Đã Thiết Lập
            </h3>
          </div>
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full font-semibold border ${
              slots.length >= 3
                ? "bg-amber-500/10 text-amber-400 border-amber-500/30"
                : "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
            }`}
          >
            Đã chọn: {slots.length} / 3 khung giờ
          </span>
        </div>

        {slots.length === 0 ? (
          <div className="py-8 text-center text-xs text-zinc-400 space-y-1">
            <Clock className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
            <p className="font-semibold text-zinc-300">
              Bạn chưa thiết lập khung giờ rảnh nào trong tuần.
            </p>
            <p className="text-[11px] text-zinc-500">
              Hãy thêm khung giờ rảnh bên dưới để nhận được gợi ý lịch tập tốt nhất.
            </p>
          </div>
        ) : (
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {slots.map((slot, index) => {
              const dayObj = DAY_OPTIONS.find((d) => d.value === slot.dayOfWeek);
              return (
                <div
                  key={index}
                  className="rounded-xl border border-zinc-800 bg-[#0f172a] p-3.5 flex flex-col justify-between hover:border-zinc-700 transition-colors"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-emerald-400 uppercase tracking-wide">
                        {slot.dayLabel || dayObj?.label || `Thứ ${slot.dayOfWeek}`}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleRemoveSlot(index)}
                        className="text-zinc-500 hover:text-rose-400 p-1 rounded-md hover:bg-zinc-800 transition-colors"
                        title="Xóa khung giờ này"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>

                    <div className="flex items-center gap-1.5 text-sm font-semibold text-white">
                      <Clock className="w-3.5 h-3.5 text-zinc-400" />
                      <span>
                        {slot.startTime} – {slot.endTime}
                      </span>
                    </div>

                    {slot.note ? (
                      <p className="text-[11px] text-zinc-400 italic line-clamp-2">
                        &ldquo;{slot.note}&rdquo;
                      </p>
                    ) : (
                      <p className="text-[10px] text-zinc-600">Không có ghi chú</p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Form thêm khung giờ mới */}
      <div className="bg-[#1e293b] border border-zinc-800/60 rounded-2xl p-5 sm:p-6 shadow-sm space-y-4">
        <div className="flex items-center gap-2 border-b border-zinc-800/80 pb-3">
          <Plus className="w-4 h-4 text-emerald-400" />
          <h3 className="text-sm font-bold text-white">
            Thêm Khung Giờ Rảnh Mới (Tối Đa 3)
          </h3>
        </div>

        <form onSubmit={handleAddSlot} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-3">
            {/* Thứ trong tuần */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Ngày trong tuần *
              </label>
              <select
                value={newDay}
                onChange={(e) => setNewDay(Number(e.target.value))}
                disabled={slots.length >= 3}
                className="w-full h-10 px-3 rounded-xl bg-[#0f172a] border border-zinc-800 text-xs text-white outline-none focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {DAY_OPTIONS.map((d) => (
                  <option key={d.value} value={d.value} className="bg-[#0f172a]">
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Giờ bắt đầu */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Giờ bắt đầu *
              </label>
              <select
                value={newStartTime}
                onChange={(e) => setNewStartTime(e.target.value)}
                disabled={slots.length >= 3}
                className="w-full h-10 px-3 rounded-xl bg-[#0f172a] border border-zinc-800 text-xs text-white outline-none focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t} className="bg-[#0f172a]">
                    {t}
                  </option>
                ))}
              </select>
            </div>

            {/* Giờ kết thúc */}
            <div>
              <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
                Giờ kết thúc *
              </label>
              <select
                value={newEndTime}
                onChange={(e) => setNewEndTime(e.target.value)}
                disabled={slots.length >= 3}
                className="w-full h-10 px-3 rounded-xl bg-[#0f172a] border border-zinc-800 text-xs text-white outline-none focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {TIME_OPTIONS.map((t) => (
                  <option key={t} value={t} className="bg-[#0f172a]">
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Ghi chú */}
          <div>
            <label className="block text-xs font-semibold text-zinc-300 mb-1.5">
              Ghi chú thêm (tùy chọn)
            </label>
            <input
              type="text"
              value={newNote}
              onChange={(e) => setNewNote(e.target.value)}
              disabled={slots.length >= 3}
              placeholder="VD: Tan làm lúc 17h30, có thể đến phòng tập từ 18h..."
              maxLength={255}
              className="w-full h-10 px-3 rounded-xl bg-[#0f172a] border border-zinc-800 text-xs text-white placeholder-zinc-500 outline-none focus:border-emerald-500 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            />
          </div>

          <div className="flex items-center justify-between pt-2">
            <span className="text-[11px] text-zinc-400">
              * Hệ thống sẽ tự động lưu và cập nhật lịch trình ngay khi nhấn thêm.
            </span>
            <button
              type="submit"
              disabled={slots.length >= 3 || saving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs font-bold transition-all shadow-lg shadow-emerald-950/40 hover:shadow-emerald-900/50 disabled:opacity-50 disabled:cursor-not-allowed border border-emerald-500/30 cursor-pointer"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Plus className="w-4 h-4" />
              )}
              <span>Thêm vào danh sách</span>
            </button>
          </div>
        </form>
      </div>

      {/* GATEKEEPER MODAL - CẢNH BÁO AN TOÀN Y TẾ THỂ THAO */}
      {showGatekeeperModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/80 backdrop-blur-sm transition-opacity"
            onClick={() => setShowGatekeeperModal(false)}
          />

          {/* Modal Content */}
          <div className="relative w-full max-w-lg rounded-2xl border border-amber-500/30 bg-[#0c1424] text-zinc-100 shadow-2xl overflow-hidden animate-scale-up">
            {/* Header */}
            <div className="flex items-center justify-between border-b border-[#1a2438] px-6 py-4 bg-[#0a101f]">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-amber-500/10 text-amber-400 border border-amber-500/20">
                  <ShieldAlert className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white">
                    Yêu Cầu An Toàn Thể Chất
                  </h3>
                  <p className="text-[11px] text-zinc-400">
                    Bắt buộc trước khi đặt lịch cùng Huấn luyện viên
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowGatekeeperModal(false)}
                className="rounded-lg p-1 text-zinc-400 transition hover:bg-zinc-800 hover:text-zinc-200 cursor-pointer"
                title="Đóng modal"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Body */}
            <div className="p-6 space-y-4">
              <div className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4 space-y-2">
                <div className="flex items-center gap-2 text-xs font-bold text-amber-400 uppercase tracking-wider">
                  <HeartPulse className="h-4 w-4" />
                  <span>Vì sao cần khảo sát trước khi tập?</span>
                </div>
                <p className="text-xs leading-relaxed text-zinc-300">
                  Theo tiêu chuẩn an toàn y tế thể thao, Huấn luyện viên cá nhân (PT) bắt buộc phải nắm rõ <strong>tiền sử bệnh lý (tim mạch, huyết áp), chấn thương xương khớp và tình trạng cột sống</strong> của bạn.
                </p>
                <p className="text-xs leading-relaxed text-zinc-400">
                  Thông tin này giúp Huấn luyện viên thiết kế giáo án phù hợp với thể trạng của bạn, đồng thời chủ động loại trừ các bài tập dồn lực nguy hiểm có nguy cơ gây tái phát chấn thương.
                </p>
              </div>

              <div className="rounded-xl border border-zinc-800 bg-[#070b13] p-3.5 text-xs text-zinc-400 space-y-1.5">
                <div className="flex items-center gap-2 text-zinc-300 font-semibold">
                  <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Nhanh chóng & Tiện lợi</span>
                </div>
                <p className="text-[11px] leading-relaxed">
                  Bài khảo sát chỉ mất khoảng <strong>2 phút</strong> để hoàn thành. Sau khi gửi, hệ thống sẽ tự động đưa bạn trở lại trang này để tiếp tục lưu khung giờ rảnh.
                </p>
              </div>
            </div>

            {/* Footer Action Buttons */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-end gap-3 border-t border-[#1a2438] px-6 py-4 bg-[#0a101f]">
              <button
                type="button"
                onClick={() => setShowGatekeeperModal(false)}
                className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-zinc-700 hover:border-zinc-600 bg-transparent text-xs font-semibold text-zinc-300 hover:text-white transition cursor-pointer"
              >
                Để sau
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowGatekeeperModal(false);
                  const returnUrl = encodeURIComponent("/profile?tab=availability");
                  router.push(`/khao-sat-suc-khoe?returnUrl=${returnUrl}`);
                }}
                className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-zinc-950 text-xs font-bold transition flex items-center justify-center gap-2 shadow-lg shadow-emerald-950/40 cursor-pointer"
              >
                <span>Làm khảo sát ngay (Khoảng 2 phút)</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
