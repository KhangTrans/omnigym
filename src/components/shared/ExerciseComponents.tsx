"use client";

import React, { useState } from "react";
import {
  Video,
  VideoOff,
  AlertCircle,
  RefreshCw,
  Wind,
  ShieldAlert,
  CheckCircle2,
  Info,
  Layers,
} from "lucide-react";
import { cn } from "@/lib/utils";

export interface ParsedInstruction {
  steps: string[];
  breathing: string | null;
  mistakes: string[];
  generalNotes: string | null;
}

/**
 * Phân tích và cấu trúc hóa chuỗi văn bản hướng dẫn kỹ thuật bài tập
 * thành các khối thông tin chuyên sâu:
 * 1. Tư thế chuẩn & Các bước thực hiện
 * 2. Kỹ thuật thở chuẩn
 * 3. Lưu ý an toàn & Lỗi sai thường gặp
 */
export function parseExerciseInstruction(
  text: string | null | undefined
): ParsedInstruction {
  if (!text || !text.trim()) {
    return {
      steps: [],
      breathing: null,
      mistakes: [],
      generalNotes: null,
    };
  }

  const raw = text.trim();

  // Pattern tìm kiếm các phân đoạn kỹ thuật
  const breathingPattern =
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Nhịp thở chuẩn|Kỹ thuật thở|Kỹ thuật hít thở|Nhịp thở|Hít thở|Breathing technique|Breathing)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Lỗi sai|Lưu ý|Lỗi thường gặp|Common mistakes|Chú ý|Các bước|Tư thế)|$))/i;
  const mistakesPattern =
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Lỗi sai thường gặp cần tránh|Lỗi sai thường gặp|Lỗi thường gặp|Lỗi sai|Lưu ý an toàn|Lưu ý|Chú ý|Common mistakes|Common pitfalls)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Nhịp thở|Kỹ thuật thở|Các bước|Tư thế)|$))/i;
  const stepsPattern =
    /(?:(?:^|\n)(?:\d+\.\s*)?(?:Các bước thực hiện|Tư thế chuẩn & Các bước|Tư thế chuẩn|Hướng dẫn thực hiện|Setup & Biomechanics|Setup|Execution)[:\s]*)([\s\S]*?)(?=(?:\n(?:\d+\.\s*)?(?:Nhịp thở|Kỹ thuật thở|Lỗi sai|Lưu ý|Chú ý)|$))/i;

  const breathingMatch = raw.match(breathingPattern);
  const mistakesMatch = raw.match(mistakesPattern);
  const stepsMatch = raw.match(stepsPattern);

  const stepsText = stepsMatch ? stepsMatch[1].trim() : "";
  const breathingText = breathingMatch ? breathingMatch[1].trim() : null;
  const mistakesText = mistakesMatch ? mistakesMatch[1].trim() : "";

  // Nếu không có tiêu đề rõ ràng, kiểm tra từng dòng xem có tiền tố nhịp thở / lỗi sai không
  if (!stepsMatch && !breathingMatch && !mistakesMatch) {
    const lines = raw
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    const regularLines: string[] = [];
    let detectedBreathing: string | null = null;
    const detectedMistakes: string[] = [];

    for (const line of lines) {
      if (/^(?:nhịp thở|hít thở|breathing)[:\-]/i.test(line)) {
        detectedBreathing = line.replace(
          /^(?:nhịp thở|hít thở|breathing)[:\-]\s*/i,
          ""
        );
      } else if (/^(?:lỗi sai|lưu ý|chú ý|tránh)[:\-]/i.test(line)) {
        detectedMistakes.push(
          line.replace(/^(?:lỗi sai|lưu ý|chú ý|tránh)[:\-]\s*/i, "")
        );
      } else {
        regularLines.push(line);
      }
    }

    if (detectedBreathing || detectedMistakes.length > 0) {
      return {
        steps: regularLines.length > 0 ? regularLines : [raw],
        breathing: detectedBreathing,
        mistakes: detectedMistakes,
        generalNotes: null,
      };
    }

    // Văn bản đoạn văn thông thường: tách theo câu hoặc giữ nguyên dòng
    const sentences = raw
      .split(/(?<=[.!?])\s+(?=[A-ZÀ-Ỹ0-9])/)
      .filter((s) => s.trim().length > 0);

    return {
      steps: sentences.length > 1 ? sentences : [raw],
      breathing: null,
      mistakes: [],
      generalNotes: null,
    };
  }

  // Tách danh sách các bước
  const stepsList: string[] = [];
  if (stepsText) {
    const rawStepLines = stepsText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const line of rawStepLines) {
      const cleaned = line
        .replace(/^(?:bước\s*\d+[:.]?|\d+[\.)]|[-*•])\s*/i, "")
        .trim();
      if (cleaned) stepsList.push(cleaned);
    }
  }

  // Tách danh sách lỗi sai
  const mistakesList: string[] = [];
  if (mistakesText) {
    const rawMistakeLines = mistakesText
      .split(/\r?\n/)
      .map((s) => s.trim())
      .filter(Boolean);
    for (const line of rawMistakeLines) {
      const cleaned = line
        .replace(/^(?:lỗi\s*\d+[:.]?|\d+[\.)]|[-*•])\s*/i, "")
        .trim();
      if (cleaned) mistakesList.push(cleaned);
    }
  }

  return {
    steps: stepsList.length > 0 ? stepsList : stepsText ? [stepsText] : [],
    breathing: breathingText || null,
    mistakes:
      mistakesList.length > 0 ? mistakesList : mistakesText ? [mistakesText] : [],
    generalNotes: null,
  };
}

