import React from "react";

export default function ClientWorkoutsPage() {
  return (
    <div className="space-y-8 animate-fade-in text-zinc-300">
      {/* Top Header & Weekly Goal Progress */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight">Lộ trình & Giáo án</h1>
          <p className="text-zinc-400 text-sm mt-1">Xem kế hoạch tập luyện tuần này của bạn từ huấn luyện viên</p>
        </div>
        
        {/* Weekly Goal Card */}
        <div className="glass-panel px-6 py-4 rounded-xl flex items-center gap-4 bg-[#0d1527] border border-[#1a2438] shadow-md">
          <div className="text-left">
            <span className="text-[10px] text-zinc-500 uppercase font-bold tracking-widest">Tiến độ tuần này</span>
            <p className="text-base font-bold text-white">2 trong số 4 buổi</p>
          </div>
          <div className="flex gap-1">
            <span className="w-2.5 h-6 rounded bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
            <span className="w-2.5 h-6 rounded bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.3)]" />
            <span className="w-2.5 h-6 rounded bg-[#070b13] border border-[#1a2438]" />
            <span className="w-2.5 h-6 rounded bg-[#070b13] border border-[#1a2438]" />
          </div>
        </div>
      </div>

      {/* Routine Detail Card */}
      <div className="glass-panel rounded-2xl overflow-hidden bg-[#0d1527] border border-[#1a2438] shadow-lg">
        {/* Card Banner header */}
        <div className="p-6 bg-gradient-to-r from-[#0b0f19] to-[#121c30] text-white border-b border-[#1a2438] flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-semibold rounded-md uppercase tracking-wider">
              Hôm nay
            </span>
            <h2 className="text-xl font-bold mt-2">Lower Body Focus (Tập Đùi & Mông)</h2>
            <p className="text-xs text-zinc-400 mt-1">Được giao bởi PT Nguyễn Văn A • Ước tính: 60-75 phút</p>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs text-zinc-400">Tổng số bài tập</p>
            <p className="text-xl font-black text-emerald-400">3 bài tập chính</p>
          </div>
        </div>

        {/* Exercises list */}
        <div className="p-6 space-y-4 bg-[#0a0f1d]/40">
          {/* Ex 1 */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-[#1a2438] bg-[#070b13] hover:border-emerald-500/30 transition-colors gap-4">
            <div className="flex gap-4 items-start">
              <span className="w-10 h-10 rounded-lg bg-[#0d1527] border border-[#1a2438] flex items-center justify-center font-bold text-zinc-400">
                01
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-extrabold text-white">Barbell Back Squat</h4>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded">
                    Đùi trước
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">Cách tập: Giữ lưng thẳng, hạ hông sâu song song với sàn.</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm font-bold text-zinc-200">4 Sets x 8 Reps</p>
              <p className="text-xs text-zinc-500 mt-0.5">Nghỉ giữa Set: 90s</p>
            </div>
          </div>

          {/* Ex 2 */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-[#1a2438] bg-[#070b13] hover:border-emerald-500/30 transition-colors gap-4">
            <div className="flex gap-4 items-start">
              <span className="w-10 h-10 rounded-lg bg-[#0d1527] border border-[#1a2438] flex items-center justify-center font-bold text-zinc-400">
                02
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-extrabold text-white">Romanian Deadlift</h4>
                  <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-400 text-[10px] font-bold rounded">
                    Đùi sau / Mông
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">Cách tập: Gập người từ hông, cảm nhận độ căng đùi sau.</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm font-bold text-zinc-200">3 Sets x 10 Reps</p>
              <p className="text-xs text-zinc-500 mt-0.5">Nghỉ giữa Set: 60s</p>
            </div>
          </div>

          {/* Ex 3 */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-[#1a2438] bg-[#070b13] hover:border-emerald-500/30 transition-colors gap-4">
            <div className="flex gap-4 items-start">
              <span className="w-10 h-10 rounded-lg bg-[#0d1527] border border-[#1a2438] flex items-center justify-center font-bold text-zinc-400">
                03
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-extrabold text-white">Leg Press</h4>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-400 text-[10px] font-bold rounded">
                    Đùi trước / Bắp chuối
                  </span>
                </div>
                <p className="text-xs text-zinc-400 mt-1">Cách tập: Đẩy máy bằng lòng bàn chân, không khóa khớp gối.</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm font-bold text-zinc-200">3 Sets x 12 Reps</p>
              <p className="text-xs text-zinc-500 mt-0.5">Nghỉ giữa Set: 60s</p>
            </div>
          </div>

          {/* Start Button with Pulse animation */}
          <button className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-zinc-950 font-black py-3.5 px-6 rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 animate-pulse-slow">
            Bắt đầu tập luyện ngay (Workout Player)
          </button>
        </div>
      </div>
    </div>
  );
}

