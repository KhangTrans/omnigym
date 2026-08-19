import React from "react";

export default function ClientWorkoutsPage() {
  return (
    <div className="space-y-8 animate-fade-in">
      {/* Top Header & Weekly Goal Progress */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-50">Lộ trình & Giáo án</h1>
          <p className="text-zinc-500 dark:text-zinc-400">Xem kế hoạch tập luyện tuần này của bạn từ huấn luyện viên</p>
        </div>
        
        {/* Weekly Goal Card */}
        <div className="glass-panel px-6 py-4 rounded-xl flex items-center gap-4 bg-gradient-to-r from-zinc-50/50 to-white dark:from-zinc-900/40 dark:to-[#0c101c]/40">
          <div className="text-left">
            <span className="text-[10px] text-zinc-400 uppercase font-bold tracking-widest">Tiến độ tuần này</span>
            <p className="text-base font-bold text-zinc-800 dark:text-zinc-200">2 trong số 4 buổi</p>
          </div>
          <div className="flex gap-1">
            <span className="w-2.5 h-6 rounded bg-emerald-500" />
            <span className="w-2.5 h-6 rounded bg-emerald-500" />
            <span className="w-2.5 h-6 rounded bg-zinc-200 dark:bg-zinc-800" />
            <span className="w-2.5 h-6 rounded bg-zinc-200 dark:bg-zinc-800" />
          </div>
        </div>
      </div>

      {/* Routine Detail Card */}
      <div className="glass-panel rounded-2xl overflow-hidden">
        {/* Card Banner header */}
        <div className="p-6 bg-gradient-to-r from-[#0b0f19] to-[#121c30] text-white border-b border-zinc-200/10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 text-xs font-semibold rounded-md">
              Hôm nay
            </span>
            <h2 className="text-xl font-bold mt-2">Lower Body Focus (Tập Đùi & Mông)</h2>
            <p className="text-xs text-zinc-450 dark:text-zinc-400 mt-1">Được giao bởi PT Nguyễn Văn A • Ước tính: 60-75 phút</p>
          </div>
          <div className="text-left md:text-right">
            <p className="text-xs text-zinc-400">Tổng số bài tập</p>
            <p className="text-xl font-black text-emerald-400">3 bài tập chính</p>
          </div>
        </div>

        {/* Exercises list */}
        <div className="p-6 space-y-4 bg-white/40 dark:bg-zinc-900/20">
          {/* Ex 1 */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800/40 bg-white/70 dark:bg-[#0b0f19]/40 hover:border-emerald-500/30 dark:hover:border-emerald-500/20 transition-colors gap-4">
            <div className="flex gap-4 items-start">
              <span className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-zinc-600 dark:text-zinc-400">
                01
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-zinc-850 dark:text-zinc-100">Barbell Back Squat</h4>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded">
                    Đùi trước
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-1">Cách tập: Giữ lưng thẳng, hạ hông sâu song song với sàn.</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">4 Sets x 8 Reps</p>
              <p className="text-xs text-zinc-400 mt-0.5">Nghỉ giữa Set: 90s</p>
            </div>
          </div>

          {/* Ex 2 */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800/40 bg-white/70 dark:bg-[#0b0f19]/40 hover:border-emerald-500/30 dark:hover:border-emerald-500/20 transition-colors gap-4">
            <div className="flex gap-4 items-start">
              <span className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-zinc-600 dark:text-zinc-400">
                02
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-zinc-850 dark:text-zinc-100">Romanian Deadlift</h4>
                  <span className="px-2 py-0.5 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 text-[10px] font-bold rounded">
                    Đùi sau / Mông
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-1">Cách tập: Gập người từ hông, cảm nhận độ căng đùi sau.</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">3 Sets x 10 Reps</p>
              <p className="text-xs text-zinc-400 mt-0.5">Nghỉ giữa Set: 60s</p>
            </div>
          </div>

          {/* Ex 3 */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center p-4 rounded-xl border border-zinc-200/60 dark:border-zinc-800/40 bg-white/70 dark:bg-[#0b0f19]/40 hover:border-emerald-500/30 dark:hover:border-emerald-500/20 transition-colors gap-4">
            <div className="flex gap-4 items-start">
              <span className="w-10 h-10 rounded-lg bg-zinc-100 dark:bg-zinc-800 flex items-center justify-center font-bold text-zinc-600 dark:text-zinc-400">
                03
              </span>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className="font-semibold text-zinc-850 dark:text-zinc-100">Leg Press</h4>
                  <span className="px-2 py-0.5 bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 text-[10px] font-bold rounded">
                    Đùi trước / Bắp chuối
                  </span>
                </div>
                <p className="text-xs text-zinc-500 mt-1">Cách tập: Đẩy máy bằng lòng bàn chân, không khóa khớp gối.</p>
              </div>
            </div>
            <div className="text-left sm:text-right">
              <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">3 Sets x 12 Reps</p>
              <p className="text-xs text-zinc-400 mt-0.5">Nghỉ giữa Set: 60s</p>
            </div>
          </div>

          {/* Start Button with Pulse animation */}
          <button className="w-full mt-4 bg-gradient-to-r from-emerald-500 to-cyan-500 hover:from-emerald-600 hover:to-cyan-600 text-white font-bold py-3.5 px-6 rounded-xl shadow-lg shadow-emerald-500/25 hover:shadow-xl transition-all duration-300 hover:-translate-y-0.5 animate-pulse-slow">
            Bắt đầu tập luyện ngay (Workout Player)
          </button>
        </div>
      </div>
    </div>
  );
}

