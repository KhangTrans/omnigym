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
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { BlogCategory, BlogFormErrors, BlogStatus } from "./types";
import { BLOG_CATEGORIES, validateBlogForm, generateSlugPreview } from "./blog-utils";
import { BlogContentEditor } from "./BlogContentEditor";
import { BlogImageUploader } from "./BlogImageUploader";

export function BlogCreateForm() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const { toast } = useToast();

  // Role detection
  const [isManagerOrAdmin, setIsManagerOrAdmin] = useState(false);
  const [isAllowed, setIsAllowed] = useState(true);

  useEffect(() => {
    if (!authLoading && user) {
      const role = (user.role || "").toUpperCase();
      const roles = (user.roles || []).map((r) => r.toUpperCase());
      const allRoles = Array.from(new Set([role, ...roles]));

      const isMgrAdmin =
        allRoles.includes("MANAGER") ||
        allRoles.includes("ADMIN") ||
        allRoles.includes("SYSTEM_ADMIN");

      const isStaff = allRoles.includes("STAFF");

      setIsManagerOrAdmin(isMgrAdmin);

      if (!isMgrAdmin && !isStaff) {
        setIsAllowed(false);
        toast.error(
          "Access Denied",
          "You do not have permission to compose blog articles."
        );
        router.replace("/admin/dashboard");
      }
    }
  }, [authLoading, user, router, toast]);

  // Form Fields State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<BlogCategory>("NUTRITION");
  const [thumbnailUrl, setThumbnailUrl] = useState("");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");
  const [hasRestoredDraft, setHasRestoredDraft] = useState(false);

  // Restore unsaved draft on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem("omnigym_blog_create_draft");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed.title || parsed.content || parsed.summary) {
          if (parsed.title) setTitle(parsed.title);
          if (parsed.category) setCategory(parsed.category);
          if (parsed.thumbnailUrl) setThumbnailUrl(parsed.thumbnailUrl);
          if (parsed.summary) setSummary(parsed.summary);
          if (parsed.content) setContent(parsed.content);
          setHasRestoredDraft(true);
        }
      }
    } catch {}
  }, []);

  // Auto-save draft changes to localStorage
  useEffect(() => {
    if (title || summary || content || thumbnailUrl) {
      try {
        localStorage.setItem(
          "omnigym_blog_create_draft",
          JSON.stringify({
            title,
            category,
            thumbnailUrl,
            summary,
            content,
            updatedAt: Date.now(),
          })
        );
      } catch {}
    }
  }, [title, category, thumbnailUrl, summary, content]);

  // Submission State
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<BlogFormErrors>({});

  // Browser leave/reload guard
  useEffect(() => {
    const hasUnsaved = Boolean(title.trim() || content.trim() || summary.trim());
    const handleBeforeUnload = (e: BeforeUnloadEvent) => {
      if (hasUnsaved && !isSubmitting) {
        e.preventDefault();
        e.returnValue = "";
      }
    };
    window.addEventListener("beforeunload", handleBeforeUnload);
    return () => window.removeEventListener("beforeunload", handleBeforeUnload);
  }, [title, content, summary, isSubmitting]);

  const handleClearDraft = () => {
    try {
      localStorage.removeItem("omnigym_blog_create_draft");
    } catch {}
    setTitle("");
    setCategory("NUTRITION");
    setThumbnailUrl("");
    setSummary("");
    setContent("");
    setHasRestoredDraft(false);
    toast.success("Draft Discarded", "Unsaved draft has been cleared.");
  };

  const handleAction = async (targetStatus: BlogStatus) => {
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

    const payload = {
      title: title.trim(),
      category,
      summary: summary.trim() || undefined,
      content: content.trim(),
      thumbnailUrl: thumbnailUrl.trim() || undefined,
      status: targetStatus,
    };

    try {
      // Calls API through proxy endpoint
      await api.post("/api/blogs", payload);

      try {
        localStorage.removeItem("omnigym_blog_create_draft");
      } catch {}

      toast.success("Blog created successfully!");
      router.push("/admin/blogs");
    } catch (err: any) {
      console.error("Failed to create blog:", err);
      const message =
        err?.data?.message ||
        err?.message ||
        "Failed to create blog post. Please verify your inputs.";
      toast.error("Submission Failed", message);
      setFieldErrors((prev) => ({ ...prev, general: message }));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isAllowed) {
    return null;
  }

  const slugPreview = generateSlugPreview(title);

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
          <h1 className="text-2xl font-bold text-white tracking-tight flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-emerald-400" />
            Create New Blog Post
          </h1>
          <p className="text-xs text-zinc-400">
            Draft and compose fitness, nutrition, and workout advice articles for gym members
          </p>
        </div>

        {/* Action Buttons Top Bar */}
        <div className="flex items-center gap-2">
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

          {!isManagerOrAdmin ? (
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
              Submit for Review
            </button>
          ) : (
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
              Publish Now
            </button>
          )}
        </div>
      </div>

      {/* Draft Auto-Restored Notification */}
      {hasRestoredDraft && (
        <div className="flex items-center justify-between p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-300">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-emerald-400 shrink-0" />
            <span>Auto-restored your unsaved draft so you do not lose your progress.</span>
          </div>
          <button
            type="button"
            onClick={handleClearDraft}
            className="text-[11px] font-semibold text-emerald-400 hover:text-emerald-200 underline cursor-pointer ml-3 shrink-0"
          >
            Discard Draft
          </button>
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
            {slugPreview && (
              <div className="flex items-center gap-1.5 text-[11px] text-zinc-400 pt-1">
                <Link2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="text-zinc-500">URL Slug:</span>
                <span className="font-mono text-emerald-400 truncate">
                  /blogs/{slugPreview}
                </span>
              </div>
            )}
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

          {/* Publishing Policy Card */}
          <div className="bg-emerald-950/20 border border-emerald-500/20 p-4 rounded-2xl text-xs space-y-2">
            <div className="flex items-center gap-2 text-emerald-400 font-semibold">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>Editorial Guidelines</span>
            </div>
            <p className="text-zinc-400 text-[11px] leading-relaxed">
              {isManagerOrAdmin
                ? "As an Administrator or Manager, you can publish articles directly to the website or save them as private drafts."
                : "Staff articles are submitted to the editorial review queue. A manager will verify the fitness guidance before publication."}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
