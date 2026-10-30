"use client";

import React, { useState, useEffect, useRef } from "react";
import useSWR from "swr";
import {
  Dumbbell,
  Plus,
  Search,
  RefreshCw,
  LayoutGrid,
  Table as TableIcon,
  CheckCircle2,
  Wrench,
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  Eye,
  Edit,
  Trash2,
  MapPin,
  Layers,
  Inbox,
  Clock,
  Loader2,
} from "lucide-react";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import {
  Facility,
  FacilityStats,
  CATEGORY_LABELS,
  STATUS_CONFIG,
} from "./types";
import FacilityDetailModal from "./components/FacilityDetailModal";
import FacilityFormModal from "./components/FacilityFormModal";
import FacilityDeleteModal from "./components/FacilityDeleteModal";

export default function AdminFacilitiesPage() {
  const { getAccessToken, user } = useAuth();
  const { toast } = useToast();

  const role = (user?.role || "").toUpperCase();
  const roles = (user?.roles || []).map((r) => r.toUpperCase());
  const allRoles = Array.from(new Set([role, ...roles]));
  const canManageFacilities =
    allRoles.includes("ADMIN") ||
    allRoles.includes("SYSTEM_ADMIN") ||
    allRoles.includes("MANAGER");

  // Data & State
  const [facilities, setFacilities] = useState<Facility[]>([]);
  const [stats, setStats] = useState<FacilityStats>({
    total: 0,
    available: 0,
    maintenance: 0,
    decommissioned: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [viewMode, setViewMode] = useState<"table" | "grid">("table");

  // Filters & Search & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modals state
  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedFacilityForDetail, setSelectedFacilityForDetail] =
    useState<Facility | null>(null);

  const [isFormOpen, setIsFormOpen] = useState(false);
  const [facilityToEdit, setFacilityToEdit] = useState<Facility | null>(null);

  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [facilityToDelete, setFacilityToDelete] = useState<Facility | null>(
    null
  );

  const toastRef = useRef(toast);
  toastRef.current = toast;

  // Debounce search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch((prev) => {
        if (prev !== search) {
          setCurrentPage(1);
          return search;
        }
        return prev;
      });
    }, 350);
    return () => clearTimeout(handler);
  }, [search]);

  const [togglingId, setTogglingId] = useState<string | null>(null);

  // SWR Cache for facilities list
  const swrKey = [
    "/api/facilities",
    {
      search: debouncedSearch.trim() || undefined,
      category: categoryFilter !== "ALL" ? categoryFilter : undefined,
      status: statusFilter !== "ALL" ? statusFilter : undefined,
      page: currentPage,
      limit,
    },
  ];

  const { data: result, mutate } = useSWR(swrKey);

  useEffect(() => {
    if (result) {
      setFacilities(result.data || []);
      if (result.meta) {
        setTotalPages(result.meta.totalPages || 1);
        setTotalCount(result.meta.total || 0);
        if (result.meta.stats) {
          setStats(result.meta.stats);
        }
      }
      setIsLoading(false);
    }
  }, [result]);

  const fetchFacilities = () => {
    mutate();
  };

  // Instant in-place optimistic status toggle without page reload
  const handleQuickToggleStatus = async (item: Facility) => {
    const nextStatus = item.status === "MAINT" ? "AVAILABLE" : "MAINT";
    const prevStatus = item.status;

    // Optimistic UI update
    setFacilities((prev) =>
      prev.map((f) => (f.id === item.id ? { ...f, status: nextStatus } : f))
    );
    setStats((prev) => ({
      ...prev,
      available:
        nextStatus === "AVAILABLE" ? prev.available + 1 : Math.max(0, prev.available - 1),
      maintenance:
        nextStatus === "MAINT" ? prev.maintenance + 1 : Math.max(0, prev.maintenance - 1),
    }));

    try {
      setTogglingId(item.id);

      const data = await api.put(`/api/facilities/${item.id}`, {
        status: nextStatus,
        maintenanceNotes:
          nextStatus === "MAINT"
            ? "Switched to technical maintenance by Manager."
            : `Completed periodic maintenance service (${new Date().toLocaleDateString("en-US")}).`,
      });

      toast.success(
        nextStatus === "AVAILABLE"
          ? "Equipment restored to active service"
          : "Equipment switched to maintenance",
        `${item.name} status updated successfully.`
      );

      if (data?.data) {
        setFacilities((prev) =>
          prev.map((f) => (f.id === item.id ? { ...f, ...data.data } : f))
        );
      }

      if (selectedFacilityForDetail?.id === item.id) {
        setSelectedFacilityForDetail(data.data);
      }
    } catch (err: any) {
      // Revert status on error
      setFacilities((prev) =>
        prev.map((f) => (f.id === item.id ? { ...f, status: prevStatus } : f))
      );
      toast.error("Status Update Failed", err.message);
    } finally {
      setTogglingId(null);
    }
  };

  const formatDate = (dateStr?: string | null) => {
    if (!dateStr) return "-";
    const d = new Date(dateStr);
    return isNaN(d.getTime()) ? "-" : d.toLocaleDateString("en-US");
  };

  // Remaining days to next maintenance
  const getDaysToMaintenance = (dateStr?: string | null) => {
    if (!dateStr) return null;
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return null;
    const now = new Date();
    return Math.ceil((d.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
  };

  return (
    <div className="space-y-6 animate-fade-in pb-20 text-zinc-300">
      {/* Top Header Section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl md:text-3xl font-black text-white tracking-tight flex items-center gap-2.5">
              <Dumbbell className="w-7 h-7 text-emerald-400" />
              <span>Gym Facilities & Equipment</span>
            </h1>
          </div>
          <p className="text-zinc-400 text-xs md:text-sm mt-1">
            Manage all equipment, machines, free weights, amenities, and track maintenance and warranty schedules.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 w-full md:w-auto">
          <button
            onClick={() => fetchFacilities()}
            className="p-2.5 rounded-xl border border-white/[0.08] bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 hover:text-white transition-colors cursor-pointer"
            title="Refresh equipment list"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin" : ""}`} />
          </button>

          {canManageFacilities && (
            <button
              onClick={() => {
                setFacilityToEdit(null);
                setIsFormOpen(true);
              }}
              className="flex-1 md:flex-none px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs shadow-xs flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Equipment</span>
            </button>
          )}
        </div>
      </div>

      {/* KPI Stats Overview Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Assets */}
        <div className="p-4 rounded-2xl border border-white/[0.07] bg-[#111622] flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider">
              Total Assets
            </span>
            <div className="w-7 h-7 rounded-lg bg-white/[0.06] border border-white/[0.08] flex items-center justify-center text-white">
              <Layers className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-white tabular-nums">{stats.total}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Total registered items</p>
          </div>
        </div>

        {/* Available */}
        <div className="p-4 rounded-2xl border border-white/[0.07] bg-[#111622] flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider">
              Ready for Use
            </span>
            <div className="w-7 h-7 rounded-lg bg-emerald-500/10 flex items-center justify-center text-emerald-400">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-emerald-400 tabular-nums">{stats.available}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Operating normally (100%)</p>
          </div>
        </div>

        {/* Maintenance */}
        <div className="p-4 rounded-2xl border border-white/[0.07] bg-[#111622] flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider">
              Under Maintenance
            </span>
            <div className="w-7 h-7 rounded-lg bg-amber-500/10 flex items-center justify-center text-amber-400">
              <Wrench className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-amber-400 tabular-nums">{stats.maintenance}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Temporarily out of service</p>
          </div>
        </div>

        {/* Decommissioned */}
        <div className="p-4 rounded-2xl border border-white/[0.07] bg-[#111622] flex flex-col justify-between hover:border-white/20 transition-all">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-zinc-400 uppercase font-semibold tracking-wider">
              Decommissioned / Retired
            </span>
            <div className="w-7 h-7 rounded-lg bg-rose-500/10 flex items-center justify-center text-rose-400">
              <AlertTriangle className="w-4 h-4" />
            </div>
          </div>
          <div className="mt-3">
            <p className="text-2xl font-bold text-rose-400 tabular-nums">{stats.decommissioned}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">Archived safely in records</p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="p-4 rounded-2xl border border-white/[0.07] bg-[#111622] flex flex-col md:flex-row items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by equipment name, serial, brand..."
            className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl pl-10 pr-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
          />
        </div>

        {/* Filter Dropdowns & View Mode */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Category Filter */}
          <select
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-[#090d14] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/25 transition-colors"
          >
            <option value="ALL">All Categories</option>
            <option value="CARDIO">Cardio & Endurance</option>
            <option value="STRENGTH">Strength & Selectorized</option>
            <option value="FREE_WEIGHTS">Free Weights & Barbells</option>
            <option value="FUNCTIONAL">Functional & Crossfit</option>
            <option value="RECOVERY">Recovery & Spa</option>
            <option value="AMENITY">Amenities & Assessment</option>
            <option value="OTHER">Other</option>
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="bg-[#090d14] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/25 transition-colors"
          >
            <option value="ALL">All Statuses</option>
            <option value="AVAILABLE">Ready for Use</option>
            <option value="MAINT">Under Maintenance</option>
            <option value="DECOMMISSIONED">Decommissioned / Retired</option>
          </select>

          {/* View Toggle */}
          <div className="border border-white/[0.08] rounded-xl bg-[#090d14] p-0.5 flex items-center">
            <button
              onClick={() => setViewMode("table")}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                viewMode === "table"
                  ? "bg-white/[0.1] text-white shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
              title="Table view"
            >
              <TableIcon className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setViewMode("grid")}
              className={`p-1.5 rounded-lg text-xs transition-colors cursor-pointer ${
                viewMode === "grid"
                  ? "bg-white/[0.1] text-white shadow-xs"
                  : "text-zinc-400 hover:text-white"
              }`}
              title="Grid card view"
            >
              <LayoutGrid className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Main Content: Table or Grid */}
      {isLoading ? (
        <div className="p-12 text-center flex flex-col items-center justify-center gap-3 bg-[#111622] border border-white/[0.08] rounded-2xl">
          <div className="w-8 h-8 border-2 border-white/20 border-t-white rounded-full animate-spin" />
          <p className="text-xs text-zinc-400 uppercase tracking-wider font-semibold">
            Loading gym facilities and equipment data...
          </p>
        </div>
      ) : facilities.length === 0 ? (
        <div className="p-12 text-center flex flex-col items-center justify-center gap-3 bg-[#111622] border border-white/[0.08] rounded-2xl">
          <div className="w-14 h-14 rounded-2xl bg-[#090d14] border border-white/[0.08] flex items-center justify-center text-zinc-500">
            <Inbox className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-white mt-1">
            No Matching Equipment Found
          </h3>
          <p className="text-xs text-zinc-400 max-w-md">
            No equipment matches your search criteria or the facility inventory is currently empty.
          </p>
          {canManageFacilities && (
            <button
              onClick={() => {
                setSearch("");
                setCategoryFilter("ALL");
                setStatusFilter("ALL");
                setFacilityToEdit(null);
                setIsFormOpen(true);
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 text-xs font-semibold transition-all flex items-center gap-2 cursor-pointer shadow-xs"
            >
              <Plus className="w-4 h-4" />
              Add New Equipment Now
            </button>
          )}
        </div>
      ) : viewMode === "table" ? (
        <div className="rounded-2xl border border-white/[0.07] bg-[#111622] overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#090d14] text-zinc-400 text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[260px]">Equipment / Amenity</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[140px]">Category</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[150px]">Serial / Brand</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[150px]">Location</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[190px]">Status</th>
                  <th className="py-3.5 px-4 whitespace-nowrap min-w-[150px]">Next Maintenance</th>
                  <th className="py-3.5 px-4 whitespace-nowrap text-right min-w-[150px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                {facilities.map((item) => {
                  const catMeta =
                    CATEGORY_LABELS[item.category] || CATEGORY_LABELS.OTHER;
                  const statMeta =
                    STATUS_CONFIG[item.status] || STATUS_CONFIG.AVAILABLE;
                  const daysToMaint = getDaysToMaintenance(item.nextMaintenanceDate);

                  return (
                    <tr
                      key={item.id}
                      className="hover:bg-white/[0.03] transition-colors group"
                    >
                      {/* Name & Photo */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <img
                            src={
                              item.imageUrl ||
                              "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
                            }
                            alt={item.name}
                            className="w-10 h-10 rounded-xl object-cover bg-black/40 border border-white/[0.08] shrink-0"
                            onError={(e) => {
                              (e.target as HTMLImageElement).src =
                                "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600";
                            }}
                          />
                          <div className="min-w-0">
                            <p
                              onClick={() => {
                                setSelectedFacilityForDetail(item);
                                setIsDetailOpen(true);
                              }}
                              className="font-bold text-white hover:text-emerald-400 cursor-pointer transition-colors truncate max-w-xs"
                              title={item.name}
                            >
                              {item.name}
                            </p>
                            <span className="text-[10px] text-zinc-500 font-mono">
                              ID: {item.id.substring(0, 8)}...
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-block px-2.5 py-1 rounded-md text-[11px] font-semibold border whitespace-nowrap ${catMeta.badgeBg} ${catMeta.color}`}
                        >
                          {catMeta.label}
                        </span>
                      </td>

                      {/* Serial Number & Manufacturer */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-mono text-zinc-300 font-medium text-[11px]">
                          {item.serialNumber || "-"}
                        </p>
                        <p className="text-[10px] text-zinc-500 truncate max-w-[130px]">
                          {item.manufacturer || "Unknown"}
                        </p>
                      </td>

                      {/* Location */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="text-zinc-300 flex items-center gap-1.5 text-[11px]">
                          <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                          <span className="truncate max-w-[140px]">
                            {item.location || "Gym Floor"}
                          </span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shadow-sm ${statMeta.badge}`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${statMeta.dot}`} />
                          <span>{statMeta.label}</span>
                        </span>
                      </td>

                      {/* Next Maintenance */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <p className="font-medium text-white text-[11px]">
                          {formatDate(item.nextMaintenanceDate)}
                        </p>
                        {daysToMaint !== null && (
                          <span
                            className={`text-[10px] font-semibold block mt-0.5 ${
                              daysToMaint < 0
                                ? "text-rose-400"
                                : daysToMaint <= 14
                                ? "text-amber-400"
                                : "text-zinc-500"
                            }`}
                          >
                            {daysToMaint < 0
                              ? `${Math.abs(daysToMaint)} days overdue`
                              : `${daysToMaint} days left`}
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* Quick Toggle Status */}
                          {canManageFacilities && (
                            <button
                              type="button"
                              onClick={() => handleQuickToggleStatus(item)}
                              disabled={togglingId === item.id}
                              className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                                item.status === "MAINT"
                                  ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20"
                                  : "border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                              } ${togglingId === item.id ? "opacity-60 cursor-not-allowed" : ""}`}
                              title={
                                item.status === "MAINT"
                                  ? "Restore to Active"
                                  : "Switch to Maintenance"
                              }
                            >
                              {togglingId === item.id ? (
                                <Loader2 className="w-3.5 h-3.5 animate-spin" />
                              ) : (
                                <Wrench className="w-3.5 h-3.5" />
                              )}
                            </button>
                          )}

                          {/* View Detail */}
                          <button
                            type="button"
                            onClick={() => {
                              setSelectedFacilityForDetail(item);
                              setIsDetailOpen(true);
                            }}
                            className="p-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                            title="View details"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit & Delete */}
                          {canManageFacilities && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setFacilityToEdit(item);
                                  setIsFormOpen(true);
                                }}
                                className="p-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                                title="Edit equipment"
                              >
                                <Edit className="w-3.5 h-3.5" />
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setFacilityToDelete(item);
                                  setIsDeleteOpen(true);
                                }}
                                className="p-1.5 rounded-lg border border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20 transition-all cursor-pointer"
                                title="Delete equipment"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* GRID VIEW */
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {facilities.map((item) => {
            const catMeta =
              CATEGORY_LABELS[item.category] || CATEGORY_LABELS.OTHER;
            const statMeta =
              STATUS_CONFIG[item.status] || STATUS_CONFIG.AVAILABLE;

            return (
              <div
                key={item.id}
                className="rounded-2xl border border-white/[0.07] bg-[#111622] overflow-hidden flex flex-col justify-between hover:border-white/20 transition-all group"
              >
                {/* Image & Status Badge */}
                <div className="relative aspect-video overflow-hidden bg-black/40">
                  <img
                    src={
                      item.imageUrl ||
                      "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600"
                    }
                    alt={item.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://images.unsplash.com/photo-1540497077202-7c8a3999166f?w=600";
                    }}
                  />
                  <div className="absolute top-2.5 left-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-semibold border ${statMeta.badge} backdrop-blur-md`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${statMeta.dot}`} />
                      {statMeta.label}
                    </span>
                  </div>
                  <div className="absolute top-2.5 right-2.5">
                    <span
                      className={`text-[10px] font-semibold px-2 py-0.5 rounded-md border backdrop-blur-md ${catMeta.badgeBg} ${catMeta.color}`}
                    >
                      {catMeta.label}
                    </span>
                  </div>
                </div>

                {/* Card Info */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      onClick={() => {
                        setSelectedFacilityForDetail(item);
                        setIsDetailOpen(true);
                      }}
                      className="text-sm font-bold text-white hover:text-emerald-400 cursor-pointer transition-colors line-clamp-1"
                      title={item.name}
                    >
                      {item.name}
                    </h3>

                    <div className="flex items-center gap-2 mt-1.5 text-[11px] text-zinc-400 font-mono">
                      {item.serialNumber && (
                        <span className="bg-[#090d14] px-1.5 py-0.5 rounded border border-white/[0.08]">
                          {item.serialNumber}
                        </span>
                      )}
                      {item.manufacturer && (
                        <span className="truncate">{item.manufacturer}</span>
                      )}
                    </div>

                    {item.location && (
                      <p className="text-[11px] text-zinc-400 mt-2 flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-zinc-500 shrink-0" />
                        <span className="truncate">{item.location}</span>
                      </p>
                    )}
                  </div>

                  {/* Maintenance Countdown */}
                  <div className="pt-2 border-t border-white/[0.07] flex items-center justify-between text-[11px]">
                    <span className="text-zinc-500 flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" /> Next maintenance:
                    </span>
                    <span className="font-semibold text-white tabular-nums">
                      {formatDate(item.nextMaintenanceDate)}
                    </span>
                  </div>
                </div>

                {/* Card Footer Actions */}
                <div className="px-4 py-3 bg-[#090d14] border-t border-white/[0.07] flex items-center justify-between">
                  <button
                    onClick={() => {
                      setSelectedFacilityForDetail(item);
                      setIsDetailOpen(true);
                    }}
                    className={`text-xs font-semibold text-sky-400 hover:text-sky-300 flex items-center justify-center gap-1 transition-colors cursor-pointer ${
                      canManageFacilities
                        ? ""
                        : "w-full py-1.5 rounded-lg bg-sky-500/10 border border-sky-500/20 hover:bg-sky-500/20"
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" /> Details
                  </button>

                  {canManageFacilities && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleQuickToggleStatus(item)}
                        disabled={togglingId === item.id}
                        className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                          item.status === "MAINT"
                            ? "border-emerald-500/30 text-emerald-400 hover:bg-emerald-500/20"
                            : "border-amber-500/30 text-amber-400 hover:bg-amber-500/20"
                        } ${togglingId === item.id ? "opacity-60 cursor-not-allowed" : ""}`}
                        title={
                          item.status === "MAINT"
                            ? "Restore to Active"
                            : "Switch to Maintenance"
                        }
                      >
                        {togglingId === item.id ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Wrench className="w-3.5 h-3.5" />
                        )}
                      </button>

                      <button
                        onClick={() => {
                          setFacilityToEdit(item);
                          setIsFormOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-[#1a2b4b] hover:bg-[#233860] text-emerald-400 transition-colors cursor-pointer"
                        title="Edit equipment"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>

                      <button
                        onClick={() => {
                          setFacilityToDelete(item);
                          setIsDeleteOpen(true);
                        }}
                        className="p-1.5 rounded-lg bg-[#1a2b4b] hover:bg-rose-500/20 text-rose-400 transition-colors cursor-pointer"
                        title="Delete equipment"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Footer */}
      {!isLoading && facilities.length > 0 && (
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2 text-xs text-zinc-400">
          <div>
            Showing{" "}
            <strong className="text-white">
              {(currentPage - 1) * limit + 1} -{" "}
              {Math.min(currentPage * limit, totalCount)}
            </strong>{" "}
            of <strong className="text-white tabular-nums">{totalCount}</strong>{" "}
            equipment items
          </div>

          <div className="flex items-center gap-2">
            <select
              value={limit}
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="bg-[#090d14] border border-white/[0.08] rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none focus:border-white/25"
            >
              <option value={5}>5 per page</option>
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>

            <button
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              disabled={currentPage <= 1}
              className="p-1.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-2 font-mono text-zinc-300 tabular-nums">
              Page {currentPage} of {totalPages}
            </span>

            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="p-1.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* MODAL 1: Detail Modal */}
      <FacilityDetailModal
        isOpen={isDetailOpen}
        facility={selectedFacilityForDetail}
        canManage={canManageFacilities}
        onClose={() => setIsDetailOpen(false)}
        onEdit={(item) => {
          setIsDetailOpen(false);
          setFacilityToEdit(item);
          setIsFormOpen(true);
        }}
        onDelete={(item) => {
          setIsDetailOpen(false);
          setFacilityToDelete(item);
          setIsDeleteOpen(true);
        }}
        onToggleStatus={(item) => handleQuickToggleStatus(item)}
      />

      {/* MODAL 2: Create & Edit Form Modal */}
      <FacilityFormModal
        isOpen={isFormOpen}
        onClose={() => setIsFormOpen(false)}
        facilityToEdit={facilityToEdit}
        getAccessToken={getAccessToken}
        showToast={toast}
        onSuccess={(updatedFacility, isEdit) => {
          if (isEdit && updatedFacility) {
            setFacilities((prev) =>
              prev.map((f) => (f.id === updatedFacility.id ? updatedFacility : f))
            );
          } else {
            setCurrentPage(1);
            fetchFacilities();
          }
        }}
      />

      {/* MODAL 3: Delete Confirmation Modal */}
      <FacilityDeleteModal
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        facility={facilityToDelete}
        getAccessToken={getAccessToken}
        showToast={toast}
        onSuccess={(deletedId) => {
          setFacilities((prev) => prev.filter((f) => f.id !== deletedId));
          setTotalCount((prev) => Math.max(0, prev - 1));
          setStats((prev) => ({
            ...prev,
            total: Math.max(0, prev.total - 1),
            decommissioned: prev.decommissioned + 1,
          }));
        }}
      />
    </div>
  );
}
