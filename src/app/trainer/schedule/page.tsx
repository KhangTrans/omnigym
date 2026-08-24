"use client";

import React, { useState } from "react";
import { 
  CalendarDays, 
  Dumbbell, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  UserX, 
  UserCheck,
  Plus, 
  ChevronRight,
  MessageSquare,
  Sparkles,
  ChevronLeft,
  Activity,
  Check,
  X
} from "lucide-react";

interface ScheduleSession {
  id: string;
  dayIndex: number; // 0: T2, 1: T3, 2: T4, 3: T5, 4: T6, 5: T7, 6: CN
  dayName: string;
  time: string;
  duration: string;
  studentName: string;
  studentAvatar: string;
  exercise: string;
  status: "completed" | "upcoming" | "rescheduled" | "absent";
  statusText: string;
}

export default function TrainerSchedulePage() {
  const [viewType, setViewType] = useState<"today" | "week">("today");
  const [selectedSession, setSelectedSession] = useState<ScheduleSession | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [currentWeekOffset, setCurrentWeekOffset] = useState(0);

  const [sessions, setSessions] = useState<ScheduleSession[]>([
    {
      id: "1",
      dayIndex: 0,
      dayName: "Thứ Hai",
      time: "06:00",
      duration: "06:00 - 07:30",
      studentName: "Nguyễn Thị Lan",
      studentAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      exercise: "Giảm mỡ toàn thân (HIIT)",
      status: "completed",
      statusText: "Đã Hoàn Thành"
    },
    {
      id: "2",
      dayIndex: 1,
      dayName: "Thứ Ba",
      time: "09:00",
      duration: "09:00 - 10:30",
      studentName: "Phan Anh Tuấn",
      studentAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop",
      exercise: "Tăng cơ ngực & Tay sau",
      status: "upcoming",
      statusText: "Sắp Diễn Ra"
    },
    {
      id: "3",
      dayIndex: 2,
      dayName: "Thứ Tư",
      time: "14:00",
      duration: "14:00 - 15:30",
      studentName: "Lâm Hoàng",
      studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      exercise: "Cardio & Phục hồi",
      status: "rescheduled",
      statusText: "Đã Dời Lịch"
    },
    {
      id: "4",
      dayIndex: 0,
      dayName: "Thứ Hai",
      time: "14:00",
      duration: "14:00 - 15:30",
      studentName: "Lâm Hoàng",
      studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      exercise: "Khớp vai & Linh hoạt",
      status: "completed",
      statusText: "Đã Hoàn Thành"
    },
    {
      id: "5",
      dayIndex: 2,
      dayName: "Thứ Tư",
      time: "06:00",
      duration: "06:00 - 07:30",
      studentName: "Nguyễn Thị Lan",
      studentAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      exercise: "HIIT - Bắp chân & Đùi",
      status: "upcoming",
      statusText: "Sắp Diễn Ra"
    },
    {
      id: "6",
      dayIndex: 3,
      dayName: "Thứ Năm",
      time: "09:00",
      duration: "09:00 - 10:30",
      studentName: "Phan Anh Tuấn",
      studentAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop",
      exercise: "Tăng cơ xô & Vai",
      status: "upcoming",
      statusText: "Sắp Diễn Ra"
    },
    {
      id: "7",
      dayIndex: 4,
      dayName: "Thứ Sáu",
      time: "06:00",
      duration: "06:00 - 07:30",
      studentName: "Nguyễn Thị Lan",
      studentAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      exercise: "Cardio bền & Core bụng",
      status: "upcoming",
      statusText: "Sắp Diễn Ra"
    },
    {
      id: "8",
      dayIndex: 5,
      dayName: "Thứ Bảy",
      time: "10:00",
      duration: "10:00 - 11:30",
      studentName: "Lâm Hoàng",
      studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      exercise: "Giãn cơ toàn thân",
      status: "upcoming",
      statusText: "Sắp Diễn Ra"
    }
  ]);

  const daysOfWeek = [
    { label: "Thứ 2", index: 0 },
    { label: "Thứ 3", index: 1 },
    { label: "Thứ 4", index: 2 },
    { label: "Thứ 5", index: 3 },
    { label: "Thứ 6", index: 4 },
    { label: "Thứ 7", index: 5 },
    { label: "Chủ Nhật", index: 6 }
  ];

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleCardClick = (session: ScheduleSession) => {
    if (session.status === "upcoming") {
      setSelectedSession(session);
    } else {
      showToast(`Buổi học của ${session.studentName} đã ở trạng thái: ${session.statusText}`);
    }
  };

  const updateSessionStatus = (id: string, newStatus: "completed" | "rescheduled" | "absent", actionLabel: string) => {
    let statusText = "";
    if (newStatus === "completed") statusText = "Đã Hoàn Thành";
    else if (newStatus === "rescheduled") statusText = "Đã Dời Lịch";
    else if (newStatus === "absent") statusText = "Vắng Mặt";

    setSessions(prev => prev.map(s => s.id === id ? { ...s, status: newStatus, statusText } : s));
    setSelectedSession(null);
    showToast(`Đã cập nhật trạng thái: ${actionLabel}`);
  };

  // Mobile filtered sessions (only show today's sessions for "today" view)
  // For simplicity, Nguyễn Thị Lan and Lâm Hoàng on Thứ Hai represent today's timeline
  const todaySessions = sessions.filter(s => s.dayIndex === 0);

  return (
    <div className="min-h-screen bg-[#070b13] pb-24 text-zinc-100 antialiased relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 font-bold px-6 py-3 rounded-full shadow-lg shadow-emerald-500/20 z-50 flex items-center gap-2 animate-bounce">
          <Check className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================== */}
      {/* DESKTOP CALENDAR GRID VIEW (lg and above) */}
      {/* ========================================== */}
      <div className="hidden lg:flex flex-col space-y-6 max-w-7xl mx-auto py-6 px-4">
        
        {/* Page Header */}
        <div className="glass-panel rounded-2xl p-5 border border-[#1a2438] bg-[#0c1424]/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500 border border-orange-500/15">
              <CalendarDays className="w-5.5 h-5.5" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-white">Lịch Dạy & Điểm Danh</h1>
              <p className="text-xs text-zinc-400 mt-1">Lịch biểu tuần của huấn luyện viên Lê Minh Quân</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <div className="flex items-center bg-[#121c32] border border-[#1a2b4b] rounded-xl p-1 select-none">
              <button 
                onClick={() => setCurrentWeekOffset(prev => prev - 1)}
                className="p-1.5 hover:bg-[#1a2b4b] text-zinc-450 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              <span className="text-xs font-bold px-4 text-white">Tuần này</span>
              <button 
                onClick={() => setCurrentWeekOffset(prev => prev + 1)}
                className="p-1.5 hover:bg-[#1a2b4b] text-zinc-450 hover:text-white rounded-lg transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>

            <button 
              onClick={() => showToast("Đang xếp ca dạy mới...")}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-md shadow-orange-500/10"
            >
              <Plus className="w-4 h-4 stroke-[3]" /> Xếp Ca Mới
            </button>
          </div>
        </div>

        {/* 7-Day Week Calendar Grid Layout */}
        <div className="grid grid-cols-7 gap-4 items-start">
          {daysOfWeek.map((day) => {
            const daySessions = sessions.filter(s => s.dayIndex === day.index);
            return (
              <div 
                key={day.index}
                className="flex flex-col space-y-4 h-[680px] bg-[#0c1424]/30 border border-[#1a2438] rounded-2xl p-3"
              >
                <div className="text-center border-b border-zinc-800/80 pb-2.5">
                  <span className="text-xs font-black text-white">{day.label}</span>
                  <span className="text-[10px] text-zinc-500 block font-semibold mt-1">
                    {daySessions.length} ca dạy
                  </span>
                </div>

                <div className="flex-1 overflow-y-auto space-y-3.5 pr-0.5">
                  {daySessions.map((session) => {
                    const isCompleted = session.status === "completed";
                    const isUpcoming = session.status === "upcoming";
                    const isRescheduled = session.status === "rescheduled";
                    const isAbsent = session.status === "absent";

                    let cardClass = "border-[#1a2b4b] bg-[#121c32]/50 hover:border-[#2b4270]";
                    let statusLabel = "Chờ";
                    let statusColor = "text-zinc-500";

                    if (isCompleted) {
                      cardClass = "border-emerald-500/20 bg-emerald-500/[0.03] hover:bg-emerald-500/[0.05]";
                      statusLabel = "Xong";
                      statusColor = "text-emerald-400";
                    } else if (isUpcoming) {
                      cardClass = "border-orange-500/30 bg-[#121c32]/90 hover:border-orange-500/60 shadow-lg cursor-pointer";
                      statusLabel = "Sắp dạy";
                      statusColor = "text-orange-500";
                    } else if (isRescheduled) {
                      cardClass = "border-zinc-800/50 bg-[#070b13]/60 opacity-60";
                      statusLabel = "Dời ca";
                      statusColor = "text-zinc-550";
                    } else if (isAbsent) {
                      cardClass = "border-red-500/10 bg-red-950/[0.05] opacity-80";
                      statusLabel = "Vắng";
                      statusColor = "text-red-400";
                    }

                    return (
                      <div 
                        key={session.id}
                        onClick={() => handleCardClick(session)}
                        className={`border rounded-xl p-3 flex flex-col justify-between h-36 transition-all duration-200 ${cardClass}`}
                      >
                        <div className="flex justify-between items-start">
                          <span className="text-[10px] text-zinc-400 font-bold flex items-center gap-1">
                            <Clock className="w-3 h-3 text-zinc-500" />
                            {session.time}
                          </span>
                          <span className={`text-[8px] font-black uppercase ${statusColor}`}>
                            {statusLabel}
                          </span>
                        </div>

                        <div>
                          <h4 className="font-bold text-white text-xs truncate">{session.studentName}</h4>
                          <p className="text-[9px] text-zinc-400 truncate mt-1 flex items-center gap-1">
                            <Dumbbell className="w-3 h-3 text-zinc-500" />
                            {session.exercise.split(" (")[0]}
                          </p>
                        </div>

                        {isUpcoming ? (
                          <div className="text-[9px] text-orange-500 font-bold flex items-center justify-between border-t border-zinc-800/40 pt-1.5">
                            <span>Điểm danh ca</span>
                            <ChevronRight className="w-3 h-3" />
                          </div>
                        ) : (
                          <div className="text-[9px] text-zinc-500 pt-1.5 border-t border-zinc-800/20">
                            {session.duration}
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {daySessions.length === 0 && (
                    <div className="h-full flex items-center justify-center text-center">
                      <span className="text-[10px] text-zinc-600 font-semibold italic">Trống</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

      </div>

      {/* =================================================== */}
      {/* MOBILE APPLICATION VIEW INTERFACE (below lg screen) */}
      {/* =================================================== */}
      <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
        
        {/* Mobile Header */}
        <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between z-30">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img 
                src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=150&auto=format&fit=crop" 
                alt="Trainer Avatar" 
                className="w-12 h-12 rounded-full object-cover border border-zinc-700/50 shadow-md"
              />
              <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#070b13]" />
            </div>
            <div>
              <h2 className="font-bold text-white tracking-tight">Lê Minh Quân</h2>
              <div className="inline-flex items-center gap-1 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-2 py-0.5 mt-0.5">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                <span className="text-[10px] text-emerald-400 font-medium">Sẵn Sàng</span>
              </div>
            </div>
          </div>
          
          <button 
            onClick={() => showToast("Đang xếp lịch tập mới...")}
            className="px-3.5 py-1.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl text-xs font-bold transition-all flex items-center gap-1 shadow-md shadow-orange-600/10"
          >
            <Plus className="w-3.5 h-3.5 stroke-[3]" /> Xếp Ca
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 px-5 py-4 space-y-5 pb-28">
          
          {/* Title & switch tab */}
          <div className="flex justify-between items-center">
            <h1 className="text-xl font-extrabold text-white tracking-tight flex items-center gap-2">
              <CalendarDays className="w-5.5 h-5.5 text-orange-500" />
              Lịch Dạy Ca
            </h1>

            {/* Toggle view tabs */}
            <div className="bg-zinc-900/60 p-1 rounded-xl flex border border-zinc-800/40 select-none">
              <button 
                onClick={() => setViewType("today")}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewType === "today" 
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                    : "text-zinc-400"
                }`}
              >
                Hôm nay
              </button>
              <button 
                onClick={() => {
                  setViewType("week");
                  showToast("Đang tải toàn bộ ca dạy tuần...");
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  viewType === "week" 
                    ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20" 
                    : "text-zinc-400"
                }`}
              >
                Lịch tuần
              </button>
            </div>
          </div>

          {/* Timeline flow */}
          <div className="relative pl-4 border-l border-zinc-800/60 ml-2 space-y-6">
            {(viewType === "today" ? todaySessions : sessions).map((session) => {
              const isCompleted = session.status === "completed";
              const isUpcoming = session.status === "upcoming";
              const isRescheduled = session.status === "rescheduled";
              const isAbsent = session.status === "absent";

              let cardBorder = "border-zinc-800 bg-zinc-900/20";
              let statusPill = "bg-zinc-800 text-zinc-400";
              
              if (isCompleted) {
                cardBorder = "border-emerald-500/20 border-l-4 border-l-emerald-500 bg-[#0d1424]/60";
                statusPill = "bg-emerald-500/10 text-emerald-400";
              } else if (isUpcoming) {
                cardBorder = "border-orange-500/30 border-l-4 border-l-orange-500 bg-[#0d1424]/90 cursor-pointer shadow-lg shadow-orange-500/[0.02]";
                statusPill = "bg-blue-500/10 text-blue-400";
              } else if (isRescheduled) {
                cardBorder = "border-zinc-800/40 border-l-4 border-l-zinc-600/40 bg-zinc-950/20 opacity-60";
                statusPill = "bg-zinc-800/80 text-zinc-550";
              } else if (isAbsent) {
                cardBorder = "border-red-500/20 border-l-4 border-l-red-500 bg-red-950/10 opacity-70";
                statusPill = "bg-red-500/10 text-red-400";
              }

              return (
                <div key={session.id} className="relative group">
                  <div className={`absolute -left-[21px] top-4 w-2 h-2 rounded-full border ${
                    isUpcoming ? "bg-orange-500 border-orange-500 ring-4 ring-orange-500/25 animate-ping-slow" : 
                    isCompleted ? "bg-emerald-500 border-emerald-500" : 
                    "bg-zinc-650 border-zinc-700"
                  }`} />

                  <div className="flex gap-3">
                    <div className="w-12 text-xs font-semibold text-zinc-500 pt-3 select-none">
                      {session.time}
                    </div>

                    <div 
                      onClick={() => handleCardClick(session)}
                      className={`flex-1 p-4 rounded-2xl border transition-all duration-300 ${cardBorder}`}
                    >
                      <div className="flex justify-between items-start">
                        <span className="text-xs font-bold text-zinc-400 tracking-wide flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-zinc-500" />
                          {session.duration}
                        </span>
                        <span className={`text-[9px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${statusPill}`}>
                          {session.statusText}
                        </span>
                      </div>

                      <h3 className={`text-base font-bold mt-2 ${isRescheduled ? "text-zinc-500" : "text-white"}`}>
                        {session.studentName}
                      </h3>
                      
                      <div className="flex items-center gap-1.5 mt-2 text-zinc-400 text-xs">
                        <Dumbbell className="w-3.5 h-3.5 text-zinc-500" />
                        <span className={isRescheduled ? "text-zinc-650" : "text-zinc-300"}>{session.exercise}</span>
                      </div>

                      {isUpcoming && (
                        <div className="mt-3 pt-3 border-t border-zinc-800/40 flex justify-between items-center text-xs font-bold text-orange-400">
                          <span>Bấm điểm danh buổi tập</span>
                          <ChevronRight className="w-4 h-4 animate-pulse" />
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* ========================================== */}
      {/* DIALOG ATTENDANCE (Desktop & Mobile) */}
      {/* ========================================== */}
      {selectedSession && (
        <div className="fixed inset-0 bg-black/75 z-50 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="bg-[#131d31] border border-zinc-850 rounded-3xl w-full max-w-sm p-6 space-y-5 shadow-2xl relative animate-in zoom-in-95 duration-250"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setSelectedSession(null)}
              className="absolute right-4 top-4 text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3.5 border-b border-zinc-800/50 pb-4">
              <img 
                src={selectedSession.studentAvatar} 
                alt={selectedSession.studentName} 
                className="w-12 h-12 rounded-full object-cover border-2 border-orange-500/20"
              />
              <div>
                <h3 className="text-base font-bold text-white tracking-tight">Điểm danh ca dạy</h3>
                <p className="text-xs text-zinc-450 mt-0.5">
                  Học viên: <span className="font-semibold text-orange-500">{selectedSession.studentName}</span>
                </p>
              </div>
            </div>

            <div className="space-y-3.5">
              <button 
                onClick={() => updateSessionStatus(selectedSession.id, "completed", "Xác nhận hoàn thành & trừ buổi")}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-orange-600/20 transition-all cursor-pointer"
              >
                <UserCheck className="w-4 h-4 text-white" />
                Đồng ý hoàn thành & Trừ buổi
              </button>

              <div className="flex gap-3">
                <button 
                  onClick={() => updateSessionStatus(selectedSession.id, "rescheduled", "Đã dời lịch buổi dạy")}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-850 text-zinc-300 border border-zinc-800 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                  Dời Lịch
                </button>
                <button 
                  onClick={() => updateSessionStatus(selectedSession.id, "absent", "Báo học viên vắng mặt")}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-850 text-orange-500 border border-orange-500/10 rounded-xl font-bold text-[11px] flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                >
                  <UserX className="w-3.5 h-3.5 text-orange-500" />
                  Học Viên Vắng
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
