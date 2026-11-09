"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import {
  X,
  Calendar,
  User,
  BookOpen,
  Image as ImageIcon,
  CheckCircle2,
  RotateCcw,
  Loader2,
} from "lucide-react";
import { BlogListItem } from "./types";
import {
  getBlogStatusBadgeClass,
  getBlogStatusLabel,
  getBlogCategoryBadgeClass,
  getBlogCategoryLabel,
} from "./blog-utils";
import { formatDate, formatTime } from "@/lib/format";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";

interface BlogDetailModalProps {
  blog: BlogListItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const emptySubscribe = () => () => {};

export function BlogDetailModal({
  blog,
  isOpen,
  onClose,
  onSuccess,
}: BlogDetailModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [actionLoading, setActionLoading] = useState<"APPROVE" | "REJECT" | null>(null);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Role detection for reviewing permissions
  const userRole = (user?.role || "").toUpperCase();
  const userRoles = (user?.roles || []).map((r) => r.toUpperCase());
  const allRoles = Array.from(new Set([userRole, ...userRoles]));

  const isManagerOrAdmin =
    allRoles.includes("MANAGER") ||
    allRoles.includes("ADMIN") ||
    allRoles.includes("SYSTEM_ADMIN");

  const canReview = isManagerOrAdmin && blog?.status === "PENDING_REVIEW";

  // Lock background scrolling completely on window, document, and layout main container
  useEffect(() => {
    if (!isOpen) return;

    const originalBodyOverflow = document.body.style.overflow;
    const originalHtmlOverflow = document.documentElement.style.overflow;
    const mainEl = document.querySelector("main");
    const originalMainOverflow = mainEl ? mainEl.style.overflow : "";

    document.body.style.overflow = "hidden";
    document.documentElement.style.overflow = "hidden";
    if (mainEl) {
      mainEl.style.overflow = "hidden";
    }

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !actionLoading) onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = originalBodyOverflow;
      document.documentElement.style.overflow = originalHtmlOverflow;
      if (mainEl) {
        mainEl.style.overflow = originalMainOverflow;
      }
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose, actionLoading]);

  if (!isOpen || !blog || !isClient) return null;

