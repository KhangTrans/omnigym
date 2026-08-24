"use client";

import React, { useState } from "react";
import { 
  ChevronLeft, 
  Calendar, 
  MoreVertical, 
  Plus, 
  Utensils, 
  Zap, 
  Dumbbell, 
  Trash2, 
  Sparkles, 
  Check, 
  X, 
  PlusCircle,
  MessageSquare,
  Search,
  Settings,
  Scale,
  Brain,
  ListRestart
} from "lucide-react";

interface Exercise {
  id: string;
  number: number;
  category: string;
  name: string;
  image: string;
  sets: number;
  reps: number;
  weight: string;
  rest: string;
  note: string;
}

const EXERCISE_LIBRARY: Omit<Exercise, "id" | "number" | "sets" | "reps" | "weight" | "rest" | "note">[] = [
  {
    name: "Barbell Back Squat",
    category: "Cơ đùi trước",
    image: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Romanian Deadlift",
    category: "Cơ lưng đùi sau",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Incline Dumbbell Bench Press",
    category: "Cơ ngực trên",
    image: "https://images.unsplash.com/photo-1571019614242-c5c5dee9f50b?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Lat Pulldown",
    category: "Cơ lưng xô",
    image: "https://images.unsplash.com/photo-1598971639058-fab3c3109a00?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Seated Dumbbell Shoulder Press",
    category: "Cơ vai",
    image: "https://images.unsplash.com/photo-1541534741688-6078c6bfb5c5?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Leg Extension",
    category: "Cơ đùi trước",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=300&auto=format&fit=crop",
  },
  {
    name: "Bicep Cable Curl",
    category: "Cơ tay trước",
    image: "https://images.unsplash.com/photo-1581009146145-b5ef050c2e1e?q=80&w=300&auto=format&fit=crop",
  }
];

const AI_SUGGESTED_EXERCISES: Omit<Exercise, "id" | "number">[] = [
  {
    category: "Cơ đùi trước",
    name: "Barbell Back Squat",
    image: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=300&auto=format&fit=crop",
    sets: 4,
    reps: 12,
    weight: "80kg",
    rest: "90s",
    note: "Tập trung xuống sâu, giữ lưng thẳng."
  },
  {
    category: "Cơ lưng đùi sau",
    name: "Romanian Deadlift",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=300&auto=format&fit=crop",
    sets: 4,
    reps: 10,
    weight: "70kg",
    rest: "90s",
    note: "Gồng core chặt, đẩy hông ra sau."
  },
  {
    category: "Cơ đùi trước",
    name: "Leg Press",
    image: "https://images.unsplash.com/photo-1517838277536-f5f99be501cd?q=80&w=300&auto=format&fit=crop",
    sets: 3,
    reps: 15,
    weight: "120kg",
    rest: "60s",
    note: "Không khóa khớp gối ở đỉnh chuyển động."
  }
];

