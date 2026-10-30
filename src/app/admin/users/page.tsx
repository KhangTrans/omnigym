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
  Building,
  Eye,
  Phone,
  FileText,
  Play,
  MapPin,
  User,
  Star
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
  status: "Teaching" | "On Leave" | "Suspended";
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
  status: "Active" | "Expired" | "Frozen";
}

export default function AdminUsersPage() {
  const [activeTab, setActiveTab] = useState<"pending" | "active_pt" | "members">("pending");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedBranchFilter, setSelectedBranchFilter] = useState("All Branches");
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Modal State
  const [selectedPTApp, setSelectedPTApp] = useState<PTApplication | null>(null);
  const [isBranchModalOpen, setIsBranchModalOpen] = useState<string | null>(null); // PT ID for branch change

  const triggerToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  // 1. PT Applications state
  const [ptApplications, setPtApplications] = useState<PTApplication[]>([
    {
      id: "app-1",
      name: "Nguyen Hoang Nam",
      avatar: "https://images.unsplash.com/photo-1568602471122-7832951cc4c5?q=80&w=150&auto=format&fit=crop",
      experience: "4 years experience",
      certifications: ["NASM-CPT", "Fitness Nutrition Specialist"],
      branch: "Can Tho Branch",
      bio: "Specializing in fat loss and stamina building for office professionals. Coached over 100 clients to reach their fitness goals.",
      certImage: "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=trainer_intro_nam"
    },
    {
      id: "app-2",
      name: "Tran Thi Hong Ngoc",
      avatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      experience: "6 years experience",
      certifications: ["Yoga Alliance RYT-200", "Stretching Rehab Practitioner"],
      branch: "District 1 Branch",
      bio: "Passionate about spine therapy and post-athletic rehabilitation for heavy lifters.",
      certImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=trainer_intro_ngoc"
    }
  ]);

  // 2. Active PTs state
  const [activePTs, setActivePTs] = useState<ActivePT[]>([
    {
      id: "pt-1",
      name: "Le Van Tien",
      avatar: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?q=80&w=150&auto=format&fit=crop",
      rating: 4.9,
      clientsCount: 12,
      sessionsCount: 48,
      status: "Teaching",
      branch: "District 1 Branch",
      experience: "5 years experience",
      certifications: ["NASM-CPT", "AASFP Master Trainer"],
      bio: "Expertise in muscle hyper-trophy, body recomp, and personalized nutritional programming.",
      certImage: "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_tien_intro"
    },
    {
      id: "pt-2",
      name: "Nguyen Thi Mai",
      avatar: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=150&auto=format&fit=crop",
      rating: 4.8,
      clientsCount: 8,
      sessionsCount: 36,
      status: "Teaching",
      branch: "Can Tho Branch",
      experience: "4 years experience",
      certifications: ["Yoga Alliance RYT-200", "Pilates Method Alliance"],
      bio: "Focused on mobility, core stability, balance, and injury recovery.",
      certImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_mai_intro"
    },
    {
      id: "pt-3",
      name: "Pham Quoc Bao",
      avatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      rating: 4.7,
      clientsCount: 14,
      sessionsCount: 52,
      status: "On Leave",
      branch: "District 1 Branch",
      experience: "6 years experience",
      certifications: ["AASFP Master Trainer", "Physiotherapy Rehab Specialist"],
      bio: "Professional bodybuilding coach catering to competitive athletes and advanced lifters.",
      certImage: "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_bao_intro"
    },
    {
      id: "pt-4",
      name: "Do Hoang Long",
      avatar: "https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?q=80&w=150&auto=format&fit=crop",
      rating: 4.6,
      clientsCount: 10,
      sessionsCount: 40,
      status: "Teaching",
      branch: "Can Tho Branch",
      experience: "3 years experience",
      certifications: ["NASM-CPT", "Stretching Rehab Practitioner"],
      bio: "Passionate about conditioning, athletic endurance, and HIIT circuit training.",
      certImage: "https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_long_intro"
    },
    {
      id: "pt-5",
      name: "Hoang Thanh Ha",
      avatar: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?q=80&w=150&auto=format&fit=crop",
      rating: 4.9,
      clientsCount: 15,
      sessionsCount: 64,
      status: "Teaching",
      branch: "District 1 Branch",
      experience: "5 years experience",
      certifications: ["ACE Group Fitness Instructor", "Les Mills BodyPump Coach"],
      bio: "Energetic group instructor and 1-on-1 body transformation specialist.",
      certImage: "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
      videoUrl: "youtube.com/watch?v=pt_ha_intro"
    }
  ]);

  // 3. Members state
  const [members, setMembers] = useState<GymMember[]>([
    { id: "mem-1", cardCode: "OG-2026-8812", name: "Tran Duy Khang", phone: "0344 539 514", plan: "Platinum 1-Year Plan", expiryDate: "10/07/2026", ptAssigned: "Le Van Tien", status: "Active" },
    { id: "mem-2", cardCode: "OG-2025-4512", name: "Nguyen Van Hung", phone: "0912 345 678", plan: "Gold 6-Month Plan", expiryDate: "12/15/2025", ptAssigned: "None", status: "Active" },
    { id: "mem-3", cardCode: "OG-2024-9122", name: "Pham Minh Thu", phone: "0987 654 321", plan: "Silver 3-Month Plan", expiryDate: "08/05/2024", ptAssigned: "Nguyen Thi Mai", status: "Expired" },
    { id: "mem-4", cardCode: "OG-2026-1188", name: "Le Quang Minh", phone: "0909 112 233", plan: "Platinum 1-Year Plan", expiryDate: "05/20/2026", ptAssigned: "Hoang Thanh Ha", status: "Frozen" },
    { id: "mem-5", cardCode: "OG-2025-7733", name: "Vu Hai Dang", phone: "0911 223 344", plan: "Gold 6-Month Plan", expiryDate: "11/30/2025", ptAssigned: "Pham Quoc Bao", status: "Active" }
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
      status: "Teaching",
      branch: app.branch
    };

    setActivePTs([newPt, ...activePTs]);
    setPtApplications(ptApplications.filter(a => a.id !== appId));
    setSelectedPTApp(null);
    triggerToast(`Approved and onboarded Trainer ${name} successfully!`);
  };

  const rejectPT = (appId: string, name: string) => {
    setPtApplications(ptApplications.filter(a => a.id !== appId));
    setSelectedPTApp(null);
    triggerToast(`Rejected application for Trainer ${name}.`);
  };

  const togglePTLock = (ptId: string) => {
    setActivePTs(activePTs.map(pt => {
      if (pt.id === ptId) {
        const nextStatus = pt.status === "Suspended" ? "Teaching" : "Suspended";
        triggerToast(`${nextStatus === "Suspended" ? "Locked" : "Unlocked"} account for Trainer ${pt.name}.`);
        return { ...pt, status: nextStatus };
      }
      return pt;
    }));
  };

  const changePTBranch = (ptId: string, newBranch: string) => {
    setActivePTs(activePTs.map(pt => {
      if (pt.id === ptId) {
        triggerToast(`Transferred Trainer ${pt.name} to ${newBranch}.`);
        return { ...pt, branch: newBranch };
      }
      return pt;
    }));
    setIsBranchModalOpen(null);
  };

  const freezeMember = (memberId: string) => {
    setMembers(members.map(m => {
      if (m.id === memberId) {
        const nextStatus = m.status === "Frozen" ? "Active" : "Frozen";
        triggerToast(`${nextStatus === "Frozen" ? "Froze" : "Reactivated"} membership for Member ${m.name}.`);
        return { ...m, status: nextStatus };
      }
      return m;
    }));
  };

  const reissueCard = (memberId: string) => {
    triggerToast(`Requested replacement NFC card for Member ${members.find(m => m.id === memberId)?.name}.`);
  };

  // Filters logic
  const checkBranchMatch = (branch: string) => {
    if (selectedBranchFilter === "All Branches") return true;
    return branch.toLowerCase().includes(selectedBranchFilter.toLowerCase()) || 
           (selectedBranchFilter === "District 1" && branch.includes("District 1")) ||
           (selectedBranchFilter === "Can Tho" && branch.includes("Can Tho"));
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
          User Approvals & Management
        </h1>
        <p className="text-xs text-zinc-400 mt-1">Review trainer applications and manage active fitness instructors and gym members</p>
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
            Pending Approvals ({ptApplications.length})
          </button>
          <button
            onClick={() => setActiveTab("active_pt")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              activeTab === "active_pt"
                ? "bg-white/[0.08] border-white/[0.15] text-white"
                : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:text-white"
            }`}
          >
            Active Trainers ({activePTs.length})
          </button>
          <button
            onClick={() => setActiveTab("members")}
            className={`px-4 py-2.5 rounded-xl text-xs font-semibold transition-all border cursor-pointer ${
              activeTab === "members"
                ? "bg-white/[0.08] border-white/[0.15] text-white"
                : "bg-[#090d14] border-white/[0.08] text-zinc-400 hover:text-white"
            }`}
          >
            Members ({members.length})
          </button>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full xl:w-auto">
          {/* Quick Search */}
          <div className="relative flex-1 sm:w-64">
            <Search className="absolute left-3.5 top-3 w-4 h-4 text-zinc-500" />
            <input
              type="text"
              placeholder={activeTab === "members" ? "Search by name, phone, card code..." : "Search by name..."}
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
                <option value="All Branches" className="bg-[#111622]">All Branches</option>
                <option value="District 1" className="bg-[#111622]">District 1 Branch</option>
                <option value="Can Tho" className="bg-[#111622]">Can Tho Branch</option>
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
                        Pending Review
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 font-medium flex items-center gap-1">
                      <GraduationCap className="w-3.5 h-3.5 text-emerald-400" /> {app.experience}
                    </p>
                    <p className="text-[10px] text-zinc-400 flex items-center gap-1 font-medium">
                      <Building className="w-3.5 h-3.5 text-zinc-500" /> Applying for: {app.branch}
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
                    <Eye className="w-3.5 h-3.5 text-zinc-400" /> View Details
                  </button>
                  <div className="flex gap-2">
                    <button
                      onClick={() => rejectPT(app.id, app.name)}
                      className="px-3.5 py-2 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-medium text-xs rounded-xl transition-all cursor-pointer"
                    >
                      Reject
                    </button>
                    <button
                      onClick={() => approvePT(app.id, app.name)}
                      className="px-3.5 py-2 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl transition-all shadow-xs cursor-pointer"
                    >
                      Approve
                    </button>
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-16 border border-white/[0.08] rounded-2xl bg-[#111622]">
              <Users className="w-8 h-8 text-zinc-500 mx-auto mb-2" />
              <p className="text-zinc-400 text-xs font-medium">No pending trainer applications found.</p>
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
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Trainer</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Rating</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Active Clients</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Monthly Sessions</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Branch</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Status</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px] text-right">Actions</th>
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
                      <td className="p-4 font-medium text-zinc-300 tabular-nums">{pt.clientsCount} clients</td>
                      <td className="p-4 text-zinc-400 tabular-nums">{pt.sessionsCount} sessions</td>
                      <td className="p-4 text-zinc-300 font-medium">{pt.branch}</td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          pt.status === "Teaching" ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" :
                          pt.status === "On Leave" ? "bg-amber-500/10 border-amber-500/25 text-amber-400" :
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
                              experience: pt.experience || "5 years experience",
                              certifications: pt.certifications || ["NASM-CPT"],
                              branch: pt.branch,
                              bio: pt.bio || "Experienced personal trainer specializing in hypertrophy and body composition.",
                              certImage: pt.certImage || "https://images.unsplash.com/photo-1589330694653-ded6df53f7ee?q=80&w=600&auto=format&fit=crop",
                              videoUrl: pt.videoUrl || "youtube.com/watch?v=pt_intro"
                            });
                          }}
                          className="px-2.5 py-1.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
                        >
                          View Profile
                        </button>
                        <button
                          onClick={() => setIsBranchModalOpen(pt.id)}
                          className="px-2.5 py-1.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
                        >
                          Transfer Branch
                        </button>
                        <button
                          onClick={() => togglePTLock(pt.id)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-xl transition-all cursor-pointer border ${
                            pt.status === "Suspended"
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              : "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20"
                          }`}
                        >
                          {pt.status === "Suspended" ? "Unlock" : "Lock"}
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-16 text-zinc-500 font-medium">
                      No active trainers found.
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
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Card Code</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Member Name</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Phone</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Plan</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Expiry Date</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Assigned PT</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px]">Status</th>
                  <th className="p-4 font-semibold text-zinc-400 uppercase tracking-wider text-[11px] text-right">Actions</th>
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
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium ${m.ptAssigned !== "None" ? "bg-white/[0.06] text-zinc-300" : "text-zinc-500"}`}>
                          <User className="w-3 h-3 text-zinc-400" /> {m.ptAssigned}
                        </span>
                      </td>
                      <td className="p-4">
                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-medium border ${
                          m.status === "Active" ? "bg-emerald-500/10 border-emerald-500/25 text-emerald-400" :
                          m.status === "Frozen" ? "bg-amber-500/10 border-amber-500/25 text-amber-400" :
                          "bg-rose-500/10 border-rose-500/25 text-rose-400"
                        }`}>
                          {m.status}
                        </span>
                      </td>
                      <td className="p-4 text-right space-x-2">
                        <button
                          onClick={() => freezeMember(m.id)}
                          className={`px-2.5 py-1.5 text-xs font-medium rounded-xl border transition-all cursor-pointer ${
                            m.status === "Frozen"
                              ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                              : "bg-amber-500/10 border-amber-500/20 text-amber-400 hover:bg-amber-500/20"
                          }`}
                        >
                          {m.status === "Frozen" ? "Unfreeze Plan" : "Freeze Plan"}
                        </button>
                        <button
                          onClick={() => reissueCard(m.id)}
                          className="px-2.5 py-1.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white text-xs font-medium rounded-xl transition-colors cursor-pointer"
                        >
                          Reissue Card
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center py-16 text-zinc-500 font-medium">
                      No members found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL 1: PT PROFILE DETAILS */}
      {selectedPTApp && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-[620px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-white/[0.07] flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase text-white tracking-wider flex items-center gap-2">
                <Award className="w-5 h-5 text-emerald-400" />
                Trainer Application Profile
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
                  <p className="text-xs text-zinc-400 font-medium">{selectedPTApp.experience} - Assigned to {selectedPTApp.branch}</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Biography</p>
                <p className="text-xs text-zinc-300 leading-relaxed bg-[#090d14] p-3 border border-white/[0.08] rounded-xl">{selectedPTApp.bio}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Certifications & Credentials</p>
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
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Intro Video</p>
                  <div className="bg-[#090d14] border border-white/[0.08] rounded-xl p-3 flex flex-col items-center justify-center h-20 text-center gap-1.5">
                    <span className="text-[10px] text-zinc-400 font-mono truncate w-full">{selectedPTApp.videoUrl}</span>
                    <span className="text-[10px] font-semibold text-zinc-200 bg-white/[0.08] border border-white/[0.1] px-2 py-0.5 rounded-lg flex items-center gap-1">
                      <Play className="w-2.5 h-2.5 fill-current" /> Watch Video
                    </span>
                  </div>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">Certificate Verification</p>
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
                      activePTs.find((p) => p.id === selectedPTApp.id)?.status === "Suspended"
                        ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                        : "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20"
                    }`}
                  >
                    {activePTs.find((p) => p.id === selectedPTApp.id)?.status === "Suspended"
                      ? "Unlock Account"
                      : "Lock Account"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setSelectedPTApp(null)}
                    className="px-5 py-2.5 bg-[#090d14] border border-white/[0.08] hover:bg-white/[0.06] text-zinc-300 hover:text-white font-semibold text-xs rounded-xl transition-all cursor-pointer"
                  >
                    Close
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={() => rejectPT(selectedPTApp.id, selectedPTApp.name)}
                    className="px-4 py-2.5 bg-rose-500/10 border border-rose-500/20 hover:bg-rose-500/20 text-rose-400 font-semibold text-xs rounded-xl transition-colors cursor-pointer"
                  >
                    Reject Application
                  </button>
                  <button
                    type="button"
                    onClick={() => approvePT(selectedPTApp.id, selectedPTApp.name)}
                    className="px-5 py-2.5 bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs rounded-xl shadow-xs transition-colors cursor-pointer"
                  >
                    Approve Trainer
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL 2: TRANSFER BRANCH */}
      {isBranchModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#111622] border border-white/[0.08] rounded-2xl w-full max-w-[380px] overflow-hidden shadow-2xl animate-scale-up text-left text-zinc-100">
            <div className="p-5 border-b border-white/[0.07] flex items-center justify-between">
              <h3 className="text-sm font-bold uppercase text-white tracking-wider flex items-center gap-2">
                <Building className="w-4 h-4 text-emerald-400" />
                Transfer Branch
              </h3>
              <button onClick={() => setIsBranchModalOpen(null)} className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-xs text-zinc-400">Select a new branch for the personal trainer:</p>
              <div className="space-y-2">
                <button
                  onClick={() => changePTBranch(isBranchModalOpen, "District 1 Branch")}
                  className="w-full p-3 bg-[#090d14] border border-white/[0.08] hover:border-white/20 text-xs font-semibold text-white rounded-xl text-left hover:bg-white/[0.04] transition-all flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    District 1 Branch (Ho Chi Minh City)
                  </span>
                  <Check className="w-4 h-4 text-emerald-400" />
                </button>
                <button
                  onClick={() => changePTBranch(isBranchModalOpen, "Can Tho Branch")}
                  className="w-full p-3 bg-[#090d14] border border-white/[0.08] hover:border-white/20 text-xs font-semibold text-white rounded-xl text-left hover:bg-white/[0.04] transition-all flex items-center justify-between cursor-pointer"
                >
                  <span className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-zinc-400" />
                    Can Tho Branch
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