/**
 * Trình phát Video CDN & Youtube với cơ chế bắt lỗi ngoại lệ an toàn
 */
export function ExerciseVideoPlayer({
  videoUrl,
  exerciseName,
}: {
  videoUrl: string | null | undefined;
  exerciseName: string;
}) {
  const [hasError, setHasError] = useState(false);

  // Phân tích định dạng link YouTube hoặc link video trực tiếp CDN
  const getEmbedInfo = (url: string) => {
    const ytMatch = url.match(
      /(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i
    );
    if (ytMatch && ytMatch[1]) {
      return {
        isYouTube: true,
        src: `https://www.youtube-nocookie.com/embed/${ytMatch[1]}?rel=0&modestbranding=1`,
      };
    }
    return {
      isYouTube: false,
      src: url,
    };
  };

  // Trường hợp không có video đính kèm
  if (!videoUrl || !videoUrl.trim()) {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-[#111622] aspect-video flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="p-3.5 rounded-full bg-[#090d14] border border-white/[0.08] text-zinc-500">
          <VideoOff className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-zinc-300">
            Bài tập này chưa được đính kèm video thị phạm.
          </h4>
          <p className="text-xs text-zinc-500 max-w-md">
            Bạn vẫn có thể tham khảo đầy đủ tư thế chuẩn, các bước chuyển động và kỹ thuật hít thở chuyên sâu bằng văn bản bên dưới.
          </p>
        </div>
      </div>
    );
  }

  // Trường hợp video gặp lỗi stream / tải mạng
  if (hasError) {
    return (
      <div className="rounded-2xl border border-amber-500/20 bg-amber-500/5 aspect-video flex flex-col items-center justify-center p-6 text-center space-y-3">
        <div className="p-3.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-400">
          <AlertCircle className="w-8 h-8" />
        </div>
        <div className="space-y-1">
          <h4 className="text-sm font-semibold text-zinc-200">
            Không thể tải video thị phạm lúc này.
          </h4>
          <p className="text-xs text-zinc-400 max-w-md">
            Đường link video không phản hồi hoặc gặp sự cố đường truyền mạng. Bạn vẫn có thể xem hướng dẫn kỹ thuật bằng văn bản bên dưới.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setHasError(false)}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-zinc-300 bg-zinc-900 border border-zinc-800 hover:bg-zinc-800 transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          Thử tải lại video
        </button>
      </div>
    );
  }

  const embedInfo = getEmbedInfo(videoUrl);

  return (
    <div className="relative rounded-2xl overflow-hidden border border-zinc-800 bg-black aspect-video flex items-center justify-center shadow-2xl group">
      {embedInfo.isYouTube ? (
        <iframe
          src={embedInfo.src}
          title={`Video thị phạm ${exerciseName}`}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onError={() => setHasError(true)}
        />
      ) : (
        <video
          src={embedInfo.src}
          controls
          preload="metadata"
          className="w-full h-full object-contain"
          onError={() => setHasError(true)}
        >
          Trình duyệt của bạn không hỗ trợ thẻ phát video.
        </video>
      )}
    </div>
  );
}

