"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  Bot,
  Send,
  Sparkles,
  User,
  Dumbbell,
  Apple,
  Flame,
  Zap,
  RotateCcw,
  CheckCircle2,
  ChevronRight,
} from "lucide-react";

interface Message {
  id: string;
  sender: "user" | "ai";
  content: string;
  timestamp: string;
}

const QUICK_PROMPTS = [
  {
    icon: Flame,
    title: "Thâm hụt calo giảm mỡ",
    prompt: "Làm thế nào để tạo mức thâm hụt calo an toàn mà không bị mất cơ bắp?",
  },
  {
    icon: Dumbbell,
    title: "Tư thế Squat chuẩn",
    prompt: "Hãy hướng dẫn tôi các lỗi sai phổ biến khi tập Barbell Squat và cách khắc phục.",
  },
  {
    icon: Apple,
    title: "Gợi ý bữa ăn sau tập",
    prompt: "Nên nạp tỷ lệ protein và carbs như thế nào trong vòng 1-2 giờ sau buổi tập nặng?",
  },
  {
    icon: Zap,
    title: "Phân chia lịch tập",
    prompt: "Gợi ý lịch tập 4 buổi/tuần theo phương pháp Upper / Lower body cho người đi làm.",
  },
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: "m-0",
    sender: "ai",
    content:
      "Xin chào! Tôi là Trợ lý Sức khỏe & Thể hình OmniGym. Tôi có thể hỗ trợ bạn giải đáp thắc mắc về kỹ thuật động tác, chế độ dinh dưỡng, phân chia lịch tập hoặc giải thích các chỉ số thể trạng. Bạn muốn bắt đầu với chủ đề nào hôm nay?",
    timestamp: "Vừa xong",
  },
];

