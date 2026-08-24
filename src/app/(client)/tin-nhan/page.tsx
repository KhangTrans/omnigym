"use client";

import React, { useState, useEffect, useRef, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import {
  Send,
  Paperclip,
  Smile,
  Search,
  ArrowLeft,
  Phone,
  Video,
  Info,
  Check,
  CheckCheck,
  User,
  Sparkles,
  Award
} from "lucide-react";

// Mock Coach profiles data
interface CoachContact {
  id: string;
  name: string;
  role: string;
  avatarBg: string;
  avatarInitials: string;
  status: "online" | "offline";
  lastMessage: string;
  lastMessageTime: string;
  unreadCount?: number;
}

interface ChatMessage {
  id: string;
  sender: "pt" | "user";
  text: string;
  time: string;
  status?: "sent" | "delivered" | "read";
}

function ChatContent() {
  const searchParams = useSearchParams();
  const coachParam = searchParams.get("coach");

  const [activeCoachId, setActiveCoachId] = useState("c1");
  const [inputText, setInputText] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  const coaches: CoachContact[] = [
    { id: "c1", name: "Coach Minh Tú", role: "MASTER PT • TĂNG CƠ", avatarBg: "from-amber-500/20 to-orange-600/30", avatarInitials: "MT", status: "online", lastMessage: "Chào Khang, tối nay 18:00 mình có lịch tập ngực nhé!", lastMessageTime: "23:10" },
    { id: "c2", name: "Coach Lan Anh", role: "WELLNESS • YOGA", avatarBg: "from-pink-500/20 to-rose-600/30", avatarInitials: "LA", status: "online", lastMessage: "Hơi thở của em trong ca thiền sáng nay rất tốt.", lastMessageTime: "18:45" },
    { id: "c3", name: "Coach Quốc Bảo", role: "SENIOR • GIẢM MỠ", avatarBg: "from-blue-500/20 to-cyan-600/30", avatarInitials: "QB", status: "offline", lastMessage: "Mình gửi bạn file PDF hướng dẫn macro tuần này.", lastMessageTime: "Hôm qua" }
  ];

  // Initial messages state
  const [conversations, setConversations] = useState<Record<string, ChatMessage[]>>({
    c1: [
      { id: "m1", sender: "pt", text: "Chào Khang! Buổi tập squat hôm trước chân em còn mỏi nhiều không?", time: "09:15", status: "read" },
      { id: "m2", sender: "user", text: "Dạ đỡ nhiều rồi anh ơi. Hôm nay tập cơ ngực và vai đúng không anh?", time: "09:20", status: "read" },
      { id: "m3", sender: "pt", text: "Đúng rồi em, hôm nay chúng ta sẽ tập trung vào đẩy ngực ghế phẳng và vớt tạ đôi.", time: "09:22", status: "read" },
      { id: "m4", sender: "pt", text: "Chào Khang, tối nay 18:00 mình có lịch tập ngực nhé!", time: "23:10", status: "read" }
    ],
    c2: [
      { id: "m1", sender: "pt", text: "Chào em, hôm nay lớp Vinyasa Yoga em cảm thấy thế nào?", time: "18:30", status: "read" },
      { id: "m2", sender: "user", text: "Dạ sảng khoái lắm cô, phần vai gáy của em đỡ căng cứng hẳn.", time: "18:40", status: "read" },
      { id: "m3", sender: "pt", text: "Hơi thở của em trong ca thiền sáng nay rất tốt.", time: "18:45", status: "read" }
    ],
    c3: [
      { id: "m1", sender: "pt", text: "Chào bạn, đây là thực đơn ăn kiêng giảm mỡ của tuần này nhé.", time: "Hôm qua", status: "read" },
      { id: "m2", sender: "pt", text: "Mình gửi bạn file PDF hướng dẫn macro tuần này.", time: "Hôm qua", status: "read" }
    ]
  });

  // Automatically select coach based on query params
  useEffect(() => {
    if (coachParam && ["c1", "c2", "c3"].includes(coachParam)) {
      setActiveCoachId(coachParam);
    }
  }, [coachParam]);

  // Scroll to bottom on new message
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [conversations, activeCoachId, isTyping]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMessage: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "user",
      text: inputText.trim(),
      time: new Date().toTimeString().split(" ")[0].slice(0, 5),
      status: "sent"
    };

    // Append to conversation
    const updatedMsgs = [...(conversations[activeCoachId] || []), userMessage];
    setConversations({
      ...conversations,
      [activeCoachId]: updatedMsgs
    });

    setInputText("");
    setIsTyping(true);

    // Simulate HLV automated reply after 1.5 seconds
    setTimeout(() => {
      setIsTyping(false);
      
      let replyText = "";
      if (activeCoachId === "c1") {
        replyText = "Cảm ơn em đã cập nhật. Nhớ qua sớm khoảng 5 phút để khởi động khớp vai trước khi đẩy tạ nhé!";
      } else if (activeCoachId === "c2") {
        replyText = "Tốt lắm em. Nhớ uống một cốc nước ấm trước khi đi ngủ để cơ thể đào thải tốt nhất nha.";
      } else {
        replyText = "Cảm ơn bạn đã nhắn. Mình đang trong ca dạy tập, lát xong mình sẽ gọi điện check lịch tập cụ thể nha.";
      }

      const ptMessage: ChatMessage = {
        id: `pt-${Date.now()}`,
        sender: "pt",
        text: replyText,
        time: new Date().toTimeString().split(" ")[0].slice(0, 5),
        status: "read"
      };

      setConversations(prev => ({
        ...prev,
        [activeCoachId]: [...(prev[activeCoachId] || []), ptMessage]
      }));
    }, 1500);
  };

  const activeCoach = coaches.find(c => c.id === activeCoachId) || coaches[0];
  const activeMessages = conversations[activeCoachId] || [];

  return (
    <div className="max-w-5xl mx-auto h-[calc(100vh-140px)] min-h-[500px] border border-zinc-800/40 bg-[#1e293b] rounded-3xl overflow-hidden shadow-2xl flex text-zinc-100">
      
      {/* Sidebar List (Coaches) */}
      <div className="w-80 border-r border-zinc-800/40 bg-[#0d1424]/40 flex flex-col shrink-0">
        <div className="p-4 border-b border-zinc-850 flex items-center justify-between">
          <h2 className="text-sm font-black uppercase tracking-widest text-white flex items-center gap-1.5">
            <Sparkles className="w-4 h-4 text-emerald-400" />
            Huấn Luyện Viên của bạn
          </h2>
        </div>

        {/* List of coaches contacts */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {coaches.map((c) => {
            const isActive = c.id === activeCoachId;
            return (
              <button
                key={c.id}
                onClick={() => setActiveCoachId(c.id)}
                className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left ${
                  isActive ? "bg-emerald-500/10 border border-emerald-500/20" : "hover:bg-zinc-800/25 border border-transparent"
                }`}
              >
                <div className="relative shrink-0">
                  <div className={`w-11 h-11 rounded-full bg-gradient-to-tr ${c.avatarBg} flex items-center justify-center text-white text-sm font-black`}>
                    {c.avatarInitials}
                  </div>
                  <span className={`absolute bottom-0.5 right-0.5 w-3 h-3 border-2 border-[#1e293b] rounded-full ${
                    c.status === "online" ? "bg-emerald-500 animate-pulse" : "bg-zinc-550"
                  }`} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex justify-between items-baseline">
                    <h3 className="text-xs font-black text-white truncate">{c.name}</h3>
                    <span className="text-[9px] text-zinc-500 font-bold">{c.lastMessageTime}</span>
                  </div>
                  <p className="text-[9px] text-emerald-400 font-extrabold uppercase mt-0.5 tracking-wider truncate">{c.role}</p>
                  <p className="text-[10px] text-zinc-400 truncate mt-1">{c.lastMessage}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Conversation Panel */}
      <div className="flex-1 flex flex-col bg-[#070b13]/25 relative">
        {/* Chat Header */}
        <div className="p-4 border-b border-zinc-850 bg-[#0d1424]/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              <div className={`w-10 h-10 rounded-full bg-gradient-to-tr ${activeCoach.avatarBg} flex items-center justify-center text-white text-xs font-black`}>
                {activeCoach.avatarInitials}
              </div>
              <span className={`absolute bottom-0.5 right-0.5 w-2.5 h-2.5 border-2 border-[#1e293b] rounded-full ${
                activeCoach.status === "online" ? "bg-emerald-500" : "bg-zinc-550"
              }`} />
            </div>
            <div className="text-left">
              <h3 className="text-xs font-black text-white leading-tight">{activeCoach.name}</h3>
              <p className="text-[9px] text-zinc-450 font-bold mt-0.5 flex items-center gap-1">
                {activeCoach.status === "online" ? (
                  <span className="text-emerald-400">Đang hoạt động</span>
                ) : (
                  <span>Ngoại tuyến</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button className="p-2 rounded-xl bg-[#0f172a] border border-zinc-800 hover:border-zinc-700/60 text-zinc-400 hover:text-white transition-all">
              <Phone className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-xl bg-[#0f172a] border border-zinc-800 hover:border-zinc-700/60 text-zinc-400 hover:text-white transition-all">
              <Video className="w-4 h-4" />
            </button>
            <button className="p-2 rounded-xl bg-[#0f172a] border border-zinc-800 hover:border-zinc-700/60 text-zinc-400 hover:text-white transition-all">
              <Info className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Message Stream */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {activeMessages.map((msg) => {
            const isUser = msg.sender === "user";
            return (
              <div
                key={msg.id}
                className={`flex gap-2.5 max-w-[75%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
              >
                {!isUser && (
                  <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${activeCoach.avatarBg} flex items-center justify-center text-white text-[10px] font-black shrink-0 shadow-sm`}>
                    {activeCoach.avatarInitials}
                  </div>
                )}
                <div className="space-y-1 text-left">
                  <div className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                    isUser
                      ? "bg-emerald-500 text-zinc-950 font-semibold rounded-tr-none shadow-md shadow-emerald-500/5"
                      : "bg-[#1e293b] text-zinc-200 border border-zinc-850 rounded-tl-none"
                  }`}>
                    {msg.text}
                  </div>
                  <div className={`text-[8px] text-zinc-500 font-bold flex items-center gap-1 ${isUser ? "justify-end" : "justify-start"}`}>
                    <span>{msg.time}</span>
                    {isUser && (
                      msg.status === "read" ? <CheckCheck className="w-3 h-3 text-emerald-400" /> : <Check className="w-3 h-3" />
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex gap-2.5 max-w-[75%] mr-auto items-center">
              <div className={`w-7 h-7 rounded-full bg-gradient-to-tr ${activeCoach.avatarBg} flex items-center justify-center text-white text-[10px] font-black shrink-0`}>
                {activeCoach.avatarInitials}
              </div>
              <div className="bg-[#1e293b] border border-zinc-850 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1 shadow-sm">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "300ms" }} />
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Input Bar Form */}
        <form onSubmit={handleSendMessage} className="p-4 border-t border-zinc-850 bg-[#0d1424]/40 flex items-center gap-3">
          <button type="button" className="p-2.5 text-zinc-500 hover:text-zinc-300 rounded-xl hover:bg-zinc-800/30 transition-colors">
            <Paperclip className="w-4.5 h-4.5" />
          </button>

          <input
            type="text"
            placeholder={`Gửi tin nhắn cho ${activeCoach.name}...`}
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            className="flex-1 px-4 py-3 bg-[#0c101d] border border-zinc-800 focus:border-emerald-500/50 rounded-2xl text-xs text-white focus:outline-none focus:ring-0 transition-colors"
          />

          <button type="button" className="p-2.5 text-zinc-500 hover:text-zinc-300 rounded-xl hover:bg-zinc-800/30 transition-colors">
            <Smile className="w-4.5 h-4.5" />
          </button>

          <button
            type="submit"
            disabled={!inputText.trim()}
            className="p-3 bg-emerald-500 hover:bg-emerald-600 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-550 rounded-2xl shadow-md transition-all cursor-pointer"
          >
            <Send className="w-4.5 h-4.5 shrink-0" />
          </button>
        </form>
      </div>

    </div>
  );
}

export default function AdminBlogReviewsPageWrapper() {
  return (
    <Suspense fallback={<div className="text-zinc-400 text-xs font-bold p-8">Đang tải hộp thư...</div>}>
      <ChatContent />
    </Suspense>
  );
}
