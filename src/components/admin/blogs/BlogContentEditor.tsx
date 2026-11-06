"use client";

import React, { useState } from "react";
import {
  Bold,
  Italic,
  Heading2,
  Heading3,
  Quote,
  List,
  ListOrdered,
  Link as LinkIcon,
  Code,
  Eye,
  Edit3,
} from "lucide-react";
import { cn } from "@/lib/utils";

interface BlogContentEditorProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

export function BlogContentEditor({
  value,
  onChange,
  error,
}: BlogContentEditorProps) {
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");

  const insertSnippet = (prefix: string, suffix: string = "") => {
    const textarea = document.getElementById(
      "blog-content-textarea"
    ) as HTMLTextAreaElement | null;
    if (!textarea) {
      onChange(value + prefix + suffix);
      return;
    }

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const replacement = prefix + (selectedText || "text") + suffix;

    const newValue =
      value.substring(0, start) + replacement + value.substring(end);
    onChange(newValue);

    setTimeout(() => {
      textarea.focus();
      textarea.setSelectionRange(
        start + prefix.length,
        start + prefix.length + (selectedText || "text").length
      );
    }, 0);
  };

  const renderSimpleMarkdown = (text: string) => {
    if (!text.trim()) {
      return (
        <p className="text-zinc-500 italic text-sm">
          No content written yet. Switch to Write mode to compose your article.
        </p>
      );
    }

    const lines = text.split("\n");
    return (
      <div className="space-y-3 text-zinc-200 text-sm leading-relaxed">
        {lines.map((line, idx) => {
          if (line.startsWith("### ")) {
            return (
              <h4 key={idx} className="text-base font-semibold text-emerald-400 mt-4">
                {line.replace("### ", "")}
              </h4>
            );
          }
          if (line.startsWith("## ")) {
            return (
              <h3 key={idx} className="text-lg font-bold text-white mt-5 border-b border-zinc-800 pb-1">
                {line.replace("## ", "")}
              </h3>
            );
          }
          if (line.startsWith("> ")) {
            return (
              <blockquote
                key={idx}
                className="border-l-4 border-emerald-500 pl-3 italic text-zinc-400 my-2"
              >
                {line.replace("> ", "")}
              </blockquote>
            );
          }
          if (line.startsWith("- ")) {
            return (
              <li key={idx} className="ml-5 list-disc text-zinc-300">
                {line.replace("- ", "")}
              </li>
            );
          }
          if (line.trim() === "") {
            return <div key={idx} className="h-2" />;
          }
          return <p key={idx}>{line}</p>;
        })}
      </div>
    );
  };

  return (
    <div className="space-y-2">
      {/* Tab Switcher & Formatting Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-zinc-900/90 border border-zinc-800 rounded-t-xl px-3 py-2">
        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => setActiveTab("write")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeTab === "write"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800"
            )}
          >
            <Edit3 className="w-3.5 h-3.5" />
            Write
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("preview")}
            className={cn(
              "flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer",
              activeTab === "preview"
                ? "bg-emerald-500/20 text-emerald-400 border border-emerald-500/30"
                : "text-zinc-400 hover:text-white hover:bg-zinc-800"
            )}
          >
            <Eye className="w-3.5 h-3.5" />
            Live Preview
          </button>
        </div>

        {activeTab === "write" && (
          <div className="flex items-center gap-0.5 overflow-x-auto text-zinc-400">
            <button
              type="button"
              onClick={() => insertSnippet("**", "**")}
              title="Bold"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <Bold className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("*", "*")}
              title="Italic"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <Italic className="w-3.5 h-3.5" />
            </button>
            <span className="h-4 w-px bg-zinc-700 mx-1" />
            <button
              type="button"
              onClick={() => insertSnippet("## ")}
              title="Heading 2"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("### ")}
              title="Heading 3"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <Heading3 className="w-3.5 h-3.5" />
            </button>
            <span className="h-4 w-px bg-zinc-700 mx-1" />
            <button
              type="button"
              onClick={() => insertSnippet("> ")}
              title="Quote"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <Quote className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("- ")}
              title="Bullet List"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <List className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("1. ")}
              title="Numbered List"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("[", "](https://)")}
              title="Insert Link"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <LinkIcon className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => insertSnippet("```\n", "\n```")}
              title="Code Block"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition"
            >
              <Code className="w-3.5 h-3.5" />
            </button>
          </div>
        )}
      </div>

      {/* Editor Body */}
      {activeTab === "write" ? (
        <textarea
          id="blog-content-textarea"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          rows={14}
          placeholder="Compose your article in Markdown. Use headings, lists, quotes, and links to structure your advice..."
          className={cn(
            "w-full bg-[#111622] text-zinc-100 rounded-b-xl p-4 text-sm font-mono border focus:outline-hidden transition-all resize-y leading-relaxed",
            error
              ? "border-rose-500/60 focus:border-rose-500 focus:ring-1 focus:ring-rose-500"
              : "border-zinc-800 focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500"
          )}
        />
      ) : (
        <div className="w-full min-h-[350px] bg-[#111622] rounded-b-xl p-5 border border-zinc-800 overflow-y-auto">
          {renderSimpleMarkdown(value)}
        </div>
      )}

      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}
    </div>
  );
}
