"use client";

import React, { useState } from "react";
import {
  CalendarDays,
  ListTodo,
  AlertOctagon,
  Plus,
  Calendar,
  CheckCircle2,
  X,
  PhoneCall,
  Clock,
  User,
  Activity,
  UserCheck,
  Send,
  Building,
  RefreshCw,
  Award
} from "lucide-react";

// Mock data structures
interface WorkoutClass {
  id: string;
  timeSlot: string; // "08:00 - 09:30", etc.
  memberName: string;
  ptName: string;
  subject: string;
  status: "Sắp diễn ra" | "Đã hoàn thành" | "Vắng mặt";
  branch: string;
}

interface CheckinLog {
  id: string;
  time: string;
  memberName: string;
  method: "Thẻ từ NFC" | "Số điện thoại";
  cardCode: string;
  branch: string;
}

interface ChurnAlert {
  id: string;
  memberName: string;
  phone: string;
  inactiveDays: number;
  lastActive: string;
  ptAssigned: string;
  assignedPtToCall?: string;
}

export default function AdminSchedulePage() {
  const [activeTab, setActiveTab] = useState<"calendar" | "log" | "churn">("calendar");
  const [selectedDate, setSelectedDate] = useState("2026-08-23");
  const [ptFilter, setPtFilter] = useState("Tất cả PT");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modals state
  const [selectedClass, setSelectedClass] = useState<WorkoutClass | null>(null);
  const [selectedChurn, setSelectedChurn] = useState<ChurnAlert | null>(null);
  const [isNewClassOpen, setIsNewClassOpen] = useState(false);
  const [isManualCheckinOpen, setIsManualCheckinOpen] = useState(false);

  // New Class Form State
  const [newClass, setNewClass] = useState({
    timeSlot: "08:00 - 09:30",
    memberName: "",
    ptName: "Lê Văn Tiến",
    subject: "Tăng cơ giảm mỡ",
    branch: "Chi nhánh Quận 1"
  });

  // Manual Check-in Form State
  const [manualCheckin, setManualCheckin] = useState({
    cardCode: "",
    memberName: "",
    branch: "Chi nhánh Quận 1"
  });

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. Classes State
  const [classes, setClasses] = useState<WorkoutClass[]>([
    { id: "class-1", timeSlot: "06:00 - 07:30", memberName: "Trần Duy Khang", ptName: "Lê Văn Tiến", subject: "Tăng cơ cơ bản", status: "Sắp diễn ra", branch: "Chi nhánh Quận 1" },
    { id: "class-2", timeSlot: "08:00 - 09:30", memberName: "Nguyễn Văn Hùng", ptName: "Nguyễn Thị Mai", subject: "Cardio giảm mỡ", status: "Đã hoàn thành", branch: "Chi nhánh Cần Thơ" },
    { id: "class-3", timeSlot: "10:00 - 11:30", memberName: "Phạm Hải Đăng", ptName: "Phạm Quốc Bảo", subject: "Sức mạnh Powerlifting", status: "Vắng mặt", branch: "Chi nhánh Quận 1" },
    { id: "class-4", timeSlot: "14:00 - 15:30", memberName: "Lê Quang Minh", ptName: "Hoàng Thanh Hà", subject: "Giãn cơ trị liệu", status: "Sắp diễn ra", branch: "Chi nhánh Quận 1" },
    { id: "class-5", timeSlot: "17:00 - 18:30", memberName: "Trần Duy Khang", ptName: "Lê Văn Tiến", subject: "Tăng cơ chuyên sâu", status: "Sắp diễn ra", branch: "Chi nhánh Quận 1" },
    { id: "class-6", timeSlot: "19:00 - 20:30", memberName: "Vũ Hải Đăng", ptName: "Đỗ Hoàng Long", subject: "Thể lực kháng lực", status: "Sắp diễn ra", branch: "Chi nhánh Cần Thơ" }
  ]);

  // 2. Check-in Logs State
  const [checkinLogs, setCheckinLogs] = useState<CheckinLog[]>([
    { id: "log-1", time: "23:15:42", memberName: "Trần Duy Khang", method: "Thẻ từ NFC", cardCode: "OG-2026-8812", branch: "Chi nhánh Quận 1" },
    { id: "log-2", time: "22:48:10", memberName: "Nguyễn Văn Hùng", method: "Số điện thoại", cardCode: "0912345678", branch: "Chi nhánh Cần Thơ" },
    { id: "log-3", time: "21:30:15", memberName: "Vũ Hải Đăng", method: "Thẻ từ NFC", cardCode: "OG-2025-7733", branch: "Chi nhánh Quận 1" },
    { id: "log-4", time: "20:15:02", memberName: "Lê Quang Minh", method: "Thẻ từ NFC", cardCode: "OG-2026-1188", branch: "Chi nhánh Quận 1" }
  ]);

  // 3. AI Churn alerts State
  const [churnAlerts, setChurnAlerts] = useState<ChurnAlert[]>([
    { id: "churn-1", memberName: "Phạm Minh Thư", phone: "0987 654 321", inactiveDays: 14, lastActive: "08/08/2026", ptAssigned: "Nguyễn Thị Mai" },
    { id: "churn-2", memberName: "Trần Hoàng Bách", phone: "0909 334 455", inactiveDays: 11, lastActive: "11/08/2026", ptAssigned: "Lê Văn Tiến" },
    { id: "churn-3", memberName: "Nguyễn Lan Vy", phone: "0911 556 677", inactiveDays: 18, lastActive: "04/08/2026", ptAssigned: "Phạm Quốc Bảo" }
  ]);

  // Action methods
  const handleMarkClassComplete = (id: string, name: string) => {
    setClasses(classes.map(c => c.id === id ? { ...c, status: "Đã hoàn thành" } : c));
    setSelectedClass(null);
    triggerToast(`Đã xác nhận hoàn thành ca tập và trừ 1 buổi của Hội viên ${name}!`);
  };

  const handleClassReschedule = (id: string, newTime: string) => {
    setClasses(classes.map(c => c.id === id ? { ...c, timeSlot: newTime, status: "Sắp diễn ra" } : c));
    setSelectedClass(null);
    triggerToast(`Đã dời lịch ca tập sang khung giờ ${newTime}.`);
  };

  const handleAddNewClass = (e: React.FormEvent) => {
    e.preventDefault();
    const newClassObj: WorkoutClass = {
      id: `class-${Date.now()}`,
      timeSlot: newClass.timeSlot,
      memberName: newClass.memberName,
      ptName: newClass.ptName,
      subject: newClass.subject,
      status: "Sắp diễn ra",
      branch: newClass.branch
    };

    setClasses([...classes, newClassObj]);
    setIsNewClassOpen(false);
    setNewClass({ timeSlot: "08:00 - 09:30", memberName: "", ptName: "Lê Văn Tiến", subject: "Tăng cơ giảm mỡ", branch: "Chi nhánh Quận 1" });
    triggerToast(`Đã xếp ca dạy thành công cho HLV ${newClass.ptName}!`);
  };

  const handleManualCheckin = (e: React.FormEvent) => {
    e.preventDefault();
    const now = new Date();
    const timeStr = now.toTimeString().split(" ")[0];

    const newLog: CheckinLog = {
      id: `log-${Date.now()}`,
      time: timeStr,
      memberName: manualCheckin.memberName || "Hội viên Vãng Lai",
      method: manualCheckin.cardCode.startsWith("0") ? "Số điện thoại" : "Thẻ từ NFC",
      cardCode: manualCheckin.cardCode.toUpperCase(),
      branch: manualCheckin.branch
    };

    setCheckinLogs([newLog, ...checkinLogs]);
    setIsManualCheckinOpen(false);
    setManualCheckin({ cardCode: "", memberName: "", branch: "Chi nhánh Quận 1" });
    triggerToast(`Đã điểm danh thành công cho hội viên!`);
  };

  const handleAssignPtToCall = (churnId: string, ptName: string) => {
    setChurnAlerts(churnAlerts.map(c => {
      if (c.id === churnId) {
        return { ...c, ptAssigned: ptName, assignedPtToCall: ptName };
      }
      return c;
    }));
    setSelectedChurn(null);
    triggerToast(`Đã giao việc cho HLV ${ptName} gọi điện chăm sóc hội viên.`);
  };

  const filteredClasses = classes.filter(c => {
    const matchesPt = ptFilter === "Tất cả PT" || c.ptName === ptFilter;
    return matchesPt;
  });

  return (
    <div className="space-y-6 animate-fade-in text-zinc-100">
      
      {/* Toast Alert */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-[#1e293b] border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl shadow-2xl animate-slide-in">
          <CheckCircle2 className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* HEADER ROW */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <CalendarDays className="w-7 h-7 text-emerald-400" />
            Lịch Dạy PT & Điểm Danh Vào Cổng
          </h1>
          <p className="text-xs text-zinc-400 mt-1">Hệ thống theo dõi ca dạy cá nhân và nhật ký check-in thời gian thực</p>
        </div>
        
        {/* Header Action Buttons */}
        <div className="flex gap-2">
          <button
            onClick={() => setIsManualCheckinOpen(true)}
            className="px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 hover:text-white text-zinc-300 font-bold text-xs rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
          >
            <Clock className="w-4 h-4 text-emerald-500" /> + Điểm Danh Thủ Công
          </button>
          <button
            onClick={() => setIsNewClassOpen(true)}
            className="px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg shadow-emerald-500/10 transition-all flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-4 h-4 shrink-0" /> Xếp Ca Tập
          </button>
        </div>
      </div>

      {/* TAB CONTROL BAR */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/60 pb-4">
        <div className="flex gap-2.5">
          <button
            onClick={() => setActiveTab("calendar")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
              activeTab === "calendar"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            📅 Lịch Dạy Theo Giờ
          </button>
          <button
            onClick={() => setActiveTab("log")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border ${
              activeTab === "log"
                ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            📋 Nhật Ký Điểm Danh (Real-time)
          </button>
          <button
            onClick={() => setActiveTab("churn")}
            className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all border flex items-center gap-1.5 ${
              activeTab === "churn"
                ? "bg-red-500/10 border-red-500/20 text-red-400"
                : "bg-zinc-900 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
            }`}
          >
            <AlertOctagon className="w-3.5 h-3.5" /> AI Cảnh Báo Vắng Tập ({churnAlerts.length})
          </button>
        </div>

        {/* Filters */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 px-3 py-2 bg-[#0c101d] border border-zinc-800 rounded-xl">
            <Calendar className="w-3.5 h-3.5 text-emerald-500" />
            <input
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="bg-transparent border-none text-[10px] text-white focus:outline-none font-bold"
            />
          </div>

          {activeTab === "calendar" && (
            <div className="flex items-center gap-1 px-3 py-2 bg-[#0c101d] border border-zinc-800 rounded-xl">
              <User className="w-3.5 h-3.5 text-emerald-500" />
              <select
                value={ptFilter}
                onChange={(e) => setPtFilter(e.target.value)}
                className="bg-transparent border-none text-[10px] text-white focus:outline-none font-bold cursor-pointer"
              >
                <option value="Tất cả PT" className="bg-[#1e293b]">Tất cả PT</option>
                <option value="Lê Văn Tiến" className="bg-[#1e293b]">Lê Văn Tiến</option>
                <option value="Nguyễn Thị Mai" className="bg-[#1e293b]">Nguyễn Thị Mai</option>
                <option value="Phạm Quốc Bảo" className="bg-[#1e293b]">Phạm Quốc Bảo</option>
                <option value="Hoàng Thanh Hà" className="bg-[#1e293b]">Hoàng Thanh Hà</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: CALENDAR TIMELINE */}
      {activeTab === "calendar" && (
        <div className="bg-[#1e293b] border border-zinc-850 rounded-2xl p-6 shadow-md text-left space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-zinc-800/60">
            <h3 className="text-xs font-black text-white uppercase tracking-widest">Khung giờ huấn luyện ({selectedDate})</h3>
            <div className="flex gap-4 text-[9px] font-bold">
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-blue-500/20 border border-blue-500/40" /> Sắp diễn ra</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-emerald-500/20 border border-emerald-500/40" /> Đã hoàn thành</span>
              <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 rounded bg-red-500/20 border border-red-500/40" /> Vắng mặt</span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 pt-2">
            {filteredClasses.map((c) => {
              const statusColors = 
                c.status === "Đã hoàn thành" ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" :
                c.status === "Vắng mặt" ? "bg-red-500/10 border-red-500/20 text-red-400" :
                "bg-blue-500/10 border-blue-500/20 text-blue-400";
              
              return (
                <div
                  key={c.id}
                  onClick={() => setSelectedClass(c)}
                  className={`border rounded-xl p-4 cursor-pointer hover:scale-[1.01] hover:shadow-lg transition-all ${statusColors}`}
                >
                  <div className="flex justify-between items-start">
                    <span className="px-2 py-0.5 bg-black/30 rounded text-[9px] font-extrabold tracking-wider">{c.timeSlot}</span>
                    <span className="text-[9px] font-bold uppercase">{c.status}</span>
                  </div>
                  <div className="mt-3.5 space-y-1">
                    <h4 className="text-xs font-black text-white">{c.memberName}</h4>
                    <p className="text-[10px] text-zinc-400 font-semibold">HLV: {c.ptName}</p>
                    <p className="text-[9px] text-zinc-500 italic">Môn: {c.subject} ({c.branch})</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* TAB 2: LIVE CHECK-IN LOG */}
      {activeTab === "log" && (
        <div className="bg-[#1e293b] border border-zinc-850 rounded-2xl overflow-hidden shadow-md">
          <div className="p-4 border-b border-zinc-850 bg-slate-900/15 flex items-center justify-between">
            <h3 className="text-xs font-black text-white uppercase tracking-widest">Lịch sử ra vào cổng phòng tập</h3>
            <span className="px-2.5 py-0.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-[8px] font-black rounded-full uppercase tracking-wider">Real-time Active</span>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-800/80 bg-slate-900/30">
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Thời gian</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Tên hội viên</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Mã check-in</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Phương thức quét</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Chi nhánh vào</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {checkinLogs.map((log) => (
                  <tr key={log.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="p-4 font-black text-white flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-emerald-500" />
                      {log.time}
                    </td>
                    <td className="p-4 font-bold text-zinc-200">{log.memberName}</td>
                    <td className="p-4 text-emerald-400 font-extrabold tracking-wider">{log.cardCode}</td>
                    <td className="p-4">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-bold ${log.method === "Thẻ từ NFC" ? "bg-emerald-500/10 text-emerald-400" : "bg-blue-500/10 text-blue-400"}`}>
                        {log.method}
                      </span>
                    </td>
                    <td className="p-4 text-zinc-450 font-bold">{log.branch}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: AI CHURN ALERT */}
      {activeTab === "churn" && (
        <div className="bg-[#1e293b] border border-zinc-850 rounded-2xl overflow-hidden shadow-md">
          <div className="p-4 border-b border-zinc-850 bg-slate-900/15 flex items-center justify-between">
            <h3 className="text-xs font-black text-white uppercase tracking-widest">Danh sách Hội viên có nguy cơ bỏ tập</h3>
            <span className="px-2 py-0.5 bg-red-500/10 border border-red-500/20 text-red-400 text-[8px] font-black rounded uppercase">Cảnh báo hệ thống</span>
          </div>

          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-zinc-800/80 bg-slate-900/30">
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Họ tên hội viên</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Số điện thoại</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Số ngày vắng tập</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">Ngày tập cuối</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider">PT phụ trách</th>
                  <th className="p-4 font-bold text-zinc-400 uppercase tracking-wider text-right">Hành động khẩn cấp</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-850">
                {churnAlerts.map((c) => (
                  <tr key={c.id} className="hover:bg-slate-900/20 transition-colors">
                    <td className="p-4 font-extrabold text-white">{c.memberName}</td>
                    <td className="p-4 text-zinc-350">{c.phone}</td>
                    <td className="p-4 font-black text-red-400">{c.inactiveDays} ngày liên tiếp</td>
                    <td className="p-4 text-zinc-450 font-bold">{c.lastActive}</td>
                    <td className="p-4">
                      <span className="px-2 py-0.5 bg-[#0c101d] text-zinc-300 border border-zinc-800 text-[9px] font-bold rounded">
                        👤 {c.ptAssigned}
                      </span>
                    </td>
                    <td className="p-4 text-right">
                      {c.assignedPtToCall ? (
                        <span className="text-zinc-550 text-[10px] italic font-semibold">Đã phân công HLV gọi điện</span>
                      ) : (
                        <button
                          onClick={() => setSelectedChurn(c)}
                          className="px-3 py-1.5 bg-red-500/10 border border-red-500/20 hover:bg-red-500/25 text-red-400 font-bold text-[10px] rounded-lg transition-all cursor-pointer flex items-center gap-1.5 ml-auto"
                        >
                          <PhoneCall className="w-3.5 h-3.5" /> Giao PT gọi điện
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: CHI TIẾT CA TẬP */}
      {selectedClass && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800 rounded-2xl w-full max-w-[380px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center gap-2">
                <Clock className="w-5 h-5 text-emerald-400" />
                Chi Tiết Ca Tập HLV
              </h3>
              <button onClick={() => setSelectedClass(null)} className="text-zinc-550 hover:text-white">✕</button>
            </div>

            <div className="p-6 space-y-4">
              <div className="bg-[#0c101d]/60 border border-zinc-850 p-4 rounded-xl space-y-2">
                <p className="text-xs text-zinc-400">Hội viên: <span className="font-extrabold text-white">{selectedClass.memberName}</span></p>
                <p className="text-xs text-zinc-400">Huấn luyện viên: <span className="font-extrabold text-white">{selectedClass.ptName}</span></p>
                <p className="text-xs text-zinc-400">Khung giờ: <span className="font-bold text-emerald-400">{selectedClass.timeSlot}</span></p>
                <p className="text-xs text-zinc-400">Nội dung ca dạy: <span className="font-bold text-zinc-200">{selectedClass.subject}</span></p>
              </div>

              <div className="space-y-2 pt-2">
                <button
                  onClick={() => handleMarkClassComplete(selectedClass.id, selectedClass.memberName)}
                  className="w-full py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl shadow-lg transition-colors flex items-center justify-center gap-1.5"
                >
                  <CheckCircle2 className="w-4 h-4" /> Xác nhận hoàn thành - Trừ buổi
                </button>
                
                <div className="border-t border-zinc-800/60 my-2 pt-2" />
                
                <p className="text-[10px] font-bold text-zinc-500 uppercase tracking-widest mb-1.5">Dời lịch / Đổi giờ tập:</p>
                <div className="grid grid-cols-2 gap-2">
                  <button onClick={() => handleClassReschedule(selectedClass.id, "08:00 - 09:30")} className="p-2 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/40 text-[10px] font-bold text-zinc-300 rounded-lg text-center">08:00 - 09:30</button>
                  <button onClick={() => handleClassReschedule(selectedClass.id, "10:00 - 11:30")} className="p-2 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/40 text-[10px] font-bold text-zinc-300 rounded-lg text-center">10:00 - 11:30</button>
                  <button onClick={() => handleClassReschedule(selectedClass.id, "14:00 - 15:30")} className="p-2 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/40 text-[10px] font-bold text-zinc-300 rounded-lg text-center">14:00 - 15:30</button>
                  <button onClick={() => handleClassReschedule(selectedClass.id, "17:00 - 18:30")} className="p-2 bg-zinc-900 border border-zinc-800 hover:border-emerald-500/40 text-[10px] font-bold text-zinc-300 rounded-lg text-center">17:00 - 18:30</button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: GIAO PHÂN CÔNG GỌI CHƠM */}
      {selectedChurn && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800 rounded-2xl w-full max-w-[380px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center gap-2">
                <PhoneCall className="w-4 h-4 text-emerald-400" />
                Giao PT Gọi Điện Chăm Sóc
              </h3>
              <button onClick={() => setSelectedChurn(null)} className="text-zinc-550 hover:text-white">✕</button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-450 leading-relaxed">
                Hội viên <span className="font-extrabold text-white">{selectedChurn.memberName}</span> đã nghỉ tập liên tục <span className="font-bold text-red-400">{selectedChurn.inactiveDays} ngày</span>. Phân công PT liên hệ kiểm tra tình trạng:
              </p>
              
              <div className="space-y-2">
                <p className="text-[9px] font-bold text-zinc-500 uppercase tracking-widest">Chọn huấn luyện viên:</p>
                <button
                  onClick={() => handleAssignPtToCall(selectedChurn.id, "Lê Văn Tiến")}
                  className="w-full p-3 bg-[#0c101d] border border-zinc-800 hover:border-emerald-500/45 text-xs font-bold text-white rounded-xl text-left hover:bg-zinc-900 transition-all flex items-center justify-between"
                >
                  <span>HLV Lê Văn Tiến</span>
                  <Send className="w-3.5 h-3.5 text-emerald-400" />
                </button>
                <button
                  onClick={() => handleAssignPtToCall(selectedChurn.id, "Nguyễn Thị Mai")}
                  className="w-full p-3 bg-[#0c101d] border border-zinc-800 hover:border-emerald-500/45 text-xs font-bold text-white rounded-xl text-left hover:bg-zinc-900 transition-all flex items-center justify-between"
                >
                  <span>HLV Nguyễn Thị Mai</span>
                  <Send className="w-3.5 h-3.5 text-emerald-400" />
                </button>
                <button
                  onClick={() => handleAssignPtToCall(selectedChurn.id, "Phạm Quốc Bảo")}
                  className="w-full p-3 bg-[#0c101d] border border-zinc-800 hover:border-emerald-500/45 text-xs font-bold text-white rounded-xl text-left hover:bg-zinc-900 transition-all flex items-center justify-between"
                >
                  <span>HLV Phạm Quốc Bảo</span>
                  <Send className="w-3.5 h-3.5 text-emerald-400" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MODAL 3: XẾP CA TẬP MỚI */}
      {isNewClassOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800 rounded-2xl w-full max-w-[420px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center gap-2">
                <Calendar className="w-4 h-4 text-emerald-400" />
                Xếp Ca Tập Mới Cho PT & HV
              </h3>
              <button onClick={() => setIsNewClassOpen(false)} className="text-zinc-550 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleAddNewClass}>
              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Tên Hội Viên</label>
                  <input
                    type="text"
                    required
                    placeholder="Nhập tên hội viên..."
                    value={newClass.memberName}
                    onChange={(e) => setNewClass({ ...newClass, memberName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Chọn Huấn Luyện Viên</label>
                    <select
                      value={newClass.ptName}
                      onChange={(e) => setNewClass({ ...newClass, ptName: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none"
                    >
                      <option value="Lê Văn Tiến">Lê Văn Tiến</option>
                      <option value="Nguyễn Thị Mai">Nguyễn Thị Mai</option>
                      <option value="Phạm Quốc Bảo">Phạm Quốc Bảo</option>
                      <option value="Đỗ Hoàng Long">Đỗ Hoàng Long</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Khung giờ tập</label>
                    <select
                      value={newClass.timeSlot}
                      onChange={(e) => setNewClass({ ...newClass, timeSlot: e.target.value })}
                      className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none"
                    >
                      <option value="06:00 - 07:30">06:00 - 07:30</option>
                      <option value="08:00 - 09:30">08:00 - 09:30</option>
                      <option value="10:00 - 11:30">10:00 - 11:30</option>
                      <option value="14:00 - 15:30">14:00 - 15:30</option>
                      <option value="17:00 - 18:30">17:00 - 18:30</option>
                      <option value="19:00 - 20:30">19:00 - 20:30</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Môn học / Giáo trình</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: Cardio giảm mỡ chuyên sâu, Stretching..."
                    value={newClass.subject}
                    onChange={(e) => setNewClass({ ...newClass, subject: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-900/40 border-t border-zinc-850 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsNewClassOpen(false)}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl"
                >
                  Xếp ca
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL 4: ĐIỂM DANH THỦ CÔNG */}
      {isManualCheckinOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#1e293b] border border-zinc-800 rounded-2xl w-full max-w-[400px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-zinc-850 flex items-center justify-between">
              <h3 className="text-sm font-extrabold uppercase text-white tracking-widest flex items-center gap-2">
                <Clock className="w-4 h-4 text-emerald-400" />
                Điểm Danh Thủ Công Cho Hội Viên
              </h3>
              <button onClick={() => setIsManualCheckinOpen(false)} className="text-zinc-550 hover:text-white">✕</button>
            </div>

            <form onSubmit={handleManualCheckin}>
              <div className="p-6 space-y-4">
                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Tên Hội Viên</label>
                  <input
                    type="text"
                    required
                    placeholder="Nhập họ và tên hội viên..."
                    value={manualCheckin.memberName}
                    onChange={(e) => setManualCheckin({ ...manualCheckin, memberName: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[9px] font-bold text-zinc-400 uppercase tracking-widest">Mã thẻ từ hoặc SĐT</label>
                  <input
                    type="text"
                    required
                    placeholder="VD: OG-2026-8812 hoặc 0909123456"
                    value={manualCheckin.cardCode}
                    onChange={(e) => setManualCheckin({ ...manualCheckin, cardCode: e.target.value })}
                    className="w-full px-4 py-2.5 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-white focus:outline-none"
                  />
                </div>
              </div>

              <div className="p-4 bg-slate-900/40 border-t border-zinc-850 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsManualCheckinOpen(false)}
                  className="px-4 py-2 border border-zinc-800 hover:bg-zinc-850 text-zinc-300 font-bold text-xs rounded-xl"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-black text-xs rounded-xl"
                >
                  Xác nhận điểm danh
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
