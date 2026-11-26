"use client";

import React, { useState, useEffect, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { AlertTriangle, X, Trash2, Send } from "lucide-react";
import { GymLoader } from "@/components/ui/gym-loader";
import { BlogListItem } from "./types";
import { useAuth } from "@/app/AuthProvider";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";

interface BlogDeleteModalProps {
  blog: BlogListItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const emptySubscribe = () => () => {};

export function BlogDeleteModal({
  blog,
  isOpen,
  onClose,
  onSuccess,
}: BlogDeleteModalProps) {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const isClient = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  // Role detection for tailored modal content
  const userRole = (user?.role || "").toUpperCase();
  const userRoles = (user?.roles || []).map((r) => r.toUpperCase());
  const allRoles = Array.from(new Set([userRole, ...userRoles]));

  const isManagerOrAdmin =
    allRoles.includes("MANAGER") ||
    allRoles.includes("ADMIN") ||
    allRoles.includes("SYSTEM_ADMIN");

  const isStaff = allRoles.includes("STAFF") && !isManagerOrAdmin;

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
      if (e.key === "Escape" && !isDeleting) onClose();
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
  }, [isOpen, onClose, isDeleting]);

  if (!isOpen || !blog || !isClient) return null;

  const handleDelete = async () => {
    if (!blog) return;
    setIsDeleting(true);
    try {
      const res = await api.delete<{ message?: string }>(`/api/blogs/${blog.id}`);
      if (isStaff) {
        toast.success(
          "Deletion Request Submitted",
          res?.message || "Deletion request submitted for managerial approval."
        );
      } else {
        toast.success(
          "Blog Post Deleted",
          res?.message || "Blog post deleted successfully."
        );
      }
      onSuccess();
      onClose();
    } catch (err: any) {
      toast.error(
        "Action Failed",
        err?.message || "You do not have permission to delete this post."
      );
    } finally {
      setIsDeleting(false);
    }
  };

  const modalContent = (
    <div
      className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6 bg-black/80 backdrop-blur-sm animate-fade-in overscroll-contain cursor-pointer"
      style={{ isolation: "isolate" }}
      onClick={() => {
        if (!isDeleting) onClose();
      }}
    >
      <div
        className="relative w-full max-w-md rounded-2xl bg-[#111622] border border-white/[0.08] shadow-2xl overflow-hidden p-6 cursor-default text-left text-zinc-100"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="p-3 rounded-xl bg-rose-500/10 text-rose-400 border border-rose-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            aria-label="Close"
            className="p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800 transition-colors disabled:opacity-50 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <h2 className="text-lg font-bold text-white mb-2">Delete Blog Post</h2>

        <p className="text-sm text-zinc-400 mb-6 leading-relaxed">
          {isStaff ? (
            <>
              Are you sure you want to request deletion for{" "}
              <span className="font-semibold text-zinc-200 break-words">
                &ldquo;{blog.title}&rdquo;
              </span>
              ? This will send a deletion request to the Manager for approval.
            </>
          ) : (
            <>
              Are you sure you want to delete{" "}
              <span className="font-semibold text-zinc-200 break-words">
                &ldquo;{blog.title}&rdquo;
              </span>
              ? This will immediately remove the post from public view.
            </>
          )}
        </p>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-zinc-800/80">
          <button
            type="button"
            onClick={onClose}
            disabled={isDeleting}
            className="px-4 py-2 rounded-xl text-xs font-semibold bg-zinc-800 hover:bg-zinc-700 text-zinc-300 transition-colors disabled:opacity-50 cursor-pointer"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleDelete}
            disabled={isDeleting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-semibold bg-rose-600 hover:bg-rose-500 text-white shadow-lg shadow-rose-600/20 transition-all disabled:opacity-50 cursor-pointer"
          >
            {isDeleting ? (
              <>
                <GymLoader size="sm" variant="plate" />
                <span>{isStaff ? "Submitting..." : "Deleting..."}</span>
              </>
            ) : isStaff ? (
              <>
                <Send className="w-4 h-4" />
                <span>Request Deletion</span>
              </>
            ) : (
              <>
                <Trash2 className="w-4 h-4" />
                <span>Confirm Delete</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );

  return createPortal(modalContent, document.body);
}
