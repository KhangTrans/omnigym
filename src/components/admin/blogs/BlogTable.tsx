"use client";

import React from "react";
import Link from "next/link";
import {
  Eye,
  Pencil,
  Trash2,
  Image as ImageIcon,
  User,
  Calendar,
} from "lucide-react";
import { BlogListItem } from "./types";
import {
  getBlogStatusBadgeClass,
  getBlogStatusLabel,
  getBlogCategoryBadgeClass,
  getBlogCategoryLabel,
} from "./blog-utils";
import { formatDate } from "@/lib/format";
import { useAuth } from "@/app/AuthProvider";
import { BlogEmptyState } from "./BlogEmptyState";

interface BlogTableProps {
  blogs: BlogListItem[];
  isLoading: boolean;
  hasFilters: boolean;
  onResetFilters: () => void;
  onViewBlog: (blog: BlogListItem) => void;
  onDeleteBlog: (blog: BlogListItem) => void;
}

export function BlogTable({
  blogs,
  isLoading,
  hasFilters,
  onResetFilters,
  onViewBlog,
  onDeleteBlog,
}: BlogTableProps) {
  const { user } = useAuth();
  const currentUserId = user?.id ? String(user.id) : null;
  const userRole = (user?.role || "").toUpperCase();
  const userRoles = (user?.roles || []).map((r) => r.toUpperCase());
  const allRoles = Array.from(new Set([userRole, ...userRoles]));

  const isAdmin =
    allRoles.includes("ADMIN") || allRoles.includes("SYSTEM_ADMIN");
  const isManager = allRoles.includes("MANAGER");
  const isStaff = allRoles.includes("STAFF") && !isManager && !isAdmin;

  if (isLoading) {
    return (
      <div className="w-full overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/40">
        <table className="w-full text-left border-collapse min-w-[980px]">
          <thead>
            <tr className="border-b border-zinc-800 bg-zinc-950/60 text-xs font-semibold uppercase text-zinc-400">
              <th className="py-3.5 px-4">Article</th>
              <th className="py-3.5 px-4">Category</th>
              <th className="py-3.5 px-4">Author</th>
              <th className="py-3.5 px-4">Status</th>
              <th className="py-3.5 px-4">Created Date</th>
              <th className="py-3.5 px-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-zinc-800/60">
            {Array.from({ length: 5 }).map((_, i) => (
              <tr key={i} className="animate-pulse">
                <td className="py-4 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg bg-zinc-800 flex-shrink-0" />
                    <div className="flex-1">
                      <div className="h-4 bg-zinc-800 rounded w-3/4" />
                    </div>
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="h-6 w-20 bg-zinc-800 rounded-md" />
                </td>
                <td className="py-4 px-4">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-zinc-800" />
                    <div className="h-4 w-24 bg-zinc-800 rounded" />
                  </div>
                </td>
                <td className="py-4 px-4">
                  <div className="h-6 w-20 bg-zinc-800 rounded-md" />
                </td>
                <td className="py-4 px-4">
                  <div className="h-4 w-20 bg-zinc-800 rounded" />
                </td>
                <td className="py-4 px-4 text-right">
                  <div className="h-8 w-20 bg-zinc-800 rounded ml-auto" />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    );
  }

  if (blogs.length === 0) {
    return (
      <div className="rounded-2xl border border-zinc-800 bg-zinc-900/40 overflow-hidden">
        <BlogEmptyState hasFilters={hasFilters} onResetFilters={onResetFilters} />
      </div>
    );
  }

  return (
    <div className="w-full overflow-x-auto rounded-2xl border border-zinc-800 bg-zinc-900/40 shadow-sm">
      <table className="w-full text-left border-collapse min-w-[980px]">
        <thead>
          <tr className="border-b border-zinc-800 bg-zinc-950/60 text-xs font-semibold uppercase text-zinc-400">
            <th className="py-3.5 px-4">Article</th>
            <th className="py-3.5 px-4">Category</th>
            <th className="py-3.5 px-4">Author</th>
            <th className="py-3.5 px-4">Status</th>
            <th className="py-3.5 px-4">Created Date</th>
            <th className="py-3.5 px-4 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-800/50 text-sm">
          {blogs.map((blog) => {
            const authorName =
              blog.author?.fullName ||
              blog.author?.staff?.fullName ||
              blog.author?.managers?.fullName ||
              blog.author?.system_admins?.fullName ||
              blog.author?.email ||
              "Editorial Staff";

            const isAuthorManager = Boolean(blog.author?.managers);
            const isAuthorAdmin = Boolean(blog.author?.system_admins);
            const isOwnBlog =
              currentUserId !== null && String(blog.authorId) === currentUserId;

            let canDelete = true;
            let deleteDisabledReason: string | null = null;

            if (isAdmin) {
              canDelete = true;
            } else if (isManager) {
              if (isAuthorManager && !isOwnBlog) {
                canDelete = false;
                deleteDisabledReason = "Cannot delete post from another manager";
              } else if (isAuthorAdmin && !isOwnBlog) {
                canDelete = false;
                deleteDisabledReason =
                  "Cannot delete post authored by an administrator";
              }
            } else if (isStaff) {
              if (!isOwnBlog) {
                canDelete = false;
                deleteDisabledReason =
                  "You can only request deletion for your own articles";
              }
            }

            return (
              <tr
                key={blog.id}
                className="hover:bg-zinc-850/40 transition-colors group"
              >
                {/* Article Info */}
                <td className="py-3.5 px-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-lg overflow-hidden border border-zinc-800 bg-zinc-950 flex-shrink-0 flex items-center justify-center text-zinc-600">
                      {blog.thumbnailUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={blog.thumbnailUrl}
                          alt={blog.title}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon className="w-5 h-5 text-zinc-600" />
                      )}
                    </div>
                    <div className="min-w-0 max-w-sm lg:max-w-md">
                      <button
                        type="button"
                        onClick={() => onViewBlog(blog)}
                        className="font-medium text-zinc-100 hover:text-emerald-400 transition-colors text-left line-clamp-2 cursor-pointer leading-snug"
                        title={blog.title}
                      >
                        {blog.title}
                      </button>
                    </div>
                  </div>
                </td>

                {/* Category */}
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-medium border ${getBlogCategoryBadgeClass(
                      blog.category
                    )}`}
                  >
                    {getBlogCategoryLabel(blog.category)}
                  </span>
                </td>

                {/* Author */}
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <div className="flex items-center gap-2">
                    <div className="w-7 h-7 rounded-full bg-zinc-800 border border-zinc-700/80 flex items-center justify-center text-zinc-300 text-xs font-semibold overflow-hidden flex-shrink-0">
                      {blog.author?.avatarUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={blog.author.avatarUrl}
                          alt={authorName}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <User className="w-3.5 h-3.5 text-zinc-400" />
                      )}
                    </div>
                    <span className="text-zinc-200 font-medium text-xs truncate max-w-[140px]" title={authorName}>
                      {authorName}
                    </span>
                  </div>
                </td>

                {/* Status */}
                <td className="py-3.5 px-4 whitespace-nowrap">
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border ${getBlogStatusBadgeClass(
                      blog.status
                    )}`}
                  >
                    {getBlogStatusLabel(blog.status)}
                  </span>
                </td>

                {/* Created Date */}
                <td className="py-3.5 px-4 whitespace-nowrap text-xs text-zinc-400">
                  <div className="flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-zinc-500" />
                    <span>{formatDate(blog.createdAt)}</span>
                  </div>
                </td>

                {/* Actions */}
                <td className="py-3.5 px-4 text-right whitespace-nowrap">
                  <div className="inline-flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => onViewBlog(blog)}
                      title="Quick Preview"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-100 hover:bg-zinc-800 transition-colors"
                    >
                      <Eye className="w-4 h-4" />
                    </button>

                    <Link
                      href={`/admin/blogs/${blog.id}/edit`}
                      title="Edit Article"
                      className="p-1.5 rounded-lg text-zinc-400 hover:text-emerald-400 hover:bg-zinc-800 transition-colors"
                    >
                      <Pencil className="w-4 h-4" />
                    </Link>

                    {canDelete ? (
                      <button
                        type="button"
                        onClick={() => onDeleteBlog(blog)}
                        title={isStaff ? "Request Deletion" : "Delete Article"}
                        className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-zinc-800 transition-colors cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        disabled
                        title={deleteDisabledReason || "Deletion not permitted"}
                        className="p-1.5 rounded-lg text-zinc-600 cursor-not-allowed opacity-40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
