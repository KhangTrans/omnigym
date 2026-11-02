"use client";

import React, { useState, useEffect, useRef } from "react";
import {
  DollarSign,
  TrendingUp,
  Download,
  Plus,
  Search,
  FileText,
  CheckCircle2,
  AlertCircle,
  X,
  CreditCard,
  Building,
  User,
  Calendar,
  Sparkles,
  Info,
  ArrowUpRight,
  Filter,
  Users,
  Dumbbell,
  Receipt,
  RotateCcw,
  Printer,
  ChevronDown,
  ExternalLink,
} from "lucide-react";
import {
  ComposedChart,
  Bar,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

// TypeScript interfaces
interface PTData {
  id: string;
  name: string;
  avatar: string;
  rank: "Junior PT" | "Senior PT" | "Master PT";
  branch: string;
  baseSalary: number;
  completedSessions: number;
  sessionRate: number;
  salesVolume: number;
  salesCommRate: number;
  penalties: number;
  status: "Pending Settlement" | "Settled";
  sessionsDetail: Array<{
    id: string;
    date: string;
    time: string;
    studentName: string;
    amount: number;
  }>;
  contractsDetail: Array<{
    id: string;
    packageName: string;
    value: number;
    commRate: number;
    amount: number;
  }>;
}

interface TransactionData {
  id: string;
  customerName: string;
  customerAvatar: string;
  serviceName: string;
  branch: string;
  amount: number;
  gateway: "VietQR" | "Momo" | "ZaloPay" | "Cash";
  status: "Success" | "Processing" | "Refunded";
  date: string;
  time: string;
  vat: number;
  discount: number;
}

export default function BillingManagement() {
  const [mounted, setMounted] = useState(false);

  // SSR hydration safety
  useEffect(() => {
    setMounted(true);
  }, []);

  // Global filters
  const [selectedBranch, setSelectedBranch] = useState("All Branches");
  const [isBranchOpen, setIsBranchOpen] = useState(false);

  const [selectedRange, setSelectedRange] = useState("This Month");
  const [isRangeOpen, setIsRangeOpen] = useState(false);
  const [customRange, setCustomRange] = useState({ start: "2026-08-01", end: "2026-08-31" });
  const [showCustomCalendar, setShowCustomCalendar] = useState(false);

  // Navigation Tabs
  const [activeTab, setActiveTab] = useState<"analytics" | "pt-payroll">("analytics");

  // Search & Filter States
  const [txSearch, setTxSearch] = useState("");
  const [txStatusFilter, setTxStatusFilter] = useState("All");
  const [ptSearch, setPtSearch] = useState("");
  const [ptRankFilter, setPtRankFilter] = useState("All");

  // Selection states for Modals
  const [selectedPTForModal, setSelectedPTForModal] = useState<PTData | null>(null);
  const [selectedTxForModal, setSelectedTxForModal] = useState<TransactionData | null>(null);

  // Interactive Toast states
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [toastType, setToastType] = useState<"success" | "error" | "info">("success");

  // Refs for closing dropdowns
  const branchRef = useRef<HTMLDivElement>(null);
  const rangeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (branchRef.current && !branchRef.current.contains(event.target as Node)) {
        setIsBranchOpen(false);
      }
      if (rangeRef.current && !rangeRef.current.contains(event.target as Node)) {
        setIsRangeOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const showToast = (message: string, type: "success" | "error" | "info" = "success") => {
    setToastMessage(message);
    setToastType(type);
    setTimeout(() => {
      setToastMessage(null);
    }, 4000);
  };

  // Mock initial transactions data
  const [transactions, setTransactions] = useState<TransactionData[]>([
    {
      id: "INV-9021",
      customerName: "Le Minh Quan",
      customerAvatar: "MQ",
      serviceName: "Platinum 12-Month Card",
      branch: "OmniGym District 1",
      amount: 15000000,
      gateway: "VietQR",
      status: "Success",
      date: "2026-08-22",
      time: "09:45",
      vat: 1500000,
      discount: 1000000,
    },
    {
      id: "INV-9020",
      customerName: "Nguyen Bich Thuy",
      customerAvatar: "BT",
      serviceName: "1:1 PT Package - 36 Sessions",
      branch: "OmniGym Can Tho",
      amount: 18000000,
      gateway: "Momo",
      status: "Success",
      date: "2026-08-22",
      time: "08:15",
      vat: 1800000,
      discount: 1500000,
    },
    {
      id: "INV-9019",
      customerName: "Tran Hoang Nam",
      customerAvatar: "HN",
      serviceName: "Gold 6-Month Card",
      branch: "OmniGym District 1",
      amount: 8500000,
      gateway: "ZaloPay",
      status: "Success",
      date: "2026-08-21",
      time: "17:30",
      vat: 850000,
      discount: 500000,
    },
    {
      id: "INV-9018",
      customerName: "Pham Minh Tri",
      customerAvatar: "MT",
      serviceName: "1:1 PT Package - 12 Sessions",
      branch: "OmniGym District 1",
      amount: 6500000,
      gateway: "Cash",
      status: "Processing",
      date: "2026-08-21",
      time: "14:20",
      vat: 650000,
      discount: 0,
    },
    {
      id: "INV-9017",
      customerName: "Vu Ngoc Mai",
      customerAvatar: "NM",
      serviceName: "Platinum 6-Month Card",
      branch: "OmniGym Can Tho",
      amount: 9000000,
      gateway: "VietQR",
      status: "Refunded",
      date: "2026-08-20",
      time: "11:05",
      vat: 900000,
      discount: 800000,
    },
    {
      id: "INV-9016",
      customerName: "Do Hung Dung",
      customerAvatar: "HD",
      serviceName: "1:1 PT Package - 24 Sessions",
      branch: "OmniGym Can Tho",
      amount: 12000000,
      gateway: "VietQR",
      status: "Success",
      date: "2026-08-20",
      time: "10:00",
      vat: 1200000,
      discount: 500000,
    },
  ]);

  // Mock initial PT payroll & commission data
  const [pts, setPts] = useState<PTData[]>([
    {
      id: "PT-001",
      name: "Coach Minh Tu",
      avatar: "MT",
      rank: "Master PT",
      branch: "OmniGym District 1",
      baseSalary: 8000000,
      completedSessions: 45,
      sessionRate: 150000,
      salesVolume: 60000000,
      salesCommRate: 0.1,
      penalties: 0,
      status: "Pending Settlement",
      sessionsDetail: [
        { id: "S-101", date: "2026-08-20", time: "08:00", studentName: "Le Minh Quan", amount: 150000 },
        { id: "S-102", date: "2026-08-20", time: "10:00", studentName: "Tran Hoang Nam", amount: 150000 },
        { id: "S-103", date: "2026-08-19", time: "14:00", studentName: "Pham Minh Tri", amount: 150000 },
        { id: "S-104", date: "2026-08-18", time: "16:00", studentName: "Le Minh Quan", amount: 150000 },
        { id: "S-105", date: "2026-08-17", time: "09:00", studentName: "Tran Hoang Nam", amount: 150000 },
      ],
      contractsDetail: [
        { id: "HD-501", packageName: "1:1 PT Package - 36 Sessions", value: 30000000, commRate: 0.1, amount: 3000000 },
        { id: "HD-502", packageName: "1:1 PT Package - 24 Sessions", value: 20000000, commRate: 0.1, amount: 2000000 },
        { id: "HD-503", packageName: "1:1 PT Package - 12 Sessions", value: 10000000, commRate: 0.1, amount: 1000000 },
      ],
    },
    {
      id: "PT-002",
      name: "Coach Lan Anh",
      avatar: "LA",
      rank: "Senior PT",
      branch: "OmniGym District 1",
      baseSalary: 7000000,
      completedSessions: 32,
      sessionRate: 120000,
      salesVolume: 40000000,
      salesCommRate: 0.08,
      penalties: 0,
      status: "Settled",
      sessionsDetail: [
        { id: "S-201", date: "2026-08-21", time: "09:00", studentName: "Nguyen Bich Thuy", amount: 120000 },
        { id: "S-202", date: "2026-08-19", time: "11:00", studentName: "Vu Ngoc Mai", amount: 120000 },
        { id: "S-203", date: "2026-08-18", time: "15:00", studentName: "Nguyen Bich Thuy", amount: 120000 },
      ],
      contractsDetail: [
        { id: "HD-601", packageName: "1:1 PT Package - 24 Sessions", value: 25000000, commRate: 0.08, amount: 2000000 },
        { id: "HD-602", packageName: "1:1 PT Package - 12 Sessions", value: 15000000, commRate: 0.08, amount: 1200000 },
      ],
    },
    {
      id: "PT-003",
      name: "Coach Quoc Bao",
      avatar: "QB",
      rank: "Master PT",
      branch: "OmniGym Can Tho",
      baseSalary: 8000000,
      completedSessions: 50,
      sessionRate: 150000,
      salesVolume: 80000000,
      salesCommRate: 0.1,
      penalties: 500000, // Late penalties
      status: "Pending Settlement",
      sessionsDetail: [
        { id: "S-301", date: "2026-08-22", time: "07:00", studentName: "Do Hung Dung", amount: 150000 },
        { id: "S-302", date: "2026-08-21", time: "16:00", studentName: "Do Hung Dung", amount: 150000 },
      ],
      contractsDetail: [
        { id: "HD-701", packageName: "VIP 1:1 PT - 50 Sessions", value: 50000000, commRate: 0.1, amount: 5000000 },
        { id: "HD-702", packageName: "1:1 PT Package - 24 Sessions", value: 30000000, commRate: 0.1, amount: 3000000 },
      ],
    },
    {
      id: "PT-004",
      name: "Coach Thuy Vy",
      avatar: "TV",
      rank: "Junior PT",
      branch: "OmniGym Can Tho",
      baseSalary: 6000000,
      completedSessions: 25,
      sessionRate: 100000,
      salesVolume: 20000000,
      salesCommRate: 0.05,
      penalties: 0,
      status: "Settled",
      sessionsDetail: [
        { id: "S-401", date: "2026-08-19", time: "10:00", studentName: "Le Minh Quan", amount: 100000 },
      ],
      contractsDetail: [
        { id: "HD-801", packageName: "1:1 PT Package - 12 Sessions", value: 20000000, commRate: 0.05, amount: 1000000 },
      ],
    },
  ]);

  // Handler functions
  const handleConfirmPayroll = (ptId: string) => {
    setPts((prevPts) =>
      prevPts.map((p) => (p.id === ptId ? { ...p, status: "Settled" as const } : p))
    );
    // Update local modal view if open
    if (selectedPTForModal && selectedPTForModal.id === ptId) {
      setSelectedPTForModal({ ...selectedPTForModal, status: "Settled" });
    }
    showToast("PT payroll and commission settled successfully!");
  };

  const handleRefund = (txId: string) => {
    setTransactions((prevTxs) =>
      prevTxs.map((t) => (t.id === txId ? { ...t, status: "Refunded" as const } : t))
    );
    if (selectedTxForModal && selectedTxForModal.id === txId) {
      setSelectedTxForModal({ ...selectedTxForModal, status: "Refunded" });
    }
    showToast("Transaction refunded successfully!", "info");
  };

  const handleCreatePayoutReceipt = () => {
    showToast("Commission payout voucher created successfully!", "success");
  };

  const handleExportCSV = () => {
    showToast("Preparing CSV/Excel report file. Download will begin shortly...", "success");
  };

  const calculatePTTotalIncome = (pt: PTData) => {
    const sessionEarnings = pt.completedSessions * pt.sessionRate;
    const salesCommission = pt.salesVolume * pt.salesCommRate;
    const totalCommission = sessionEarnings + salesCommission;
    const netReceived = pt.baseSalary + totalCommission - pt.penalties;
    return {
      totalCommission,
      netReceived,
      sessionEarnings,
      salesCommission,
    };
  };

  // KPI calculations based on active status/branch
  const filteredTxs = transactions.filter((t) => {
    const matchesBranch = selectedBranch === "All Branches" || t.branch === selectedBranch;
    const matchesSearch =
      t.id.toLowerCase().includes(txSearch.toLowerCase()) ||
      t.customerName.toLowerCase().includes(txSearch.toLowerCase()) ||
      t.serviceName.toLowerCase().includes(txSearch.toLowerCase());
    const matchesStatus = txStatusFilter === "All" || t.status === txStatusFilter;
    return matchesBranch && matchesSearch && matchesStatus;
  });

  const filteredPts = pts.filter((p) => {
    const matchesBranch = selectedBranch === "All Branches" || p.branch === selectedBranch;
    const matchesSearch =
      p.name.toLowerCase().includes(ptSearch.toLowerCase()) ||
      p.rank.toLowerCase().includes(ptSearch.toLowerCase());
    const matchesRank = ptRankFilter === "All" || p.rank === ptRankFilter;
    return matchesBranch && matchesSearch && matchesRank;
  });

  // Calculate Metrics Dynamic based on branch filter
  const branchFilteredTxs = transactions.filter(
    (t) => selectedBranch === "All Branches" || t.branch === selectedBranch
  );

  const totalRevenue = branchFilteredTxs.reduce((sum, t) => {
    if (t.status === "Success") return sum + t.amount;
    if (t.status === "Processing") return sum + t.amount * 0.5; // Estimated partial matching
    return sum; // Exclude refunded
  }, 0);

  const totalCardRevenue = branchFilteredTxs
    .filter((t) => t.serviceName.includes("Card") && t.status !== "Refunded")
    .reduce((sum, t) => sum + t.amount, 0);

  const totalPTRevenue = branchFilteredTxs
    .filter((t) => t.serviceName.includes("PT") && t.status !== "Refunded")
    .reduce((sum, t) => sum + t.amount, 0);

  const branchFilteredPts = pts.filter(
    (p) => selectedBranch === "All Branches" || p.branch === selectedBranch
  );

  const totalCommissionToPay = branchFilteredPts.reduce((sum, p) => {
    const calc = calculatePTTotalIncome(p);
    return sum + calc.totalCommission;
  }, 0);

  // Time-based charts data
  const revenueTrendsData = [
    { name: "Week 1", "Membership": 110, "PT Packages": 65, "Other": 15, "Profit": 135 },
    { name: "Week 2", "Membership": 130, "PT Packages": 78, "Other": 22, "Profit": 158 },
    { name: "Week 3", "Membership": 100, "PT Packages": 55, "Other": 18, "Profit": 125 },
    { name: "Week 4", "Membership": 80, "PT Packages": 67.4, "Other": 10, "Profit": 107 },
  ];

  // Payment methods chart data
  const paymentMethodsData = [
    { name: "VietQR / Transfer", value: 55, color: "#22C55E" },
    { name: "Momo", value: 25, color: "#A855F7" },
    { name: "ZaloPay", value: 15, color: "#06B6D4" },
    { name: "Cash at Desk", value: 5, color: "#F97316" },
  ];

  return (
    <div className="space-y-6 text-zinc-300">
      
      {/* Toast Alert System */}
      {toastMessage && (
        <div className="fixed top-4 right-4 z-50 flex items-center gap-3 bg-[#171b22] border border-[#2e3440] text-white px-4 py-3 rounded-xl shadow-2xl transition-all duration-200">
          {toastType === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
          {toastType === "info" && <Info className="w-5 h-5 text-cyan-400" />}
          {toastType === "error" && <AlertCircle className="w-5 h-5 text-rose-500" />}
          <p className="text-sm font-semibold">{toastMessage}</p>
        </div>
      )}

      {/* 1. PAGE HEADER & GLOBAL CONTROLS */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-6 rounded-2xl shadow-xl">
        <div className="space-y-1">
          <h1 className="text-2xl font-black text-white tracking-tight flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-green-500" />
            Revenue & Trainer Commission Management
          </h1>
          <p className="text-xs text-zinc-450 dark:text-zinc-500 font-medium">
            Track branch cash flow, revenue allocation, and PT commission settlements
          </p>
        </div>

        {/* Controls block */}
        <div className="flex flex-wrap items-center gap-3">
          
          {/* Branch Selector Dropdown */}
          <div className="relative" ref={branchRef}>
            <button
              onClick={() => setIsBranchOpen(!isBranchOpen)}
              className="flex items-center justify-between gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white hover:bg-slate-750 transition-colors w-48 shadow-md"
            >
              <span className="flex items-center gap-1.5 truncate">
                <Building className="w-3.5 h-3.5 text-zinc-400" />
                {selectedBranch}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-450 shrink-0" />
            </button>
            
            {isBranchOpen && (
              <div className="absolute right-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1.5 w-48 z-30 animate-fade-in-down">
                {["All Branches", "OmniGym Can Tho", "OmniGym District 1"].map((branch) => (
                  <button
                    key={branch}
                    onClick={() => {
                      setSelectedBranch(branch);
                      setIsBranchOpen(false);
                      showToast(`Filtered by: ${branch}`, "info");
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-semibold hover:bg-slate-700 transition-colors ${
                      selectedBranch === branch ? "text-green-400 bg-slate-750" : "text-zinc-300"
                    }`}
                  >
                    {branch}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Date Range Picker Dropdown */}
          <div className="relative" ref={rangeRef}>
            <button
              onClick={() => setIsRangeOpen(!isRangeOpen)}
              className="flex items-center justify-between gap-2 px-4 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-white hover:bg-slate-750 transition-colors w-44 shadow-md"
            >
              <span className="flex items-center gap-1.5 truncate">
                <Calendar className="w-3.5 h-3.5 text-zinc-400" />
                {selectedRange === "custom" 
                  ? `${customRange.start} ~ ${customRange.end}` 
                  : selectedRange}
              </span>
              <ChevronDown className="w-3.5 h-3.5 text-zinc-450 shrink-0" />
            </button>

            {isRangeOpen && (
              <div className="absolute right-0 mt-2 bg-slate-800 border border-slate-700 rounded-xl shadow-2xl py-1.5 w-44 z-30">
                {["This Month", "This Quarter", "This Year", "Custom Range"].map((opt) => (
                  <button
                    key={opt}
                    onClick={() => {
                      if (opt === "Custom Range") {
                        setSelectedRange("custom");
                        setShowCustomCalendar(true);
                      } else {
                        setSelectedRange(opt);
                        setShowCustomCalendar(false);
                        showToast(`Selected period: ${opt}`, "info");
                      }
                      setIsRangeOpen(false);
                    }}
                    className={`w-full text-left px-4 py-2 text-xs font-semibold hover:bg-slate-700 transition-colors ${
                      (opt === "Custom Range" && selectedRange === "custom") || selectedRange === opt 
                        ? "text-green-400 bg-slate-750" 
                        : "text-zinc-300"
                    }`}
                  >
                    {opt}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Custom Date Range Picker Calendar popup */}
          {showCustomCalendar && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center">
              <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl w-80 shadow-2xl relative">
                <button 
                  onClick={() => setShowCustomCalendar(false)}
                  className="absolute top-4 right-4 text-zinc-400 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
                <h3 className="text-sm font-bold text-white mb-4">Select Date Range</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-zinc-400">Start Date</label>
                    <input 
                      type="date"
                      value={customRange.start}
                      onChange={(e) => setCustomRange({ ...customRange, start: e.target.value })}
                      className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-green-500"
                    />
                  </div>
                  <div>
                    <label className="text-[10px] uppercase font-bold text-zinc-400">End Date</label>
                    <input 
                      type="date"
                      value={customRange.end}
                      onChange={(e) => setCustomRange({ ...customRange, end: e.target.value })}
                      className="w-full mt-1 bg-slate-900 border border-slate-700 rounded-lg p-2 text-xs text-white focus:outline-none focus:border-green-500"
                    />
                  </div>
                  <button 
                    onClick={() => {
                      setShowCustomCalendar(false);
                      showToast(`Custom filter: ${customRange.start} to ${customRange.end}`, "success");
                    }}
                    className="w-full mt-2 py-2 bg-green-500 hover:bg-green-600 text-white font-bold text-xs rounded-xl transition-all"
                  >
                    Apply Date Range
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <button
            onClick={handleExportCSV}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-800 border border-slate-700 rounded-xl text-xs font-bold text-zinc-200 hover:text-white hover:bg-slate-750 transition-colors shadow-md"
          >
            <Download className="w-3.5 h-3.5" />
            Export Report
          </button>
          
          <button
            onClick={handleCreatePayoutReceipt}
            className="flex items-center gap-1.5 px-3 py-2 bg-green-500 hover:bg-green-600 text-white font-bold text-xs rounded-xl shadow-md shadow-green-500/20 transition-all"
          >
            <Plus className="w-3.5 h-3.5" />
            Create Payout Voucher
          </button>

        </div>
      </div>

      {/* 2. SUMMARY KPI METRIC CARDS (4 COLUMNS GRID) */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
        
        {/* Card 1: Tổng doanh thu */}
        <div className="bg-slate-800 border border-slate-700/80 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-green-500/30 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
            <DollarSign className="w-24 h-24 text-green-500" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-450 dark:text-zinc-400">
              Net Total Revenue
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-green-500/10 text-green-400 border border-green-500/20 flex items-center gap-0.5">
              +12.8% <TrendingUp className="w-2.5 h-2.5" />
            </span>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {totalRevenue.toLocaleString("vi-VN")} ₫
            </h3>
            <p className="text-[10px] text-zinc-450 mt-1 font-semibold">
              Discounts & refunds deducted
            </p>
          </div>
        </div>

        {/* Card 2: Hoa hồng PT */}
        <div className="bg-slate-800 border border-slate-700/80 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-orange-500/30 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
            <Users className="w-24 h-24 text-orange-500" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-450 dark:text-zinc-400">
              Total PT Commission
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-orange-500/10 text-orange-400 border border-orange-500/20">
              20.8% of Revenue
            </span>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {totalCommissionToPay.toLocaleString("vi-VN")} ₫
            </h3>
            <p className="text-[10px] text-zinc-450 mt-1 font-semibold">
              {branchFilteredPts.length} Trainers eligible
            </p>
          </div>
        </div>

        {/* Card 3: Thẻ tập */}
        <div className="bg-slate-800 border border-slate-700/80 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-cyan-500/30 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
            <Receipt className="w-24 h-24 text-cyan-500" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-450 dark:text-zinc-400">
              Membership Card Revenue
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
              {((totalCardRevenue / (totalRevenue || 1)) * 100).toFixed(1)}% of Total
            </span>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {totalCardRevenue.toLocaleString("vi-VN")} ₫
            </h3>
            <p className="text-[10px] text-zinc-450 mt-1 font-semibold">
              310 subscriptions / renewals
            </p>
          </div>
        </div>

        {/* Card 4: Gói dạy PT 1:1 */}
        <div className="bg-slate-800 border border-slate-700/80 p-5 rounded-2xl shadow-lg relative overflow-hidden group hover:border-purple-500/30 transition-all duration-300">
          <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none group-hover:opacity-10 transition-opacity">
            <Dumbbell className="w-24 h-24 text-purple-500" />
          </div>
          <div className="flex justify-between items-start">
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-zinc-450 dark:text-zinc-400">
              1-on-1 PT Coaching Revenue
            </span>
            <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-purple-500/10 text-purple-400 border border-purple-500/20">
              {((totalPTRevenue / (totalRevenue || 1)) * 100).toFixed(1)}% of Total
            </span>
          </div>
          <div className="mt-3">
            <h3 className="text-2xl font-black text-white tracking-tight">
              {totalPTRevenue.toLocaleString("vi-VN")} ₫
            </h3>
            <p className="text-[10px] text-zinc-450 mt-1 font-semibold">
              520 completed sessions
            </p>
          </div>
        </div>

      </div>

      {/* TAB NAVIGATOR */}
      <div className="flex border-b border-slate-800">
        <button
          onClick={() => setActiveTab("analytics")}
          className={`px-6 py-3 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "analytics"
              ? "border-green-500 text-green-400 bg-slate-900/35"
              : "border-transparent text-zinc-450 hover:text-zinc-200"
          }`}
        >
          📊 Revenue & Cash Flow Analytics
        </button>
        <button
          onClick={() => setActiveTab("pt-payroll")}
          className={`px-6 py-3 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${
            activeTab === "pt-payroll"
              ? "border-green-500 text-green-400 bg-slate-900/35"
              : "border-transparent text-zinc-450 hover:text-zinc-200"
          }`}
        >
          💰 PT Commission Settlement
        </button>
      </div>

      {/* 3. MAIN WORKFLOW TABS CONTENT */}
      {activeTab === "analytics" && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Top Row Charts */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Mixed Bar & Line Chart (2/3 width) */}
            <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl lg:col-span-2 shadow-lg space-y-4">
              <div className="flex justify-between items-center border-b border-slate-700/60 pb-3">
                <h3 className="font-extrabold text-sm text-white tracking-wide uppercase">
                  Revenue & Profit Trends Over Time
                </h3>
                <span className="text-[10px] text-zinc-450 font-bold">Unit: Million VND</span>
              </div>
              <div className="h-72 w-full">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <ComposedChart data={revenueTrendsData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" opacity={0.3} />
                      <XAxis dataKey="name" stroke="#64748B" fontSize={11} tickLine={false} />
                      <YAxis stroke="#64748B" fontSize={11} tickLine={false} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: "#1E293B", borderColor: "#334155" }} 
                        labelStyle={{ fontWeight: "bold", color: "#F8FAFC" }}
                      />
                      <Legend verticalAlign="top" height={36} wrapperStyle={{ fontSize: "11px", color: "#CBD5E1" }} />
                      <Bar dataKey="Membership" stackId="a" fill="#06B6D4" radius={[0, 0, 0, 0]} barSize={36} />
                      <Bar dataKey="PT Packages" stackId="a" fill="#A855F7" radius={[0, 0, 0, 0]} />
                      <Bar dataKey="Other" stackId="a" fill="#F59E0B" radius={[4, 4, 0, 0]} />
                      <Line type="monotone" dataKey="Profit" stroke="#22C55E" strokeWidth={3} dot={{ r: 4 }} activeDot={{ r: 6 }} />
                    </ComposedChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500 animate-pulse">
                    Loading revenue chart...
                  </div>
                )}
              </div>
            </div>

            {/* Donut Chart (1/3 width) */}
            <div className="bg-slate-800 border border-slate-700 p-6 rounded-2xl shadow-lg space-y-4">
              <div className="flex justify-between items-center border-b border-slate-700/60 pb-3">
                <h3 className="font-extrabold text-sm text-white tracking-wide uppercase">
                  Payment Method Breakdown
                </h3>
              </div>
              <div className="h-56 w-full flex items-center justify-center">
                {mounted ? (
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={paymentMethodsData}
                        cx="50%"
                        cy="50%"
                        innerRadius={55}
                        outerRadius={75}
                        paddingAngle={4}
                        dataKey="value"
                      >
                        {paymentMethodsData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: "#1E293B", borderColor: "#334155" }} />
                    </PieChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-xs text-zinc-500 animate-pulse">
                    Loading payment breakdown...
                  </div>
                )}
              </div>
              
              {/* Pie Legends */}
              <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-zinc-400 mt-2">
                {paymentMethodsData.map((entry, index) => (
                  <div key={index} className="flex items-center gap-1.5 truncate">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: entry.color }} />
                    <span className="truncate">{entry.name} ({entry.value}%)</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

          {/* Bottom Section: Transactions Table */}
          <div className="bg-slate-800 border border-slate-700 rounded-2xl shadow-lg p-6 space-y-4">
            
            {/* Table Header Filter panel */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-700/60 pb-4">
              <h3 className="font-extrabold text-base text-white tracking-wide uppercase">
                Transaction History & Invoices
              </h3>
              
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                {/* Search query input */}
                <div className="relative flex-1 md:w-64">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Invoice code (INV-XXXX) or customer..."
                    value={txSearch}
                    onChange={(e) => setTxSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 focus:border-green-500 focus:outline-none rounded-xl text-xs text-white transition-colors"
                  />
                </div>

                {/* Status select filter */}
                <div className="relative">
                  <select
                    value={txStatusFilter}
                    onChange={(e) => setTxStatusFilter(e.target.value)}
                    className="appearance-none bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs font-bold text-white pr-9 focus:outline-none focus:border-green-500"
                  >
                    <option value="All">All Statuses</option>
                    <option value="Success">Success</option>
                    <option value="Processing">Processing</option>
                    <option value="Refunded">Refunded</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-zinc-400 pointer-events-none" />
                </div>
              </div>
            </div>

            {/* Main Transactions table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[900px]">
                <thead>
                  <tr className="border-b border-slate-700 bg-slate-900/50 text-[10px] uppercase font-black text-zinc-450 tracking-wider">
                    <th className="p-4">Transaction ID</th>
                    <th className="p-4">Customer</th>
                    <th className="p-4">Service Package</th>
                    <th className="p-4">Branch</th>
                    <th className="p-4">Amount</th>
                    <th className="p-4">Gateway</th>
                    <th className="p-4">Status</th>
                    <th className="p-4">Date</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60 text-xs font-semibold text-zinc-300">
                  {filteredTxs.length > 0 ? (
                    filteredTxs.map((tx) => (
                      <tr 
                        key={tx.id} 
                        className="hover:bg-slate-750 transition-colors group cursor-pointer"
                        onClick={() => setSelectedTxForModal(tx)}
                      >
                        <td className="p-4 font-mono font-bold text-white group-hover:text-green-400 transition-colors">
                          {tx.id}
                        </td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <div className="w-7 h-7 rounded-full bg-slate-700 text-[10px] font-black text-white flex items-center justify-center shrink-0">
                              {tx.customerAvatar}
                            </div>
                            <span className="truncate max-w-[130px] font-bold text-zinc-200">{tx.customerName}</span>
                          </div>
                        </td>
                        <td className="p-4 text-zinc-200">{tx.serviceName}</td>
                        <td className="p-4 text-zinc-450">{tx.branch}</td>
                        <td className="p-4 font-black text-white">{tx.amount.toLocaleString("vi-VN")} ₫</td>
                        <td className="p-4">
                          <span className="px-2 py-0.5 rounded bg-slate-900 border border-slate-700 text-[9px] font-bold text-zinc-400">
                            {tx.gateway}
                          </span>
                        </td>
                        <td className="p-4">
                          {tx.status === "Success" && (
                            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-green-400 bg-green-500/5 px-2 py-0.5 rounded-full border border-green-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                              Success
                            </span>
                          )}
                          {tx.status === "Processing" && (
                            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-orange-400 bg-orange-500/5 px-2 py-0.5 rounded-full border border-orange-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-orange-500" />
                              Processing
                            </span>
                          )}
                          {tx.status === "Refunded" && (
                            <span className="inline-flex items-center gap-1 text-[9px] font-bold text-red-400 bg-red-500/5 px-2 py-0.5 rounded-full border border-red-500/20">
                              <span className="w-1.5 h-1.5 rounded-full bg-red-500" />
                              Refunded
                            </span>
                          )}
                        </td>
                        <td className="p-4 font-mono text-[10px] text-zinc-450">
                          {tx.date} <span className="opacity-55">{tx.time}</span>
                        </td>
                        <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedTxForModal(tx)}
                            className="inline-flex items-center gap-1 px-3 py-1 bg-slate-900 hover:bg-slate-950 border border-slate-700 hover:border-zinc-550 text-white rounded-lg transition-all"
                          >
                            View Invoice
                            <ExternalLink className="w-3 h-3" />
                          </button>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-zinc-500 font-bold">
                        No transactions match the selected filter
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {activeTab === "pt-payroll" && (
        <div className="space-y-6 animate-fade-in">
          
          {/* Formula banner */}
          <div className="bg-[#12151b] border border-emerald-500/25 p-4 rounded-xl flex items-start gap-3 shadow-md">
            <Info className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <h4 className="text-xs uppercase font-extrabold tracking-widest text-emerald-400">PT Total Earnings Calculation Formula</h4>
              <p className="text-xs text-zinc-300 leading-relaxed font-mono">
                Net Total = Base Salary + (Completed Sessions × Session Rate) + (PT Sales × Commission %) - Deductions
              </p>
            </div>
          </div>

          {/* Trainer payroll table panel */}
          <div className="bg-[#12151b] border border-[#1f232b] rounded-2xl shadow-lg p-6 space-y-4">
            
            {/* PT Filters */}
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b border-slate-700/60 pb-4">
              <h3 className="font-extrabold text-base text-white tracking-wide uppercase">
                PT Commission Settlement & Payroll
              </h3>
              
              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                
                {/* Search */}
                <div className="relative flex-1 md:w-64">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-zinc-500">
                    <Search className="w-4 h-4" />
                  </span>
                  <input
                    type="text"
                    placeholder="Search trainer name..."
                    value={ptSearch}
                    onChange={(e) => setPtSearch(e.target.value)}
                    className="w-full pl-9 pr-4 py-2 bg-slate-900 border border-slate-700 focus:border-green-500 focus:outline-none rounded-xl text-xs text-white transition-colors"
                  />
                </div>

                {/* PT Rank filter */}
                <div className="relative">
                  <select
                    value={ptRankFilter}
                    onChange={(e) => setPtRankFilter(e.target.value)}
                    className="appearance-none bg-slate-900 border border-slate-700 rounded-xl px-4 py-2 text-xs font-bold text-white pr-9 focus:outline-none focus:border-green-500"
                  >
                    <option value="All">All Tiers</option>
                    <option value="Junior PT">Junior PT</option>
                    <option value="Senior PT">Senior PT</option>
                    <option value="Master PT">Master PT</option>
                  </select>
                  <ChevronDown className="absolute right-3 top-2.5 w-4 h-4 text-zinc-400 pointer-events-none" />
                </div>

              </div>
            </div>

            {/* PT payroll Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[1100px]">
                <thead>
                  <tr className="border-b border-slate-700 bg-slate-900/50 text-[10px] uppercase font-black text-zinc-450 tracking-wider">
                    <th className="p-4">Trainer</th>
                    <th className="p-4">Branch</th>
                    <th className="p-4">Base Salary</th>
                    <th className="p-4">Completed Sessions</th>
                    <th className="p-4">PT Sales Volume</th>
                    <th className="p-4 text-green-400">Est. Commission</th>
                    <th className="p-4">Deductions</th>
                    <th className="p-4 text-white">Net Total</th>
                    <th className="p-4">Status</th>
                    <th className="p-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700/60 text-xs font-semibold text-zinc-300">
                  {filteredPts.length > 0 ? (
                    filteredPts.map((pt) => {
                      const calc = calculatePTTotalIncome(pt);
                      return (
                        <tr 
                          key={pt.id} 
                          className="hover:bg-slate-750 transition-colors group cursor-pointer"
                          onClick={() => setSelectedPTForModal(pt)}
                        >
                          <td className="p-4">
                            <div className="flex items-center gap-2">
                              <div className="w-8 h-8 rounded-full bg-slate-700 text-xs font-black text-white flex items-center justify-center shrink-0">
                                {pt.avatar}
                              </div>
                              <div>
                                <h4 className="font-bold text-zinc-200 group-hover:text-green-400 transition-colors">
                                  {pt.name}
                                </h4>
                                <span className={`inline-block mt-0.5 text-[8px] font-black uppercase px-1.5 py-0.2 rounded border ${
                                  pt.rank === "Master PT" 
                                    ? "bg-purple-500/5 text-purple-400 border-purple-500/20"
                                    : pt.rank === "Senior PT"
                                    ? "bg-cyan-500/5 text-cyan-400 border-cyan-500/20"
                                    : "bg-zinc-500/5 text-zinc-400 border-zinc-500/20"
                                }`}>
                                  {pt.rank}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="p-4 text-zinc-400">{pt.branch}</td>
                          <td className="p-4">{pt.baseSalary.toLocaleString("vi-VN")} ₫</td>
                          <td className="p-4">
                            <div>
                              <p className="font-bold text-zinc-200">{pt.completedSessions} ca</p>
                              <p className="text-[10px] text-zinc-550 font-normal">
                                × {pt.sessionRate.toLocaleString("vi-VN")} ₫ = {calc.sessionEarnings.toLocaleString("vi-VN")} ₫
                              </p>
                            </div>
                          </td>
                          <td className="p-4">
                            <div>
                              <p className="font-bold text-zinc-200">{pt.salesVolume.toLocaleString("vi-VN")} ₫</p>
                              <p className="text-[10px] text-zinc-550 font-normal">
                                × {pt.salesCommRate * 100}% sales = {calc.salesCommission.toLocaleString("vi-VN")} ₫
                              </p>
                            </div>
                          </td>
                          <td className="p-4 font-black text-green-400">
                            {calc.totalCommission.toLocaleString("vi-VN")} ₫
                          </td>
                          <td className="p-4 text-red-400 font-bold">
                            {pt.penalties > 0 ? `-${pt.penalties.toLocaleString("vi-VN")} ₫` : "0 ₫"}
                          </td>
                          <td className="p-4 font-black text-white text-sm">
                            {calc.netReceived.toLocaleString("vi-VN")} ₫
                          </td>
                          <td className="p-4">
                            {pt.status === "Settled" ? (
                              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-green-400 bg-green-500/5 px-2 py-0.5 rounded-full border border-green-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                Settled
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 text-[9px] font-bold text-orange-400 bg-orange-500/5 px-2 py-0.5 rounded-full border border-orange-500/20">
                                <span className="w-1.5 h-1.5 rounded-full bg-orange-500 animate-pulse" />
                                Pending Settlement
                              </span>
                            )}
                          </td>
                          <td className="p-4 text-right" onClick={(e) => e.stopPropagation()}>
                            <div className="flex items-center justify-end gap-2">
                              <button
                                onClick={() => setSelectedPTForModal(pt)}
                                className="px-2.5 py-1.5 bg-slate-900 hover:bg-slate-950 border border-slate-700 rounded-lg text-xs font-bold text-white transition-all"
                              >
                                Payslip
                              </button>
                              
                              {pt.status === "Pending Settlement" ? (
                                <button
                                  onClick={() => handleConfirmPayroll(pt.id)}
                                  className="px-2.5 py-1.5 bg-green-500 hover:bg-green-600 text-white rounded-lg text-xs font-bold transition-all shadow-md shadow-green-500/10"
                                >
                                  Settle
                                </button>
                              ) : (
                                <span className="w-[82px] text-zinc-550 text-[10px] text-center font-bold">✓ Settled</span>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-zinc-500 font-bold">
                        No trainers found matching the filter
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

          </div>

        </div>
      )}

      {/* 4. MODALS & POPUPS */}

      {/* MODAL 1: CHI TIẾT PHIẾU LƯƠNG & HOA HỒNG PT (Width: 640px) */}
      {selectedPTForModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-[640px] rounded-2xl shadow-2xl overflow-hidden animate-zoom-in">
            
            {/* Header */}
            <div className="flex justify-between items-center bg-slate-900 border-b border-slate-700 p-5">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-slate-700 text-sm font-black text-white flex items-center justify-center shrink-0">
                  {selectedPTForModal.avatar}
                </div>
                <div>
                  <h3 className="font-extrabold text-white text-base leading-tight">
                    {selectedPTForModal.name}
                  </h3>
                  <p className="text-[10px] text-zinc-450 font-bold uppercase tracking-wider mt-0.5">
                    {selectedPTForModal.rank} • Pay Period: August 2026
                  </p>
                </div>
              </div>
              
              <button 
                onClick={() => setSelectedPTForModal(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Scrollable Modal Content */}
            <div className="p-5 max-h-[70vh] overflow-y-auto space-y-6">
              
              {/* Summary calculations block */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-900/60 border border-slate-750 p-4 rounded-xl text-center">
                <div>
                  <p className="text-[9px] uppercase font-bold text-zinc-500">Base Salary</p>
                  <p className="text-sm font-black text-white mt-1">
                    {selectedPTForModal.baseSalary.toLocaleString("vi-VN")} ₫
                  </p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-zinc-500">Completed Sessions</p>
                  <p className="text-sm font-black text-green-400 mt-1">
                    +{(selectedPTForModal.completedSessions * selectedPTForModal.sessionRate).toLocaleString("vi-VN")} ₫
                  </p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-zinc-500">Sales Commission</p>
                  <p className="text-sm font-black text-green-400 mt-1">
                    +{(selectedPTForModal.salesVolume * selectedPTForModal.salesCommRate).toLocaleString("vi-VN")} ₫
                  </p>
                </div>
                <div>
                  <p className="text-[9px] uppercase font-bold text-zinc-500">Deductions</p>
                  <p className="text-sm font-black text-red-400 mt-1">
                    -{selectedPTForModal.penalties.toLocaleString("vi-VN")} ₫
                  </p>
                </div>
              </div>

              {/* Itemized List 1: Ca dạy hoàn tất */}
              <div className="space-y-2">
                <h4 className="text-xs uppercase font-extrabold tracking-widest text-green-400 flex items-center gap-1">
                  <Dumbbell className="w-4 h-4" />
                  Completed Coaching Sessions Breakdown
                </h4>
                <div className="border border-slate-700/60 rounded-xl overflow-hidden bg-slate-900/20">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-700 bg-slate-900/65 font-bold text-zinc-400">
                        <th className="p-3">Session ID</th>
                        <th className="p-3">Student</th>
                        <th className="p-3">Time</th>
                        <th className="p-3 text-right">Unit Price</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/40 text-zinc-300">
                      {selectedPTForModal.sessionsDetail.map((sess) => (
                        <tr key={sess.id} className="hover:bg-slate-750/30">
                          <td className="p-3 font-mono font-bold text-white">{sess.id}</td>
                          <td className="p-3 font-semibold">{sess.studentName}</td>
                          <td className="p-3 text-zinc-450">{sess.date} | {sess.time}</td>
                          <td className="p-3 text-right font-black text-white">{sess.amount.toLocaleString("vi-VN")} ₫</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-3 bg-slate-900/40 border-t border-slate-700/60 flex justify-between items-center text-[10px] font-bold text-zinc-400">
                    <span>Total completed sessions: {selectedPTForModal.completedSessions} ca</span>
                    <span className="text-green-400">Subtotal: {(selectedPTForModal.completedSessions * selectedPTForModal.sessionRate).toLocaleString("vi-VN")} ₫</span>
                  </div>
                </div>
              </div>

              {/* Itemized List 2: Doanh số hợp đồng đã bán */}
              <div className="space-y-2">
                <h4 className="text-xs uppercase font-extrabold tracking-widest text-cyan-400 flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  Consulted PT Contracts Breakdown
                </h4>
                <div className="border border-slate-700/60 rounded-xl overflow-hidden bg-slate-900/20">
                  <table className="w-full text-left border-collapse text-[11px]">
                    <thead>
                      <tr className="border-b border-slate-700 bg-slate-900/65 font-bold text-zinc-400">
                        <th className="p-3">Contract ID</th>
                        <th className="p-3">Package</th>
                        <th className="p-3 text-right">Contract Value</th>
                        <th className="p-3 text-right">Commission %</th>
                        <th className="p-3 text-right">Subtotal</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/40 text-zinc-300">
                      {selectedPTForModal.contractsDetail.map((contract) => (
                        <tr key={contract.id} className="hover:bg-slate-750/30">
                          <td className="p-3 font-mono font-bold text-white">{contract.id}</td>
                          <td className="p-3 font-semibold">{contract.packageName}</td>
                          <td className="p-3 text-right text-zinc-300">{contract.value.toLocaleString("vi-VN")} ₫</td>
                          <td className="p-3 text-right text-zinc-450">{contract.commRate * 100}%</td>
                          <td className="p-3 text-right font-black text-white">{contract.amount.toLocaleString("vi-VN")} ₫</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <div className="p-3 bg-slate-900/40 border-t border-slate-700/60 flex justify-between items-center text-[10px] font-bold text-zinc-400">
                    <span>Total sales: {selectedPTForModal.salesVolume.toLocaleString("vi-VN")} ₫</span>
                    <span className="text-cyan-400">Commission subtotal: {(selectedPTForModal.salesVolume * selectedPTForModal.salesCommRate).toLocaleString("vi-VN")} ₫</span>
                  </div>
                </div>
              </div>

            </div>

            {/* Footer actions */}
            <div className="flex justify-between items-center bg-slate-900 border-t border-slate-700 p-4">
              <button
                onClick={() => showToast("PDF payslip print command sent to printer...", "success")}
                className="flex items-center gap-1.5 px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-zinc-300 hover:text-white rounded-xl text-xs font-bold transition-colors"
              >
                <Printer className="w-4 h-4" />
                In Payslip PDF
              </button>

              <div className="flex items-center gap-3">
                <button
                  onClick={() => setSelectedPTForModal(null)}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-zinc-300 hover:text-white rounded-xl text-xs font-bold transition-colors"
                >
                  Close
                </button>
                
                {selectedPTForModal.status === "Pending Settlement" ? (
                  <button
                    onClick={() => handleConfirmPayroll(selectedPTForModal.id)}
                    className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-green-500/20"
                  >
                    Approve & Pay
                  </button>
                ) : (
                  <span className="px-4 py-2 text-green-400 bg-green-500/10 border border-green-500/20 text-xs font-bold rounded-xl flex items-center gap-1">
                    <CheckCircle2 className="w-4 h-4" /> Settled
                  </span>
                )}
              </div>
            </div>

          </div>
        </div>
      )}

      {/* MODAL 2: CHI TIẾT HÓA ĐƠN ĐIỆN TỬ (Width: 580px) */}
      {selectedTxForModal && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-slate-800 border border-slate-700 w-full max-w-[580px] rounded-2xl shadow-2xl overflow-hidden animate-zoom-in">
            
            {/* Header */}
            <div className="flex justify-between items-center bg-slate-900 border-b border-slate-700 p-5">
              <div>
                <h3 className="font-extrabold text-white text-base flex items-center gap-1.5">
                  <Receipt className="w-5 h-5 text-green-500" />
                  Electronic Invoice (E-Invoice)
                </h3>
                <p className="text-[10px] text-zinc-450 font-bold uppercase tracking-wider mt-0.5">
                  Transaction ID: {selectedTxForModal.id}
                </p>
              </div>
              
              <button 
                onClick={() => setSelectedTxForModal(null)}
                className="text-zinc-400 hover:text-white p-1"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* E-Invoice Layout Body */}
            <div className="p-6 space-y-6">
              
              {/* E-Invoice Preview header */}
              <div className="flex justify-between items-start border-b border-slate-750 pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <div className="w-6 h-6 rounded bg-black flex items-center justify-center text-zinc-950 shadow-md">
                      <img src="/logo.png" alt="OMNIGYM" className="w-full h-full object-cover" />
                    </div>
                    <span className="font-black text-sm text-white tracking-widest">OMNIGYM SYSTEM</span>
                  </div>
                  <p className="text-[10px] text-zinc-450">OmniGym Fitness & Technology Joint Stock Company</p>
                  <p className="text-[9px] text-zinc-500">MST: 0317829104 - 85 Le Loi, Ben Thanh Ward, District 1, HCMC</p>
                </div>
                <div className="text-right">
                  <span className="inline-block text-[9px] uppercase font-black px-2 py-0.5 rounded border bg-slate-900 text-zinc-400 border-slate-750">
                    Preview
                  </span>
                  <p className="text-[10px] font-mono text-zinc-450 mt-1">{selectedTxForModal.date} | {selectedTxForModal.time}</p>
                </div>
              </div>

              {/* Bill Details */}
              <div className="grid grid-cols-2 gap-4 text-xs font-semibold">
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase font-black">Customer</p>
                  <p className="text-zinc-200 mt-1 font-bold">{selectedTxForModal.customerName}</p>
                  <p className="text-[10px] text-zinc-450 font-normal">Platinum Member ID: #D0492-9182</p>
                </div>
                <div>
                  <p className="text-[10px] text-zinc-500 uppercase font-black">Beneficiary</p>
                  <p className="text-zinc-200 mt-1 font-bold">{selectedTxForModal.branch}</p>
                  <p className="text-[10px] text-zinc-450 font-normal">Smart Gym & Fitness System</p>
                </div>
              </div>

              {/* Itemized Table */}
              <div className="border border-slate-750 rounded-xl overflow-hidden bg-slate-900/10">
                <table className="w-full text-left border-collapse text-xs">
                  <thead>
                    <tr className="border-b border-slate-750 bg-slate-900/60 font-bold text-zinc-400">
                      <th className="p-3">Service / Package</th>
                      <th className="p-3 text-right">Qty</th>
                      <th className="p-3 text-right">Subtotal</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-750/30 text-zinc-300">
                    <tr>
                      <td className="p-3 font-bold text-white">{selectedTxForModal.serviceName}</td>
                      <td className="p-3 text-right font-mono">1</td>
                      <td className="p-3 text-right font-black text-white">
                        {(selectedTxForModal.amount - selectedTxForModal.vat + selectedTxForModal.discount).toLocaleString("vi-VN")} ₫
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Invoice calculation breakdown */}
              <div className="space-y-1.5 text-xs border-b border-slate-750 pb-4">
                <div className="flex justify-between items-center text-zinc-450 font-semibold">
                  <span>Net Value (Before Tax):</span>
                  <span className="font-mono">
                    {(selectedTxForModal.amount - selectedTxForModal.vat + selectedTxForModal.discount).toLocaleString("vi-VN")} ₫
                  </span>
                </div>
                <div className="flex justify-between items-center text-zinc-450 font-semibold">
                  <span>Discount / Promo:</span>
                  <span className="font-mono text-green-400">
                    -{selectedTxForModal.discount.toLocaleString("vi-VN")} ₫
                  </span>
                </div>
                <div className="flex justify-between items-center text-zinc-450 font-semibold">
                  <span>Value Added Tax (VAT 10%):</span>
                  <span className="font-mono">
                    {selectedTxForModal.vat.toLocaleString("vi-VN")} ₫
                  </span>
                </div>
                <div className="flex justify-between items-center text-white text-sm font-black pt-2 border-t border-dashed border-slate-750">
                  <span>Total Amount Paid:</span>
                  <span className="font-mono text-green-400">
                    {selectedTxForModal.amount.toLocaleString("vi-VN")} ₫
                  </span>
                </div>
              </div>

              {/* Payment Info */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center bg-slate-900/70 border border-slate-750 p-4 rounded-xl gap-3">
                <div className="space-y-1 text-xs">
                  <p className="text-[10px] text-zinc-500 uppercase font-black">Payment Gateway</p>
                  <p className="font-bold text-white flex items-center gap-1">
                    <CreditCard className="w-4 h-4 text-green-400" />
                    {selectedTxForModal.gateway}
                  </p>
                </div>
                <div className="space-y-1 text-xs">
                  <p className="text-[10px] text-zinc-500 uppercase font-black">Invoice Status</p>
                  <p className="font-bold flex items-center gap-1">
                    {selectedTxForModal.status === "Success" && <span className="text-green-400">🟢 Success</span>}
                    {selectedTxForModal.status === "Processing" && <span className="text-orange-400">🟡 Processing</span>}
                    {selectedTxForModal.status === "Refunded" && <span className="text-red-400">🔴 Refunded</span>}
                  </p>
                </div>
              </div>

            </div>

            {/* Footer actions */}
            <div className="flex justify-between items-center bg-slate-900 border-t border-slate-700 p-4">
              
              {selectedTxForModal.status !== "Refunded" ? (
                <button
                  onClick={() => handleRefund(selectedTxForModal.id)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-red-500/10 hover:bg-red-500 text-red-400 hover:text-white border border-red-500/20 hover:border-transparent rounded-xl text-xs font-bold transition-all"
                >
                  <RotateCcw className="w-4 h-4" />
                  Refund Transaction
                </button>
              ) : (
                <span className="text-zinc-500 font-bold text-xs">Invoice Refunded</span>
              )}

              <div className="flex items-center gap-3">
                <button
                  onClick={() => showToast("Downloaded invoice PDF file...", "success")}
                  className="px-4 py-2 bg-slate-800 hover:bg-slate-750 border border-slate-700 text-zinc-300 hover:text-white rounded-xl text-xs font-bold transition-colors"
                >
                  Download PDF
                </button>
                <button
                  onClick={() => setSelectedTxForModal(null)}
                  className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-xl text-xs font-bold transition-all shadow-md shadow-green-500/10"
                >
                  Close
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </div>
  );
}