export default function ClientAIChatPage() {
  const [messages, setMessages] = useState<Message[]>(INITIAL_MESSAGES);
  const [input, setInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isTyping]);

  const handleSend = (text?: string) => {
    const query = (text || input).trim();
    if (!query) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: "user",
      content: query,
      timestamp: new Date().toLocaleTimeString("vi-VN", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Mô phỏng phản hồi AI thông minh dựa trên nội dung câu hỏi
    setTimeout(() => {
      let replyContent = "";
      const lower = query.toLowerCase();

      if (lower.includes("thâm hụt") || lower.includes("giảm mỡ") || lower.includes("calo")) {
        replyContent =
          "Để giảm mỡ bền vững mà bảo tồn tối đa khối lượng cơ nạc, bạn nên áp dụng mức thâm hụt calo từ 300 - 500 kcal/ngày so với TDEE (khoảng 15-20%). Đồng thời duy trì lượng protein tối thiểu từ 1.8g - 2.2g trên mỗi kg trọng lượng cơ thể kết hợp các bài tập kháng lực với tạ nặng từ 3-4 buổi mỗi tuần.";
      } else if (lower.includes("squat") || lower.includes("chân") || lower.includes("đùi")) {
        replyContent =
          "Các lỗi thường gặp nhất khi tập Barbell Squat:\n1. Đầu gối bị chụm vào trong (Knee cave): Cần chủ động mở gối hướng theo mũi chân trong suốt chuyển động.\n2. Nhấc gót chân khỏi sàn: Thường do độ linh hoạt cổ chân kém; hãy dùng giày đế phẳng cứng hoặc kê đĩa tạ mỏng.\n3. Uốn cong cột sống thắt lưng (Butt wink): Hãy siết chặt cơ core (bracing) bằng hơi thở hóp bụng trước khi hạ người xuống.";
      } else if (lower.includes("sau tập") || lower.includes("ăn") || lower.includes("protein") || lower.includes("dinh dưỡng")) {
        replyContent =
          "Cửa sổ dinh dưỡng sau tập (Post-workout window):\n• Trong 1-2 tiếng sau khi tập, hãy nạp khoảng 25-35g protein chất lượng cao (Whey isolate, ức gà, trứng) để kích hoạt tổng hợp protein cơ bắp qua con đường mTOR.\n• Đi kèm 40-60g carbohydrate hấp thu vừa đến nhanh (cơm trắng, khoai lang, yến mạch hoặc chuối) để bổ sung lượng glycogen đã cạn kiệt trong cơ thể.";
      } else if (lower.includes("lịch") || lower.includes("buổi") || lower.includes("kế hoạch")) {
        replyContent =
          "Lịch tập Upper/Lower 4 buổi/tuần tối ưu cho người bận rộn:\n• Thứ 2: Upper A (Ngực nặng + Lưng xô + Vai)\n• Thứ 3: Lower A (Đùi trước Quad focus + Đùi sau Hamstrings + Bắp chân)\n• Thứ 4: Nghỉ ngơi phục hồi / Cardio nhẹ\n• Thứ 5: Upper B (Lưng xô nặng + Ngực + Tay trước/sau)\n• Thứ 6: Lower B (Deadlift / Đùi sau focus + Mông + Core)\n• Cuối tuần: Nghỉ ngơi trọn vẹn để cơ bắp hồi phục.";
      } else {
        replyContent = `Cảm ơn bạn đã đặt câu hỏi về "${query}". Để tối ưu hóa kết quả, bạn có thể tham khảo thêm mục Tính toán chỉ số thể lực (BMI/BMR/TDEE) tại OmniGym hoặc kết nối trực tiếp với đội ngũ Huấn luyện viên cá nhân để có lộ trình đo lường chuyên sâu hơn!`;
      }

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        content: replyContent,
        timestamp: new Date().toLocaleTimeString("vi-VN", {
          hour: "2-digit",
          minute: "2-digit",
        }),
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 900);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  const handleReset = () => {
    setMessages(INITIAL_MESSAGES);
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-emerald-400 text-xs font-medium">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            Trợ lý thể hình thông minh
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Trợ lý AI OmniGym
          </h1>
          <p className="text-sm text-zinc-400">
            Hỏi đáp kỹ thuật vận động, nguyên tắc dinh dưỡng và giải đáp thể trạng khoa học 24/7.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#111622] border border-white/[0.08] text-zinc-400 hover:text-zinc-200 text-xs font-medium transition self-start sm:self-auto"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Làm mới hội thoại</span>
        </button>
      </div>

      {/* Main Chat Panel */}
      <div className="bg-[#111622] border border-white/[0.07] rounded-2xl flex flex-col h-[640px] overflow-hidden">
        {/* Messages Stream */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-4">
          {messages.map((m) => {
            const isUser = m.sender === "user";
            return (
              <div
                key={m.id}
                className={`flex gap-3 items-start ${
                  isUser ? "flex-row-reverse" : "flex-row"
                }`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 border ${
                    isUser
                      ? "bg-white/[0.08] border-white/[0.12] text-zinc-200"
                      : "bg-white/[0.04] border-white/[0.08] text-emerald-400"
                  }`}
                >
                  {isUser ? (
                    <User className="w-4 h-4" />
                  ) : (
                    <Bot className="w-4 h-4" />
                  )}
                </div>

                {/* Message Bubble */}
                <div className={`max-w-[85%] sm:max-w-[75%] space-y-1`}>
                  <div
                    className={`rounded-2xl p-4 text-sm leading-relaxed whitespace-pre-line border ${
                      isUser
                        ? "bg-white/[0.08] text-white border-white/[0.12]"
                        : "bg-[#090d14] text-zinc-200 border-white/[0.07]"
                    }`}
                  >
                    {m.content}
                  </div>
                  <div
                    className={`text-[10px] text-zinc-500 px-1 tabular-nums ${
                      isUser ? "text-right" : "text-left"
                    }`}
                  >
                    {m.timestamp}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-3 items-start">
              <div className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0 bg-white/[0.04] border border-white/[0.08] text-emerald-400">
                <Bot className="w-4 h-4" />
              </div>
              <div className="bg-[#090d14] border border-white/[0.07] rounded-2xl px-4 py-3 text-xs text-zinc-400 flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse delay-150" />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse delay-300" />
                <span className="ml-1">Trợ lý đang suy nghĩ...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts (visible if few messages) */}
        {messages.length <= 2 && (
          <div className="px-4 sm:px-6 py-3 border-t border-white/[0.06] bg-[#090d14]/50">
            <p className="text-[11px] text-zinc-400 font-medium mb-2.5">
              Gợi ý câu hỏi thường gặp:
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUICK_PROMPTS.map((qp, idx) => {
                const Icon = qp.icon;
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSend(qp.prompt)}
                    className="p-2.5 rounded-xl bg-[#111622] hover:bg-white/[0.05] border border-white/[0.07] text-left transition flex items-center justify-between gap-2 group cursor-pointer"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span className="text-xs text-zinc-300 group-hover:text-white truncate">
                        {qp.title}
                      </span>
                    </div>
                    <ChevronRight className="w-3 h-3 text-zinc-500 group-hover:text-zinc-300 shrink-0" />
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Chat Input Bar */}
        <div className="p-4 sm:p-5 border-t border-white/[0.07] bg-[#111622] space-y-2">
          <div className="flex gap-2">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Nhập câu hỏi về dinh dưỡng, kỹ thuật bài tập hoặc giáo án..."
              className="flex-1 px-4 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none transition"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="px-4 py-2.5 bg-zinc-100 hover:bg-white active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-zinc-950 font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>Gửi</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1">
            <span>Thông tin mang tính chất tham khảo khoa học, không thay thế chẩn đoán y tế.</span>
            <span className="hidden sm:inline">Nhấn Enter để gửi</span>
          </div>
        </div>
      </div>
    </div>
  );
}
