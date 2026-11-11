"use client";

import React, { useState, useRef, useEffect } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Image from "@tiptap/extension-image";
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
  ImagePlus,
  Loader2,
  Undo2,
  Redo2,
} from "lucide-react";
import { useToast } from "@/components/ToastProvider";
import { api } from "@/lib/api-client";
import { cn } from "@/lib/utils";

interface BlogContentEditorProps {
  value: string;
  onChange: (value: string) => void;
  error?: string;
}

/**
 * Converts legacy Markdown syntax to HTML if the content is not already in HTML format.
 * Ensures seamless backward compatibility with existing articles.
 */
function convertMarkdownToHtmlIfNeeded(content: string): string {
  if (!content || !content.trim()) return "";
  const trimmed = content.trim();

  // If already formatted as HTML, return as is
  if (
    trimmed.startsWith("<p") ||
    trimmed.startsWith("<div") ||
    trimmed.startsWith("<h") ||
    trimmed.startsWith("<img") ||
    trimmed.startsWith("<blockquote") ||
    trimmed.startsWith("<ul") ||
    trimmed.startsWith("<ol")
  ) {
    return content;
  }

  const lines = content.split("\n");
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
    if (processed.startsWith("> ")) {
      if (inList) {
        htmlLines.push("</ul>");
        inList = false;
      }
      htmlLines.push(
        `<blockquote><p>${processed.replace("> ", "")}</p></blockquote>`
      );
      continue;
    }
    if (processed.startsWith("- ")) {
      if (!inList) {
        htmlLines.push("<ul>");
        inList = true;
      }
      htmlLines.push(`<li>${processed.replace("- ", "")}</li>`);
      continue;
    }
    if (inList && !processed.startsWith("- ")) {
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

export function BlogContentEditor({
  value,
  onChange,
  error,
}: BlogContentEditorProps) {
  const { toast } = useToast();
  const imageInputRef = useRef<HTMLInputElement>(null);
  const [activeTab, setActiveTab] = useState<"write" | "preview">("write");
  const [isUploadingImage, setIsUploadingImage] = useState(false);

  const initialContent = convertMarkdownToHtmlIfNeeded(value);

  const editor = useEditor({
    extensions: [
      StarterKit.configure({
        heading: {
          levels: [2, 3],
        },
      }),
      Image.configure({
        inline: false,
        HTMLAttributes: {
          class:
            "rounded-xl max-h-96 w-auto mx-auto my-4 border border-zinc-800 object-contain shadow-lg cursor-pointer",
        },
      }),
    ],
    content: initialContent,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class:
          "min-h-[350px] max-h-[600px] overflow-y-auto p-4 text-zinc-100 text-sm leading-relaxed focus:outline-hidden",
      },
    },
    onUpdate: ({ editor }) => {
      const html = editor.getHTML();
      const isEmpty = editor.isEmpty;
      onChange(isEmpty ? "" : html);
    },
  });

  // Sync external value when editing existing article (e.g., initial load in Edit mode)
  useEffect(() => {
    if (editor && value && editor.isEmpty) {
      const formatted = convertMarkdownToHtmlIfNeeded(value);
      if (formatted) {
        editor.commands.setContent(formatted);
      }
    }
  }, [editor, value]);

  const handleInlineImageUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = e.target.files;
    if (!files || files.length === 0 || !editor) return;

    const fileList = Array.from(files);
    const validTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 5 * 1024 * 1024;

    for (const f of fileList) {
      if (!validTypes.includes(f.type)) {
        toast.error(
          "Invalid Format",
          `"${f.name}" is not supported. Use JPG, PNG, or WEBP.`
        );
        if (imageInputRef.current) imageInputRef.current.value = "";
        return;
      }
      if (f.size > maxSize) {
        toast.error(
          "File Too Large",
          `"${f.name}" exceeds the maximum limit of 5 MB.`
        );
        if (imageInputRef.current) imageInputRef.current.value = "";
        return;
      }
    }

    setIsUploadingImage(true);

    try {
      // Upload all images in parallel for fast throughput
      const uploadPromises = fileList.map(async (file) => {
        const base64 = await new Promise<string>((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result as string);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        const res = await api.post<{ url: string }>(
          "/api/blogs/upload-thumbnail",
          { file: base64 }
        );

        const cleanName = file.name
          .replace(/\.[^/.]+$/, "")
          .replace(/[\[\]]/g, "");

        return { url: res?.url, name: cleanName };
      });

      const uploadedResults = await Promise.all(uploadPromises);
      const validImages = uploadedResults.filter((img) => Boolean(img?.url));

      if (validImages.length > 0) {
        // Construct sequential image HTML elements followed by spacing paragraphs so none replace each other
        const imagesHtml = validImages
          .map((item) => `<img src="${item.url}" alt="${item.name}" /><p></p>`)
          .join("");

        editor.chain().focus().insertContent(imagesHtml).run();

        toast.success(
          "Images Inserted",
          `${validImages.length} image(s) uploaded and displayed directly in the editor.`
        );
      }
    } catch (err: any) {
      console.error("Content image upload error:", err);
      toast.error(
        "Upload Failed",
        err?.message || "Failed to upload image. Please try again."
      );
    } finally {
      setIsUploadingImage(false);
      if (imageInputRef.current) imageInputRef.current.value = "";
    }
  };

  const handleInsertLink = () => {
    if (!editor) return;
    const previousUrl = editor.getAttributes("link").href;
    const url = window.prompt("Enter destination URL:", previousUrl || "https://");

    if (url === null) return;
    if (url.trim() === "") {
      editor.chain().focus().extendMarkRange("link").unsetLink().run();
      return;
    }

    editor
      .chain()
      .focus()
      .extendMarkRange("link")
      .setLink({ href: url.trim() })
      .run();
  };

  return (
    <div className="space-y-2">
      {/* Hidden File Input for Multiple Inline Images */}
      <input
        ref={imageInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        multiple
        onChange={handleInlineImageUpload}
        className="hidden"
      />

      {/* Toolbar */}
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
            Visual Editor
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

        {activeTab === "write" && editor && (
          <div className="flex items-center gap-0.5 overflow-x-auto text-zinc-400">
            {/* Bold */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBold().run()}
              title="Bold (Ctrl+B)"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("bold")
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <Bold className="w-3.5 h-3.5" />
            </button>

            {/* Italic */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleItalic().run()}
              title="Italic (Ctrl+I)"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("italic")
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <Italic className="w-3.5 h-3.5" />
            </button>

            <span className="h-4 w-px bg-zinc-700 mx-1" />

            {/* Heading 2 */}
            <button
              type="button"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 2 }).run()
              }
              title="Heading 2"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("heading", { level: 2 })
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <Heading2 className="w-3.5 h-3.5" />
            </button>

            {/* Heading 3 */}
            <button
              type="button"
              onClick={() =>
                editor.chain().focus().toggleHeading({ level: 3 }).run()
              }
              title="Heading 3"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("heading", { level: 3 })
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <Heading3 className="w-3.5 h-3.5" />
            </button>

            <span className="h-4 w-px bg-zinc-700 mx-1" />

            {/* Blockquote */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBlockquote().run()}
              title="Quote"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("blockquote")
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <Quote className="w-3.5 h-3.5" />
            </button>

            {/* Bullet List */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleBulletList().run()}
              title="Bullet List"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("bulletList")
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <List className="w-3.5 h-3.5" />
            </button>

            {/* Ordered List */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleOrderedList().run()}
              title="Numbered List"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("orderedList")
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <ListOrdered className="w-3.5 h-3.5" />
            </button>

            {/* Link */}
            <button
              type="button"
              onClick={handleInsertLink}
              title="Insert Link"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("link")
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <LinkIcon className="w-3.5 h-3.5" />
            </button>

            {/* Code Block */}
            <button
              type="button"
              onClick={() => editor.chain().focus().toggleCodeBlock().run()}
              title="Code Block"
              className={cn(
                "p-1.5 rounded transition cursor-pointer",
                editor.isActive("codeBlock")
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "hover:text-white hover:bg-zinc-800"
              )}
            >
              <Code className="w-3.5 h-3.5" />
            </button>

            <span className="h-4 w-px bg-zinc-700 mx-1" />

            {/* Undo / Redo */}
            <button
              type="button"
              onClick={() => editor.chain().focus().undo().run()}
              disabled={!editor.can().undo()}
              title="Undo (Ctrl+Z)"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition cursor-pointer disabled:opacity-40"
            >
              <Undo2 className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => editor.chain().focus().redo().run()}
              disabled={!editor.can().redo()}
              title="Redo (Ctrl+Y)"
              className="p-1.5 hover:text-white hover:bg-zinc-800 rounded transition cursor-pointer disabled:opacity-40"
            >
              <Redo2 className="w-3.5 h-3.5" />
            </button>

            <span className="h-4 w-px bg-zinc-700 mx-1" />

            {/* Insert Multiple Inline Images */}
            <button
              type="button"
              disabled={isUploadingImage}
              onClick={() => imageInputRef.current?.click()}
              title="Upload & Insert Images (Supports Multiple)"
              className={cn(
                "flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold transition cursor-pointer disabled:opacity-50",
                isUploadingImage
                  ? "bg-emerald-500/20 text-emerald-400"
                  : "bg-emerald-500/10 text-emerald-400 hover:bg-emerald-500/20 border border-emerald-500/30"
              )}
            >
              {isUploadingImage ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin text-emerald-400" />
                  <span className="text-[11px]">Uploading...</span>
                </>
              ) : (
                <>
                  <ImagePlus className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="text-[11px]">Insert Image</span>
                </>
              )}
            </button>
          </div>
        )}
      </div>

      {/* Editor Content Area */}
      {activeTab === "write" ? (
        <div
          className={cn(
            "w-full bg-[#111622] text-zinc-100 rounded-b-xl border transition-all",
            error
              ? "border-rose-500/60 focus-within:border-rose-500 focus-within:ring-1 focus-within:ring-rose-500"
              : "border-zinc-800 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500"
          )}
        >
          <EditorContent editor={editor} />
        </div>
      ) : (
        <div
          className="w-full min-h-[350px] max-h-[600px] overflow-y-auto bg-[#111622] rounded-b-xl p-5 border border-zinc-800 prose-content"
          dangerouslySetInnerHTML={{
            __html:
              value ||
              '<p class="text-zinc-500 italic text-sm">No content composed yet. Switch to Visual Editor to write.</p>',
          }}
        />
      )}

      {error && <p className="text-xs text-rose-400 mt-1">{error}</p>}

      {/* Scoped CSS for ProseMirror Editor */}
      <style jsx global>{`
        .ProseMirror p {
          margin-bottom: 0.75rem;
          line-height: 1.625;
        }
        .ProseMirror h2 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #ffffff;
          margin-top: 1.25rem;
          margin-bottom: 0.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 0.25rem;
        }
        .ProseMirror h3 {
          font-size: 1.05rem;
          font-weight: 600;
          color: #34d399;
          margin-top: 1rem;
          margin-bottom: 0.5rem;
        }
        .ProseMirror blockquote {
          border-left: 3px solid #10b981;
          padding-left: 1rem;
          font-style: italic;
          color: #a1a1aa;
          margin: 1rem 0;
        }
        .ProseMirror ul {
          list-style-type: disc;
          margin-left: 1.5rem;
          margin-bottom: 0.75rem;
        }
        .ProseMirror ol {
          list-style-type: decimal;
          margin-left: 1.5rem;
          margin-bottom: 0.75rem;
        }
        .ProseMirror li {
          margin-bottom: 0.25rem;
        }
        .ProseMirror img {
          border-radius: 0.75rem;
          max-height: 24rem;
          width: auto;
          margin: 1rem auto;
          border: 1px solid #27272a;
          display: block;
          box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.4);
        }
        .ProseMirror a {
          color: #34d399;
          text-decoration: underline;
        }
        .ProseMirror code {
          background-color: #18181b;
          padding: 0.2rem 0.4rem;
          border-radius: 0.25rem;
          font-size: 0.85em;
          color: #6ee7b7;
        }
        .ProseMirror pre {
          background-color: #090d14;
          padding: 0.75rem;
          border-radius: 0.5rem;
          border: 1px solid #27272a;
          overflow-x: auto;
          margin: 1rem 0;
          color: #e4e4e7;
        }
        .prose-content img {
          border-radius: 0.75rem;
          max-height: 24rem;
          width: auto;
          margin: 1rem auto;
          border: 1px solid #27272a;
          display: block;
        }
        .prose-content h2 {
          font-size: 1.25rem;
          font-weight: 700;
          color: #ffffff;
          margin-top: 1.25rem;
          margin-bottom: 0.5rem;
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
          padding-bottom: 0.25rem;
        }
        .prose-content h3 {
          font-size: 1.05rem;
          font-weight: 600;
          color: #34d399;
          margin-top: 1rem;
          margin-bottom: 0.5rem;
        }
        .prose-content p {
          margin-bottom: 0.75rem;
          line-height: 1.625;
        }
      `}</style>
    </div>
  );
}
