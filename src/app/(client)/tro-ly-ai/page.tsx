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
    title: "Calorie Deficit for Fat Loss",
    prompt: "How do I create a safe calorie deficit without losing muscle mass?",
  },
  {
    icon: Dumbbell,
    title: "Proper Squat Mechanics",
    prompt: "What are common mistakes during Barbell Squats and how do I fix them?",
  },
  {
    icon: Apple,
    title: "Post-Workout Nutrition",
    prompt: "What ratio of protein and carbohydrates should I consume within 1-2 hours post-workout?",
  },
  {
    icon: Zap,
    title: "Weekly Workout Split",
    prompt: "Suggest a 4-day Upper / Lower body training split for working professionals.",
  },
];

const INITIAL_MESSAGES: Message[] = [
  {
    id: "m-0",
    sender: "ai",
    content:
      "Hello! I am your OmniGym Fitness & Health AI Assistant. I can help answer questions regarding exercise form, nutrition principles, workout splits, or body metric evaluations. Which topic would you like to explore today?",
    timestamp: "Just now",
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
      timestamp: new Date().toLocaleTimeString("en-US", {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput("");
    setIsTyping(true);

    // Simulated intelligent fitness responses
    setTimeout(() => {
      let replyContent = "";
      const lower = query.toLowerCase();

      if (lower.includes("deficit") || lower.includes("fat loss") || lower.includes("calo") || lower.includes("cut")) {
        replyContent =
          "To lose fat sustainably while preserving lean muscle mass, aim for a 300 - 500 kcal/day deficit relative to your TDEE (about 15-20%). Maintain protein intake between 1.8g - 2.2g per kg of body weight combined with resistance training 3-4 sessions per week.";
      } else if (lower.includes("squat") || lower.includes("leg") || lower.includes("knee")) {
        replyContent =
          "Common Barbell Squat mistakes:\n1. Knee Cave: Actively push your knees outward in line with your toes throughout the lift.\n2. Heels lifting: Often caused by ankle mobility limitations; use flat lifting shoes or slight heel elevation.\n3. Lower back rounding (Butt Wink): Practice core bracing via diaphragmatic breathing before descending.";
      } else if (lower.includes("post-workout") || lower.includes("eat") || lower.includes("protein") || lower.includes("nutrition")) {
        replyContent =
          "Post-workout nutrition:\n• Within 1-2 hours, consume 25-35g of high-quality protein (Whey isolate, chicken breast, eggs) to stimulate muscle protein synthesis via the mTOR pathway.\n• Pair with 40-60g of moderate-to-fast digesting carbohydrates (white rice, sweet potatoes, oats, or bananas) to replenish depleted glycogen reserves.";
      } else if (lower.includes("split") || lower.includes("schedule") || lower.includes("plan") || lower.includes("routine")) {
        replyContent =
          "Optimal 4-day Upper/Lower split:\n• Mon: Upper A (Heavy Chest + Upper Back + Shoulders)\n• Tue: Lower A (Quad focus + Hamstrings + Calves)\n• Wed: Active Recovery / Light Cardio\n• Thu: Upper B (Heavy Back + Chest + Arms)\n• Fri: Lower B (Deadlift / Posterior chain focus + Glutes + Core)\n• Weekend: Complete rest for recovery.";
      } else {
        replyContent = `Thank you for asking about "${query}". To optimize results, check out our Body Metrics Calculator (BMI/BMR/TDEE) or connect directly with our certified Personal Trainers for tailored guidance!`;
      }

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: "ai",
        content: replyContent,
        timestamp: new Date().toLocaleTimeString("en-US", {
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
            Smart Fitness Assistant
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            OmniGym AI Assistant
          </h1>
          <p className="text-sm text-zinc-400">
            24/7 fitness guidance on exercise technique, nutrition science, and body metrics.
          </p>
        </div>

        <button
          onClick={handleReset}
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#111622] border border-white/[0.08] text-zinc-400 hover:text-zinc-200 text-xs font-medium transition self-start sm:self-auto cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Chat</span>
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
                <span className="ml-1">Assistant is typing...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Prompts */}
        {messages.length <= 2 && (
          <div className="px-4 sm:px-6 py-3 border-t border-white/[0.06] bg-[#090d14]/50">
            <p className="text-[11px] text-zinc-400 font-medium mb-2.5">
              Suggested questions:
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
              placeholder="Ask a question about nutrition, exercise technique, or training plans..."
              className="flex-1 px-4 py-2.5 bg-[#090d14] border border-white/[0.08] focus:border-white/25 rounded-xl text-sm text-white placeholder-zinc-500 focus:outline-none transition"
            />
            <button
              onClick={() => handleSend()}
              disabled={!input.trim() || isTyping}
              className="px-4 py-2.5 bg-zinc-100 hover:bg-white active:scale-95 disabled:opacity-40 disabled:pointer-events-none text-zinc-950 font-semibold rounded-xl text-xs transition flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <span>Send</span>
              <Send className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="flex items-center justify-between text-[11px] text-zinc-500 px-1">
            <span>Information is for fitness guidance and does not replace medical advice.</span>
            <span className="hidden sm:inline">Press Enter to send</span>
          </div>
        </div>
      </div>
    </div>
  );
}
