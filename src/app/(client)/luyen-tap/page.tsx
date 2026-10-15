"use client";

import React, { useState } from "react";
import Link from "next/link";
import {
  Dumbbell,
  Calendar,
  Clock,
  Play,
  CheckCircle,
  ChevronRight,
  Sparkles,
  User,
  Award,
  ArrowRight,
  TrendingUp,
  MessageSquare,
  Video,
  Loader2,
} from "lucide-react";
import { api } from "@/lib/api-client";
import {
  ExerciseItem,
  ExerciseDetailModal,
} from "@/components/client/exercises";

interface WorkoutSession {
  id: string;
  dayLabel: string;
  name: string;
  duration: string;
  coach: string;
  completed: boolean;
  active: boolean;
  exercises: {
    number: string;
    name: string;
    category: string;
    note: string;
    setsReps: string;
    rest: string;
  }[];
}

export default function ClientWorkoutsPage() {
  const [selectedSessionId, setSelectedSessionId] = useState<string>("1");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal xem kỹ thuật bài tập
  const [guideExercise, setGuideExercise] = useState<ExerciseItem | null>(null);
  const [isGuideOpen, setIsGuideOpen] = useState(false);
  const [activeGuideName, setActiveGuideName] = useState<string | null>(null);

  const handleOpenExerciseGuide = async (
    name: string,
    category: string,
    note: string
  ) => {
    setActiveGuideName(name);
    try {
      const res = await api.get<{ data: ExerciseItem[] }>("/api/exercises", {
        params: { search: name, isCustom: "false", limit: 1 },
      });
      if (res.data && res.data.length > 0) {
        setGuideExercise(res.data[0]);
      } else {
        setGuideExercise({
          id: "temp",
          name,
          muscle_group: category,
          equipment: null,
          level: "Mới bắt đầu",
          videoUrl: null,
          instruction: note,
          isCustom: false,
          acc_id: null,
        });
      }
      setIsGuideOpen(true);
    } catch {
      setGuideExercise({
        id: "temp",
        name,
        muscle_group: category,
        equipment: null,
        level: "Mới bắt đầu",
        videoUrl: null,
        instruction: note,
        isCustom: false,
        acc_id: null,
      });
      setIsGuideOpen(true);
    } finally {
      setActiveGuideName(null);
    }
  };

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const sessions: WorkoutSession[] = [
    {
      id: "1",
      dayLabel: "Thứ Hai (Day 1)",
      name: "Lower Body Focus (Đùi & Mông)",
      duration: "60-75 phút",
      coach: "PT Lê Minh Quân",
      completed: true,
      active: false,
      exercises: [
        {
          number: "01",
          name: "Barbell Back Squat",
          category: "Đùi trước",
          note: "Giữ lưng thẳng, hạ hông sâu song song với sàn. Cố gắng kiểm soát nhịp đi xuống.",
          setsReps: "4 Sets x 8 Reps (80kg)",
          rest: "90s"
        },
        {
          number: "02",
          name: "Romanian Deadlift",
          category: "Đùi sau / Mông",
          note: "Gập người từ hông, đẩy mông ra sau, cảm nhận độ căng đùi sau tối đa.",
          setsReps: "3 Sets x 10 Reps (70kg)",
          rest: "60s"
        },
        {
          number: "03",
          name: "Leg Press",
          category: "Đùi trước / Bắp chuối",
          note: "Đẩy máy bằng lòng bàn chân, không khóa khớp gối ở đỉnh chuyển động.",
          setsReps: "3 Sets x 12 Reps (120kg)",
          rest: "60s"
        }
      ]
    },
    {
      id: "2",
      dayLabel: "Thứ Tư (Day 2)",
      name: "Upper Body Focus (Ngực, Vai & Tay)",
      duration: "50-60 phút",
      coach: "PT Lê Minh Quân",
      completed: false,
      active: true,
      exercises: [
        {
          number: "01",
          name: "Incline Dumbbell Bench Press",
          category: "Ngực trên",
          note: "Hạ tạ chậm sâu góc khủy tay 45 độ so với người, đẩy lên dứt khoát.",
          setsReps: "4 Sets x 10 Reps (25kg mỗi bên)",
          rest: "90s"
        },
        {
          number: "02",
          name: "Lat Pulldown",
          category: "Lưng xô",
          note: "Ưỡn nhẹ ngực, kéo thanh đòn sát ngực trên, siết chặt cơ lưng rộng.",
          setsReps: "4 Sets x 12 Reps (55kg)",
          rest: "60s"
        },
        {
          number: "03",
          name: "Seated Dumbbell Shoulder Press",
          category: "Vai",
          note: "Giữ thẳng cột sống lưng, ép chặt core khi đẩy tạ lên cao.",
          setsReps: "3 Sets x 10 Reps (16kg)",
          rest: "60s"
        }
      ]
    },
    {
      id: "3",
      dayLabel: "Thứ Sáu (Day 3)",
      name: "Cardio & Core (Tim mạch & Bụng)",
      duration: "40-45 phút",
      coach: "PT Lê Minh Quân",
      completed: false,
      active: false,
      exercises: [
        {
          number: "01",
          name: "Rowing Machine",
          category: "Cardio",
          note: "Dùng lực chân đẩy trước, sau đó dùng lưng tay kéo tay chèo sát bụng.",
          setsReps: "20 phút (Mức kháng lực 6)",
          rest: "--"
        },
        {
          number: "02",
          name: "Hanging Leg Raise",
          category: "Bụng dưới",
          note: "Đu xà, cuộn hông kéo chân lên cao, hạn chế đung đưa người.",
          setsReps: "3 Sets x 15 Reps",
          rest: "45s"
        },
        {
          number: "03",
          name: "Plank",
          category: "Core",
          note: "Giữ cơ thể thẳng từ đầu đến gót chân, siết chặt cơ bụng và mông.",
          setsReps: "3 Sets x 60 giây",
          rest: "45s"
        }
      ]
    }
  ];

  const selectedSession = sessions.find(s => s.id === selectedSessionId) || sessions[0];
  const completedCount = sessions.filter(s => s.completed).length;

  return (
    <div className="min-h-screen bg-[#070b13] pb-24 text-zinc-100 antialiased relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 font-bold px-6 py-3 rounded-full shadow-lg shadow-emerald-500/20 z-50 flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================== */}
      {/* DESKTOP VIEW (lg and above) */}
      {/* ========================================== */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-8 max-w-7xl mx-auto py-6 px-4">
        
        {/* Left Column: Weekly Schedule & Selectors (4 cols) */}
        <div className="col-span-4 flex flex-col space-y-6">
          <div>
            <h1 className="text-2xl font-black text-white tracking-tight">Lộ trình của bạn</h1>
            <p className="text-xs text-zinc-400 mt-1">Xem kế hoạch và tiến trình huấn luyện viên thiết kế</p>
          </div>

          {/* Progress Card */}
          <div className="glass-panel p-5 rounded-2xl border border-[#1a2438] bg-[#0c1424]/40 space-y-4">
            <div className="flex justify-between items-center">
              <div>
                <span className="text-[10px] text-zinc-550 uppercase font-bold tracking-wider">Tiến độ tuần này</span>
                <h4 className="text-lg font-black text-white mt-1">{completedCount} trong số {sessions.length} buổi</h4>
              </div>
              <div className="flex gap-1.5">
                {sessions.map((s, idx) => (
                  <span 
                    key={s.id}
                    className={`w-3.5 h-7 rounded-md transition-all duration-300 ${
                      s.completed 
                        ? "bg-emerald-500 shadow-md shadow-emerald-500/20" 
                        : "bg-[#070b13] border border-[#1a2438]"
                    }`}
                  />
                ))}
              </div>
            </div>
            
            <div className="bg-[#121c32]/50 rounded-xl p-3.5 border border-[#1a2b4b]/60 flex items-center gap-3">
              <Award className="w-8 h-8 text-amber-500 flex-shrink-0" />
              <div className="text-xs text-zinc-300 leading-snug">
                Hoàn thành thêm **1 buổi tập** nữa để đạt huy hiệu **Chăm Chỉ Tuần**!
              </div>
            </div>
          </div>

          {/* Quick link to Exercise library */}
          <Link
            href="/bai-tap"
            className="flex items-center justify-between p-4 rounded-2xl bg-[#0c1424] hover:bg-[#121c32] border border-[#1a2438] hover:border-emerald-500/40 transition group"
          >
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Video className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white group-hover:text-emerald-300 transition-colors">
                  Thư viện bài tập & Video
                </h4>
                <p className="text-[10px] text-zinc-400">
                  Xem kỹ thuật chuẩn, nhịp thở & lỗi sai
                </p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </Link>

          {/* Sessions List */}
          <div className="space-y-3">
            <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Lịch tập tuần này</h3>
            <div className="space-y-3">
              {sessions.map((s) => (
                <div 
                  key={s.id}
                  onClick={() => setSelectedSessionId(s.id)}
                  className={`border rounded-2xl p-4 cursor-pointer transition-all duration-200 flex justify-between items-center ${
                    selectedSessionId === s.id 
                      ? "bg-[#121c32] border-orange-500/40 shadow-lg" 
                      : "bg-[#0c1424]/50 border-zinc-800/60 hover:bg-[#121c32]/35"
                  }`}
                >
                  <div className="space-y-1 min-w-0 pr-2">
                    <span className="text-[9px] font-extrabold text-zinc-500 uppercase tracking-wider block">{s.dayLabel}</span>
                    <h4 className="font-bold text-white text-sm truncate leading-snug">{s.name}</h4>
                    <span className="text-[10px] text-zinc-400 flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-zinc-500" /> {s.duration}
                    </span>
                  </div>
                  
                  <div className="flex items-center gap-2">
                    {s.completed ? (
                      <span className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full text-[9px] font-bold">
                        Đã xong
                      </span>
                    ) : s.active ? (
                      <span className="bg-orange-500/10 border border-orange-500/20 text-orange-500 px-2 py-0.5 rounded-full text-[9px] font-bold animate-pulse">
                        Đang diễn ra
                      </span>
                    ) : (
                      <span className="bg-zinc-800/80 border border-zinc-700/50 text-zinc-400 px-2 py-0.5 rounded-full text-[9px] font-bold">
                        Chờ
                      </span>
                    )}
                    <ChevronRight className="w-4 h-4 text-zinc-650" />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        {/* Right Column: Workout Details (8 cols) */}
        <div className="col-span-8">
          <div className="glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 space-y-6">
            
            {/* Session Header banner card */}
            <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#121c32] to-[#070b13] p-6 border border-[#1a2b4b] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-2">
                <div className="flex gap-2 items-center flex-wrap">
                  <span className="px-2 py-0.5 bg-orange-500/10 text-orange-500 border border-orange-500/20 text-[10px] font-bold rounded uppercase tracking-wider">
                    {selectedSession.dayLabel}
                  </span>
                  <span className="text-[10px] text-zinc-400 bg-zinc-900 border border-zinc-800 px-2 py-0.5 rounded">
                    Thời gian: {selectedSession.duration}
                  </span>
                </div>
                <h2 className="text-xl font-black text-white tracking-wide">{selectedSession.name}</h2>
                <p className="text-xs text-zinc-400 flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-zinc-550" /> Người giao giáo án: **{selectedSession.coach}**
                </p>
              </div>

              {!selectedSession.completed && (
                <button 
                  onClick={() => showToast("Bắt đầu bài tập. Cố lên nhé!")}
                  className="px-5 py-3 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-zinc-950 font-black text-xs rounded-xl flex items-center gap-1.5 shadow-lg shadow-emerald-500/15 cursor-pointer active:scale-95 transition-all"
                >
                  <Play className="w-4 h-4 fill-zinc-950 stroke-zinc-950" />
                  BẮT ĐẦU TẬP
                </button>
              )}
            </div>

            {/* Exercises list card detail */}
            <div className="space-y-4">
              <h3 className="text-xs font-bold text-zinc-500 uppercase tracking-widest pl-1">Cơ cấu buổi tập ({selectedSession.exercises.length} bài)</h3>
              <div className="space-y-3">
                {selectedSession.exercises.map((ex, idx) => (
                  <div 
                    key={idx}
                    className="bg-[#121c32]/50 border border-[#1a2b4b]/60 rounded-2xl p-4 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-[#223b6b] transition-all"
                  >
                    <div className="flex gap-4 items-start">
                      <span className="w-10 h-10 rounded-xl bg-[#0a0f1d] border border-[#1a2438] flex items-center justify-center font-bold text-sm text-zinc-450 flex-shrink-0">
                        {ex.number}
                      </span>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h4 className="font-extrabold text-white text-sm">{ex.name}</h4>
                          <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold rounded">
                            {ex.category}
                          </span>
                        </div>
                        <p className="text-xs text-zinc-400 leading-relaxed pr-6">{ex.note}</p>
                        <div className="pt-1.5 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              handleOpenExerciseGuide(ex.name, ex.category, ex.note)
                            }
                            disabled={activeGuideName === ex.name}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
                          >
                            {activeGuideName === ex.name ? (
                              <Loader2 className="w-3 h-3 animate-spin text-emerald-400" />
                            ) : (
                              <Video className="w-3 h-3" />
                            )}
                            <span>Xem video & kỹ thuật</span>
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="text-left md:text-right flex-shrink-0 border-t md:border-t-0 border-zinc-800/80 pt-3 md:pt-0 w-full md:w-auto">
                      <p className="text-sm font-bold text-white">{ex.setsReps}</p>
                      <p className="text-[10px] text-zinc-500 mt-1">Nghỉ giữa hiệp: **{ex.rest}**</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

      </div>

      {/* =================================================== */}
      {/* MOBILE VIEW INTERFACE (below lg screen) */}
      {/* =================================================== */}
      <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
        
        {/* Mobile Header */}
        <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-white tracking-wide">Lộ trình & Giáo án</h1>
            <p className="text-[10px] text-zinc-500 uppercase font-bold tracking-wider mt-0.5">Tiến độ tuần: {completedCount}/{sessions.length} buổi</p>
          </div>
          <Award className="w-6 h-6 text-orange-500" />
        </div>

        {/* Mobile Content Scroll */}
        <div className="flex-1 px-5 py-4 space-y-5 pb-28">
          
          {/* Quick link to Exercise library on mobile */}
          <Link
            href="/bai-tap"
            className="flex items-center justify-between p-3.5 rounded-2xl bg-[#0c1424] border border-[#1a2438] hover:border-emerald-500/40 transition"
          >
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <Video className="w-4 h-4" />
              </div>
              <div>
                <h4 className="text-xs font-bold text-white">Thư viện bài tập & Video</h4>
                <p className="text-[10px] text-zinc-400">Xem video thị phạm, nhịp thở & tư thế</p>
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-zinc-500" />
          </Link>

          {/* Day list navigation tabs */}
          <div className="flex gap-2 overflow-x-auto pb-1 select-none">
            {sessions.map((s) => (
              <button
                key={s.id}
                onClick={() => setSelectedSessionId(s.id)}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
                  selectedSessionId === s.id
                    ? "bg-orange-600 border-orange-600 text-white shadow-md shadow-orange-600/15"
                    : "bg-zinc-900/80 border-zinc-800/40 text-zinc-400"
                }`}
              >
                {s.dayLabel.split(" ")[0]}
              </button>
            ))}
          </div>

          {/* Current selected Session Banner */}
          <div className="bg-[#121c33] border border-[#1a2b4a] rounded-2xl p-4 space-y-2.5 shadow-md">
            <div className="flex justify-between items-start">
              <div>
                <span className="px-2 py-0.5 bg-orange-500/10 text-orange-500 border border-orange-500/20 text-[9px] font-bold rounded uppercase tracking-wider">
                  {selectedSession.dayLabel}
                </span>
                <h3 className="font-extrabold text-white text-base mt-1.5 leading-snug">{selectedSession.name}</h3>
              </div>
              
              {selectedSession.completed ? (
                <span className="bg-emerald-500/15 text-emerald-400 text-[10px] px-2 py-0.5 rounded font-semibold shrink-0">
                  Hoàn thành
                </span>
              ) : selectedSession.active ? (
                <span className="bg-orange-500/15 text-orange-500 text-[10px] px-2 py-0.5 rounded font-semibold shrink-0 animate-pulse">
                  Hôm nay
                </span>
              ) : (
                <span className="bg-zinc-800 text-zinc-400 text-[10px] px-2 py-0.5 rounded font-semibold shrink-0">
                  Chưa tập
                </span>
              )}
            </div>

            <div className="text-xs text-zinc-400 flex items-center justify-between border-t border-zinc-800/80 pt-2.5">
              <span>Độ dài: **{selectedSession.duration}**</span>
              <span>PT: **{selectedSession.coach.split(" ").slice(-2).join(" ")}**</span>
            </div>
          </div>

          {/* Exercises Feed */}
          <div className="space-y-4">
            <h4 className="text-xs font-bold text-zinc-550 uppercase tracking-widest pl-1">Danh sách bài tập</h4>
            
            {selectedSession.exercises.map((ex, idx) => (
              <div 
                key={idx}
                className="bg-[#121c32]/85 border border-[#1a2b4b]/80 rounded-2xl p-4 space-y-3 shadow-sm"
              >
                <div className="flex justify-between items-center">
                  <div className="flex items-center gap-2">
                    <span className="w-8 h-8 rounded-lg bg-[#0a0f1d] border border-zinc-850 flex items-center justify-center font-bold text-xs text-zinc-450">
                      {ex.number}
                    </span>
                    <h4 className="font-extrabold text-white text-sm">{ex.name}</h4>
                  </div>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[9px] font-bold rounded">
                    {ex.category}
                  </span>
                </div>

                <p className="text-xs text-zinc-400 leading-relaxed bg-[#0a0f1d]/50 p-2.5 rounded-xl border border-zinc-900">
                  {ex.note}
                </p>

                <div className="pt-1 flex items-center justify-between">
                  <button
                    type="button"
                    onClick={() =>
                      handleOpenExerciseGuide(ex.name, ex.category, ex.note)
                    }
                    disabled={activeGuideName === ex.name}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-400 hover:text-emerald-300 transition cursor-pointer"
                  >
                    {activeGuideName === ex.name ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                    ) : (
                      <Video className="w-3.5 h-3.5" />
                    )}
                    <span>Xem video & kỹ thuật</span>
                  </button>
                </div>

                <div className="flex justify-between items-center text-xs pt-1 border-t border-zinc-800/40">
                  <span className="text-zinc-500">Mục tiêu:</span>
                  <span className="font-bold text-white">{ex.setsReps}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-zinc-500">Thời gian nghỉ:</span>
                  <span className="font-bold text-slate-350">{ex.rest}</span>
                </div>
              </div>
            ))}
          </div>

          {/* Floating start play training button */}
          {!selectedSession.completed && (
            <button
              onClick={() => showToast("Bắt đầu bài tập thôi nào!")}
              className="w-full py-4 bg-gradient-to-r from-emerald-500 to-cyan-500 text-zinc-950 font-black text-sm rounded-2xl shadow-lg shadow-emerald-500/20 active:scale-98 transition-all flex items-center justify-center gap-2"
            >
              <Play className="w-4 h-4 fill-zinc-950 stroke-zinc-950" />
              BẮT ĐẦU TẬP LUYỆN NGAY
            </button>
          )}

        </div>

      </div>

      {/* Modal xem chi tiết kỹ thuật bài tập */}
      <ExerciseDetailModal
        exercise={guideExercise}
        isOpen={isGuideOpen}
        onClose={() => setIsGuideOpen(false)}
      />

    </div>
  );
}