/**
 * Hiển thị khối kỹ thuật chuyên sâu (Tư thế & Các bước, Nhịp thở, Lỗi sai thường gặp)
 */
export function ExerciseTechnicalGuidance({
  instruction,
  variant = "stacked",
}: {
  instruction: string | null | undefined;
  variant?: "stacked" | "tabs";
}) {
  const parsed = parseExerciseInstruction(instruction);
  const [activeTab, setActiveTab] = useState<"steps" | "breathing" | "mistakes">("steps");

  const renderStepsBlock = (isCompact = false) => (
    <div
      className={cn(
        "rounded-xl border border-white/[0.08] bg-[#111622] flex flex-col",
        isCompact ? "p-4 h-88.75" : "p-5 space-y-4"
      )}
    >
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-zinc-800/80 shrink-0">
        <span className="p-1.5 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
          <CheckCircle2 className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-white">
            Tư thế chuẩn & Các bước thực hiện
          </h3>
          <p className="text-[11px] text-zinc-400">
            Trình tự chuyển động và căn chỉnh khớp chuẩn sinh cơ học
          </p>
        </div>
      </div>

      {parsed.steps.length > 0 ? (
        <div className={cn("space-y-2.5", isCompact ? "flex-1 min-h-0 overflow-y-auto pr-1 mt-3" : "")}>
          {parsed.steps.map((step, idx) => (
            <div
              key={idx}
              className="flex items-start gap-2.5 p-3 rounded-xl border border-zinc-800/60 bg-zinc-950/40 hover:border-zinc-700/80 transition"
            >
              <span className="shrink-0 flex items-center justify-center w-5 h-5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-xs font-bold">
                {idx + 1}
              </span>
              <p className="text-xs text-zinc-300 leading-relaxed font-sans">
                {step}
              </p>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-xs text-zinc-500 italic p-3">
          Chưa có thông tin các bước thực hiện chi tiết cho bài tập này.
        </p>
      )}
    </div>
  );

  const renderBreathingBlock = (isCompact = false) => (
    <div
      className={cn(
        "rounded-2xl border border-cyan-500/20 bg-cyan-500/5 flex flex-col",
        isCompact ? "p-4 h-88.75" : "p-5 space-y-4"
      )}
    >
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-cyan-500/20 shrink-0">
        <span className="p-1.5 rounded-lg bg-cyan-500/10 text-cyan-400 border border-cyan-500/20">
          <Wind className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-white">
            Kỹ thuật thở chuẩn khi vận động
          </h3>
          <p className="text-[11px] text-cyan-300/80">
            Nhịp hít thở đồng bộ với từng pha chuyển động cơ bắp
          </p>
        </div>
      </div>

      <div className={cn(isCompact ? "flex-1 min-h-0 overflow-y-auto pr-1 mt-3" : "")}>
        {parsed.breathing ? (
          <div className="p-3.5 rounded-xl bg-zinc-950/60 border border-cyan-500/20 text-xs text-zinc-200 leading-relaxed whitespace-pre-line font-sans">
            {parsed.breathing}
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 gap-2.5">
            <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
              <span className="text-[11px] font-semibold text-emerald-400 uppercase tracking-wider block">
                Hít vào (Pha Âm - Eccentric)
              </span>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Hít sâu bằng mũi khi hạ tạ, giãn cơ hoặc chuẩn bị phát lực. Giúp nạp oxy và tăng áp lực khoang bụng ổn định cột sống.
              </p>
            </div>
            <div className="p-3 rounded-xl bg-zinc-950/60 border border-zinc-800/80 space-y-1">
              <span className="text-[11px] font-semibold text-cyan-400 uppercase tracking-wider block">
                Thở ra (Pha Dương - Concentric)
              </span>
              <p className="text-xs text-zinc-300 leading-relaxed">
                Thở đều dứt khoát bằng miệng khi dùng lực đẩy/kéo tạ lên đỉnh chuyển động. Tuyệt đối không nín thở gây tăng huyết áp.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  const renderMistakesBlock = (isCompact = false) => (
    <div
      className={cn(
        "rounded-2xl border border-amber-500/20 bg-amber-500/5 flex flex-col",
        isCompact ? "p-4 h-88.75" : "p-5 space-y-4"
      )}
    >
      <div className="flex items-center gap-2.5 pb-2.5 border-b border-amber-500/20 shrink-0">
        <span className="p-1.5 rounded-lg bg-amber-500/10 text-amber-400 border border-amber-500/20">
          <ShieldAlert className="w-4 h-4" />
        </span>
        <div>
          <h3 className="text-sm font-semibold text-white">
            Lưu ý an toàn & Lỗi sai thường gặp
          </h3>
          <p className="text-[11px] text-amber-300/80">
            Nhận diện và phòng tránh các lỗi kỹ thuật dễ dẫn đến chấn thương
          </p>
        </div>
      </div>

      <div className={cn(isCompact ? "flex-1 min-h-0 overflow-y-auto pr-1 mt-3" : "")}>
        {parsed.mistakes.length > 0 ? (
          <div className="space-y-2">
            {parsed.mistakes.map((mistake, idx) => (
              <div
                key={idx}
                className="flex items-start gap-2.5 p-3 rounded-xl bg-zinc-950/60 border border-amber-500/20 text-xs text-zinc-300 leading-relaxed"
              >
                <span className="text-amber-400 font-bold shrink-0 mt-0.5">•</span>
                <span className="font-sans">{mistake}</span>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-2 text-xs text-zinc-300">
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
              <span className="text-amber-400 font-bold shrink-0">•</span>
              <span>
                <strong>Khởi động kỹ lưỡng:</strong> Làm nóng các khớp và thực hiện 1-2 hiệp tạ nhẹ trước khi vào hiệp chính.
              </span>
            </div>
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
              <span className="text-amber-400 font-bold shrink-0">•</span>
              <span>
                <strong>Giữ cột sống trung tính:</strong> Không ưỡn hông quá mức hay gù lưng gây áp lực tiêu cực lên đĩa đệm.
              </span>
            </div>
            <div className="flex items-start gap-2 p-2.5 rounded-xl bg-zinc-950/60 border border-zinc-800/80">
              <span className="text-amber-400 font-bold shrink-0">•</span>
              <span>
                <strong>Kiểm soát quán tính:</strong> Tránh vung vẩy hay giật tạ đột ngột; duy trì tốc độ hạ tạ có kiểm soát.
              </span>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (variant === "tabs") {
    return (
      <div className="space-y-3">
        {/* Thanh chuyển đổi Tab gọn gàng */}
        <div className="flex items-center gap-1.5 p-1 rounded-xl bg-zinc-900 border border-zinc-800">
          <button
            type="button"
            onClick={() => setActiveTab("steps")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
              activeTab === "steps"
                ? "bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            )}
          >
            <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
            <span>Tư thế & Bước</span>
            {parsed.steps.length > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                {parsed.steps.length}
              </span>
            )}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("breathing")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
              activeTab === "breathing"
                ? "bg-cyan-500/15 text-cyan-400 border border-cyan-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            )}
          >
            <Wind className="w-3.5 h-3.5 shrink-0" />
            <span>Kỹ thuật thở</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("mistakes")}
            className={cn(
              "flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2 rounded-lg text-xs font-semibold transition-all cursor-pointer whitespace-nowrap",
              activeTab === "mistakes"
                ? "bg-amber-500/15 text-amber-400 border border-amber-500/30 shadow-sm"
                : "text-zinc-400 hover:text-zinc-200 hover:bg-zinc-800/50"
            )}
          >
            <ShieldAlert className="w-3.5 h-3.5 shrink-0" />
            <span>Lưu ý & Lỗi sai</span>
            {parsed.mistakes.length > 0 && (
              <span className="text-[10px] px-1.5 py-0.2 rounded-full bg-amber-500/20 text-amber-300 font-bold">
                {parsed.mistakes.length}
              </span>
            )}
          </button>
        </div>

        {/* Nội dung tương ứng của Tab */}
        <div>
          {activeTab === "steps" && renderStepsBlock(true)}
          {activeTab === "breathing" && renderBreathingBlock(true)}
          {activeTab === "mistakes" && renderMistakesBlock(true)}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {renderStepsBlock(false)}
      {renderBreathingBlock(false)}
      {renderMistakesBlock(false)}
    </div>
  );
}
