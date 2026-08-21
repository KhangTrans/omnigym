"use client";

import React, { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { 
  Search, 
  Send, 
  ChevronLeft, 
  Phone, 
  Video, 
  Info, 
  Image, 
  Smile, 
  MoreVertical,
  CheckCheck,
  Dumbbell,
  Target,
  Circle,
  MessageSquare
} from "lucide-react";

interface Message {
  id: string;
  sender: "trainer" | "student";
  text: string;
  time: string;
}

interface Chat {
  id: string;
  studentName: string;
  studentAvatar: string;
  lastMessage: string;
  time: string;
  unreadCount: number;
  online: boolean;
  exerciseGoal: string;
  messages: Message[];
}

function ChatClient() {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedChatId, setSelectedChatId] = useState<string>("1");
  const [messageText, setMessageText] = useState("");
  
  // Mobile navigation state: 'list' | 'chat'
  const [mobileView, setMobileView] = useState<"list" | "chat">("list");
  
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const searchParams = useSearchParams();

  const [chats, setChats] = useState<Chat[]>([
    {
      id: "1",
      studentName: "Nguyễn Thị Lan",
      studentAvatar: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=150&auto=format&fit=crop",
      lastMessage: "Dạ vâng em cảm ơn thầy nhiều! Sáng mai em qua đúng giờ.",
      time: "08:30",
      unreadCount: 0,
      online: true,
      exerciseGoal: "Giảm mỡ & Cardio",
      messages: [
        { id: "1", sender: "student", text: "Chào thầy, tối nay em bận chút việc gia đình nên xin phép dời lịch tập sang sáng mai lúc 06:00 được không ạ?", time: "08:15" },
        { id: "2", sender: "trainer", text: "Chào Lan, ngày mai sáng 06:00 thầy có ca trống nhé. Thầy đã cập nhật dời lịch học trên hệ thống cho em rồi.", time: "08:22" },
        { id: "3", sender: "student", text: "Dạ vâng em cảm ơn thầy nhiều! Sáng mai em qua đúng giờ.", time: "08:30" }
      ]
    },
    {
      id: "2",
      studentName: "Phan Anh Tuấn",
      studentAvatar: "https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?q=80&w=150&auto=format&fit=crop",
      lastMessage: "Sang tuần thứ Hai em đi tập lại bình thường ạ.",
      time: "Hôm qua",
      unreadCount: 2,
      online: false,
      exerciseGoal: "Tăng cơ tay & Ngực",
      messages: [
        { id: "1", sender: "trainer", text: "Tuấn ơi, hôm nay không thấy em đi tập nhỉ? Đã nghỉ 10 ngày rồi đó, cố gắng thu xếp đi tập lại nhé em.", time: "Hôm qua 10:15" },
        { id: "2", sender: "student", text: "Dạ em xin lỗi anh, tuần này em đi công tác đột xuất nên bận quá. Sang tuần thứ Hai em đi tập lại bình thường ạ.", time: "Hôm qua 11:20" },
        { id: "3", sender: "trainer", text: "Ok em, sang tuần tập trung lấy lại phom ngực và vai nhé.", time: "Hôm qua 11:45" }
      ]
    },
    {
      id: "3",
      studentName: "Lâm Hoàng",
      studentAvatar: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?q=80&w=150&auto=format&fit=crop",
      lastMessage: "Bài giãn cơ hiệu quả thật, vai em đỡ đau nhiều rồi.",
      time: "15 Th05",
      unreadCount: 0,
      online: true,
      exerciseGoal: "Phục hồi & Linh hoạt",
      messages: [
        { id: "1", sender: "student", text: "Khớp vai hôm nay tập về đỡ đau nhiều rồi anh Quân ạ. Bài giãn cơ hiệu quả thật.", time: "15 Th05, 17:30" },
        { id: "2", sender: "trainer", text: "Tốt lắm Hoàng, cứ duy trì biên độ nhẹ nhàng đó. Hôm sau mình tăng dần tải trọng nhé.", time: "15 Th05, 18:00" }
      ]
    }
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [selectedChatId, chats]);

  useEffect(() => {
    const studentId = searchParams.get("studentId");
    if (studentId) {
      setSelectedChatId(studentId);
      setMobileView("chat");
    }
  }, [searchParams]);

  const activeChat = chats.find(c => c.id === selectedChatId) || chats[0];

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageText.trim()) return;

    const newMsg: Message = {
      id: Date.now().toString(),
      sender: "trainer",
      text: messageText,
      time: new Date().toLocaleTimeString("vi-VN", { hour: "2-digit", minute: "2-digit" })
    };

    setChats(prev =>
      prev.map(c => {
        if (c.id === selectedChatId) {
          return {
            ...c,
            lastMessage: messageText,
            time: "Vừa xong",
            messages: [...c.messages, newMsg]
          };
        }
        return c;
      })
    );

    setMessageText("");
  };

  const handleSelectChat = (id: string) => {
    setSelectedChatId(id);
    setChats(prev => prev.map(c => (c.id === id ? { ...c, unreadCount: 0 } : c)));
    setMobileView("chat");
  };

  const filteredChats = chats.filter(c => 
    c.studentName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#070b13] pb-24 text-zinc-100 antialiased relative">
      
      {/* ========================================== */}
      {/* DESKTOP VIEW (lg and above) */}
      {/* ========================================== */}
      <div className="hidden lg:grid lg:grid-cols-12 gap-6 max-w-7xl mx-auto py-6 px-4 h-[760px]">
        
        {/* Left column: Chats List (4 cols) */}
        <div className="col-span-4 glass-panel rounded-3xl p-5 border border-[#1a2438] bg-[#0c1424]/40 flex flex-col h-full">
          <div className="pb-4">
            <h1 className="text-xl font-extrabold text-white">Hộp thư trò chuyện</h1>
            <p className="text-xs text-zinc-400 mt-1">Trò chuyện và hỗ trợ học viên luyện tập</p>
          </div>

          {/* Search bar */}
          <div className="relative mb-4">
            <Search className="absolute left-3.5 top-3.5 w-4 h-4 text-zinc-550" />
            <input 
              type="text"
              placeholder="Tìm kiếm học viên..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#070b13] border border-zinc-800 rounded-xl py-2.5 pl-9 pr-3 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-orange-500/50"
            />
          </div>

          {/* Chats Feed List */}
          <div className="flex-1 overflow-y-auto space-y-2 pr-1">
            {filteredChats.map((c) => {
              const isSelected = c.id === selectedChatId;
              return (
                <div 
                  key={c.id}
                  onClick={() => handleSelectChat(c.id)}
                  className={`p-3 rounded-2xl cursor-pointer border transition-all flex justify-between items-center ${
                    isSelected 
                      ? "bg-[#121c32] border-orange-500/30 shadow-lg" 
                      : "bg-transparent border-transparent hover:bg-[#121c32]/30"
                  }`}
                >
                  <div className="flex gap-3 items-center min-w-0">
                    <div className="relative shrink-0">
                      <img 
                        src={c.studentAvatar} 
                        alt={c.studentName} 
                        className="w-11 h-11 rounded-full object-cover border border-zinc-700"
                      />
                      {c.online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#070b13]" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-bold text-sm text-white truncate">{c.studentName}</h4>
                      <p className="text-xs text-zinc-450 truncate mt-0.5">{c.lastMessage}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-2">
                    <span className="text-[10px] text-zinc-500 font-bold block">{c.time}</span>
                    {c.unreadCount > 0 && (
                      <span className="inline-block bg-orange-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full mt-1">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right column: Chat Room (8 cols) */}
        <div className="col-span-8 glass-panel rounded-3xl border border-[#1a2438] bg-[#0c1424]/40 flex flex-col h-full overflow-hidden">
          {activeChat ? (
            <>
              {/* Chat header */}
              <div className="px-6 py-4 bg-[#0a0f1d] border-b border-[#121c32] flex justify-between items-center">
                <div className="flex gap-3 items-center">
                  <img 
                    src={activeChat.studentAvatar} 
                    alt={activeChat.studentName} 
                    className="w-11 h-11 rounded-full object-cover border border-zinc-700"
                  />
                  <div>
                    <h3 className="font-bold text-white text-sm leading-none">{activeChat.studentName}</h3>
                    <div className="flex items-center gap-1.5 mt-1.5">
                      <Circle className={`w-2 h-2 ${activeChat.online ? "text-emerald-500 fill-emerald-500 animate-pulse" : "text-zinc-500 fill-zinc-500"}`} />
                      <span className="text-[10px] text-zinc-500 font-semibold">
                        {activeChat.online ? "Đang trực tuyến" : "Ngoại tuyến"}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 text-zinc-400">
                  <button className="p-2 hover:bg-[#121c32] rounded-lg transition-colors cursor-pointer" title="Gọi thoại">
                    <Phone className="w-4 h-4" />
                  </button>
                  <button className="p-2 hover:bg-[#121c32] rounded-lg transition-colors cursor-pointer" title="Gọi video">
                    <Video className="w-4 h-4" />
                  </button>
                  <div className="w-[1px] h-6 bg-zinc-800" />
                  <div className="flex items-center gap-1 bg-[#121c32] px-3 py-1 rounded-xl text-[10px] font-bold text-emerald-400">
                    <Target className="w-3.5 h-3.5" />
                    <span>Mục tiêu: {activeChat.exerciseGoal.split(" & ")[0]}</span>
                  </div>
                </div>
              </div>

              {/* Messages feed area */}
              <div className="flex-1 overflow-y-auto p-6 space-y-4 bg-[#0a0f1d]/20">
                {activeChat.messages.map((msg) => {
                  const isTrainer = msg.sender === "trainer";
                  return (
                    <div 
                      key={msg.id}
                      className={`flex ${isTrainer ? "justify-end" : "justify-start"} items-end gap-2`}
                    >
                      {!isTrainer && (
                        <img 
                          src={activeChat.studentAvatar} 
                          alt={activeChat.studentName} 
                          className="w-7 h-7 rounded-full object-cover border border-zinc-800"
                        />
                      )}
                      
                      <div className="space-y-1 max-w-[70%]">
                        <div className={`p-3.5 rounded-2xl text-xs leading-relaxed ${
                          isTrainer 
                            ? "bg-orange-600 text-white rounded-br-none" 
                            : "bg-[#121c32] border border-[#1a2b4b]/60 text-zinc-200 rounded-bl-none"
                        }`}>
                          {msg.text}
                        </div>
                        <span className={`text-[9px] text-zinc-500 block ${isTrainer ? "text-right" : "text-left"}`}>
                          {msg.time} {isTrainer && <CheckCheck className="w-3 h-3 text-emerald-400 inline ml-0.5" />}
                        </span>
                      </div>
                    </div>
                  );
                })}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input box form */}
              <form onSubmit={handleSendMessage} className="p-4 bg-[#0a0f1d] border-t border-[#121c32] flex gap-3 items-center">
                <button type="button" className="p-2 hover:bg-[#121c32] rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer">
                  <Image className="w-5 h-5" />
                </button>
                <button type="button" className="p-2 hover:bg-[#121c32] rounded-lg text-zinc-400 hover:text-white transition-colors cursor-pointer">
                  <Smile className="w-5 h-5" />
                </button>

                <input 
                  type="text"
                  placeholder="Nhập tin nhắn..."
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  className="flex-1 bg-[#070b13] border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none focus:border-orange-500/50"
                />

                <button 
                  type="submit"
                  className="p-3 bg-orange-600 hover:bg-orange-500 text-white rounded-xl shadow-lg active:scale-95 transition-all cursor-pointer"
                >
                  <Send className="w-4 h-4 fill-white" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col justify-center items-center text-zinc-500 space-y-2">
              <MessageSquare className="w-12 h-12 text-zinc-650" />
              <p className="font-semibold text-sm">Chưa chọn cuộc hội thoại nào.</p>
            </div>
          )}
        </div>

      </div>

      {/* =================================================== */}
      {/* MOBILE APPLICATION VIEW INTERFACE (below lg screen) */}
      {/* =================================================== */}
      {mobileView === "list" ? (
        <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
          
          {/* Header */}
          <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex items-center justify-between">
            <h1 className="text-xl font-bold text-white tracking-wide">Tin nhắn HLV</h1>
            <MessageSquare className="w-5 h-5 text-zinc-400" />
          </div>

          <div className="flex-1 px-5 py-4 space-y-4 pb-28">
            {/* Search */}
            <div className="relative">
              <Search className="absolute left-4 top-3.5 w-4.5 h-4.5 text-zinc-500" />
              <input 
                type="text"
                placeholder="Tìm kiếm học viên..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#0d1424]/60 border border-zinc-850 rounded-2xl py-3 pl-11 pr-4 text-xs text-white"
              />
            </div>

            {/* List conversations */}
            <div className="space-y-3">
              {filteredChats.map((c) => (
                <div 
                  key={c.id}
                  onClick={() => handleSelectChat(c.id)}
                  className="bg-[#0d1424]/75 border border-zinc-800/80 rounded-3xl p-4 flex justify-between items-center active:scale-[0.99] transition-all"
                >
                  <div className="flex gap-3 items-center min-w-0">
                    <div className="relative shrink-0">
                      <img 
                        src={c.studentAvatar} 
                        alt={c.studentName} 
                        className="w-12 h-12 rounded-full object-cover border border-zinc-700"
                      />
                      {c.online && (
                        <span className="absolute bottom-0 right-0 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#070b13]" />
                      )}
                    </div>

                    <div className="min-w-0">
                      <h4 className="font-bold text-white text-sm truncate">{c.studentName}</h4>
                      <p className="text-xs text-zinc-450 truncate mt-0.5">{c.lastMessage}</p>
                    </div>
                  </div>

                  <div className="text-right shrink-0 pl-2">
                    <span className="text-[10px] text-zinc-500 font-bold block">{c.time}</span>
                    {c.unreadCount > 0 && (
                      <span className="inline-block bg-orange-600 text-white font-black text-[9px] px-1.5 py-0.5 rounded-full mt-1.5">
                        {c.unreadCount}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className="lg:hidden flex flex-col min-h-screen bg-[#070b13] -mx-6 -mt-6">
          
          {/* Header chat window */}
          <div className="px-6 pt-6 pb-4 bg-[#0a0f1d] border-b border-[#121c32] flex justify-between items-center z-30">
            <div className="flex gap-3 items-center">
              <button 
                onClick={() => setMobileView("list")}
                className="w-9 h-9 rounded-full bg-[#121c32] flex items-center justify-center border border-[#1a2438]"
              >
                <ChevronLeft className="w-5 h-5 text-zinc-300" />
              </button>

              <div className="flex gap-2.5 items-center">
                <img 
                  src={activeChat.studentAvatar} 
                  alt={activeChat.studentName} 
                  className="w-9 h-9 rounded-full object-cover border border-zinc-700"
                />
                <div>
                  <h3 className="font-bold text-white text-xs leading-none">{activeChat.studentName}</h3>
                  <span className="text-[9px] text-zinc-500 block mt-1">{activeChat.online ? "Trực tuyến" : "Ngoại tuyến"}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-2 items-center text-zinc-400">
              <Phone className="w-4 h-4" />
              <div className="w-[1px] h-5 bg-zinc-800 mx-1" />
              <span className="text-[9px] bg-emerald-500/10 text-emerald-400 px-2 py-0.5 rounded font-bold">
                {activeChat.exerciseGoal.split(" & ")[0]}
              </span>
            </div>
          </div>

          {/* Messages body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 pb-24">
            {activeChat.messages.map((msg) => {
              const isTrainer = msg.sender === "trainer";
              return (
                <div 
                  key={msg.id}
                  className={`flex ${isTrainer ? "justify-end" : "justify-start"} items-end gap-2`}
                >
                  {!isTrainer && (
                    <img 
                      src={activeChat.studentAvatar} 
                      alt={activeChat.studentName} 
                      className="w-7 h-7 rounded-full object-cover border border-zinc-850"
                    />
                  )}
                  
                  <div className="space-y-0.5 max-w-[75%]">
                    <div className={`p-3 rounded-2xl text-xs leading-relaxed ${
                      isTrainer 
                        ? "bg-orange-600 text-white rounded-br-none" 
                        : "bg-[#121c32] border border-[#1a2b4b]/60 text-zinc-200 rounded-bl-none"
                    }`}>
                      {msg.text}
                    </div>
                    <span className={`text-[8px] text-zinc-500 block ${isTrainer ? "text-right" : "text-left"}`}>
                      {msg.time}
                    </span>
                  </div>
                </div>
              );
            })}
            <div ref={messagesEndRef} />
          </div>

          {/* Mobile send chat input panel */}
          <form onSubmit={handleSendMessage} className="fixed bottom-0 left-0 right-0 h-16 bg-[#0a0f1d] border-t border-[#121c32] px-4 py-2 flex gap-2 items-center z-40">
            <input 
              type="text"
              placeholder="Nhập tin nhắn..."
              value={messageText}
              onChange={(e) => setMessageText(e.target.value)}
              className="flex-1 bg-[#070b13] border border-zinc-850 rounded-xl px-4 py-2.5 text-xs text-white focus:outline-none"
            />
            <button 
              type="submit"
              className="p-2.5 bg-orange-600 text-white rounded-xl shadow-lg shrink-0 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5 fill-white" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}

export default function TrainerMessagesPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#070b13] flex items-center justify-center text-zinc-400">Đang tải...</div>}>
      <ChatClient />
    </Suspense>
  );
}