  const handleUpdateStatus = async (targetStatus: "PUBLISHED" | "DRAFT") => {
    if (!blog || actionLoading) return;
    const isApproving = targetStatus === "PUBLISHED";
    setActionLoading(isApproving ? "APPROVE" : "REJECT");
    try {
      await api.put(`/api/blogs/${blog.id}`, { status: targetStatus });
      if (isApproving) {
        toast.success(
          "Article Published",
          `"${blog.title}" has been approved and is now live.`
        );
      } else {
        toast.success(
          "Returned to Draft",
          `"${blog.title}" has been returned to draft for revision.`
        );
      }
      onSuccess?.();
      onClose();
    } catch (err: any) {
      toast.error(
        "Action Failed",
        err?.message || "Could not update blog status. Please try again."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const authorName =
    blog.author?.fullName ||
    blog.author?.staff?.fullName ||
    blog.author?.managers?.fullName ||
    blog.author?.system_admins?.fullName ||
    blog.author?.email ||
    "Staff Member";

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in overscroll-contain cursor-pointer"
      style={{ isolation: "isolate" }}
      onClick={() => {
        if (!actionLoading) onClose();
      }}
    >
      <div
        className="relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-2xl bg-[#111622] border border-white/[0.08] shadow-2xl overflow-hidden cursor-default my-auto text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/[0.07] bg-[#111622] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-white">
                Article Quick View
              </h2>
              <p className="text-xs text-zinc-400">Editorial details and publication metadata</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading !== null}
            aria-label="Close"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors cursor-pointer disabled:opacity-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Cover Image */}
          {blog.thumbnailUrl ? (
            <div className="w-full h-48 sm:h-60 rounded-xl overflow-hidden border border-zinc-800 bg-zinc-950 relative">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={blog.thumbnailUrl}
                alt={blog.title}
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div className="w-full h-32 rounded-xl border border-dashed border-zinc-800 bg-zinc-950/50 flex flex-col items-center justify-center text-zinc-500 gap-2">
              <ImageIcon className="w-8 h-8 text-zinc-600" />
              <span className="text-xs">No cover image provided</span>
            </div>
          )}

          {/* Badges: Category & Status */}
          <div className="flex flex-wrap items-center gap-2">
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${getBlogCategoryBadgeClass(
                blog.category
              )}`}
            >
              {getBlogCategoryLabel(blog.category)}
            </span>
            <span
              className={`inline-flex items-center px-2.5 py-1 rounded-md text-xs font-semibold border ${getBlogStatusBadgeClass(
                blog.status
              )}`}
            >
              {getBlogStatusLabel(blog.status)}
            </span>
          </div>

          {/* Title and Slug */}
          <div>
            <h1 className="text-xl font-bold text-white leading-snug mb-1">
              {blog.title}
            </h1>
            <p className="text-xs text-emerald-400 font-mono break-all">
              /{blog.slug}
            </p>
          </div>

          {/* Author & Date metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-[#090d14] border border-white/[0.08] text-xs text-zinc-400">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-zinc-800 flex items-center justify-center text-zinc-300 font-semibold text-xs border border-zinc-700 overflow-hidden flex-shrink-0">
                {blog.author?.avatarUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={blog.author.avatarUrl}
                    alt={authorName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <User className="w-4 h-4 text-zinc-400" />
                )}
              </div>
              <div className="min-w-0">
                <div className="text-zinc-200 font-medium truncate">{authorName}</div>
                <div className="text-zinc-500 truncate">{blog.author?.email || "Staff"}</div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Calendar className="w-4 h-4 text-zinc-500 flex-shrink-0" />
              <div>
                <span className="text-zinc-300">Created:</span>{" "}
                {formatDate(blog.createdAt)} at {formatTime(blog.createdAt)}
              </div>
            </div>
          </div>

          {/* Summary */}
          {blog.summary && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Executive Summary
              </h3>
              <p className="text-sm text-zinc-300 italic bg-[#090d14] p-3.5 rounded-xl border border-white/[0.07] leading-relaxed">
                &ldquo;{blog.summary}&rdquo;
              </p>
            </div>
          )}

          {/* Content Excerpt */}
          {blog.content && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Content Body Excerpt
              </h3>
              {blog.content.includes("<") ? (
                <div
                  className="text-xs text-zinc-300 bg-[#090d14] p-4 rounded-xl border border-white/[0.07] max-h-60 overflow-y-auto leading-relaxed font-sans space-y-2 [&_img]:rounded-lg [&_img]:max-h-48 [&_img]:mx-auto [&_img]:my-2 [&_h2]:text-sm [&_h2]:font-bold [&_h2]:text-white [&_h3]:text-xs [&_h3]:font-semibold [&_h3]:text-emerald-400 [&_p]:mb-1.5"
                  dangerouslySetInnerHTML={{ __html: blog.content }}
                />
              ) : (
                <div className="text-xs text-zinc-300 bg-[#090d14] p-4 rounded-xl border border-white/[0.07] max-h-60 overflow-y-auto whitespace-pre-line leading-relaxed font-sans">
                  {blog.content}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-3.5 border-t border-white/[0.07] bg-[#111622] shrink-0">
          <button
            type="button"
            onClick={onClose}
            disabled={actionLoading !== null}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors cursor-pointer disabled:opacity-50"
          >
            Close
          </button>

          {canReview && (
            <>
              <button
                type="button"
                onClick={() => handleUpdateStatus("DRAFT")}
                disabled={actionLoading !== null}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-amber-600 hover:bg-amber-500 text-white shadow-lg shadow-amber-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {actionLoading === "REJECT" ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Returning...</span>
                  </>
                ) : (
                  <>
                    <RotateCcw className="w-3.5 h-3.5" />
                    <span>Return Draft</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => handleUpdateStatus("PUBLISHED")}
                disabled={actionLoading !== null}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-600 hover:bg-emerald-500 text-white shadow-lg shadow-emerald-600/20 transition-all cursor-pointer disabled:opacity-50"
              >
                {actionLoading === "APPROVE" ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Publishing...</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Approve Post</span>
                  </>
                )}
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
