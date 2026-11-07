"use client";

import React, { useEffect } from "react";
import {
  X,
  Calendar,
  User,
  ExternalLink,
  BookOpen,
  Image as ImageIcon,
} from "lucide-react";
import { BlogListItem } from "./types";
import {
  getBlogStatusBadgeClass,
  getBlogStatusLabel,
  getBlogCategoryBadgeClass,
  getBlogCategoryLabel,
} from "./blog-utils";
import { formatDate, formatTime } from "@/lib/format";

interface BlogDetailModalProps {
  blog: BlogListItem | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BlogDetailModal({ blog, isOpen, onClose }: BlogDetailModalProps) {
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    if (isOpen) {
      document.body.style.overflow = "hidden";
      window.addEventListener("keydown", handleKeyDown);
    }
    return () => {
      document.body.style.overflow = "unset";
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen || !blog) return null;

  const authorName =
    blog.author?.fullName ||
    blog.author?.staff?.fullName ||
    blog.author?.managers?.fullName ||
    blog.author?.system_admins?.fullName ||
    blog.author?.email ||
    "Staff Member";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-fadeIn">
      <div
        className="relative w-full max-w-2xl max-h-[90vh] flex flex-col rounded-2xl bg-zinc-900 border border-zinc-800 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-zinc-800 bg-zinc-950/40">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-zinc-100">
                Article Quick View
              </h2>
              <p className="text-xs text-zinc-400">Editorial details and publication metadata</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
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
            <h1 className="text-xl font-bold text-zinc-100 leading-snug mb-1">
              {blog.title}
            </h1>
            <p className="text-xs text-emerald-400 font-mono break-all">
              /{blog.slug}
            </p>
          </div>

          {/* Author & Date metadata */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80 text-xs text-zinc-400">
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
              <p className="text-sm text-zinc-300 italic bg-zinc-950/40 p-3.5 rounded-xl border border-zinc-800/60 leading-relaxed">
                "{blog.summary}"
              </p>
            </div>
          )}

          {/* Content Excerpt */}
          {blog.content && (
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-zinc-400 mb-1.5">
                Content Body Excerpt
              </h3>
              <div className="text-xs text-zinc-300 bg-zinc-950/60 p-4 rounded-xl border border-zinc-800/80 max-h-48 overflow-y-auto whitespace-pre-line leading-relaxed font-sans">
                {blog.content}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-end gap-3 px-6 py-3.5 border-t border-zinc-800 bg-zinc-950/40">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-sm font-medium bg-zinc-800 hover:bg-zinc-700 text-zinc-200 transition-colors"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
