"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/AuthProvider";
import {
  ArrowLeft,
  BookOpen,
  Send,
  Save,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Sparkles,
  Link2,
  Info,
  Inbox,
  Clock,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import {
  BlogCategory,
  BlogDetail,
  BlogFormErrors,
  BlogStatus,
  UpdateBlogPayload,
} from "./types";
import {
  BLOG_CATEGORIES,
  validateBlogForm,
  generateSlugPreview,
  getBlogStatusBadgeClass,
  getBlogStatusLabel,
} from "./blog-utils";
import { BlogContentEditor } from "./BlogContentEditor";
import { BlogImageUploader } from "./BlogImageUploader";

interface BlogEditFormProps {
  id: string;
}

export function BlogEditForm({ id }: BlogEditFormProps) {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  // Role detection
  const [isManagerOrAdmin, setIsManagerOrAdmin] = useState(false);
  const [isStaff, setIsStaff] = useState(false);
  const [isAllowed, setIsAllowed] = useState(true);

  // Initial loading & Article State
  const [isLoadingArticle, setIsLoadingArticle] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [currentBlog, setCurrentBlog] = useState<BlogDetail | null>(null);

  // Form Fields State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BlogCategory>("NUTRITION");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<BlogFormErrors>({});

  // Verify Roles
  useEffect(() => {
    if (!authLoading && user) {
      const role = (user.role || "").toUpperCase();
      const roles = (user.roles || []).map((r) => r.toUpperCase());
      const allRoles = Array.from(new Set([role, ...roles]));

      const isMgrAdmin =
        allRoles.includes("MANAGER") ||
        allRoles.includes("ADMIN") ||
        allRoles.includes("SYSTEM_ADMIN");

      const isStf = allRoles.includes("STAFF") && !isMgrAdmin;

      setIsManagerOrAdmin(isMgrAdmin);
      setIsStaff(isStf);

      if (!isMgrAdmin && !allRoles.includes("STAFF")) {
        setIsAllowed(false);
        toast.error(
          "Access Denied",
          "You do not have permission to edit blog articles."
        );
        router.replace("/admin/blogs");
      }
    }
  }, [authLoading, user, router, toast]);

  // Fetch Existing Blog Details
  useEffect(() => {
    let ignore = false;

    async function fetchBlog() {
      if (!id) return;
      setIsLoadingArticle(true);
      setLoadError(null);

      try {
        const data = await api.get<BlogDetail>(`/api/blogs/${id}`);
        if (ignore) return;

        setCurrentBlog(data);
        setTitle(data.title || "");
        setCategory(data.category || "NUTRITION");
        setThumbnailUrl(data.thumbnailUrl || "");
        setSummary(data.summary || "");
        setContent(data.content || "");
      } catch (err: any) {
        if (ignore) return;
        const msg =
          err?.data?.message ||
          err?.message ||
          "Blog article not found or has been deleted.";
        setLoadError(msg);
        toast.error("Query Error", msg);
      } finally {
        if (!ignore) {
          setIsLoadingArticle(false);
        }
      }
    }

    fetchBlog();

    return () => {
      ignore = true;
    };
  }, [id, toast]);

  // Browser leave/reload guard when article has unsaved revisions
  useEffect(() => {
    const isDirty =
      Boolean(currentBlog) &&
      (title !== (currentBlog?.title || "") ||
        category !== (currentBlog?.category || "NUTRITION") ||
        summary !== (currentBlog?.summary || "") ||
        content !== (currentBlog?.content || "") ||
        thumbnailUrl !== (currentBlog?.thumbnailUrl || ""));

    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (isDirty && !isSubmitting) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [
    currentBlog,
    title,
    category,
    summary,
    content,
    thumbnailUrl,
    isSubmitting,
  ]);

  // Submit Handler
  const handleAction = async (targetStatus?: BlogStatus) => {
    const { isValid, errors } = validateBlogForm({
      title,
      category,
      content,
      summary,
      thumbnailUrl,
    });

    if (!isValid) {
      setFieldErrors(errors);
      toast.error(
        "Incomplete Information",
        "Please check the highlighted fields marked in red."
      );
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);

    const payload: UpdateBlogPayload = {
      title: title.trim(),
      category,
      summary: summary.trim() || undefined,
      content: content.trim(),
      thumbnailUrl: thumbnailUrl.trim() || undefined,
      status: targetStatus || currentBlog?.status,
    };

    try {
      await api.put(`/api/blogs/${id}`, payload);
      toast.success("Blog updated successfully!");
      router.push("/admin/blogs");
    } catch (err: any) {
      console.error("Failed to update blog:", err);
      const message =
        err?.data?.message ||
        err?.message ||
        "Failed to update blog article. Please check your inputs.";
      toast.error("Update Failed", message);
      setFieldErrors((prev) => ({ ...prev, general: message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAllowed) {
    return null;
  }

  // Loading State
  if (isLoadingArticle) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-16 animate-fade-in text-zinc-100">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/blogs" className="hover:text-zinc-200 transition">
            Blog Management
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Edit Blog Post</span>
        </div>
        <div className="p-24 rounded-2xl border border-zinc-800 bg-[#111622] flex flex-col items-center justify-center space-y-3 text-center">
          <Loader2 className="w-8 h-8 text-emerald-400 animate-spin" />
          <p className="text-sm text-zinc-400">
            Loading blog post details for editing...
          </p>
        </div>
      </div>
    );
  }

  // Not Found / Error State
  if (loadError || !currentBlog) {
    return (
      <div className="max-w-5xl mx-auto space-y-6 pb-16 animate-fade-in text-zinc-100">
        <div className="flex items-center gap-2 text-xs text-zinc-400">
          <Link href="/admin/blogs" className="hover:text-zinc-200 transition">
            Blog Management
          </Link>
          <span>/</span>
          <span className="text-zinc-200">Article Not Found</span>
        </div>
        <div className="p-16 rounded-2xl border border-zinc-800 bg-[#111622] text-center space-y-4">
          <div className="inline-flex p-3 rounded-full bg-zinc-900 border border-zinc-800 text-zinc-500">
            <Inbox className="w-8 h-8" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-white">
              Blog article not found or has been deleted.
            </h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm mx-auto">
              The requested article may have been archived, removed, or the link is invalid.
            </p>
          </div>
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 hover:text-white rounded-xl transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Blog Management
          </Link>
        </div>
      </div>
    );
  }

  const isTitleChanged = title.trim() !== currentBlog.title;
  const currentSlugDisplay = isTitleChanged
    ? generateSlugPreview(title)
    : currentBlog.slug;

  return (
    <div className="max-w-5xl mx-auto space-y-6 pb-16 animate-fade-in text-zinc-100">
      {/* Header & Back Link */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-800/80 pb-5">
        <div className="space-y-1">
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-1.5 text-xs text-zinc-400 hover:text-emerald-400 transition mb-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Back to Blog Management
          </Link>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
              <BookOpen className="w-6 h-6 text-emerald-400" />
              Edit Blog Post
            </h1>
            <span
              className={cn(
                "inline-flex items-center px-2.5 py-0.5 rounded-md text-xs font-semibold border",
                getBlogStatusBadgeClass(currentBlog.status)
              )}
            >
              Current: {getBlogStatusLabel(currentBlog.status)}
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Revise article content, categories, and cover images to keep fitness advice up-to-date
          </p>
        </div>

        {/* Action Buttons Top Bar */}
        <div className="flex items-center gap-2">
          <Link
            href="/admin/blogs"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 transition cursor-pointer"
          >
            Cancel
          </Link>

          {/* Save as Draft (available for all editors) */}
          <button
            type="button"
            disabled={isSubmitting}
            onClick={() => handleAction("DRAFT")}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-900 border border-zinc-800 text-zinc-300 hover:text-white hover:bg-zinc-800 disabled:opacity-50 transition cursor-pointer"
          >
            {isSubmitting ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Save className="w-3.5 h-3.5 text-zinc-400" />
            )}
            Save as Draft
          </button>

          {/* Role-Specific Primary Actions */}
          {isStaff ? (
            <button
              type="button"
              disabled={isSubmitting}
              onClick={() => handleAction("PENDING_REVIEW")}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 shadow-md shadow-emerald-950/20 transition cursor-pointer"
            >
              {isSubmitting ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Send className="w-3.5 h-3.5" />
              )}
              Submit for Re-review
            </button>
          ) : (
            <>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAction(currentBlog.status)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 text-zinc-200 hover:text-white hover:bg-zinc-700 disabled:opacity-50 transition cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Save className="w-3.5 h-3.5 text-emerald-400" />
                )}
                Save Changes
              </button>

              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => handleAction("PUBLISHED")}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-emerald-500 text-zinc-950 hover:bg-emerald-400 disabled:opacity-50 shadow-md shadow-emerald-950/20 transition cursor-pointer"
              >
                {isSubmitting ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Sparkles className="w-3.5 h-3.5" />
                )}
                Update & Publish
              </button>
            </>
          )}
        </div>
      </div>

      {/* Staff Re-Review Notice Banner */}
      {isStaff && (
        <div className="p-3.5 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-3 text-amber-300 text-xs">
          <Info className="w-4 h-4 shrink-0 text-amber-400" />
          <span>
            Note: Any updates submitted by staff will be moved to &apos;Pending Review&apos; for managerial approval.
          </span>
        </div>
      )}

      {/* General Form Error Alert */}
      {fieldErrors.general && (
        <div className="p-3.5 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-2.5 text-rose-400 text-xs">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{fieldErrors.general}</span>
        </div>
      )}

      {/* Main Grid: Left editor, Right metadata & preview */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: Title, Content, Summary */}
        <div className="lg:col-span-2 space-y-5">
          {/* Title Field */}
          <div className="space-y-1.5 bg-[#111622] p-5 rounded-2xl border border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">
                Article Title <span className="text-rose-400">*</span>
              </label>
              <span
                className={cn(
                  "text-[11px] font-mono",
                  title.length > 200 ? "text-rose-400 font-bold" : "text-zinc-500"
                )}
              >
                {title.length} / 200
              </span>
            </div>
            <input
              type="text"
              value={title}
              maxLength={200}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. 5 Science-Backed Nutrition Tips for Muscle Growth"
              className={cn(
                "w-full bg-zinc-900/80 text-white rounded-xl px-4 py-2.5 text-sm border focus:outline-hidden transition",
                fieldErrors.title
                  ? "border-rose-500/60 focus:border-rose-500"
                  : "border-zinc-800 focus:border-emerald-500"
              )}
            />
            {fieldErrors.title && (
              <p className="text-xs text-rose-400 mt-1">{fieldErrors.title}</p>
            )}

            {/* Live SEO Slug Preview */}
            <div className="flex flex-col gap-0.5 pt-1">
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                <Link2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-zinc-500">URL Slug:</span>
                <span className="font-mono text-emerald-400 truncate">
                  /blogs/{currentSlugDisplay}
                </span>
              </div>
              {isTitleChanged && (
                <p className="text-[10px] text-zinc-500 italic">
                  Title changed: A new unique slug will be assigned upon saving.
                </p>
              )}
            </div>
          </div>

          {/* Summary / Excerpt */}
          <div className="space-y-1.5 bg-[#111622] p-5 rounded-2xl border border-zinc-800">
            <div className="flex items-center justify-between">
              <label className="text-xs font-semibold text-zinc-200 uppercase tracking-wider">
                Article Summary / Excerpt
              </label>
              <span
                className={cn(
                  "text-[11px] font-mono",
                  summary.length > 500 ? "text-rose-400 font-bold" : "text-zinc-500"
                )}
              >
                {summary.length} / 500
              </span>
            </div>
            <textarea
              value={summary}
              maxLength={500}
              rows={3}
              onChange={(e) => setSummary(e.target.value)}
              placeholder="Brief 1-2 sentence overview shown in article listings and social previews..."
              className={cn(
                "w-full bg-zinc-900/80 text-white rounded-xl p-3 text-sm border focus:outline-hidden transition resize-none",
                fieldErrors.summary
                  ? "border-rose-500/60 focus:border-rose-500"
                  : "border-zinc-800 focus:border-emerald-500"
              )}
            />
            {fieldErrors.summary && (
              <p className="text-xs text-rose-400 mt-1">{fieldErrors.summary}</p>
            )}
          </div>

          {/* Content Editor */}
          <div className="space-y-2 bg-[#111622] p-5 rounded-2xl border border-zinc-800">
            <label className="text-xs font-semibold text-zinc-200 uppercase tracking-wider block">
              Article Content <span className="text-rose-400">*</span>
            </label>
            <BlogContentEditor
              value={content}
              onChange={setContent}
              error={fieldErrors.content}
            />
          </div>
        </div>

        {/* Right Column: Category, Cover Image, Publishing Info */}
        <div className="space-y-5">
          {/* Category Select */}
          <div className="bg-[#111622] p-5 rounded-2xl border border-zinc-800 space-y-3">
            <label className="text-xs font-semibold text-zinc-200 uppercase tracking-wider block">
              Category <span className="text-rose-400">*</span>
            </label>
            <div className="grid grid-cols-1 gap-2">
              {BLOG_CATEGORIES.map((opt) => (
                <label
                  key={opt.value}
                  className={cn(
                    "flex flex-col p-3 rounded-xl border text-left cursor-pointer transition",
                    category === opt.value
                      ? "bg-emerald-500/10 border-emerald-500/40 text-emerald-300"
                      : "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700 text-zinc-300"
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold">{opt.label}</span>
                    <input
                      type="radio"
                      name="blog-category"
                      value={opt.value}
                      checked={category === opt.value}
                      onChange={() => setCategory(opt.value)}
                      className="accent-emerald-500 w-3.5 h-3.5"
                    />
                  </div>
                  <span className="text-[11px] text-zinc-400 mt-0.5">
                    {opt.description}
                  </span>
                </label>
              ))}
            </div>
            {fieldErrors.category && (
              <p className="text-xs text-rose-400 mt-1">{fieldErrors.category}</p>
            )}
          </div>

          {/* Cover Image Uploader & Preview */}
          <div className="bg-[#111622] p-5 rounded-2xl border border-zinc-800 space-y-3">
            <label className="text-xs font-semibold text-zinc-200 uppercase tracking-wider block">
              Article Cover Image
            </label>
            <BlogImageUploader
              value={thumbnailUrl}
              onChange={setThumbnailUrl}
              error={fieldErrors.thumbnailUrl}
            />
          </div>

          {/* Article Metadata Card */}
          <div className="bg-zinc-900/50 border border-zinc-800 p-4 rounded-2xl text-xs space-y-2.5">
            <div className="flex items-center gap-2 text-zinc-300 font-semibold pb-2 border-b border-zinc-800">
              <Clock className="w-4 h-4 text-emerald-400 shrink-0" />
              <span>Article Details</span>
            </div>
            <div className="space-y-1.5 text-[11px] text-zinc-400">
              <div className="flex justify-between">
                <span>Created:</span>
                <span className="text-zinc-200">
                  {new Date(currentBlog.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Last Updated:</span>
                <span className="text-zinc-200">
                  {new Date(currentBlog.updatedAt).toLocaleDateString()}
                </span>
              </div>
              {currentBlog.author?.fullName && (
                <div className="flex justify-between">
                  <span>Author:</span>
                  <span className="text-zinc-200 truncate max-w-[150px]">
                    {currentBlog.author.fullName}
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* Editorial Guidelines Notice */}
          <div className="bg-emerald-950/20 border border-emerald-500/20 p-4 rounded-2xl text-xs space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Editorial Guidelines</span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-relaxed">
              {isManagerOrAdmin
                ? "As an Administrator or Manager, your updates can be directly published or saved in draft state."
                : "Staff updates are routed to the review queue to ensure public accuracy and prevent unauthorized changes."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
