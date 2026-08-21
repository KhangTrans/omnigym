"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { 
  Search, 
  Plus, 
  MessageSquare, 
  Calendar, 
  RefreshCw, 
  Sparkles,
  Flame,
  AlertTriangle,
  X,
  Target,
  Dumbbell,
  Users,
  ChevronRight,
  User,
  TrendingUp,
  Clock,
  Trash2,
  Check
} from "lucide-react";

interface Student {
  id: string;
  name: string;
  avatar: string;
  status: "hardworking" | "absent";
  statusText: string;
  goal: string;
  goalColor: string; 
  goalEmoji: string;
  completedSessions: number;
  totalSessions: number;
  isNearlyOut: boolean;
  pillText: string;
  phone: string;
  joinDate: string;
  notes: string;
}

export default function TrainerClientsPage() {
  const router = useRouter();
  // Main states
  const [searchQuery, setSearchQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<"all" | "nearly_out" | "absent">("all");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  
  // Selected student for Desktop Detail pane or Mobile overlay
  const [selectedStudentId, setSelectedStudentId] = useState<string>("1");
  const [activeMobileStudent, setActiveMobileStudent] = useState<Student | null>(null);

  // Form state for adding new student
  const [newStudentName, setNewStudentName] = useState("");
  const [newStudentGoal, setNewStudentGoal] = useState("Giảm mỡ & Cardio");
  const [newStudentTotal, setNewStudentTotal] = useState(20);
  const [newStudentCompleted, setNewStudentCompleted] = useState(12);
  const [newStudentStatus, setNewStudentStatus] = useState<"hardworking" | "absent">("hardworking");
  const [newStudentPhone, setNewStudentPhone] = useState("");

  const [students, setStudents] = useState<Student[]>([
    {
      id: "1",
      name: "Nguyễn Thị Lan",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      status: "hardworking",
      statusText: "Chăm chỉ",
      goal: "Giảm mỡ & Cardio",
      goalColor: "text-emerald-400",
      goalEmoji: "🎯",
      completedSessions: 18,
      totalSessions: 24,
      isNearlyOut: false,
      pillText: "18/24 buổi",
      phone: "0912 345 678",
      joinDate: "12/05/2026",
      notes: "Học viên tập luyện rất chăm chỉ, tuân thủ đúng thực đơn ăn kiêng. Cần tập trung thêm vào cơ đùi và cardio cuối buổi."
    },
    {
      id: "2",
      name: "Phan Anh Tuấn",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop",
      status: "absent",
      statusText: "Nghỉ 10 ngày",
      goal: "Tăng cơ tay & Ngực",
      goalColor: "text-blue-400",
      goalEmoji: "💪",
      completedSessions: 2, 
      totalSessions: 30,
      isNearlyOut: true,
      pillText: "2/30 buổi (Sắp hết)",
      phone: "0987 654 321",
      joinDate: "01/04/2026",
      notes: "Nghỉ tập nhiều ngày do bận công tác. Cần gọi điện thúc đẩy đi tập lại để không mất phom cơ. Gói tập còn 2 buổi."
    },
    {
      id: "3",
      name: "Lâm Hoàng",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      status: "hardworking",
      statusText: "Chăm chỉ",
      goal: "Phục hồi & Linh hoạt",
      goalColor: "text-amber-400",
      goalEmoji: "🤝",
      completedSessions: 12,
      totalSessions: 20,
      isNearlyOut: false,
      pillText: "12/20 buổi",
      phone: "0905 111 222",
      joinDate: "20/06/2026",
      notes: "Khớp vai còn hơi cứng sau chấn thương nhẹ. Đang tập trung các bài dãn cơ nhẹ và phục hồi chuyển động khớp."
    }
  ]);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  const handleUpdateStudentNotes = (id: string, newNotes: string) => {
    setStudents(prev =>
      prev.map(st => (st.id === id ? { ...st, notes: newNotes } : st))
    );
    showToast("Đã lưu ghi chú học viên!");
  };

  const handleAddStudentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newStudentName.trim()) return;

    let goalColor = "text-emerald-400";
    let goalEmoji = "🎯";
    if (newStudentGoal.includes("Tăng cơ") || newStudentGoal.includes("Mạnh")) {
      goalColor = "text-blue-400";
      goalEmoji = "💪";
    } else if (newStudentGoal.includes("Phục hồi") || newStudentGoal.includes("Linh hoạt")) {
      goalColor = "text-amber-400";
      goalEmoji = "🤝";
    }

    const isNearlyOut = newStudentCompleted <= 2;

    const newStudent: Student = {
      id: Date.now().toString(),
      name: newStudentName,
      avatar: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(newStudentName)}`,
      status: newStudentStatus,
      statusText: newStudentStatus === "hardworking" ? "Chăm chỉ" : "Nghỉ 5 ngày",
      goal: newStudentGoal,
      goalColor,
      goalEmoji,
      completedSessions: newStudentCompleted,
      totalSessions: newStudentTotal,
      isNearlyOut,
      pillText: `${newStudentCompleted}/${newStudentTotal} buổi` + (isNearlyOut ? " (Sắp hết)" : ""),
      phone: newStudentPhone || "Chưa cập nhật",
      joinDate: new Date().toLocaleDateString("vi-VN"),
      notes: ""
    };

    setStudents(prev => [newStudent, ...prev]);
    setSelectedStudentId(newStudent.id);
    setIsModalOpen(false);
    showToast(`Đã thêm học viên ${newStudentName} thành công!`);

    // Reset fields
    setNewStudentName("");
    setNewStudentGoal("Giảm mỡ & Cardio");
    setNewStudentTotal(20);
    setNewStudentCompleted(12);
    setNewStudentStatus("hardworking");
    setNewStudentPhone("");
  };

  const handleDeleteStudent = (id: string) => {
    if (confirm("Bạn có chắc chắn muốn xóa học viên này khỏi danh sách quản lý?")) {
      const filtered = students.filter(st => st.id !== id);
      setStudents(filtered);
      if (filtered.length > 0) {
        setSelectedStudentId(filtered[0].id);
      }
      setActiveMobileStudent(null);
      showToast("Đã xóa học viên khỏi danh sách.");
    }
  };

  // Filter logic
  const filteredStudents = students.filter(student => {
    const matchesSearch = student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.goal.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (!matchesSearch) return false;
    
    if (activeFilter === "nearly_out") {
      return student.isNearlyOut;
    }
    if (activeFilter === "absent") {
      return student.status === "absent";
    }
    return true;
  });

  const selectedStudent = students.find(s => s.id === selectedStudentId) || students[0];

  return (
    <div className="min-h-screen bg-[#070b13] text-zinc-100 antialiased relative">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 font-bold px-6 py-3 rounded-full shadow-lg shadow-emerald-500/20 z-50 flex items-center gap-2 animate-bounce">
          <Check className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* ========================================== */}
      {/* DESKTOP DUAL-PANE VIEW (lg and above) */}
      {/* ========================================== */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-8 max-w-7xl mx-auto py-6 px-4">
        
        {/* Left Column: Student List & Filters (5 cols) */}
        <div className="col-span-5 flex flex-col space-y-5 h-[800px]">
          
          <div className="flex justify-between items-center bg-[#070b13] py-2 z-20">
            <div>
              <h1 className="text-2xl font-black text-white tracking-tight">Học viên của bạn</h1>
              <p className="text-xs text-zinc-400 mt-1">Quản lý và cập nhật tiến trình tập luyện</p>
            </div>
            <button 
              onClick={() => setIsModalOpen(true)}
              className="px-3.5 py-2 bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs rounded-xl transition-all flex items-center gap-1 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              Thêm mới
            </button>
          </div>

          {/* Search */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-4.5 h-4.5 text-zinc-500" />
            <input 
              type="text"
              placeholder="Tìm kiếm học viên, mục tiêu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0d1424]/60 border border-zinc-800/80 rounded-2xl py-3 pl-11 pr-10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500/50 transition-all"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery("")}
                className="absolute right-4 top-3 text-zinc-500 hover:text-zinc-300 text-xs"
              >
                ✕
              </button>
            )}
          </div>

          {/* Filter Pills */}
          <div className="flex gap-2 select-none">
            {(["all", "nearly_out", "absent"] as const).map((filter) => {
              const label = filter === "all" 
                ? `Tất cả (${students.length})` 
                : filter === "nearly_out" 
                ? "Sắp hết buổi" 
                : "Vắng lâu";
              return (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-3 py-1.5 rounded-full text-[11px] font-bold transition-all border whitespace-nowrap cursor-pointer ${
                    activeFilter === filter
                      ? "bg-orange-500/10 border-orange-500/30 text-orange-500 font-bold"
                      : "bg-[#121c32]/50 border-zinc-800/40 text-zinc-400 hover:text-zinc-200"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Student Cards List */}
          <div className="flex-1 overflow-y-auto space-y-3.5 pr-1">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((st) => (
                <div 
                  key={st.id}
                  onClick={() => setSelectedStudentId(st.id)}
                  className={`border rounded-2xl p-4 cursor-pointer transition-all duration-200 relative ${
                    selectedStudentId === st.id 
                      ? "bg-[#121c32] border-orange-500/40 shadow-lg shadow-orange-500/5" 
                      : "bg-[#0c1424]/50 border-zinc-800/60 hover:bg-[#121c32]/35"
                  }`}
                >
                  <div className="flex gap-3.5 items-center">
                    <img 
                      src={st.avatar} 
                      alt={st.name} 
                      className="w-12 h-12 rounded-full object-cover border border-zinc-700"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex justify-between items-center">
                        <h4 className="font-bold text-white text-sm truncate">{st.name}</h4>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          st.status === "absent" ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"
                        }`}>
                          {st.statusText}
                        </span>
                      </div>
                      <p className={`text-[11px] mt-1 font-semibold flex items-center gap-1 ${st.goalColor}`}>
                        <span>{st.goalEmoji}</span>
                        {st.goal}
                      </p>
                    </div>
                  </div>
                  
                  {/* Miniature progress bar */}
                  <div className="mt-3.5 flex justify-between items-center text-[10px] text-zinc-400 font-medium">
                    <span>Gói tập</span>
                    <span className={st.isNearlyOut ? "text-orange-400 font-bold" : ""}>{st.pillText}</span>
                  </div>
                  <div className="w-full h-1 bg-zinc-900 rounded-full mt-1.5 overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${st.isNearlyOut ? "bg-orange-500" : "bg-emerald-500"}`}
                      style={{ width: `${(st.completedSessions / st.totalSessions) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 border border-dashed border-zinc-800 rounded-2xl">
                <Users className="w-8 h-8 text-zinc-650 mx-auto mb-2" />
                <p className="text-zinc-500 text-xs font-semibold">Không tìm thấy học viên nào.</p>
              </div>
            )}
          </div>

        </div>

        {/* Right Column: Detailed Profile Pane (7 cols) */}
        <div className="col-span-7 flex flex-col h-[800px]">
          {selectedStudent ? (
            <div className="glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col h-full space-y-6 overflow-y-auto">
              
              {/* Profile Cover Card */}
              <div className="relative rounded-2xl overflow-hidden bg-gradient-to-r from-[#121c32] to-[#070b13] p-6 border border-[#1a2b4b] flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <img 
                    src={selectedStudent.avatar} 
                    alt={selectedStudent.name} 
                    className="w-20 h-20 rounded-full object-cover border-2 border-orange-500/50 shadow-xl"
                  />
                  <div className="space-y-1">
                    <h2 className="text-2xl font-black text-white tracking-wide">{selectedStudent.name}</h2>
                    <div className="flex gap-2 items-center flex-wrap">
                      <span className="px-2.5 py-0.5 bg-zinc-900/80 border border-zinc-800 text-[10px] font-bold rounded text-zinc-400">
                        Gia nhập: {selectedStudent.joinDate}
                      </span>
                      <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full ${
                        selectedStudent.status === "absent" ? "bg-red-500/10 border border-red-500/20 text-red-400" : "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                      }`}>
                        {selectedStudent.statusText}
                      </span>
                    </div>
                  </div>
                </div>

                <button 
                  onClick={() => handleDeleteStudent(selectedStudent.id)}
                  className="p-2 hover:bg-rose-500/10 text-zinc-500 hover:text-rose-400 rounded-xl transition-all cursor-pointer"
                  title="Xóa học viên"
                >
                  <Trash2 className="w-5 h-5" />
                </button>
              </div>

              {/* Stats and Package Progression Details */}
              <div className="grid grid-cols-3 gap-4">
                
                <div className="bg-[#121c32]/50 border border-[#1a2b4b]/60 rounded-2xl p-4 text-center">
                  <span className="text-[10px] text-zinc-550 block font-bold uppercase mb-1">Mục tiêu</span>
                  <span className={`text-sm font-bold flex items-center justify-center gap-1 ${selectedStudent.goalColor}`}>
                    <span>{selectedStudent.goalEmoji}</span>
                    {selectedStudent.goal.split(" & ")[0]}
                  </span>
                </div>

                <div className="bg-[#121c32]/50 border border-[#1a2b4b]/60 rounded-2xl p-4 text-center col-span-2">
                  <span className="text-[10px] text-zinc-550 block font-bold uppercase mb-1">Tiến trình gói tập</span>
                  <div className="flex justify-between text-xs font-bold px-2 mb-1.5">
                    <span className="text-zinc-400">Đã hoàn thành: {selectedStudent.completedSessions} buổi</span>
                    <span className="text-white">Tổng: {selectedStudent.totalSessions} buổi</span>
                  </div>
                  <div className="w-full h-2 bg-zinc-900 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${selectedStudent.isNearlyOut ? "bg-orange-500" : "bg-emerald-500"}`}
                      style={{ width: `${(selectedStudent.completedSessions / selectedStudent.totalSessions) * 100}%` }}
                    />
                  </div>
                </div>

              </div>

              {/* Contacts & General details */}
              <div className="bg-[#0a0f1d] border border-[#121c32] rounded-2xl p-4 space-y-3.5">
                <h4 className="text-xs font-extrabold text-white uppercase tracking-wider">Thông tin liên hệ</h4>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div>
                    <span className="text-zinc-500 block">Số điện thoại:</span>
                    <span className="font-semibold text-zinc-200">{selectedStudent.phone}</span>
                  </div>
                  <div>
                    <span className="text-zinc-500 block">PT Phụ trách:</span>
                    <span className="font-semibold text-zinc-200 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-orange-500" />
                      Lê Minh Quân
                    </span>
                  </div>
                </div>
              </div>

              {/* Notes input Form */}
              <div className="flex-1 flex flex-col space-y-2">
                <label className="text-xs font-extrabold text-white uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-4 h-4 text-orange-500" />
                  Ghi chú nội bộ của PT
                </label>
                <textarea 
                  defaultValue={selectedStudent.notes}
                  onBlur={(e) => handleUpdateStudentNotes(selectedStudent.id, e.target.value)}
                  placeholder="Thêm ghi chú đánh giá thể lực, lưu ý bài tập chấn thương cho học viên..."
                  className="w-full flex-1 min-h-[140px] bg-[#0a0f1d] border border-[#1a2b4b] rounded-2xl p-4 text-xs text-zinc-300 placeholder-zinc-550 focus:outline-none focus:border-orange-500/80 transition-colors resize-none"
                />
                <p className="text-[10px] text-zinc-500 font-medium">* Tự động lưu ghi chú khi bạn click ra ngoài (unfocus) ô nhập liệu.</p>
              </div>

              {/* Action Operations */}
              <div className="flex gap-4">
                <button 
                  onClick={() => {
                    showToast(`Đang kết nối chat với học viên ${selectedStudent.name}...`);
                    router.push(`/trainer/messages?studentId=${selectedStudent.id}`);
                  }}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-200 font-bold text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4 text-orange-500" />
                  Nhắn tin trao đổi
                </button>
                
                <button 
                  onClick={() => showToast(`Đang cập nhật lịch tập của ${selectedStudent.name}...`)}
                  className="flex-1 py-3 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 border border-orange-500/20 font-bold text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  Cập nhật lịch tập
                </button>

                {selectedStudent.isNearlyOut && (
                  <button 
                    onClick={() => showToast(`Đã gửi thông báo đề xuất gia hạn cho ${selectedStudent.name}!`)}
                    className="py-3 px-6 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer shadow-md shadow-orange-600/15"
                  >
                    <RefreshCw className="w-4 h-4" />
                    Đề xuất gia hạn
                  </button>
                )}
              </div>

            </div>
          ) : (
            <div className="glass-panel rounded-3xl p-6 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col justify-center items-center h-full text-zinc-500">
              <Users className="w-12 h-12 text-zinc-650 mb-2" />
              <p className="font-semibold text-sm">Chưa chọn học viên nào.</p>
              <p className="text-xs mt-1">Chọn học viên ở danh sách bên trái để xem chi tiết.</p>
            </div>
          )}
        </div>

      </div>

      {/* =================================================== */}
      {/* MOBILE APPLICATION VIEW INTERFACE (below lg screen) */}
      {/* =================================================== */}
      <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
        
        {/* Mobile Header */}
        <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between z-30">
          <h1 className="text-xl font-bold text-white tracking-wide">Học viên</h1>
          
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=150&auto=format&fit=crop" 
              alt="Trainer Avatar"
              className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 shadow-lg"
            />
            <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-500 rounded-full border-2 border-[#070b13]" />
          </div>
        </div>

        {/* Mobile Content Scroll */}
        <div className="flex-1 px-5 py-4 space-y-4 pb-28">
          
          {/* Search box */}
          <div className="relative">
            <Search className="absolute left-4 top-3.5 w-4.5 h-4.5 text-zinc-500" />
            <input 
              type="text"
              placeholder="Tìm kiếm tên, mục tiêu..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#0d1424]/60 border border-zinc-800/80 rounded-2xl py-3 pl-11 pr-10 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500/50"
            />
          </div>

          {/* Filter Pills */}
          <div className="flex gap-2 overflow-x-auto pb-1 select-none">
            {(["all", "nearly_out", "absent"] as const).map((filter) => {
              const label = filter === "all" 
                ? `Tất cả (${students.length})` 
                : filter === "nearly_out" 
                ? "Sắp hết" 
                : "Vắng lâu";
              return (
                <button
                  key={filter}
                  onClick={() => setActiveFilter(filter)}
                  className={`px-4 py-2 rounded-full text-xs font-bold transition-all border whitespace-nowrap cursor-pointer ${
                    activeFilter === filter
                      ? "bg-orange-600 border-orange-600 text-white shadow-md shadow-orange-600/10"
                      : "bg-zinc-900/80 border-zinc-800/40 text-zinc-400"
                  }`}
                >
                  {label}
                </button>
              );
            })}
          </div>

          {/* Cards List */}
          <div className="space-y-4">
            {filteredStudents.length > 0 ? (
              filteredStudents.map((st) => (
                <div 
                  key={st.id}
                  onClick={() => setActiveMobileStudent(st)}
                  className="bg-[#0d1424]/75 border border-zinc-800/80 rounded-3xl p-5 relative overflow-hidden active:scale-[0.99] transition-all duration-200"
                >
                  <div className="flex gap-4 items-center">
                    <img 
                      src={st.avatar} 
                      alt={st.name} 
                      className="w-14 h-14 rounded-full object-cover border border-zinc-700"
                    />
                    
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1.5">
                        <h3 className="font-bold text-white text-base truncate">{st.name}</h3>
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full ${
                          st.status === "absent" ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"
                        }`}>
                          {st.statusText}
                        </span>
                      </div>
                      
                      <p className={`text-xs mt-1 font-semibold flex items-center gap-1 ${st.goalColor}`}>
                        <span>{st.goalEmoji}</span>
                        {st.goal}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex justify-between items-center text-xs font-bold">
                    <span className="text-zinc-500">Tiến độ gói tập</span>
                    <span className={st.isNearlyOut ? "text-orange-500 font-bold" : "text-white"}>
                      {st.pillText}
                    </span>
                  </div>
                  <div className="w-full h-2 bg-zinc-900 rounded-full mt-2 overflow-hidden border border-zinc-850">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${st.isNearlyOut ? "bg-orange-500" : "bg-emerald-500"}`}
                      style={{ width: `${(st.completedSessions / st.totalSessions) * 100}%` }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 border border-dashed border-zinc-800 rounded-3xl bg-[#0d1424]/40">
                <Users className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
                <p className="text-zinc-500 text-xs font-semibold">Không tìm thấy học viên nào.</p>
              </div>
            )}
          </div>

        </div>

        {/* FAB on Mobile */}
        <button 
          onClick={() => setIsModalOpen(true)}
          className="fixed bottom-20 right-6 w-14 h-14 bg-orange-600 text-white rounded-full flex items-center justify-center shadow-lg shadow-orange-600/20 active:scale-95 transition-all z-30 cursor-pointer"
        >
          <Plus className="w-6 h-6 stroke-[3]" />
        </button>

      </div>

      {/* =================================================== */}
      {/* MODAL: ADD STUDENT (Global) */}
      {/* =================================================== */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/75 z-50 backdrop-blur-xs flex items-center justify-center p-4">
          <div 
            className="bg-[#131d31] border border-zinc-850 rounded-3xl w-full max-w-sm p-6 space-y-4 shadow-2xl relative animate-in zoom-in-95 duration-200"
            onClick={(e) => e.stopPropagation()}
          >
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute right-4 top-4 text-zinc-400 hover:text-zinc-200 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="text-lg font-black text-white flex items-center gap-1.5">
              <Target className="w-5 h-5 text-orange-500" />
              Thêm Học Viên Mới
            </h2>
            
            <form onSubmit={handleAddStudentSubmit} className="space-y-4 pt-2">
              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Tên học viên</label>
                <input 
                  type="text" 
                  required
                  placeholder="Nhập tên học viên..."
                  value={newStudentName}
                  onChange={(e) => setNewStudentName(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Mục tiêu luyện tập</label>
                <select 
                  value={newStudentGoal}
                  onChange={(e) => setNewStudentGoal(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50"
                >
                  <option value="Giảm mỡ & Cardio">🎯 Giảm mỡ & Cardio</option>
                  <option value="Tăng cơ tay & Ngực">💪 Tăng cơ tay & Ngực</option>
                  <option value="Phục hồi & Linh hoạt">🤝 Phục hồi & Linh hoạt</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Số điện thoại</label>
                <input 
                  type="text" 
                  placeholder="Nhập số điện thoại..."
                  value={newStudentPhone}
                  onChange={(e) => setNewStudentPhone(e.target.value)}
                  className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Số buổi gói</label>
                  <input 
                    type="number" 
                    min="1"
                    required
                    value={newStudentTotal}
                    onChange={(e) => setNewStudentTotal(parseInt(e.target.value) || 20)}
                    className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Số buổi đã tập</label>
                  <input 
                    type="number" 
                    min="0"
                    required
                    value={newStudentCompleted}
                    onChange={(e) => setNewStudentCompleted(parseInt(e.target.value) || 0)}
                    className="w-full bg-[#0d1424] border border-zinc-800 rounded-xl px-3.5 py-2.5 text-sm text-white focus:outline-none focus:border-orange-500/50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-zinc-400 mb-1.5 uppercase">Trạng thái</label>
                <div className="flex gap-3">
                  <button 
                    type="button"
                    onClick={() => setNewStudentStatus("hardworking")}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      newStudentStatus === "hardworking"
                        ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-400"
                        : "bg-[#0d1424] border-zinc-850 text-zinc-500"
                    }`}
                  >
                    🔥 Chăm chỉ
                  </button>
                  <button 
                    type="button"
                    onClick={() => setNewStudentStatus("absent")}
                    className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all border cursor-pointer ${
                      newStudentStatus === "absent"
                        ? "bg-red-500/10 border-red-500/30 text-red-400"
                        : "bg-[#0d1424] border-zinc-850 text-zinc-500"
                    }`}
                  >
                    ⚠️ Vắng lâu
                  </button>
                </div>
              </div>

              <div className="pt-2 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 py-3 bg-zinc-900 hover:bg-zinc-850 border border-zinc-800 text-zinc-300 rounded-xl font-bold text-xs transition-all cursor-pointer"
                >
                  Hủy
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl font-bold text-xs transition-all cursor-pointer"
                >
                  Lưu học viên
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* =================================================== */}
      {/* MOBILE OVERLAY DRAWER: CLIENT DETAIL */}
      {/* =================================================== */}
      {activeMobileStudent && (
        <div className="fixed inset-0 bg-black/80 z-40 backdrop-blur-sm lg:hidden flex flex-col justify-end">
          <div className="bg-[#0c1527] border-t border-[#1a2b4b] rounded-t-[32px] w-full max-h-[85vh] overflow-y-auto p-6 space-y-6 flex flex-col animate-in slide-in-from-bottom duration-250">
            
            {/* Header info */}
            <div className="flex justify-between items-start">
              <div className="flex items-center gap-4">
                <img 
                  src={activeMobileStudent.avatar} 
                  alt={activeMobileStudent.name} 
                  className="w-16 h-16 rounded-full object-cover border-2 border-orange-500"
                />
                <div>
                  <h3 className="text-xl font-black text-white">{activeMobileStudent.name}</h3>
                  <div className="flex items-center gap-2 mt-1">
                    <span className="text-[9px] bg-zinc-900 px-2 py-0.5 rounded text-zinc-400 font-bold">
                      Gia nhập: {activeMobileStudent.joinDate}
                    </span>
                    <span className={`text-[9px] font-extrabold px-2 py-0.5 rounded-full ${
                      activeMobileStudent.status === "absent" ? "bg-red-500/10 text-red-400" : "bg-emerald-500/10 text-emerald-400"
                    }`}>
                      {activeMobileStudent.statusText}
                    </span>
                  </div>
                </div>
              </div>
              <button 
                onClick={() => setActiveMobileStudent(null)}
                className="w-9 h-9 rounded-full bg-[#121c32] flex items-center justify-center text-zinc-400"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Goals & Progress */}
            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="bg-[#121c32]/50 border border-[#1a2b4b]/60 rounded-xl p-3">
                <span className="text-zinc-500 block text-[9px] uppercase font-bold">Mục tiêu</span>
                <span className={`font-bold mt-1 block ${activeMobileStudent.goalColor}`}>
                  {activeMobileStudent.goalEmoji} {activeMobileStudent.goal}
                </span>
              </div>
              <div className="bg-[#121c32]/50 border border-[#1a2b4b]/60 rounded-xl p-3">
                <span className="text-zinc-500 block text-[9px] uppercase font-bold">Số điện thoại</span>
                <span className="font-semibold text-zinc-200 mt-1 block">{activeMobileStudent.phone}</span>
              </div>
            </div>

            {/* Package progress bar */}
            <div className="bg-[#121c32]/30 border border-zinc-800/80 rounded-2xl p-4">
              <div className="flex justify-between items-center text-xs font-bold">
                <span className="text-zinc-450">Tiến trình gói tập</span>
                <span className={activeMobileStudent.isNearlyOut ? "text-orange-500" : "text-white"}>
                  {activeMobileStudent.pillText}
                </span>
              </div>
              <div className="w-full h-2.5 bg-zinc-900 rounded-full mt-2.5 overflow-hidden">
                <div 
                  className={`h-full rounded-full ${activeMobileStudent.isNearlyOut ? "bg-orange-500" : "bg-emerald-500"}`}
                  style={{ width: `${(activeMobileStudent.completedSessions / activeMobileStudent.totalSessions) * 100}%` }}
                />
              </div>
            </div>

            {/* Internal PT Notes */}
            <div className="space-y-2">
              <label className="text-xs font-extrabold text-white uppercase tracking-wider block">Ghi chú của bạn</label>
              <textarea 
                defaultValue={activeMobileStudent.notes}
                onBlur={(e) => handleUpdateStudentNotes(activeMobileStudent.id, e.target.value)}
                placeholder="Thêm ghi chú đánh giá thể lực..."
                className="w-full min-h-[100px] bg-[#0a0f1d] border border-[#1a2b4b] rounded-2xl p-3 text-xs text-zinc-300 focus:outline-none focus:border-orange-500"
              />
              <p className="text-[9px] text-zinc-500">* Bấm ra ngoài để lưu ghi chú.</p>
            </div>

            {/* Operations */}
            <div className="space-y-3 pt-2">
              <button 
                onClick={() => {
                  showToast(`Đang kết nối chat với ${activeMobileStudent.name}...`);
                  router.push(`/trainer/messages?studentId=${activeMobileStudent.id}`);
                  setActiveMobileStudent(null);
                }}
                className="w-full py-3.5 bg-zinc-900 hover:bg-zinc-850 text-zinc-250 border border-zinc-800 font-bold text-xs rounded-xl flex items-center justify-center gap-2"
              >
                <MessageSquare className="w-4 h-4 text-orange-500" />
                Nhắn tin trao đổi
              </button>

              <button 
                onClick={() => {
                  showToast(`Đang hiển thị lịch tập của ${activeMobileStudent.name}...`);
                  setActiveMobileStudent(null);
                }}
                className="w-full py-3.5 bg-orange-600 hover:bg-orange-500 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-2"
              >
                <Calendar className="w-4 h-4" />
                Cập nhật lịch tập
              </button>

              <button 
                onClick={() => handleDeleteStudent(activeMobileStudent.id)}
                className="w-full py-2 bg-rose-500/10 text-rose-400 text-xs font-bold rounded-xl"
              >
                Xóa học viên khỏi danh sách
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