export default function TrainerWorkoutBuilderPage() {
  // Main states
  const [sessionName, setSessionName] = useState("Leg Day - Hypertrophy");
  const [exercises, setExercises] = useState<Exercise[]>([
    {
      id: "1",
      number: 1,
      category: "Cơ đùi trước",
      name: "Barbell Back Squat",
      image: "https://images.unsplash.com/photo-1574680096145-d05b474e2155?q=80&w=150&auto=format&fit=crop",
      sets: 4,
      reps: 12,
      weight: "80kg",
      rest: "90s",
      note: ""
    }
  ]);

  // Modal & Popup States
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  const [isChangeSessionOpen, setIsChangeSessionOpen] = useState(false);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isMacroOpen, setIsMacroOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [activeDropdownId, setActiveDropdownId] = useState<string | null>(null);
  
  // Notification Toast
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Handlers
  const handleUpdateExercise = (id: string, field: keyof Exercise, value: string | number) => {
    setExercises(prev =>
      prev.map(ex => (ex.id === id ? { ...ex, [field]: value } : ex))
    );
  };

  const handleAddExerciseFromLibrary = (libItem: typeof EXERCISE_LIBRARY[0], id: string) => {
    const newEx: Exercise = {
      id,
      number: exercises.length + 1,
      category: libItem.category,
      name: libItem.name,
      image: libItem.image,
      sets: 3,
      reps: 12,
      weight: "60kg",
      rest: "60s",
      note: ""
    };
    setExercises(prev => [...prev, newEx]);
    setIsLibraryOpen(false);
    showToast(`Đã thêm bài tập ${libItem.name}`);
  };

  const handleDeleteExercise = (id: string) => {
    const filtered = exercises.filter(ex => ex.id !== id);
    // Recalculate numbers
    const updated = filtered.map((ex, idx) => ({ ...ex, number: idx + 1 }));
    setExercises(updated);
    setActiveDropdownId(null);
    showToast("Đã xóa bài tập khỏi giáo án");
  };

  const handleTriggerAiCopilot = () => {
    setIsAiLoading(true);
    setTimeout(() => {
      const generated: Exercise[] = AI_SUGGESTED_EXERCISES.map((item, idx) => ({
        ...item,
        id: `ai-${idx}-${Date.now()}`,
        number: idx + 1
      }));
      setExercises(generated);
      setIsAiLoading(false);
      showToast("AI gợi ý giáo án Leg Day thành công!");
    }, 1500);
  };

  const handleSelectSession = (name: string) => {
    setSessionName(name);
    setIsChangeSessionOpen(false);
    showToast(`Đã thay đổi buổi tập thành: ${name}`);
  };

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
      {/* DESKTOP DASHBOARD INTERFACE (lg and above) */}
      {/* ========================================== */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-6 max-w-7xl mx-auto py-6 px-4">
        
        {/* Left Column: Exercise Library (3 cols) */}
        <div className="col-span-3 glass-panel rounded-2xl p-5 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col h-[780px]">
          <h3 className="font-bold text-white text-base mb-4 flex items-center gap-2">
            <Dumbbell className="w-5 h-5 text-emerald-400" />
            <span>Thư viện bài tập</span>
          </h3>
          <div className="relative mb-4">
            <Search className="w-4 h-4 text-zinc-500 absolute left-3 top-3.5" />
            <input 
              type="text" 
              placeholder="Tìm kiếm bài tập..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#070b13] border border-[#1a2b4b] rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-550 focus:outline-none focus:border-orange-500 transition-colors"
            />
          </div>
          
          <div className="flex-1 overflow-y-auto space-y-2.5 pr-1">
            {EXERCISE_LIBRARY.filter(item => 
              item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
              item.category.toLowerCase().includes(searchTerm.toLowerCase())
            ).map((item, idx) => (
              <div 
                key={idx}
                onClick={() => handleAddExerciseFromLibrary(item, Date.now().toString())}
                className="bg-[#121c32] hover:bg-[#1a2b4b] border border-[#1a2b4b]/60 rounded-xl p-2.5 flex items-center justify-between cursor-pointer transition-all hover:translate-x-1 group"
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <img 
                    src={item.image} 
                    alt={item.name} 
                    className="w-10 h-10 rounded-lg object-cover border border-[#1c2c4d]"
                  />
                  <div className="min-w-0">
                    <h4 className="font-bold text-xs text-white truncate leading-snug">{item.name}</h4>
                    <span className="text-[9px] font-bold text-emerald-400 block mt-0.5">
                      {item.category}
                    </span>
                  </div>
                </div>
                <PlusCircle className="w-5 h-5 text-zinc-400 group-hover:text-emerald-400 transition-colors shrink-0" />
              </div>
            ))}
          </div>
        </div>

        {/* Middle Column: Workout Builder Workspace (6 cols) */}
        <div className="col-span-6 flex flex-col space-y-4">
          
          {/* Header Controls */}
          <div className="glass-panel rounded-2xl p-5 border border-[#1a2438] bg-[#0c1424]/40 flex items-center justify-between">
            <div>
              <h1 className="text-xl font-extrabold text-white">Soạn Giáo Án</h1>
              <p className="text-xs text-zinc-400 mt-1">Xây dựng lộ trình tập luyện cá nhân hóa</p>
            </div>
            
            <div className="flex items-center gap-3">
              <div className="bg-[#121c33] border border-[#1a2b4a] rounded-xl px-4 py-2 flex items-center gap-2">
                <Calendar className="w-4 h-4 text-orange-500" />
                <span className="text-xs font-bold text-white">{sessionName}</span>
              </div>
              <button 
                onClick={() => setIsChangeSessionOpen(true)}
                className="px-3.5 py-2 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 border border-orange-500/20 font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Thay đổi
              </button>
            </div>
          </div>

          {/* Exercises Editor List */}
          <div className="flex-1 overflow-y-auto space-y-4 max-h-[660px] pr-1">
            {exercises.length === 0 ? (
              <div className="border-2 border-dashed border-[#1c2c4d] rounded-2xl p-12 text-center text-zinc-400 flex flex-col items-center justify-center gap-3 bg-[#0a0f1d]/20">
                <Dumbbell className="w-10 h-10 text-zinc-650" />
                <p className="text-sm font-semibold">Chưa có bài tập nào trong giáo án.</p>
                <p className="text-xs text-zinc-500">Hãy chọn bài tập từ thư viện bên trái hoặc dùng AI Copilot gợi ý.</p>
              </div>
            ) : (
              exercises.map((ex) => (
                <div 
                  key={ex.id} 
                  className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-2xl p-4 space-y-3 relative group"
                >
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-2.5">
                      <span className="px-2 py-0.5 bg-[#17223b] text-zinc-450 font-bold text-[9px] rounded uppercase tracking-wider">
                        BÀI {ex.number}
                      </span>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded">
                        {ex.category}
                      </span>
                      <h3 className="font-bold text-white text-sm">{ex.name}</h3>
                    </div>
                    <button 
                      onClick={() => handleDeleteExercise(ex.id)}
                      className="text-zinc-500 hover:text-rose-400 p-1 hover:bg-[#1a2846] rounded transition-colors cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-4 gap-4">
                    <div className="flex flex-col space-y-1">
                      <span className="text-[9px] text-zinc-500 font-bold uppercase">Số hiệp</span>
                      <input 
                        type="number" 
                        value={ex.sets}
                        onChange={(e) => handleUpdateExercise(ex.id, "sets", parseInt(e.target.value) || 0)}
                        className="bg-[#0a0f1d] border border-[#1a2b4b] rounded-lg py-1.5 px-2 font-bold text-xs text-white focus:outline-none focus:border-orange-500 text-center"
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <span className="text-[9px] text-zinc-550 font-bold uppercase">Số Reps</span>
                      <input 
                        type="number" 
                        value={ex.reps}
                        onChange={(e) => handleUpdateExercise(ex.id, "reps", parseInt(e.target.value) || 0)}
                        className="bg-[#0a0f1d] border border-[#1a2b4b] rounded-lg py-1.5 px-2 font-bold text-xs text-white focus:outline-none focus:border-orange-500 text-center"
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <span className="text-[9px] text-zinc-550 font-bold uppercase">Khối lượng</span>
                      <input 
                        type="text" 
                        value={ex.weight}
                        onChange={(e) => handleUpdateExercise(ex.id, "weight", e.target.value)}
                        className="bg-[#0a0f1d] border border-[#1a2b4b] rounded-lg py-1.5 px-2 font-bold text-xs text-amber-500 focus:outline-none focus:border-orange-500 text-center"
                      />
                    </div>
                    <div className="flex flex-col space-y-1">
                      <span className="text-[9px] text-zinc-555 font-bold uppercase">Nghỉ</span>
                      <input 
                        type="text" 
                        value={ex.rest}
                        onChange={(e) => handleUpdateExercise(ex.id, "rest", e.target.value)}
                        className="bg-[#0a0f1d] border border-[#1a2b4b] rounded-lg py-1.5 px-2 font-bold text-xs text-slate-300 focus:outline-none focus:border-orange-500 text-center"
                      />
                    </div>
                  </div>

                  <div className="relative">
                    <MessageSquare className="w-3.5 h-3.5 text-zinc-550 absolute left-3 top-2.5" />
                    <input 
                      type="text" 
                      placeholder="Lưu ý của HLV cho bài tập này..."
                      value={ex.note}
                      onChange={(e) => handleUpdateExercise(ex.id, "note", e.target.value)}
                      className="w-full bg-[#0a0f1d]/50 border border-[#1a2b4b]/60 rounded-xl py-2.5 pl-9 pr-3 text-xs text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-orange-500/80"
                    />
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Right Column: AI Assistant & Nutrition (3 cols) */}
        <div className="col-span-3 space-y-6">
          {/* AI Assistant card */}
          <div className="glass-panel rounded-2xl p-5 border border-[#1a2438] bg-[#0c1424]/40">
            <h3 className="font-bold text-white text-base mb-2 flex items-center gap-2">
              <Brain className="w-5 h-5 text-orange-500 animate-pulse" />
              <span>AI Copilot</span>
            </h3>
            <p className="text-xs text-zinc-450 mb-4">
              Phân tích và tự động đề xuất bài tập, số hiệp phù hợp nhất dựa trên mục tiêu của học viên.
            </p>
            <button 
              onClick={handleTriggerAiCopilot}
              className="w-full py-2.5 bg-orange-500 hover:bg-orange-600 text-zinc-950 font-bold text-xs rounded-xl transition-all flex items-center justify-center gap-2 shadow-lg shadow-orange-500/10 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              Gợi Ý Giáo Án Bằng AI
            </button>
          </div>

          {/* Nutrition Card */}
          <div className="glass-panel rounded-2xl p-5 border border-[#1a2438] bg-[#0c1424]/40">
            <h3 className="font-bold text-white text-base mb-3 flex items-center gap-2">
              <Scale className="w-5 h-5 text-emerald-400" />
              <span>Gợi Ý Dinh Dưỡng</span>
            </h3>
            
            <div className="bg-[#0a0f1d] border border-[#121c32] rounded-xl p-3 text-center mb-4">
              <span className="text-[10px] text-zinc-550 block uppercase font-bold">Năng lượng Leg Day</span>
              <span className="text-xl font-black text-white">2,850 Kcal</span>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex justify-between text-xs border-b border-[#1a2438] pb-1.5">
                <span className="text-zinc-400">Đạm (Protein)</span>
                <span className="font-bold text-emerald-400">180g</span>
              </div>
              <div className="flex justify-between text-xs border-b border-[#1a2438] pb-1.5">
                <span className="text-zinc-400">Carbs</span>
                <span className="font-bold text-amber-500">350g</span>
              </div>
              <div className="flex justify-between text-xs pb-0.5">
                <span className="text-zinc-400">Chất béo (Fat)</span>
                <span className="font-bold text-red-400">80g</span>
              </div>
            </div>

            <button 
              onClick={() => setIsMacroOpen(true)}
              className="w-full py-2 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/20 font-bold text-xs rounded-xl transition-all cursor-pointer"
            >
              Xem Thực Đơn Chi Tiết
            </button>
          </div>

          {/* Save actions */}
          <button 
            onClick={() => showToast("Đã lưu và đồng bộ giáo án thành công!")}
            className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-zinc-950 font-bold text-sm rounded-xl transition-all shadow-lg shadow-emerald-500/15 cursor-pointer"
          >
            Lưu & Đồng Bộ Giáo Án
          </button>
        </div>
      </div>

      {/* =================================================== */}
      {/* MOBILE APPLICATION VIEW INTERFACE (below lg screen) */}
      {/* =================================================== */}
      <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
        
        {/* Custom Header */}
        <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between z-30">
          <div className="flex items-center gap-3">
            <button className="w-10 h-10 rounded-full bg-[#121c32] flex items-center justify-center hover:bg-[#1a2846] transition-colors border border-[#1a2438]">
              <ChevronLeft className="w-5 h-5 text-zinc-300" />
            </button>
            <h1 className="text-xl font-bold text-white tracking-wide">Soạn Giáo Án</h1>
          </div>
          
          {/* Profile Avatar with Green Active Ring */}
          <div className="relative">
            <img 
              src="https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=100&auto=format&fit=crop" 
              alt="Trainer Avatar"
              className="w-10 h-10 rounded-full object-cover border-2 border-emerald-500 shadow-lg shadow-emerald-500/25"
            />
            <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#070b13]" />
          </div>
        </div>

        {/* Scrollable Content Zone */}
        <div className="flex-1 px-5 py-4 space-y-5 pb-32">
          
          {/* BUỔI TẬP Display Card */}
          <div className="bg-[#121c33] border border-[#1a2b4a] rounded-2xl p-4 flex items-center justify-between shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-orange-500/10 flex items-center justify-center text-orange-500 border border-orange-500/15">
                <Calendar className="w-5 h-5" />
              </div>
              <div>
                <span className="text-[10px] font-bold text-zinc-500 tracking-wider uppercase block">Buổi tập</span>
                <span className="text-sm font-bold text-white">{sessionName}</span>
              </div>
            </div>
            <button 
              onClick={() => setIsChangeSessionOpen(true)}
              className="px-3.5 py-1.5 bg-orange-500/10 hover:bg-orange-500/20 text-orange-500 font-bold text-xs rounded-xl transition-all border border-orange-500/20 cursor-pointer"
            >
              Thay đổi
            </button>
          </div>

          {/* Exercises List */}
          <div className="space-y-4">
            {exercises.map((ex) => (
              <div 
                key={ex.id} 
                className="bg-[#121c32] border border-[#1a2b4b]/80 rounded-2xl p-4 space-y-4 shadow-sm hover:border-[#253963] transition-colors relative"
              >
                
                {/* Header line of exercise card */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="px-2.5 py-0.5 bg-[#17223b] text-zinc-400 font-bold text-[10px] rounded-md uppercase tracking-wider">
                      BÀI {ex.number}
                    </span>
                    <span className="text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md">
                      {ex.category}
                    </span>
                  </div>
                  
                  {/* Dropdown Menu for options */}
                  <div className="relative">
                    <button 
                      onClick={() => setActiveDropdownId(activeDropdownId === ex.id ? null : ex.id)}
                      className="p-1 hover:bg-[#1c2c4d] rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
                    >
                      <MoreVertical className="w-5 h-5" />
                    </button>
                    
                    {activeDropdownId === ex.id && (
                      <div className="absolute right-0 mt-1 w-36 bg-[#0f192b] border border-[#1a2b4b] rounded-xl shadow-xl z-20 py-1 overflow-hidden animate-in fade-in slide-in-from-top-1 duration-150">
                        <button 
                          onClick={() => handleDeleteExercise(ex.id)}
                          className="w-full text-left px-3 py-2 text-xs font-semibold text-rose-400 hover:bg-rose-500/10 flex items-center gap-2 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Xóa bài tập
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Image & Title Body */}
                <div className="flex gap-4">
                  <img 
                    src={ex.image} 
                    alt={ex.name} 
                    className="w-16 h-16 rounded-xl object-cover border border-[#1c2c4d] shadow-inner"
                  />
                  <div className="flex-1 min-w-0 flex flex-col justify-center">
                    <h3 className="font-bold text-white text-base leading-tight truncate">{ex.name}</h3>
                  </div>
                </div>

                {/* Inputs fields grid */}
                <div className="grid grid-cols-4 gap-2 pt-1">
                  
                  {/* Số hiệp */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight text-center">Số hiệp</label>
                    <input 
                      type="number" 
                      value={ex.sets}
                      onChange={(e) => handleUpdateExercise(ex.id, "sets", parseInt(e.target.value) || 0)}
                      className="w-full bg-[#0a0f1d] border border-[#1a2b4b] rounded-xl py-2 px-1 text-center font-bold text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>

                  {/* Số Reps */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight text-center">Số Reps</label>
                    <input 
                      type="number" 
                      value={ex.reps}
                      onChange={(e) => handleUpdateExercise(ex.id, "reps", parseInt(e.target.value) || 0)}
                      className="w-full bg-[#0a0f1d] border border-[#1a2b4b] rounded-xl py-2 px-1 text-center font-bold text-sm text-white focus:outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>

                  {/* Khối lượng */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight text-center">Khối lượng</label>
                    <input 
                      type="text" 
                      value={ex.weight}
                      onChange={(e) => handleUpdateExercise(ex.id, "weight", e.target.value)}
                      className="w-full bg-[#0a0f1d] border border-[#1a2b4b] rounded-xl py-2 px-1 text-center font-bold text-sm text-amber-500 focus:outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>

                  {/* Nghỉ */}
                  <div className="flex flex-col space-y-1">
                    <label className="text-[10px] text-zinc-500 font-bold uppercase tracking-tight text-center">Nghỉ (s)</label>
                    <input 
                      type="text" 
                      value={ex.rest}
                      onChange={(e) => handleUpdateExercise(ex.id, "rest", e.target.value)}
                      className="w-full bg-[#0a0f1d] border border-[#1a2b4b] rounded-xl py-2 px-1 text-center font-bold text-sm text-slate-300 focus:outline-none focus:border-orange-500 transition-colors"
                    />
                  </div>

                </div>

                {/* Note Input for Student */}
                <div className="relative pt-1">
                  <div className="absolute left-3.5 top-[18px] text-zinc-550">
                    <MessageSquare className="w-4 h-4 text-zinc-500" />
                  </div>
                  <input 
                    type="text" 
                    placeholder="Thêm lưu ý cho học viên..."
                    value={ex.note}
                    onChange={(e) => handleUpdateExercise(ex.id, "note", e.target.value)}
                    className="w-full bg-[#0a0f1d]/50 hover:bg-[#0a0f1d] border border-[#1a2b4b]/60 hover:border-[#223964] rounded-xl py-2 pl-10 pr-4 text-xs text-zinc-300 placeholder-zinc-500 focus:outline-none focus:border-orange-500/80 transition-all"
                  />
                </div>

              </div>
            ))}
          </div>

          {/* "Thêm Bài Tập" Card Button */}
          <button 
            onClick={() => setIsLibraryOpen(true)}
            className="w-full border-2 border-dashed border-[#1c2c4d] hover:border-[#2f497e] rounded-2xl py-6 flex flex-col items-center justify-center gap-2 group transition-all bg-[#0a0f1d]/20 hover:bg-[#0c1528]/40 cursor-pointer"
          >
            <div className="w-10 h-10 rounded-full bg-[#121c32] group-hover:bg-[#1a2c4e] flex items-center justify-center text-zinc-400 group-hover:text-white transition-colors border border-[#1a2b4b]">
              <Plus className="w-6 h-6" />
            </div>
            <span className="text-sm font-bold text-zinc-400 group-hover:text-white transition-colors">
              Thêm Bài Tập
            </span>
          </button>

        </div>

        {/* Floating Actions overlay relative to screen */}
        <div className="fixed bottom-20 right-4 flex flex-col items-end gap-3 z-30 pointer-events-none">
          {/* Macro Button with Label */}
          <div className="flex items-center gap-2 pointer-events-auto cursor-pointer" onClick={() => setIsMacroOpen(true)}>
            <div className="px-3.5 py-2 bg-[#121c33] border border-[#1a2b4b] rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105">
              <span className="text-[11px] font-bold text-white">🥗 Tạo Thực Đơn Macro</span>
            </div>
            <button className="w-12 h-12 rounded-full bg-[#ff7300] hover:bg-[#e66800] text-white flex items-center justify-center shadow-lg shadow-orange-500/20 border-2 border-[#121c33] cursor-pointer">
              <Utensils className="w-5 h-5 text-white" />
            </button>
          </div>

          {/* AI suggestion Button with Label */}
          <div className="flex items-center gap-2 pointer-events-auto cursor-pointer" onClick={handleTriggerAiCopilot}>
            <div className="px-3.5 py-2 bg-[#121c33] border border-[#1a2b4b] rounded-full shadow-lg flex items-center justify-center transition-all hover:scale-105">
              <span className="text-[11px] font-bold text-white">✨ Gợi Ý Giáo Án Bằng AI</span>
            </div>
            <button className="w-12 h-12 rounded-full bg-[#ff7300] hover:bg-[#e66800] text-white flex items-center justify-center shadow-lg shadow-orange-500/20 border-2 border-[#121c33] cursor-pointer">
              <Dumbbell className="w-5 h-5 text-white transform rotate-45" />
            </button>
          </div>
        </div>

      </div>

      {/* MODAL: Exercise Library */}
      {isLibraryOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c1527] border border-[#1a2b4b] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl flex flex-col max-h-[80vh] animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-[#121c32] flex items-center justify-between bg-[#0a0f1d]">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Dumbbell className="w-5 h-5 text-emerald-400" />
                Thư viện bài tập
              </h3>
              <button 
                onClick={() => setIsLibraryOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#121c32] hover:bg-[#1a2c4e] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Search Input */}
            <div className="p-4 bg-[#0d1629] border-b border-[#121c32]">
              <div className="relative">
                <Search className="w-4 h-4 text-zinc-550 absolute left-3.5 top-3.5" />
                <input 
                  type="text" 
                  placeholder="Tìm kiếm bài tập..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-[#070b13] border border-[#1a2b4b] rounded-xl py-2.5 pl-10 pr-4 text-sm text-white placeholder-zinc-555 focus:outline-none focus:border-orange-500 transition-colors"
                />
              </div>
            </div>

            {/* Library list scrollable */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {EXERCISE_LIBRARY.filter(item => 
                item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                item.category.toLowerCase().includes(searchTerm.toLowerCase())
              ).map((item, idx) => (
                <div 
                  key={idx}
                  onClick={() => handleAddExerciseFromLibrary(item, Date.now().toString())}
                  className="bg-[#121c32] hover:bg-[#1a2b4b] border border-[#1a2b4b]/60 rounded-2xl p-3 flex items-center justify-between cursor-pointer transition-all hover:translate-x-1"
                >
                  <div className="flex items-center gap-3">
                    <img 
                      src={item.image} 
                      alt={item.name} 
                      className="w-12 h-12 rounded-xl object-cover border border-[#1c2c4d]"
                    />
                    <div>
                      <h4 className="font-semibold text-sm text-white">{item.name}</h4>
                      <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/10 px-2 py-0.5 rounded-md mt-1 inline-block">
                        {item.category}
                      </span>
                    </div>
                  </div>
                  <PlusCircle className="w-6 h-6 text-zinc-400 hover:text-emerald-400 transition-colors" />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Change Session Template */}
      {isChangeSessionOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c1527] border border-[#1a2b4b] rounded-3xl w-full max-w-sm overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-[#121c32] flex items-center justify-between bg-[#0a0f1d]">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <ListRestart className="w-5 h-5 text-orange-500" />
                Chọn Buổi Tập
              </h3>
              <button 
                onClick={() => setIsChangeSessionOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#121c32] hover:bg-[#1a2c4e] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <div className="p-4 space-y-2.5">
              {[
                "Leg Day - Hypertrophy",
                "Push Day - Strength Focus",
                "Pull Day - Width & Density",
                "Full Body - Conditioning"
              ].map((name) => (
                <button 
                  key={name}
                  onClick={() => handleSelectSession(name)}
                  className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between cursor-pointer ${
                    sessionName === name 
                      ? "bg-orange-500/10 border-orange-500/50 text-white font-bold" 
                      : "bg-[#121c32] border-[#1a2b4b]/60 hover:bg-[#1a2b4b] text-zinc-300"
                  }`}
                >
                  <span>{name}</span>
                  {sessionName === name && <Check className="w-4 h-4 text-orange-500" />}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Macro Diet Recommendation */}
      {isMacroOpen && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-[#0c1527] border border-[#1a2b4b] rounded-3xl w-full max-w-md overflow-hidden shadow-2xl animate-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-[#121c32] flex items-center justify-between bg-[#0a0f1d]">
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Scale className="w-5 h-5 text-emerald-400" />
                Gợi Ý Thực Đơn Macro
              </h3>
              <button 
                onClick={() => setIsMacroOpen(false)}
                className="w-8 h-8 rounded-lg bg-[#121c32] hover:bg-[#1a2c4e] flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-6">
              <div className="text-center space-y-1.5">
                <span className="text-xs text-zinc-455 uppercase font-bold tracking-wider">Đề xuất năng lượng</span>
                <h4 className="text-3xl font-black text-white">2,850 Kcal</h4>
                <p className="text-xs text-emerald-400 font-medium">Tối ưu cho hồi phục Leg Day (Hypertrophy)</p>
              </div>

              {/* Macro breakdown */}
              <div className="grid grid-cols-3 gap-3">
                <div className="bg-[#121c32] border border-[#1a2b4b] rounded-2xl p-3.5 text-center">
                  <span className="text-[10px] text-zinc-500 font-bold block uppercase mb-1">Đạm (Protein)</span>
                  <span className="text-base font-bold text-emerald-400">180g</span>
                  <span className="text-[9px] text-zinc-400 block mt-0.5">25% (720 Kcal)</span>
                </div>
                <div className="bg-[#121c32] border border-[#1a2b4b] rounded-2xl p-3.5 text-center">
                  <span className="text-[10px] text-zinc-500 font-bold block uppercase mb-1">Carb</span>
                  <span className="text-base font-bold text-amber-500">350g</span>
                  <span className="text-[9px] text-zinc-400 block mt-0.5">50% (1400 Kcal)</span>
                </div>
                <div className="bg-[#121c32] border border-[#1a2b4b] rounded-2xl p-3.5 text-center">
                  <span className="text-[10px] text-zinc-500 font-bold block uppercase mb-1">Béo (Fat)</span>
                  <span className="text-base font-bold text-red-400">80g</span>
                  <span className="text-[9px] text-zinc-400 block mt-0.5">25% (720 Kcal)</span>
                </div>
              </div>

              {/* Recommendations list */}
              <div className="space-y-3 bg-[#0a0f1d] border border-[#121c32] rounded-2xl p-4">
                <h5 className="text-xs font-bold text-white uppercase tracking-wider">Đề xuất bữa ăn chính:</h5>
                <ul className="text-xs text-zinc-300 space-y-2 list-disc pl-4">
                  <li><strong>Trước tập (2h):</strong> 150g Ức gà, 200g cơm trắng, bông cải xanh luộc.</li>
                  <li><strong>Sau tập (30m):</strong> 1 muỗng Whey Protein isolate + 1 quả chuối chín.</li>
                  <li><strong>Bữa tối hồi phục:</strong> 200g Cá hồi áp chảo, 150g Khoai lang khay nướng, salad dầu oliu.</li>
                </ul>
              </div>

              {/* Actions */}
              <button 
                onClick={() => {
                  setIsMacroOpen(false);
                  showToast("Đã lưu thực đơn gợi ý vào hồ sơ học viên");
                }}
                className="w-full py-3 bg-emerald-500 hover:bg-emerald-600 active:bg-emerald-700 text-zinc-950 font-bold text-sm rounded-2xl transition-all shadow-lg shadow-emerald-500/10 cursor-pointer"
              >
                Lưu vào Lịch Dinh Dưỡng Học Viên
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Generator Glowing Loading Overlay (Global desktop) */}
      {isAiLoading && (
        <div className="fixed inset-0 bg-[#070b13]/85 backdrop-blur-md z-50 flex flex-col items-center justify-center gap-4">
          <div className="relative w-20 h-20">
            <div className="absolute inset-0 rounded-full border-4 border-orange-500/20 border-t-orange-500 animate-spin" />
            <div className="absolute inset-2 rounded-full border-4 border-emerald-500/20 border-b-emerald-400 animate-spin [animation-duration:1.2s]" />
            <div className="absolute inset-0 flex items-center justify-center text-orange-500">
              <Sparkles className="w-8 h-8 animate-pulse" />
            </div>
          </div>
          <div className="text-center space-y-1">
            <h4 className="text-white font-bold text-base">AI đang đề xuất giáo án...</h4>
            <p className="text-xs text-zinc-400">Phân tích thể trạng và mục tiêu Hypertrophy</p>
          </div>
        </div>
      )}

    </div>
  );
}
