"use client";

import React, { createContext, useContext, useState, useCallback, useMemo, useEffect } from "react";
import { createPortal } from "react-dom";
import { CheckCircle2, AlertTriangle, XCircle, Info, X } from "lucide-react";

export type ToastType = "success" | "error" | "info" | "warning";

export interface ToastItem {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
  duration?: number;
}

interface ToastContextType {
  toast: {
    success: (title: string, description?: string) => void;
    error: (title: string, description?: string) => void;
    info: (title: string, description?: string) => void;
    warning: (title: string, description?: string) => void;
  };
  addToast: (type: ToastType, title: string, description?: string, duration?: number) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | undefined>(undefined);

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error("useToast must be used within a ToastProvider");
  }
  return context;
}

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addToast = useCallback(
    (type: ToastType, title: string, description?: string, duration = 4000) => {
      const id = `${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
      const newToast: ToastItem = { id, type, title, description, duration };

      setToasts((prev) => [...prev, newToast]);

      if (duration > 0) {
        setTimeout(() => {
          removeToast(id);
        }, duration);
      }
    },
    [removeToast]
  );

  React.useEffect(() => {
    const handleCustomToast = (e: Event) => {
      const customEvent = e as CustomEvent<{
        type?: ToastType;
        title?: string;
        description?: string;
        duration?: number;
      }>;
      if (customEvent.detail) {
        addToast(
          customEvent.detail.type || "info",
          customEvent.detail.title || "",
          customEvent.detail.description,
          customEvent.detail.duration
        );
      }
    };

    window.addEventListener("app:toast", handleCustomToast);
    return () => window.removeEventListener("app:toast", handleCustomToast);
  }, [addToast]);

  const toast = useMemo(
    () => ({
      success: (title: string, description?: string) => addToast("success", title, description),
      error: (title: string, description?: string) => addToast("error", title, description),
      info: (title: string, description?: string) => addToast("info", title, description),
      warning: (title: string, description?: string) => addToast("warning", title, description),
    }),
    [addToast]
  );

  const contextValue = useMemo(
    () => ({ toast, addToast, removeToast }),
    [toast, addToast, removeToast]
  );

  const toastContainer = (
    <div
      aria-live="polite"
      className="fixed top-5 right-5 z-[999999] flex flex-col gap-2.5 max-w-sm w-full pointer-events-none"
    >
      {toasts.map((item) => (
        <div
          key={item.id}
          className={`pointer-events-auto flex items-start gap-3 p-4 rounded-2xl border shadow-2xl backdrop-blur-xl transition-all duration-300 animate-fade-in text-left ${
            item.type === "success"
              ? "bg-[#0b1424]/95 border-emerald-500/40 text-emerald-100 shadow-emerald-950/40"
              : item.type === "error"
              ? "bg-[#180d15]/95 border-rose-500/40 text-rose-100 shadow-rose-950/40"
              : item.type === "warning"
              ? "bg-[#191508]/95 border-amber-500/40 text-amber-100 shadow-amber-950/40"
              : "bg-[#0b1424]/95 border-blue-500/40 text-blue-100 shadow-blue-950/40"
          }`}
        >
          <div className="shrink-0 mt-0.5">
            {item.type === "success" && <CheckCircle2 className="w-5 h-5 text-emerald-400" />}
            {item.type === "error" && <XCircle className="w-5 h-5 text-rose-400" />}
            {item.type === "warning" && <AlertTriangle className="w-5 h-5 text-amber-400" />}
            {item.type === "info" && <Info className="w-5 h-5 text-blue-400" />}
          </div>

          <div className="flex-1 min-w-0 space-y-0.5">
            <h4 className="text-xs font-black text-white tracking-wide">{item.title}</h4>
            {item.description && (
              <p className="text-[11px] text-zinc-300 leading-relaxed break-words font-medium">
                {item.description}
              </p>
            )}
          </div>

          <button
            onClick={() => removeToast(item.id)}
            className="shrink-0 p-1 rounded-lg text-zinc-400 hover:text-white hover:bg-zinc-800/50 transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ))}
    </div>
  );

  return (
    <ToastContext.Provider value={contextValue}>
      {children}
      {mounted && typeof document !== "undefined"
        ? createPortal(toastContainer, document.body)
        : null}
    </ToastContext.Provider>
  );
}
