"use client";

import React, { useState, useEffect, useMemo, useCallback } from "react";
import useSWR from "swr";
import {
  BookOpen,
  RefreshCw,
  FileText,
  Clock,
  CheckCircle,
  Archive,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import { BlogListItem, BlogListResponse, BlogStatus, BlogCategory } from "./types";
import { BlogFilters } from "./BlogFilters";
import { BlogTable } from "./BlogTable";
import { BlogPagination } from "./BlogPagination";
import { BlogDetailModal } from "./BlogDetailModal";
import { BlogDeleteModal } from "./BlogDeleteModal";

const fetcher = async (url: string): Promise<BlogListResponse> => {
  const res = await api.get<any>(url);
  if (res && "data" in res && Array.isArray(res.data)) {
    return res as BlogListResponse;
  }
  return {
    data: Array.isArray(res) ? res : [],
    total: res?.total || (Array.isArray(res) ? res.length : 0),
    page: res?.page || 1,
    limit: res?.limit || 10,
    totalPages: res?.totalPages || 1,
  };
};

export function BlogManagement() {
  const { toast } = useToast();

  // Filters State
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [status, setStatus] = useState<BlogStatus | "ALL">("ALL");
  const [category, setCategory] = useState<BlogCategory | "ALL">("ALL");
  const [page, setPage] = useState(1);
  const limit = 10;

  // Modals State
  const [previewBlog, setPreviewBlog] = useState<BlogListItem | null>(null);
  const [deleteBlog, setDeleteBlog] = useState<BlogListItem | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => clearTimeout(timer);
  }, [search]);

  // Reset page when dropdown filters change
  const handleStatusChange = useCallback((newStatus: BlogStatus | "ALL") => {
    setStatus(newStatus);
    setPage(1);
  }, []);

  const handleCategoryChange = useCallback((newCategory: BlogCategory | "ALL") => {
    setCategory(newCategory);
    setPage(1);
  }, []);

  const handleResetFilters = useCallback(() => {
    setSearch("");
    setDebouncedSearch("");
    setStatus("ALL");
    setCategory("ALL");
    setPage(1);
  }, []);

  // Construct SWR Key
  const queryParams = useMemo(() => {
    const p = new URLSearchParams();
    p.set("page", String(page));
    p.set("limit", String(limit));
    if (debouncedSearch.trim()) p.set("search", debouncedSearch.trim());
    if (status !== "ALL") p.set("status", status);
    if (category !== "ALL") p.set("category", category);
    return p.toString();
  }, [page, limit, debouncedSearch, status, category]);

  const apiUrl = `/api/blogs?${queryParams}`;

  const { data, error, isLoading, mutate } = useSWR<BlogListResponse>(
    apiUrl,
    fetcher,
    {
      revalidateOnFocus: false,
      dedupingInterval: 4000,
    }
  );

  const blogs = data?.data || [];
  const total = data?.total || 0;
  const totalPages = data?.totalPages || 0;
  const hasFilters = search.trim() !== "" || status !== "ALL" || category !== "ALL";

  // Handle Delete Blog
  const handleConfirmDelete = async (targetBlog: BlogListItem) => {
    setIsDeleting(true);
    try {
      await api.delete(`/api/blogs/${targetBlog.id}`);
      toast.success(
        "Article Deleted",
        `"${targetBlog.title}" has been moved to trash.`
      );
      setDeleteBlog(null);
      mutate();
    } catch (err: any) {
      toast.error(
        "Failed to Delete",
        err?.message || "Could not delete article. Please try again."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <div className="space-y-6 animate-fadeIn pb-12">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <BookOpen className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-zinc-100">
                Blog Management
              </h1>
              <p className="text-sm text-zinc-400">
                Search, filter, and monitor all editorial articles and wellness publications.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => mutate()}
          disabled={isLoading}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm font-medium bg-zinc-900 hover:bg-zinc-800 text-zinc-300 border border-zinc-800 transition-colors disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? "animate-spin text-emerald-400" : ""}`} />
          <span>Refresh</span>
        </button>
      </div>

      {/* KPI Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
              Total Articles
            </span>
            <FileText className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-zinc-100">{total}</div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
              Published
            </span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <div className="text-2xl font-bold text-emerald-400">
            {blogs.filter((b) => b.status === "PUBLISHED").length}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
              In Review
            </span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <div className="text-2xl font-bold text-amber-400">
            {blogs.filter((b) => b.status === "PENDING_REVIEW").length}
          </div>
        </div>

        <div className="p-4 rounded-2xl bg-zinc-900/60 border border-zinc-800/80 backdrop-blur-sm">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-medium text-zinc-400 uppercase tracking-wider">
              Drafts
            </span>
            <Archive className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="text-2xl font-bold text-zinc-300">
            {blogs.filter((b) => b.status === "DRAFT").length}
          </div>
        </div>
      </div>

      {/* Filters Toolbar */}
      <BlogFilters
        search={search}
        status={status}
        category={category}
        onSearchChange={setSearch}
        onStatusChange={handleStatusChange}
        onCategoryChange={handleCategoryChange}
        onReset={handleResetFilters}
      />

      {/* Error state */}
      {error && (
        <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-800/60 text-sm text-rose-300 flex items-center justify-between">
          <span>Failed to load blog list: {error.message || "Server error"}</span>
          <button
            type="button"
            onClick={() => mutate()}
            className="text-xs underline hover:text-rose-100 font-medium"
          >
            Retry
          </button>
        </div>
      )}

      {/* Main Table */}
      <div className="space-y-0">
        <BlogTable
          blogs={blogs}
          isLoading={isLoading}
          hasFilters={hasFilters}
          onResetFilters={handleResetFilters}
          onViewBlog={(blog) => setPreviewBlog(blog)}
          onDeleteBlog={(blog) => setDeleteBlog(blog)}
        />

        {/* Pagination Bar */}
        <BlogPagination
          page={page}
          totalPages={totalPages}
          total={total}
          limit={limit}
          onPageChange={(newPage) => setPage(newPage)}
        />
      </div>

      {/* Quick View Modal */}
      <BlogDetailModal
        blog={previewBlog}
        isOpen={!!previewBlog}
        onClose={() => setPreviewBlog(null)}
      />

      {/* Delete Confirmation Modal */}
      <BlogDeleteModal
        blog={deleteBlog}
        isOpen={!!deleteBlog}
        onClose={() => setDeleteBlog(null)}
        onConfirm={handleConfirmDelete}
        isDeleting={isDeleting}
      />
    </div>
  );
}
