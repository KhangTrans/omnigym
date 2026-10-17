"use client";

import React, { useState, useEffect, useRef, Suspense, useCallback } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  Send,
  Paperclip,
  Search,
  Check,
  CheckCheck,
  User,
  Sparkles,
  X,
  Loader2,
  RefreshCw,
  ExternalLink,
} from "lucide-react";
import { chatService, ConversationItem, ChatMessageItem, ChatPartner } from "@/services/chat.service";
import { getChatSocket } from "@/lib/socket";
import { useAuth } from "@/app/AuthProvider";

function ChatContent() {
  const searchParams = useSearchParams();
  const coachParam = searchParams.get("coach");
  const { user } = useAuth();

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activePartnerId, setActivePartnerId] = useState<string>("");
  const [activePartner, setActivePartner] = useState<ChatPartner | null>(null);
  const [messages, setMessages] = useState<ChatMessageItem[]>([]);
  const [inputText, setInputText] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [isLoadingConversations, setIsLoadingConversations] = useState(true);
  const [isLoadingMessages, setIsLoadingMessages] = useState(false);
  const [isSending, setIsSending] = useState(false);
  const [isPartnerTyping, setIsPartnerTyping] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [filePreview, setFilePreview] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [previewModalImg, setPreviewModalImg] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // 1. Tải danh sách các cuộc trò chuyện của khách hàng
  const loadConversations = useCallback(async () => {
    try {
      setIsLoadingConversations(true);
      const list = await chatService.getConversations();
      setConversations(list);

      // Nếu chưa chọn ai thì ưu tiên chọn coachParam (nếu có) hoặc hội thoại đầu tiên
      setActivePartnerId((current) => {
        if (current) return current;
        if (coachParam) return coachParam;
        return list.length > 0 ? list[0].partnerId : "";
      });
    } catch (err) {
      console.error("Lỗi khi tải danh sách hội thoại:", err);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [coachParam]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // 2. Tải lịch sử tin nhắn khi activePartnerId thay đổi
  const loadMessages = useCallback(async (partnerId: string) => {
    if (!partnerId) return;
    try {
      setIsLoadingMessages(true);
      const data = await chatService.getMessages(partnerId);
      setActivePartner(data.partner);
      const uniqueMessages = (data.messages || []).filter(
        (m, index, self) => index === self.findIndex((t) => t.id === m.id)
      );
      setMessages(uniqueMessages);

      // Cập nhật lại số unreadCount trong danh sách hội thoại về 0
      setConversations((prev) =>
        prev.map((c) =>
          c.partnerId === partnerId ? { ...c, unreadCount: 0 } : c
        )
      );
    } catch (err) {
      console.error(`Lỗi khi tải tin nhắn với ${partnerId}:`, err);
    } finally {
      setIsLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (activePartnerId) {
      loadMessages(activePartnerId);
    }
  }, [activePartnerId, loadMessages]);

  // 3. Tự động cuộn xuống cuối khi có tin nhắn mới
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isPartnerTyping]);

  // 4. Kết nối WebSocket / Socket.IO 100% Real-time Event-Driven (Không cần polling định kỳ)
  useEffect(() => {
    const socket = getChatSocket();
    if (!socket || !activePartnerId) return;

    // Tham gia phòng chat của hội thoại hiện tại
    socket.emit("join_room", { partnerId: activePartnerId });

    // Khi socket kết nối lại sau khi mất mạng -> đồng bộ lại 1 lần duy nhất
    const handleConnect = () => {
      loadMessages(activePartnerId);
    };

    const handleNewMessage = (msg: ChatMessageItem) => {
      // Nếu tin nhắn thuộc cuộc trò chuyện hiện tại (bất kể ai là người gửi)
      const isRelated =
        msg.cusId === activePartnerId ||
        msg.trnId === activePartnerId ||
        (activePartner && (msg.cusId === activePartner.id || msg.trnId === activePartner.id));

      if (isRelated) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          const isMe = msg.senderType === "CUSTOMER";
          return [...prev, { ...msg, isMe }];
        });

        // Đánh dấu đã đọc
        socket.emit("mark_read", { partnerId: activePartnerId });
      }

      // Cập nhật danh sách hội thoại
      setConversations((prev) => {
        const pId = msg.senderType === "CUSTOMER" ? msg.trnId : msg.cusId;
        return prev.map((c) =>
          c.partnerId === msg.cusId || c.partnerId === msg.trnId
            ? {
                ...c,
                lastMessage: msg.content || "Đã gửi một tệp đính kèm",
                lastMessageTime: msg.sentAt,
                unreadCount:
                  c.partnerId === activePartnerId
                    ? 0
                    : c.unreadCount + (msg.senderType === "CUSTOMER" ? 0 : 1),
              }
            : c
        );
      });
    };

    const handleUserTyping = (data: { senderId: string; isTyping: boolean }) => {
      if (data.senderId === activePartnerId) {
        setIsPartnerTyping(data.isTyping);
      }
    };

    const handleMessagesRead = (data: { readerId: string }) => {
      if (data.readerId === activePartnerId) {
        setMessages((prev) =>
          prev.map((m) => (m.isMe ? { ...m, isRead: true } : m))
        );
      }
    };

    socket.on("connect", handleConnect);
    socket.on("new_message", handleNewMessage);
    socket.on("user_typing", handleUserTyping);
    socket.on("messages_read", handleMessagesRead);

    return () => {
      socket.emit("leave_room", { partnerId: activePartnerId });
      socket.off("connect", handleConnect);
      socket.off("new_message", handleNewMessage);
      socket.off("user_typing", handleUserTyping);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [activePartnerId, user?.id, loadMessages]);

  // Xử lý chọn tệp đính kèm
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Giới hạn 5MB
    if (file.size > 5 * 1024 * 1024) {
      alert("Dung lượng tệp vượt quá 5MB cho phép.");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onloadend = () => {
      setFilePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const removeSelectedFile = () => {
    setSelectedFile(null);
    setFilePreview(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  // Báo hiệu đang gõ tin nhắn (Typing event)
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputText(e.target.value);
    const socket = getChatSocket();
    if (!socket || !activePartnerId) return;

    socket.emit("typing", { partnerId: activePartnerId, isTyping: true });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit("typing", { partnerId: activePartnerId, isTyping: false });
    }, 2000);
  };

  // Gửi tin nhắn
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !filePreview) || isSending || !activePartnerId) {
      return;
    }

    try {
      setIsSending(true);
      let attachmentUrl: string | undefined = undefined;

      // 1. Tải ảnh/tệp lên Cloudinary nếu có
      if (filePreview) {
        setIsUploading(true);
        const uploadRes = await chatService.uploadAttachment(filePreview);
        attachmentUrl = uploadRes.secureUrl;
        setIsUploading(false);
      }

      // 2. Gửi tin nhắn qua API (tự động mã hóa AES-256 theo BR-058)
      const textToSend = inputText.trim();
      const newMsg = await chatService.sendMessage({
        partnerId: activePartnerId,
        content: textToSend,
        attachmentUrl,
      });

      // 3. Thêm tin nhắn vào stream (tránh duplicate nếu WebSocket new_message đã nhận trước)
      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, { ...newMsg, isMe: true }];
      });

      // 4. Phát sự kiện WebSocket
      const socket = getChatSocket();
      if (socket) {
        socket.emit("typing", { partnerId: activePartnerId, isTyping: false });
      }

      // 5. Reset input form
      setInputText("");
      removeSelectedFile();

      // Cập nhật cuộc hội thoại
      setConversations((prev) =>
        prev.map((c) =>
          c.partnerId === activePartnerId
            ? {
                ...c,
                lastMessage: textToSend || "Đã gửi một tệp đính kèm",
                lastMessageTime: new Date().toISOString(),
              }
            : c
        )
      );
    } catch (err: any) {
      console.error("Gửi tin nhắn thất bại:", err);
      alert(err.message || "Gửi tin nhắn thất bại. Vui lòng thử lại.");
    } finally {
      setIsSending(false);
      setIsUploading(false);
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.partnerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUnread = conversations.reduce(
    (acc, c) => acc + (c.unreadCount || 0),
    0
  );

  // Đồng bộ tổng số tin nhắn chưa đọc ra toàn hệ thống (Sidebar navigation badge)
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("chat:unread_updated", { detail: totalUnread }));
  }, [totalUnread]);

  return (
    <div className="max-w-6xl mx-auto h-[calc(100vh-120px)] min-h-[580px] border border-zinc-800/80 bg-[#0f172a] rounded-3xl overflow-hidden shadow-2xl flex text-zinc-100">
      {/* Cột danh sách Hội thoại (Sidebar) */}
      <div className="w-80 md:w-96 border-r border-zinc-800 bg-[#0b1120] flex flex-col shrink-0">
        {/* Header danh sách */}
        <div className="p-4 border-b border-zinc-800 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-xl bg-emerald-500/10 text-emerald-400">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-black tracking-wider text-white">
                  TRÒ CHUYỆN PT
                </h2>
                {totalUnread > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-md shadow-red-500/30">
                    {totalUnread > 5 ? "5+" : totalUnread}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={loadConversations}
            title="Làm mới danh sách"
            className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-zinc-800/60 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Ô tìm kiếm đối tác */}
        <div className="p-3 border-b border-zinc-800/60">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Tìm theo tên Huấn luyện viên..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#172033] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Danh sách các cuộc trò chuyện */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isLoadingConversations ? (
            <div className="flex flex-col items-center justify-center h-40 gap-2 text-zinc-400 text-xs">
              <Loader2 className="w-5 h-5 animate-spin text-emerald-400" />
              <span>Đang tải danh sách huấn luyện viên...</span>
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="text-center py-10 px-4 text-zinc-500 text-xs">
              Chưa có cuộc trò chuyện nào. Hãy chọn một Huấn luyện viên để bắt đầu!
            </div>
          ) : (
            filteredConversations.map((c) => {
              const isActive = c.partnerId === activePartnerId;
              const initials = c.partnerName
                .split(" ")
                .filter(Boolean)
                .slice(-2)
                .map((n) => n[0])
                .join("")
                .toUpperCase() || "PT";

              return (
                <button
                  key={c.partnerId}
                  onClick={() => setActivePartnerId(c.partnerId)}
                  className={`w-full flex items-center gap-3 p-3 rounded-2xl transition-all text-left ${
                    isActive
                      ? "bg-emerald-500/15 border border-emerald-500/30 shadow-md"
                      : "hover:bg-zinc-800/40 border border-transparent"
                  }`}
                >
                  <div className="relative shrink-0">
                    {c.partnerAvatar ? (
                      <img
                        src={c.partnerAvatar}
                        alt={c.partnerName}
                        className="w-11 h-11 rounded-full object-cover border border-zinc-700"
                      />
                    ) : (
                      <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-800 flex items-center justify-center text-white text-xs font-black shadow-inner">
                        {initials}
                      </div>
                    )}
                    <span className="absolute bottom-0 right-0 w-3 h-3 border-2 border-[#0b1120] rounded-full bg-emerald-500" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <h3
                        className={`text-xs truncate ${
                          c.unreadCount > 0
                            ? "font-extrabold text-white"
                            : "font-bold text-zinc-200"
                        }`}
                      >
                        {c.partnerName}
                      </h3>
                      {c.lastMessageTime && (
                        <span
                          className={`text-[9px] font-medium ${
                            c.unreadCount > 0
                              ? "text-red-400 font-bold"
                              : "text-zinc-500"
                          }`}
                        >
                          {new Date(c.lastMessageTime).toLocaleTimeString("vi-VN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                    {c.specialization && (
                      <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider truncate mt-0.5">
                        {c.specialization}
                      </p>
                    )}
                    <p
                      className={`text-[11px] truncate mt-1 ${
                        c.unreadCount > 0
                          ? "text-zinc-100 font-semibold"
                          : "text-zinc-400"
                      }`}
                    >
                      {c.lastMessage || "Nhấn để bắt đầu cuộc trò chuyện..."}
                    </p>
                  </div>

                  {c.unreadCount > 0 && (
                    <span
                      title={`${c.unreadCount} tin nhắn chưa đọc`}
                      className="min-w-[20px] h-5 px-1.5 bg-red-500 text-white font-bold text-[10px] rounded-full flex items-center justify-center shrink-0 shadow-md shadow-red-500/40 animate-pulse"
                    >
                      {c.unreadCount > 5 ? "5+" : c.unreadCount}
                    </span>
                  )}
                </button>
              );
            })
          )}
        </div>
      </div>

      {/* Cột Chi tiết cuộc trò chuyện (Chat Main Screen) */}
      <div className="flex-1 flex flex-col bg-[#0d1527] relative">
        {activePartner ? (
          <>
            {/* Header phòng chat */}
            <div className="p-3.5 px-4 md:px-5 border-b border-zinc-800 bg-[#0f172a] flex items-center justify-between shadow-sm">
              <Link
                href={`/huan-luyen-vien/${activePartner.id}`}
                className="flex items-center gap-3 group select-none hover:opacity-95 transition-all p-1 -m-1 rounded-xl hover:bg-zinc-800/40"
                title="Bấm để xem trang thông tin Huấn luyện viên"
              >
                <div className="relative">
                  {activePartner.avatar ? (
                    <img
                      src={activePartner.avatar}
                      alt={activePartner.name}
                      className="w-10 h-10 rounded-full object-cover border border-emerald-500/40 group-hover:border-emerald-400 group-hover:scale-105 transition-all shadow-md"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-800 flex items-center justify-center text-white text-xs font-black group-hover:scale-105 transition-all shadow-md">
                      {activePartner.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-[#0f172a] rounded-full bg-emerald-500" />
                </div>
                <div>
                  <h3 className="text-xs font-extrabold text-white flex items-center gap-1.5 group-hover:text-emerald-400 transition-colors">
                    {activePartner.name}
                    <span className="text-[9px] bg-emerald-500/20 text-emerald-400 font-bold px-1.5 py-0.5 rounded border border-emerald-500/30">
                      PT CHÍNH
                    </span>
                    <ExternalLink className="w-3 h-3 text-zinc-500 group-hover:text-emerald-400 transition-colors ml-0.5" />
                  </h3>
                  <p className="text-[10px] text-emerald-400/90 font-medium flex items-center gap-1 mt-0.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    Đang trực tuyến • Sẵn sàng hỗ trợ
                  </p>
                </div>
              </Link>

              {/* Nút xem trang thông tin HLV */}
              <Link
                href={`/huan-luyen-vien/${activePartner.id}`}
                className="px-3 py-1.5 bg-zinc-900/80 hover:bg-zinc-800 text-zinc-300 hover:text-white rounded-xl border border-zinc-800 hover:border-emerald-500/40 transition-all flex items-center gap-1.5 text-xs font-bold shadow-sm"
                title="Xem trang thông tin Huấn luyện viên"
              >
                <User className="w-3.5 h-3.5 text-emerald-400" />
                <span className="hidden sm:inline text-[11px]">Xem thông tin PT</span>
              </Link>
            </div>

            {/* Dòng thời gian tin nhắn (Message Stream) */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {isLoadingMessages ? (
                <div className="flex flex-col items-center justify-center h-48 gap-2 text-zinc-400 text-xs">
                  <Loader2 className="w-6 h-6 animate-spin text-emerald-400" />
                  <span>Đang tải tin nhắn...</span>
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center text-zinc-400 space-y-2">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-400 mb-2">
                    <Sparkles className="w-6 h-6" />
                  </div>
                  <h4 className="text-sm font-bold text-white">
                    Bắt đầu trao đổi cùng {activePartner.name}
                  </h4>
                  <p className="text-xs max-w-sm text-zinc-500 leading-relaxed">
                    Bạn có thể gửi câu hỏi về lịch tập, thực đơn dinh dưỡng hoặc ảnh chụp thể chất để PT tư vấn kỹ càng hơn.
                  </p>
                </div>
              ) : (
                messages.map((msg, index) => {
                  const isMe = msg.isMe;
                  return (
                    <div
                      key={`${msg.id || "msg"}-${index}`}
                      className={`flex gap-2.5 max-w-[80%] ${
                        isMe ? "ml-auto flex-row-reverse" : "mr-auto"
                      }`}
                    >
                      {!isMe && (
                        <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-800 flex items-center justify-center text-white text-[10px] font-black shrink-0 shadow-sm">
                          {activePartner.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      <div className="space-y-1">
                        <div
                          className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                            isMe
                              ? "bg-emerald-500 text-zinc-950 font-semibold rounded-tr-none shadow-md shadow-emerald-500/10"
                              : "bg-[#1e293b] text-zinc-100 border border-zinc-700/60 rounded-tl-none"
                          }`}
                        >
                          {/* Hiển thị hình ảnh đính kèm nếu có */}
                          {msg.attachmentUrl && (
                            <div className="mb-2">
                              <img
                                src={msg.attachmentUrl}
                                alt="Ảnh đính kèm"
                                onClick={() => setPreviewModalImg(msg.attachmentUrl)}
                                className="max-h-60 rounded-xl object-cover cursor-pointer hover:opacity-90 transition-opacity border border-zinc-700/50"
                              />
                            </div>
                          )}
                          {msg.content && <p className="whitespace-pre-wrap">{msg.content}</p>}
                        </div>

                        <div
                          className={`text-[9px] text-zinc-400 font-bold flex items-center gap-1.5 ${
                            isMe ? "justify-end" : "justify-start"
                          }`}
                        >
                          <span>
                            {new Date(msg.sentAt).toLocaleTimeString("vi-VN", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {isMe && (
                            <span title={msg.isRead ? "Đã xem" : "Đã chuyển"}>
                              {msg.isRead ? (
                                <CheckCheck className="w-3.5 h-3.5 text-emerald-400" />
                              ) : (
                                <Check className="w-3.5 h-3.5 text-zinc-500" />
                              )}
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })
              )}

              {/* Chỉ báo đối phương đang soạn tin nhắn */}
              {isPartnerTyping && (
                <div className="flex gap-2.5 max-w-[75%] mr-auto items-center">
                  <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-800 flex items-center justify-center text-white text-[10px] font-black shrink-0">
                    {activePartner.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="bg-[#1e293b] border border-zinc-750 px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5 shadow-sm">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "150ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-bounce" style={{ animationDelay: "300ms" }} />
                    <span className="text-[10px] text-zinc-400 ml-1 font-medium">
                      {activePartner.name} đang soạn tin...
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Khung xem trước tệp/ảnh trước khi gửi */}
            {filePreview && (
              <div className="px-4 py-2 border-t border-zinc-800 bg-[#0f172a] flex items-center gap-3">
                <div className="relative">
                  <img
                    src={filePreview}
                    alt="Preview"
                    className="w-14 h-14 rounded-xl object-cover border border-emerald-500/40"
                  />
                  <button
                    onClick={removeSelectedFile}
                    className="absolute -top-1.5 -right-1.5 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-xs text-zinc-300">
                  <p className="font-semibold truncate max-w-xs">{selectedFile?.name}</p>
                  <p className="text-[10px] text-zinc-500">
                    {selectedFile && (selectedFile.size / 1024).toFixed(1)} KB • Sẵn sàng gửi
                  </p>
                </div>
              </div>
            )}

            {/* Thanh nhập liệu tin nhắn (Input Bar) */}
            <form
              onSubmit={handleSendMessage}
              className="p-3 border-t border-zinc-800 bg-[#0b1120] flex items-center gap-2"
            >
              <input
                type="file"
                ref={fileInputRef}
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="hidden"
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Đính kèm hình ảnh (tối đa 5MB)"
                className="p-2.5 text-zinc-400 hover:text-emerald-400 rounded-xl hover:bg-zinc-800/60 transition-colors"
              >
                <Paperclip className="w-4 h-4" />
              </button>

              <input
                type="text"
                placeholder={`Nhập tin nhắn gửi đến ${activePartner.name}...`}
                value={inputText}
                onChange={handleInputChange}
                className="flex-1 px-4 py-2.5 bg-[#172033] border border-zinc-800 focus:border-emerald-500/60 rounded-2xl text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
              />

              <button
                type="submit"
                disabled={(!inputText.trim() && !filePreview) || isSending}
                className="p-2.5 bg-emerald-500 hover:bg-emerald-400 disabled:bg-zinc-800 text-zinc-950 disabled:text-zinc-500 rounded-2xl font-bold transition-all shadow-md cursor-pointer flex items-center gap-1.5"
              >
                {isSending ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4 shrink-0" />
                )}
              </button>
            </form>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8 text-center">
            <User className="w-12 h-12 text-zinc-600 mb-3" />
            <h3 className="text-sm font-bold text-zinc-300">Chưa chọn cuộc trò chuyện</h3>
            <p className="text-xs text-zinc-500 mt-1 max-w-sm">
              Vui lòng chọn một Huấn luyện viên ở danh sách bên trái để bắt đầu trao đổi lịch tập và thực đơn.
            </p>
          </div>
        )}
      </div>

      {/* Modal xem trước ảnh toàn màn hình */}
      {previewModalImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewModalImg(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <img
              src={previewModalImg}
              alt="Phóng to ảnh"
              className="rounded-2xl max-h-[85vh] object-contain border border-zinc-800 shadow-2xl"
            />
            <button
              onClick={() => setPreviewModalImg(null)}
              className="absolute top-3 right-3 p-2 bg-zinc-900/80 hover:bg-zinc-800 text-white rounded-full transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}

    </div>
  );
}

export default function CustomerChatPage() {
  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center min-h-[500px] text-zinc-400 text-xs">
          <Loader2 className="w-5 h-5 animate-spin mr-2 text-emerald-400" />
          Đang khởi tạo cổng chat nội bộ...
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
