"use client";

import React, { useState, useEffect } from "react";
import useSWR from "swr";
import {
  Plus,
  Search,
  ChevronRight,
  ChevronLeft,
  Eye,
  Pencil,
  Lock,
  Unlock,
  Loader2,
  Users,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import { Staff, AccountStatus, ACCOUNT_STATUS_CONFIG } from "@/components/admin/staff/types";
import StaffFormModal from "@/components/admin/staff/StaffFormModal";
import StaffStatusModal from "@/components/admin/staff/StaffStatusModal";
import StaffDetailModal from "@/components/admin/staff/StaffDetailModal";

export default function AdminStaffPage() {
  const { toast } = useToast();

  // Filters & Search & Pagination
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [currentPage, setCurrentPage] = useState(1);
  const limit = 8;

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [staffToEdit, setStaffToEdit] = useState<Staff | null>(null);

  const [isDetailOpen, setIsDetailOpen] = useState(false);
  const [selectedStaffForDetail, setSelectedStaffForDetail] = useState<Staff | null>(null);

  const [isStatusModalOpen, setIsStatusModalOpen] = useState(false);
  const [staffToToggle, setStaffToToggle] = useState<Staff | null>(null);

  // Debounce search input
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(search);
      setCurrentPage(1);
    }, 300);
    return () => clearTimeout(handler);
  }, [search]);

  // SWR Cache for staff list
  const swrKey = [
    "/api/staff",
    {
      search: debouncedSearch.trim() || undefined,
      status: statusFilter !== "ALL" ? statusFilter : undefined,
      page: currentPage,
      limit,
    },
  ];

  const { data: result, isLoading: isInitialLoading, mutate } = useSWR(swrKey);

  const staffList: Staff[] = result?.data && Array.isArray(result.data) ? result.data : [];
  const totalPages: number = result?.meta?.totalPages || 1;
  const totalCount: number = result?.meta?.total || 0;

  // Helpers
  const formatDate = (dateStr?: string | Date) => {
    if (!dateStr) return "-";
    try {
      const d = new Date(dateStr);
      return isNaN(d.getTime()) ? String(dateStr) : d.toLocaleDateString("en-US");
    } catch {
      return String(dateStr);
    }
  };

  // Handlers
  const handleOpenDetail = (staff: Staff) => {
    setSelectedStaffForDetail(staff);
    setIsDetailOpen(true);
  };

  const handleOpenEdit = (staff: Staff) => {
    setStaffToEdit(staff);
    setIsFormOpen(true);
  };

  const handleOpenCreate = () => {
    setStaffToEdit(null);
    setIsFormOpen(true);
  };

  const handleOpenToggleStatus = (staff: Staff) => {
    setStaffToToggle(staff);
    setIsStatusModalOpen(true);
  };

  const handleConfirmToggleStatus = async () => {
    if (!staffToToggle) return;
    const targetStaff = staffToToggle;
    const newStatus: AccountStatus = targetStaff.status === "LOCKED" ? "ACTIVE" : "LOCKED";

    setIsStatusModalOpen(false);
    setStaffToToggle(null);

    try {
      await api.put(`/api/staff/${targetStaff.staff_id}`, { status: newStatus });

      toast.success(
        newStatus === "LOCKED"
          ? `Deactivated account for ${targetStaff.fullName}.`
          : `Reactivated account for ${targetStaff.fullName}.`
      );
      await mutate();
    } catch (err: any) {
      toast.error("Action Failed", err.message);
    }
  };

  const handleSaveStaff = () => {
    mutate();
    setIsFormOpen(false);
    setStaffToEdit(null);
  };

  return (
    <div className="w-full space-y-6 text-zinc-100">
      {/* Page Header (Breadcrumbs + Title + Action) */}
      <div className="flex flex-col gap-3">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-1.5 text-sm text-zinc-400">
          <span className="hover:text-zinc-200 transition-colors">Administration</span>
          <ChevronRight size={14} className="text-zinc-600" />
          <span className="text-white font-medium">Staff Directory</span>
        </nav>

        {/* Title & Actions */}
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-2xl font-bold tracking-tight text-white md:text-3xl">
              Staff Directory
            </h1>
            <p className="max-w-2xl text-sm text-zinc-400">
              Front desk, technical, maintenance, and operations staff accounts for OmniGym.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-100 hover:bg-white text-zinc-950 font-semibold text-xs transition shadow-xs cursor-pointer"
          >
            <Plus className="size-4" />
            <span>Create Staff Member</span>
          </button>
        </div>
      </div>

      {/* Toolbar Filter & Search Bar */}
      <div className="p-4 rounded-2xl border border-white/[0.07] bg-[#111622] flex flex-wrap items-center justify-between gap-3">
        {/* Search */}
        <div className="relative w-full sm:w-80">
          <Search
            size={15}
            className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, email, phone..."
            className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl pl-10 pr-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-white/25 transition-colors"
          />
        </div>

        {/* Status Filter */}
        <div className="w-full sm:w-48">
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full bg-[#090d14] border border-white/[0.08] rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-white/25 transition-colors cursor-pointer"
          >
            <option value="ALL" className="bg-[#111622]">Status: All</option>
            <option value="ACTIVE" className="bg-[#111622]">Active</option>
            <option value="LOCKED" className="bg-[#111622]">Locked</option>
          </select>
        </div>
      </div>

      {/* Main Table Container */}
      <div className="rounded-2xl border border-white/[0.07] bg-[#111622] overflow-hidden">
        {isInitialLoading ? (
          <div className="p-16 text-center flex flex-col items-center justify-center gap-3">
            <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
            <p className="text-xs text-zinc-400 uppercase tracking-widest font-semibold">
              Loading staff directory...
            </p>
          </div>
        ) : staffList.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center justify-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-zinc-400">
              <Users className="w-6 h-6" />
            </div>
            <h3 className="text-base font-semibold text-white mt-1">No staff members found</h3>
            <p className="text-xs text-zinc-400 max-w-sm">
              No staff members matched your filter criteria or search query.
            </p>
            <button
              onClick={() => {
                setSearch("");
                setStatusFilter("ALL");
              }}
              className="mt-2 px-4 py-2 bg-white/[0.06] hover:bg-white/[0.1] text-xs font-semibold text-white rounded-xl border border-white/[0.1] transition-all cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-white/[0.07] bg-[#0c1017] text-zinc-400 text-[11px] uppercase tracking-wider font-semibold">
                  <th className="py-3 px-4 whitespace-nowrap min-w-[240px]">Staff Member</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[140px]">Phone</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[140px]">Created Date</th>
                  <th className="py-3 px-4 whitespace-nowrap min-w-[160px]">Status</th>
                  <th className="py-3 px-4 whitespace-nowrap text-right min-w-[130px]">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.06]">
                {staffList.map((staff) => {
                  const initials =
                    staff.fullName
                      .split(" ")
                      .filter(Boolean)
                      .slice(-2)
                      .map((w) => w[0])
                      .join("")
                      .toUpperCase() || "ST";

                  return (
                    <tr
                      key={staff.staff_id}
                      className="hover:bg-white/[0.02] transition-colors group"
                    >
                      {/* Staff: Avatar + Name + Email */}
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center font-semibold text-xs text-zinc-200 shrink-0">
                            {initials}
                          </div>
                          <div className="min-w-0">
                            <p
                              onClick={() => handleOpenDetail(staff)}
                              className="font-semibold text-white hover:text-emerald-400 cursor-pointer transition-colors truncate max-w-xs"
                              title={staff.fullName}
                            >
                              {staff.fullName}
                            </p>
                            <span className="text-[10px] text-zinc-500 font-mono block">
                              {staff.email}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4 text-zinc-300 font-mono text-xs whitespace-nowrap">
                        {staff.phone || "—"}
                      </td>

                      {/* Created Date */}
                      <td className="py-3.5 px-4 text-zinc-300 text-xs whitespace-nowrap">
                        {formatDate(staff.createdAt)}
                      </td>

                      {/* Status */}
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border whitespace-nowrap shadow-sm ${
                            staff.status === "ACTIVE"
                              ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/30"
                              : "bg-zinc-800 text-zinc-400 border-zinc-700"
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                              staff.status === "ACTIVE" ? "bg-emerald-400" : "bg-zinc-400"
                            }`}
                          />
                          <span>{staff.status === "ACTIVE" ? "Active" : "Locked"}</span>
                        </span>
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1.5">
                          {/* View Detail Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenDetail(staff)}
                            title="View staff details"
                            className="p-1.5 rounded-lg border border-sky-500/30 bg-sky-500/10 text-sky-400 hover:bg-sky-500/20 transition-all cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>

                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(staff)}
                            title="Edit information"
                            className="p-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 transition-all cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>

                          {/* Deactivate / Reactivate */}
                          <button
                            type="button"
                            onClick={() => handleOpenToggleStatus(staff)}
                            title={staff.status === "ACTIVE" ? "Deactivate account" : "Activate account"}
                            className={`p-1.5 rounded-lg border transition-all cursor-pointer ${
                              staff.status === "ACTIVE"
                                ? "border-rose-500/30 bg-rose-500/10 text-rose-400 hover:bg-rose-500/20"
                                : "border-amber-500/30 bg-amber-500/10 text-amber-400 hover:bg-amber-500/20"
                            }`}
                          >
                            {staff.status === "ACTIVE" ? (
                              <Lock className="w-3.5 h-3.5" />
                            ) : (
                              <Unlock className="w-3.5 h-3.5" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {/* Footer Pagination */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-white/[0.06] p-4 text-xs text-zinc-400 bg-[#111622]">
          <p className="tabular-nums">
            Showing {staffList.length} of {totalCount} records
          </p>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))}
              disabled={currentPage <= 1}
              className="px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Previous
            </button>
            <span className="px-1 text-zinc-300 tabular-nums">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              disabled={currentPage >= totalPages}
              className="px-3 py-1.5 rounded-lg border border-white/[0.08] bg-[#090d14] text-zinc-300 hover:text-white disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              Next
            </button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <StaffDetailModal
        isOpen={isDetailOpen}
        staff={selectedStaffForDetail}
        onClose={() => {
          setIsDetailOpen(false);
          setSelectedStaffForDetail(null);
        }}
        onEdit={(staff) => {
          setIsDetailOpen(false);
          handleOpenEdit(staff);
        }}
      />

      <StaffFormModal
        isOpen={isFormOpen}
        onClose={() => {
          setIsFormOpen(false);
          setStaffToEdit(null);
        }}
        onSuccess={handleSaveStaff}
        staffToEdit={staffToEdit}
        showToast={{
          success: (title, desc) => toast.success(title, desc),
          error: (title, desc) => toast.error(title, desc),
        }}
      />

      <StaffStatusModal
        staff={staffToToggle}
        isOpen={isStatusModalOpen}
        onClose={() => {
          setIsStatusModalOpen(false);
          setStaffToToggle(null);
        }}
        onConfirm={handleConfirmToggleStatus}
      />
    </div>
  );
}
