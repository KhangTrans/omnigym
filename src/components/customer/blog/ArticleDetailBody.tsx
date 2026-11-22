"use client";

import React, { useState, useMemo } from "react";
import Image from "next/image";
import { Dumbbell } from "lucide-react";

interface ArticleDetailBodyProps {
  title: string;
  summary?: string | null;
  content: string;
  thumbnailUrl?: string | null;
}

/**
 * Converts legacy Markdown syntax to HTML if content is not already HTML.
 * Ensures backward compatibility while perfectly rendering rich HTML from TipTap.
 */
function formatArticleContent(content?: string | null): string {
  if (!content || !content.trim()) return "";
  const trimmed = content.trim();

  // If already formatted with HTML tags (e.g. from rich-text editor), return as-is
  const hasHtml = /<[a-z][\s\S]*>/i.test(trimmed);
  if (hasHtml) {
    return trimmed;
  }

  // Convert plain Markdown to HTML
  const lines = trimmed.split("\n");
  const htmlLines: string[] = [];
  let inList = false;

  for (const line of lines) {
    let processed = line;

    if (processed.startsWith("### ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      htmlLines.push(`<h3>${processed.replace("### ", "")}</h3>`);
      continue;
    }
    if (processed.startsWith("## ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      htmlLines.push(`<h2>${processed.replace("## ", "")}</h2>`);
      continue;
    }
    if (processed.startsWith("# ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      htmlLines.push(`<h2>${processed.replace("# ", "")}</h2>`);
      continue;
    }
    if (processed.startsWith("> ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      htmlLines.push(`<blockquote><p>${processed.replace("> ", "")}</p></blockquote>`);
      continue;
    }
    if (processed.startsWith("- ") || processed.startsWith("* ")) {
      if (!inList) {
        htmlLines.push("<ul>");
        inList = true;
      }
      const itemText = processed.replace(/^[-*]\s+/, "");
      htmlLines.push(`<li>${itemText}</li>`);
      continue;
    }
    if (inList && !processed.startsWith("- ") && !processed.startsWith("* ")) {
      htmlLines.push("</ul>");
      inList = false;
    }

    // Markdown Image pattern: ![alt](url)
    const imgMatch = processed.match(/^!\[(.*?)\]\((https?:\/\/.*?)\)$/);
    if (imgMatch) {
      htmlLines.push(
        `<img src="${imgMatch[2]}" alt="${imgMatch[1] || "Blog image"}" />`
      );
      continue;
    }

    if (processed.trim() === "") {
      htmlLines.push("<p></p>");
      continue;
    }

    processed = processed
      .replace(/\*\*(.*?)\*\*/g, "<strong>$1</strong>")
      .replace(/\*(.*?)\*/g, "<em>$1</em>")
      .replace(/\[(.*?)\]\((https?:\/\/.*?)\)/g, '<a href="$2">$1</a>');

    htmlLines.push(`<p>${processed}</p>`);
  }

  if (inList) htmlLines.push("</ul>");
  return htmlLines.join("");
}

export function ArticleDetailBody({
  title,
  summary,
  content,
  thumbnailUrl,
}: ArticleDetailBodyProps) {
  const [imageError, setImageError] = useState(false);

  const formattedHtml = useMemo(() => formatArticleContent(content), [content]);

  return (
    <article className="p-6 sm:p-8 rounded-2xl bg-[#111622] border border-white/[0.07] space-y-8 relative overflow-hidden">
      {/* Article Title */}
      <h1 className="text-2xl sm:text-4xl font-extrabold text-white leading-tight tracking-tight">
        {title}
      </h1>

      {/* Summary / Lead Paragraph */}
      {summary && (
        <div className="border-l-2 border-emerald-500/50 pl-4 py-2 bg-emerald-950/10 rounded-r-xl">
          <p className="text-sm sm:text-base text-zinc-300 italic font-medium leading-relaxed">
            {summary}
          </p>
        </div>
      )}

      {/* Hero Cover Image */}
      <div className="relative w-full aspect-video rounded-xl overflow-hidden bg-[#090d14] border border-white/[0.08]">
        {thumbnailUrl && !imageError ? (
          <Image
            src={thumbnailUrl}
            alt={title}
            fill
            className="object-cover"
            priority
            onError={() => setImageError(true)}
            sizes="(max-width: 768px) 100vw, 800px"
          />
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-emerald-950/30 via-[#111622] to-[#090d14] text-zinc-600 gap-3">
            <div className="w-16 h-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center">
              <Dumbbell className="w-8 h-8 text-emerald-400" />
            </div>
            <span className="text-xs uppercase tracking-wider text-zinc-500 font-semibold">
              OmniGym Fitness Guide
            </span>
          </div>
        )}
      </div>

      {/* Article HTML Content Body with Tailwind Typography Styles */}
      <div
        className="article-content text-zinc-300 leading-relaxed font-normal space-y-4
          [&_p]:mb-4 [&_p]:leading-relaxed [&_p]:text-sm sm:[&_p]:text-base [&_p]:text-zinc-300
          [&_h1]:text-xl sm:[&_h1]:text-2xl [&_h1]:font-bold [&_h1]:text-white [&_h1]:mt-8 [&_h1]:mb-3
          [&_h2]:text-lg sm:[&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-white [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:pb-2 [&_h2]:border-b [&_h2]:border-white/[0.08]
          [&_h3]:text-base sm:[&_h3]:text-lg [&_h3]:font-bold [&_h3]:text-emerald-400 [&_h3]:mt-6 [&_h3]:mb-2
          [&_strong]:font-bold [&_strong]:text-white
          [&_em]:italic [&_em]:text-zinc-300
          [&_ul]:list-disc [&_ul]:pl-6 [&_ul]:mb-4 [&_ul]:space-y-1.5 [&_ul]:text-zinc-300
          [&_ol]:list-decimal [&_ol]:pl-6 [&_ol]:mb-4 [&_ol]:space-y-1.5 [&_ol]:text-zinc-300
          [&_li]:text-zinc-300 [&_li]:leading-relaxed
          [&_blockquote]:border-l-4 [&_blockquote]:border-emerald-500 [&_blockquote]:pl-4 [&_blockquote]:py-1.5 [&_blockquote]:my-4 [&_blockquote]:italic [&_blockquote]:bg-emerald-950/10 [&_blockquote]:rounded-r-lg [&_blockquote]:text-zinc-300
          [&_img]:rounded-xl [&_img]:max-w-full [&_img]:h-auto [&_img]:my-6 [&_img]:mx-auto [&_img]:shadow-lg [&_img]:border [&_img]:border-white/[0.08] [&_img]:object-contain
          [&_a]:text-emerald-400 [&_a]:underline hover:[&_a]:text-emerald-300 [&_a]:transition-colors
          [&_code]:bg-zinc-900 [&_code]:text-emerald-400 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-xs [&_code]:font-mono"
        dangerouslySetInnerHTML={{ __html: formattedHtml }}
      />
    </article>
  );
}
