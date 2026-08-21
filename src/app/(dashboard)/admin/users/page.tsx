"use client";

import React, { useState } from "react";
import { 
  Users, 
  Check, 
  X, 
  Search, 
  ShieldAlert, 
  Award, 
  GraduationCap, 
  UserCheck, 
  SearchIcon,
  Trash2,
  Lock,
  Unlock
} from "lucide-react";

interface PTProfile {
  id: string;
  name: string;
  avatar: string;
  experience: string;
  certifications: string[];
  status: "pending" | "approved" | "rejected";
}

export default function AdminUsersPage() {
  const [activeTab, setActiveTab] = useState<"pending" | "active_pt">("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (message: string) => {
    setToastMessage(message);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const [ptProfiles, setPtProfiles] = useState<PTProfile[]>([
    {
      id: "1",
      name: "Phạm Hoàng D",
      avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=150&auto=format&fit=crop",
      experience: "3 năm kinh nghiệm",
      certifications: ["NASM-CPT", "Fitness Nutrition Specialist"],
      status: "pending"
    },
    {
      id: "2",
      name: "Trần Thị E",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      experience: "5 năm kinh nghiệm",
      certifications: ["Yoga Alliance RYT-200", "Stretching Recovery Level 2"],
      status: "pending"
    },
    {
      id: "3",
      name: "Nguyễn Văn A",
      avatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop",
      experience: "6 năm kinh nghiệm",
      certifications: ["AASFP Master Trainer", "Physiotherapy Rehab Specialist"],
      status: "approved"
    }
  ]);

  const handleApprove = (id: string, name: string) => {
    setPtProfiles(prev =>
      prev.map(pt => (pt.id === id ? { ...pt, status: "approved" as const } : pt))
    );
    showToast(`Đã phê duyệt hồ sơ huấn luyện viên ${name}!`);
  };

  const handleReject = (id: string, name: string) => {
    setPtProfiles(prev =>
      prev.map(pt => (pt.id === id ? { ...pt, status: "rejected" as const } : pt))
    );
    showToast(`Đã từ chối hồ sơ huấn luyện viên ${name}.`);
  };

  const pendingList = ptProfiles.filter(pt => pt.status === "pending" && pt.name.toLowerCase().includes(searchQuery.toLowerCase()));
  const activePtList = ptProfiles.filter(pt => pt.status === "approved" && pt.name.toLowerCase().includes(searchQuery.toLowerCase()));

  return (
    <div className="space-y-8 animate-fade-in pb-20 text-zinc-300">
      
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 bg-emerald-500 text-slate-950 font-bold px-6 py-3 rounded-full shadow-lg shadow-emerald-500/20 z-50 flex items-center gap-2 animate-bounce">
          <Check className="w-5 h-5" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Title Header */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
            <UserCheck className="w-8 h-8 text-emerald-400" />
            <span>Phê duyệt & Quản lý User</span>
          </h1>
          <p className="text-zinc-400 text-sm mt-1">Duyệt hồ sơ PT ứng tuyển và quản lý danh sách HLV hoạt động</p>
        </div>
      </div>

      {/* Tabs & Search controls */}
      <div className="flex flex-col md:flex-row justify-between items-stretch md:items-center gap-4 border-b border-[#1a2438] pb-4">
        <div className="flex gap-3">
          <button 
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all border cursor-pointer ${
              activeTab === "pending"
                ? "bg-orange-500/10 border-orange-500/30 text-orange-500"
                : "bg-[#121c32]/50 border-zinc-800/40 text-zinc-400"
            }`}
          >
            Chờ phê duyệt ({ptProfiles.filter(p => p.status === "pending").length})
          </button>
          
          <button 
            onClick={() => setActiveTab("active_pt")}
            className={`px-4 py-2 text-xs font-bold rounded-xl transition-all border cursor-pointer ${
              activeTab === "active_pt"
                ? "bg-orange-500/10 border-orange-500/30 text-orange-500"
                : "bg-[#121c32]/50 border-zinc-800/40 text-zinc-400"
            }`}
          >
            Huấn luyện viên đang hoạt động ({ptProfiles.filter(p => p.status === "approved").length})
          </button>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-550" />
          <input 
            type="text"
            placeholder="Tìm kiếm theo tên..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-[#0d1424]/60 border border-zinc-800/80 rounded-xl py-2 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500/50"
          />
        </div>
      </div>

      {/* Tab Contents list */}
      <div className="space-y-4">
        
        {activeTab === "pending" ? (
          pendingList.length > 0 ? (
            pendingList.map((pt) => (
              <div 
                key={pt.id}
                className="bg-[#0d1424]/75 border border-zinc-800/80 rounded-3xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-5 hover:border-zinc-700/60 transition-all duration-200"
              >
                <div className="flex gap-4 items-center">
                  <img 
                    src={pt.avatar} 
                    alt={pt.name} 
                    className="w-16 h-16 rounded-full object-cover border border-zinc-700 shrink-0"
                  />
                  <div className="space-y-1">
                    <h3 className="font-bold text-white text-base leading-snug">{pt.name}</h3>
                    <p className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                      <GraduationCap className="w-4 h-4 text-orange-500" /> {pt.experience}
                    </p>
                    
                    <div className="flex gap-1.5 flex-wrap pt-0.5">
                      {pt.certifications.map((cert, index) => (
                        <span key={index} className="px-2 py-0.5 bg-[#17223b] text-zinc-450 border border-zinc-850 text-[9px] font-bold rounded">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-zinc-800/40">
                  <button 
                    onClick={() => handleApprove(pt.id, pt.name)}
                    className="flex-1 md:flex-none px-4 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-zinc-950 font-bold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all shadow-md shadow-emerald-500/10"
                  >
                    <Check className="w-3.5 h-3.5" /> Phê duyệt
                  </button>
                  <button 
                    onClick={() => handleReject(pt.id, pt.name)}
                    className="flex-1 md:flex-none px-4 py-2.5 bg-zinc-900 border border-zinc-800 hover:bg-zinc-850 text-zinc-350 hover:text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer active:scale-95 transition-all"
                  >
                    <X className="w-3.5 h-3.5" /> Từ chối
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 border border-dashed border-zinc-800 rounded-3xl bg-[#0d1424]/40">
              <Users className="w-8 h-8 text-zinc-600 mx-auto mb-2" />
              <p className="text-zinc-550 text-xs font-semibold">Không có hồ sơ PT nào đang chờ duyệt.</p>
            </div>
          )
        ) : (
          activePtList.length > 0 ? (
            activePtList.map((pt) => (
              <div 
                key={pt.id}
                className="bg-[#0d1424]/75 border border-zinc-800/80 rounded-3xl p-5 flex flex-col md:flex-row justify-between items-start md:items-center gap-5 hover:border-zinc-700/60 transition-all duration-200"
              >
                <div className="flex gap-4 items-center">
                  <img 
                    src={pt.avatar} 
                    alt={pt.name} 
                    className="w-16 h-16 rounded-full object-cover border border-zinc-700 shrink-0"
                  />
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <h3 className="font-bold text-white text-base leading-snug">{pt.name}</h3>
                      <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[9px] font-bold px-2 py-0.5 rounded-full">
                        Đang hoạt động
                      </span>
                    </div>
                    <p className="text-xs text-zinc-400 font-semibold flex items-center gap-1">
                      <GraduationCap className="w-4 h-4 text-orange-500" /> {pt.experience}
                    </p>
                    <div className="flex gap-1.5 flex-wrap pt-0.5">
                      {pt.certifications.map((cert, index) => (
                        <span key={index} className="px-2 py-0.5 bg-[#17223b] text-zinc-450 border border-zinc-850 text-[9px] font-bold rounded">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex gap-3 w-full md:w-auto pt-3 md:pt-0 border-t md:border-t-0 border-zinc-800/40">
                  <button 
                    onClick={() => showToast(`Đã khóa tài khoản HLV ${pt.name}`)}
                    className="flex-1 md:flex-none px-4 py-2.5 bg-zinc-900 border border-zinc-850 hover:bg-zinc-850 text-red-400 hover:text-red-300 font-bold text-xs rounded-xl flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 transition-all"
                  >
                    <Lock className="w-3.5 h-3.5" /> Khóa tài khoản
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-center py-16 border border-dashed border-zinc-800 rounded-3xl bg-[#0d1424]/40">
              <Users className="w-8 h-8 text-zinc-650 mx-auto mb-2" />
              <p className="text-zinc-550 text-xs font-semibold">Chưa có huấn luyện viên nào hoạt động.</p>
            </div>
          )
        )}

      </div>

    </div>
  );
}
