"use client";

import React, { useState } from "react";
import {
  Users,
  Check,
  X,
  Search,
  Award,
  GraduationCap,
  UserCheck,
  Trash2,
  Lock,
  Unlock,
  Building,
  Filter,
  Eye,
  Calendar,
  Phone,
  Bookmark,
  RefreshCw,
  Star,
  FileText,
  Play,
  MapPin,
  User
} from "lucide-react";

// Mock data structures
interface PTApplication {
  id: string;
  name: string;
  avatar: string;
  experience: string;
  certifications: string[];
  branch: string;
  bio: string;
  certImage: string;
  videoUrl: string;
}

interface ActivePT {
  id: string;
  name: string;
  avatar: string;
  rating: number;
  clientsCount: number;
  sessionsCount: number;
  status: "Đang dạy" | "Nghỉ phép" | "Đang khóa";
  branch: string;
  experience?: string;
  certifications?: string[];
  bio?: string;
  certImage?: string;
  videoUrl?: string;
}

interface GymMember {
  id: string;
  cardCode: string;
  name: string;
  phone: string;
  plan: string;
  expiryDate: string;
  ptAssigned: string;
  status: "Đang tập" | "Hết hạn" | "Bảo lưu";
}

export default function AdminUsersPage() {
  const [activeTab, setActiveTab] = useState<"pending" | "active_pt" | "members">("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranchFilter, setSelectedBranchFilter] = useState("Tất cả chi nhánh");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal State
  const [selectedPTApp, setSelectedPTApp] = useState<PTApplication | null>(null);
  const [selectedMember, setSelectedMember] = useState<GymMember | null>(null);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState<string | null>(null); // PT ID for branch change

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. PT Applications state
  const [ptApplications, setPtApplications] = useState<PTApplication[]>([
    {
      id: "app-1",
      name: "Nguyễn Hoàng Nam",
      avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=150&auto=format&fit=crop",
      experience: "4 năm kinh nghiệm",
      certifications: ["NASM-CPT", "Fitness Nutrition Specialist"],
      branch: "Chi nhánh Cần Thơ",
      bio: "Chuyên sâu về giảm mỡ và tăng sức bền cho dân văn phòng. Từng kèm hơn 100 học viên đạt mục tiêu.",
      certImage: "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=trainer_intro_nam"
    },
    {
      id: "app-2",
      name: "Trần Thị Hồng Ngọc",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      experience: "6 năm kinh nghiệm",
      certifications: ["Yoga Alliance RYT-200", "Stretching Rehab Practitioner"],
      branch: "Chi nhánh Quận 1",
      bio: "Đam mê huấn luyện trị liệu cột sống và phục hồi chấn thương sau tập luyện thể thao nặng.",
      certImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=trainer_intro_ngoc"
    }
  ]);

  // 2. Active PTs state
  const [activePTs, setActivePTs] = useState<ActivePT[]>([
    {
      id: "pt-1",
      name: "Lê Văn Tiến",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
      rating: 4.9,
      clientsCount: 12,
      sessionsCount: 48,
      status: "Đang dạy",
      branch: "Chi nhánh Quận 1",
      experience: "5 năm kinh nghiệm",
      certifications: ["NASM-CPT", "AASFP Master Trainer"],
      bio: "Chuyên môn vững vàng về xây dựng cơ bắp, cải thiện vóc dáng và thiết kế chế độ ăn dinh dưỡng phù hợp với từng cá nhân.",
      certImage: "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_tien_intro"
    },
    {
      id: "pt-2",
      name: "Nguyễn Thị Mai",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
      rating: 4.8,
      clientsCount: 8,
      sessionsCount: 36,
      status: "Đang dạy",
      branch: "Chi nhánh Cần Thơ",
      experience: "4 năm kinh nghiệm",
      certifications: ["Yoga Alliance RYT-200", "Pilates Method Alliance"],
      bio: "Tập trung vào cải thiện sự dẻo dai, thăng bằng và phục hồi chức năng vận động cho học viên sau chấn thương.",
      certImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_mai_intro"
    },
    {
      id: "pt-3",
      name: "Phạm Quốc Bảo",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      rating: 4.7,
      clientsCount: 14,
      sessionsCount: 52,
      status: "Nghỉ phép",
      branch: "Chi nhánh Quận 1",
      experience: "6 năm kinh nghiệm",
      certifications: ["AASFP Master Trainer", "Physiotherapy Rehab Specialist"],
      bio: "Huấn luyện viên thể hình chuyên nghiệp phục vụ cho các vận động viên và hội viên tập nâng cao.",
      certImage: "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_bao_intro"
    },
    {
      id: "pt-4",
      name: "Đỗ Hoàng Long",
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=150&auto=format&fit=crop",
      rating: 4.6,
      clientsCount: 10,
      sessionsCount: 40,
      status: "Đang dạy",
      branch: "Chi nhánh Cần Thơ",
      experience: "3 năm kinh nghiệm",
      certifications: ["NASM-CPT", "Stretching Rehab Practitioner"],
      bio: "Yêu thích xây dựng sức bền, thể lực tổng hợp thông qua các ca tập HIIT và tạ kháng lực.",
      certImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_long_intro"
    },
    {
      id: "pt-5",
      name: "Hoàng Thanh Hà",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop",
      rating: 4.9,
      clientsCount: 15,
      sessionsCount: 64,
      status: "Đang dạy",
      branch: "Chi nhánh Quận 1",
      experience: "5 năm kinh nghiệm",
      certifications: ["ACE Group Fitness Instructor", "Les Mills BodyPump Coach"],
      bio: "HLV giàu năng lượng, chuyên gia đứng lớp các ca nhóm và kèm 1:1 tăng cơ giảm mỡ cấp tốc.",
      certImage: "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_ha_intro"
    }
  ]);

  // 3. Members state
  const [members, setMembers] = useState<GymMember[]>([
    { id: "mem-1", cardCode: "OG-2026-8812", name: "Trần Duy Khang", phone: "0344 539 514", plan: "Gói Platinum 1 Năm", expiryDate: "07/10/2026", ptAssigned: "Lê Văn Tiến", status: "Đang tập" },
    { id: "mem-2", cardCode: "OG-2025-4512", name: "Nguyễn Văn Hùng", phone: "0912 345 678", plan: "Gói Gold 6 Tháng", expiryDate: "15/12/2025", ptAssigned: "Không có", status: "Đang tập" },
    { id: "mem-3", cardCode: "OG-2024-9122", name: "Phạm Minh Thư", phone: "0987 654 321", plan: "Gói Silver 3 Tháng", expiryDate: "05/08/2024", ptAssigned: "Nguyễn Thị Mai", status: "Hết hạn" },
    { id: "mem-4", cardCode: "OG-2026-1188", name: "Lê Quang Minh", phone: "0909 112 233", plan: "Gói Platinum 1 Năm", expiryDate: "20/05/2026", ptAssigned: "Hoàng Thanh Hà", status: "Bảo lưu" },
    { id: "mem-5", cardCode: "OG-2025-7733", name: "Vũ Hải Đăng", phone: "0911 223 344", plan: "Gói Gold 6 Tháng", expiryDate: "30/11/2025", ptAssigned: "Phạm Quốc Bảo", status: "Đang tập" }
  ]);

  // Actions
  const approvePT = (appId: string, name: string) => {
    const app = ptApplications.find(a => a.id === appId);
    if (!app) return;

    // Add to active PTs
    const newPt: ActivePT = {
      id: `pt-${Date.now()}`,
      name: app.name,
      avatar: app.avatar,
      rating: 5.0,
      clientsCount: 0,
      sessionsCount: 0,
      status: "Đang dạy",
      branch: app.branch
    };

    setActivePTs([newPt, ...activePTs]);
    setPtApplications(ptApplications.filter(a => a.id !== appId));
    setSelectedPTApp(null);
    triggerToast(`Đã phê duyệt và thêm Huấn luyện viên ${name} thành công!`);
  };

  const rejectPT = (appId: string, name: string) => {
    setPtApplications(ptApplications.filter(a => a.id !== appId));
    setSelectedPTApp(null);
    triggerToast(`Đã từ chối đơn ứng tuyển của HLV ${name}.`);
  };

  const togglePTLock = (ptId: string) => {
    setActivePTs(activePTs.map(pt => {
      if (pt.id === ptId) {
        const nextStatus = pt.status === "Đang khóa" ? "Đang dạy" : "Đang khóa";
        triggerToast(`Đã ${nextStatus === "Đang khóa" ? "khóa" : "mở khóa"} tài khoản HLV ${pt.name}.`);
        return { ...pt, status: nextStatus };
      }
      return pt;
    }));
  };

  const changePTBranch = (ptId: string, newBranch: string) => {
    setActivePTs(activePTs.map(pt => {
      if (pt.id === ptId) {
        triggerToast(`Đã điều chuyển HLV ${pt.name} sang ${newBranch}.`);
        return { ...pt, branch: newBranch };
      }
      return pt;
    }));
    setIsBranchModalOpen(null);
  };

  const freezeMember = (memberId: string) => {
    setMembers(members.map(m => {
      if (m.id === memberId) {
        const nextStatus = m.status === "Bảo lưu" ? "Đang tập" : "Bảo lưu";
        triggerToast(`Đã ${nextStatus === "Bảo lưu" ? "bảo lưu" : "kích hoạt lại"} gói tập cho Hội viên ${m.name}.`);
        return { ...m, status: nextStatus };
      }
      return m;
    }));
  };

  const reissueCard = (memberId: string) => {
    triggerToast(`Đã gửi yêu cầu cấp lại thẻ từ NFC mới cho Hội viên ${members.find(m => m.id === memberId)?.name}.`);
  };

  // Filters logic
  const checkBranchMatch = (branch: string) => {
    if (selectedBranchFilter === "Tất cả chi nhánh") return true;
    return branch.toLowerCase().includes(selectedBranchFilter.toLowerCase()) || 
           (selectedBranchFilter === "Quận 1" && branch.includes("Quận 1")) ||
           (selectedBranchFilter === "Cần Thơ" && branch.includes("Cần Thơ"));
  };

  const filteredPTApplications = ptApplications.filter(app => 
    app.name.toLowerCase().includes(searchQuery.toLowerCase()) && checkBranchMatch(app.branch)
  );

  const filteredActivePTs = activePTs.filter(pt => 
    pt.name.toLowerCase().includes(searchQuery.toLowerCase()) && checkBranchMatch(pt.branch)
  );

  const filteredMembers = members.filter(m => 
    (m.name.toLowerCase().includes(searchQuery.toLowerCase()) || m.phone.includes(searchQuery) || m.cardCode.includes(searchQuery))
  );

  return (
    <div className="space-y-6 animate-fade-in text-zinc-100">
      
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-2 bg-[#111622] border border-emerald-500/30 text-emerald-400 px-4 py-3 rounded-xl shadow-2xl animate-slide-in">
          <Check className="w-5 h-5 text-emerald-400" />
          <span className="text-sm font-semibold">{toastMessage}</span>
        </div>
      )}

      {/* HEADER BAR */}
      <div>
        <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
          <UserCheck className="w-7 h-7 text-emerald-400" />
          Phê duyệt & Quản lý User
        </h1>
        <p className="text-xs text-zinc-400 mt-1">Duyệt hồ sơ PT ứng tuyển và quản lý danh sách HLV / Hội viên đang hoạt động trên hệ thống</p>
      </div>

      {/* TABS & FILTER BAR */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 border-b border-white/[0.07] pb-4">
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2.5">
          <button
            onClick={() => setActiveTab("pending")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              activeTab === "pending"
                ? "bg-white/[0.08] border-white/[0.15] text-white"
                : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:text-white"
            }`}
          >
            Chờ phê duyệt PT ({ptApplications.length})
          </button>
          <button
            onClick={() => setActiveTab("active_pt")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              activeTab === "active_pt"
                ? "bg-white/[0.08] border-white/[0.15] text-white"
                : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:text-white"
            }`}
          >
            Huấn luyện viên đang hoạt động ({activePTs.length})
          </button>
          <button
            onClick={() => setActiveTab("members")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              activeTab === "members"
                ? "bg-white/[0.08] border-white/[0.15] text-white"
                : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:text-white"
            }`}
          >
            Danh sách Hội viên ({members.length})
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto">
          {/* Quick Search */}
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder={activeTab === "members" ? "Tìm theo tên, SĐT, mã thẻ..." : "Tìm kiếm tên..."}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none"
            />
          </div>

          {/* Branch Filter (Hidden in Members Tab since it's client global list) */}
          {activeTab !== "members" && (
            <div className="flex items-center gap-1.5 bg-[#090d14] border border-white/[0.08] rounded-xl px-3 py-2 text-xs font-medium text-zinc-400">
              <Building className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
              <select
                value={selectedBranchFilter}
                onChange={(e) => setSelectedBranchFilter(e.target.value)}
                className="bg-transparent border-none text-[11px] text-white focus:outline-none font-medium cursor-pointer"
              >
                <option value="Tất cả chi nhánh" className="bg-[#111622]">Tất cả chi nhánh</option>
                <option value="Quận 1" className="bg-[#111622]">Chi nhánh Quận 1</option>
                <option value="Cần Thơ" className="bg-[#111622]">Chi nhánh Cần Thơ</option>
              </select>
            </div>
          )}
        </div>
      </div>

      {/* TAB 1: PENDING PT APPLICATIONS */}
      {activeTab === "pending" && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPTApplications.length > 0 ? (
            filteredPTApplications.map((app) => (
              <div
                key={app.id}
                className="bg-[#111622] border border-white/[0.07] rounded-2xl p-5 hover:border-white/20 transition-all flex flex-col justify-between gap-4"
              >
                <div className="flex items-start gap-4">
                  <img
                    src={app.avatar}
                    alt={app.name}
                    className="w-14 h-14 rounded-full object-cover border border-white/[0.08] shrink-0"
                  />
                  <div className="space-y-1.5 text-left">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="text-sm font-bold text-white">{app.name}</h3>
                      <span className="px-2 py-0.5 bg-amber-500/10 text-amber-400 border border-amber-500/20 text-[9px] font-semibold rounded-md uppercase tracking-wider">
                        Chờ duyệt
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-medium flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-emerald-400" /> {app.experience}
                    </p>
                    <p className="text-[10px] text-zinc-400 flex items-center gap-1 font-medium">
                      <Building className="w-3.5 h-3.5 text-zinc-500" /> Đăng ký: {app.branch}
                    </p>
                    
                    <div className="flex flex-wrap gap-1 pt-1">
                      {app.certifications.map((cert) => (
                        <span key={cert} className="px-2 py-0.5 bg-[#090d14] text-zinc-300 border border-white/[0.08] text-[9px] font-medium rounded-md uppercase">
                          {cert}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between border-t border-white/[0.07] pt-3 gap-2">
                  <button
                    onClick={() => setSelectedPTApp(app)}
                    className="px-3.5 py-2 border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white font-medium text-xs rounded-xl transition-colors flex items-center gap-1.5 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5 text-zinc-400" /> Chi tiết hồ sơ
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={() => rejectPT(app.id, app.name)}
                      className="px-3.5 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-medium text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Từ chối
                    </button>
                    <button
                      onClick={() => approvePT(app.id, app.name)}
                      className="px-3.5 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
                    >
                      Phê duyệt
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-16 border border-white/[0.08] rounded-2xl bg-[#111622]">
              <Users className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
              <p className="text-zinc-400 text-xs font-medium">Không có hồ sơ PT ứng tuyển nào cần duyệt.</p>
            </div>
          )}
        </div>
      )}

      {/* TAB 2: ACTIVE PT LIST */}
      {activeTab === "active_pt" && (
        <div className="overflow-hidden border border-white/[0.07] rounded-2xl bg-[#111622]">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#090d14]">
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Họ tên HLV</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Đánh giá</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Học viên đang kèm</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Ca dạy trong tháng</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Chi nhánh</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Trạng thái</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px] text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredActivePTs.length > 0 ? (
                  filteredActivePTs.map((pt) => (
                    <tr key={pt.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="p-4">
                        <div className="flex items-center gap-3">
                          <img src={pt.avatar} alt={pt.name} className="w-9 h-9 rounded-full object-cover border border-white/[0.08]" />
                          <span className="font-semibold text-white text-xs">{pt.name}</span>
                        </div>
                      </td>
                      <td className="p-4">
                        <div className="flex items-center gap-1 text-emerald-400 font-semibold tabular-nums">
                          <Star className="w-3.5 h-3.5 fill-emerald-500 text-emerald-500" /> {pt.rating}
                        </div>
                      </td>
                      <td className="p-4 font-medium text-zinc-300 tabular-nums">{pt.clientsCount} học viên</td>
                      <td className="p-4 text-zinc-400 tabular-nums">{pt.sessionsCount} ca dạy</td>
                      <td className="p-4 text-zinc-300 font-medium">{pt.branch}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          pt.status === "Đang dạy" ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" :
                          pt.status === "Nghỉ phép" ? "bg-amber-500/10 border-amber-500/25 text-amber-400" :
                          "bg-rose-500/10 border-rose-500/25 text-rose-400"
                        }`}>
                          {pt.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => {
                            setSelectedPTApp({
                              id: pt.id,
                              name: pt.name,
                              avatar: pt.avatar,
                              experience: pt.experience || "5 năm kinh nghiệm",
                              certifications: pt.certifications || ["NASM-CPT"],
                              branch: pt.branch,
                              bio: pt.bio || "Huấn luyện viên cá nhân giàu kinh nghiệm, chuyên sâu tăng cơ giảm mỡ.",
                              certImage: pt.certImage || "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
                              videoUrl: pt.videoUrl || "youtube.com/watch?v=pt_intro"
                            });
                          }}
                          className="px-2.5 py-1.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
                        >
                          Xem hồ sơ
                        </button>
                        <button
                          onClick={() => setIsBranchModalOpen(pt.id)}
                          className="px-2.5 py-1.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
                        >
                          Đổi chi nhánh
                        </button>
                        <button
                          onClick={() => togglePTLock(pt.id)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-xl transition-all cursor-pointer border ${
                            pt.status === "Đang khóa"
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              : "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20"
                          }`}
                        >
                          {pt.status === "Đang khóa" ? "Mở khóa" : "Khóa"}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-zinc-500 font-medium">
                      Không tìm thấy huấn luyện viên nào hoạt động.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: MEMBERS LIST */}
      {activeTab === "members" && (
        <div className="overflow-hidden border border-white/[0.07] rounded-2xl bg-[#111622]">
          <div className="overflow-x-auto w-full">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#090d14]">
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Mã thẻ từ</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Họ tên hội viên</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Số điện thoại</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Gói tập</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Hạn sử dụng</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">PT phụ trách</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Trạng thái</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px] text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {filteredMembers.length > 0 ? (
                  filteredMembers.map((m) => (
                    <tr key={m.id} className="hover:bg-white/[0.03] transition-colors">
                      <td className="p-4 font-mono font-medium text-emerald-400 tracking-wider uppercase">{m.cardCode}</td>
                      <td className="p-4 font-semibold text-white">{m.name}</td>
                      <td className="p-4 text-zinc-400 font-medium flex items-center gap-1 font-mono">
                        <Phone className="w-3.5 h-3.5 text-zinc-500" /> {m.phone}
                      </td>
                      <td className="p-4 text-zinc-300 font-medium">{m.plan}</td>
                      <td className="p-4 text-zinc-400 tabular-nums">{m.expiryDate}</td>
                      <td className="p-4 text-zinc-400">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${m.ptAssigned !== "Không có" ? "bg-white/[0.06] text-zinc-300" : "text-zinc-500"}`}>
                          <User className="w-3 h-3 text-zinc-400" /> {m.ptAssigned}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          m.status === "Đang tập" ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" :
                          m.status === "Bảo lưu" ? "bg-amber-500/10 border-amber-500/25 text-amber-400" :
                          "bg-rose-500/10 border-rose-500/25 text-rose-400"
                        }`}>
                          {m.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => freezeMember(m.id)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                            m.status === "Bảo lưu"
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              : "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20"
                          }`}
                        >
                          {m.status === "Bảo lưu" ? "Hủy bảo lưu" : "Bảo lưu gói"}
                        </button>
                        <button
                          onClick={() => reissueCard(m.id)}
                          className="px-2.5 py-1.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
                        >
                          Cấp lại thẻ
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center py-16 text-zinc-500 font-medium">
                      Không tìm thấy hội viên nào.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: CHI TIẾT HỒ SƠ PT */}
      {selectedPTApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-[620px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-white/[0.07] flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase text-white tracking-wider flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                Hồ sơ xin phê duyệt PT
              </h3>
              <button
                type="button"
                onClick={() => setSelectedPTApp(null)}
                className="p-1.5 hover:bg-white/[0.06] rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-5 max-h-[75vh] overflow-y-auto">
              <div className="flex items-center gap-4 pb-4 border-b border-white/[0.07]">
                <img src={selectedPTApp.avatar} alt={selectedPTApp.name} className="w-16 h-16 rounded-full object-cover border border-white/[0.08]" />
                <div className="space-y-1">
                  <h4 className="text-lg font-bold text-white">{selectedPTApp.name}</h4>
                  <p className="text-xs text-zinc-400 font-medium">{selectedPTApp.experience} - Đăng ký {selectedPTApp.branch}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Giới thiệu bản thân (Bio)</p>
                <p className="text-xs text-zinc-300 leading-relaxed bg-[#090d14] p-3 border border-white/[0.08] rounded-xl">{selectedPTApp.bio}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Bằng cấp & Chứng chỉ</p>
                  <div className="flex flex-col gap-1.5">
                    {selectedPTApp.certifications.map(cert => (
                      <span key={cert} className="px-3 py-2 bg-[#090d14] text-zinc-200 border border-white/[0.08] text-[11px] font-medium rounded-xl flex items-center justify-center gap-1.5">
                        <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                        {cert}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Video giới thiệu</p>
                  <div className="bg-[#090d14] border border-white/[0.08] rounded-xl p-3 flex flex-col items-center justify-center h-20 text-center gap-1.5">
                    <span className="text-[10px] text-zinc-400 font-mono truncate w-full">{selectedPTApp.videoUrl}</span>
                    <span className="text-[10px] font-semibold text-zinc-200 bg-white/[0.08] border border-white/[0.1] px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <Play className="w-2.5 h-2.5 fill-current" /> Xem Video
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Hình ảnh chứng chỉ xác thực</p>
                <div className="border border-white/[0.08] rounded-xl overflow-hidden h-40 bg-[#090d14]">
                  <img src={selectedPTApp.certImage} alt="Certifications Preview" className="w-full h-full object-cover" />
                </div>
              </div>
            </div>

            <div className="p-4 bg-[#111622] border-t border-white/[0.07] flex justify-end gap-3">
              {selectedPTApp.id.startsWith("pt-") ? (
                <>
                  <button
                    type="button"
                    onClick={() => {
                      togglePTLock(selectedPTApp.id);
                      setSelectedPTApp(null);
                    }}
                    className={`px-4 py-2.5 text-xs font-semibold rounded-xl border transition-all cursor-pointer ${
                      activePTs.find((p) => p.id === selectedPTApp.id)?.status === "Đang khóa"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        : "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20"
                    }`}
                  >
                    {activePTs.find((p) => p.id === selectedPTApp.id)?.status === "Đang khóa"
                      ? "Mở khóa tài khoản"
                      : "Khóa tài khoản"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPTApp(null)}
                    className="px-5 py-2.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Đóng
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => rejectPT(selectedPTApp.id, selectedPTApp.name)}
                    className="px-4 py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Từ chối ứng tuyển
                  </button>
                  <button
                    type="button"
                    onClick={() => approvePT(selectedPTApp.id, selectedPTApp.name)}
                    className="px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Xác nhận phê duyệt HLV
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: ĐỔI CHI NHÁNH HLV */}
      {isBranchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-[380px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-white/[0.07] flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase text-white tracking-wider flex items-center gap-2">
                <Building className="w-4 h-4 text-emerald-400" />
                Điều chuyển chi nhánh
              </h3>
              <button onClick={() => setIsBranchModalOpen(null)} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-400">Chọn chi nhánh mới để điều chuyển huấn luyện viên:</p>
              <div className="space-y-2">
                <button
                  onClick={() => changePTBranch(isBranchModalOpen, "Chi nhánh Quận 1")}
                  className="w-full p-3 bg-[#090d14] border border-white/[0.08] hover:border-white/20 text-xs font-semibold text-white rounded-xl text-left hover:bg-white/[0.04] transition-all flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    Chi nhánh Quận 1 (Hồ Chí Minh)
                  </span>
                  <Check className="w-4 h-4 text-emerald-400" />
                </button>
                <button
                  onClick={() => changePTBranch(isBranchModalOpen, "Chi nhánh Cần Thơ")}
                  className="w-full p-3 bg-[#090d14] border border-white/[0.08] hover:border-white/20 text-xs font-semibold text-white rounded-xl text-left hover:bg-white/[0.04] transition-all flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    Chi nhánh Cần Thơ
                  </span>
                  <Check className="w-4 h-4 text-emerald-400" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
