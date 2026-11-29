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
  X,
  Loader2,
  RefreshCw,
  ExternalLink,
  ArrowLeft,
  Lock,
} from "lucide-react";
import { chatService, ConversationItem, ChatMessageItem, ChatPartner } from "@/services/chat.service";
import { getChatSocket, getNotificationSocket } from "@/lib/socket";
import { updateGlobalUnreadChatCount } from "@/hooks/useUnreadChatCount";
import { useAuth } from "@/app/AuthProvider";
import { GymLoader } from "@/components/ui/gym-loader";

function ChatContent() {
  const searchParams = useSearchParams();
  const coachParam = searchParams.get("coach");
  const { user } = useAuth();

  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activePartnerId, setActivePartnerId] = useState<string>("");
  const [activePartner, setActivePartner] = useState<ChatPartner | null>(null);
  const activePartnerIdRef = useRef<string>("");
  const activePartnerRef = useRef<ChatPartner | null>(null);

  useEffect(() => {
    activePartnerIdRef.current = activePartnerId;
    if (typeof window !== "undefined") {
      (window as any).__omnigym_active_partner_id = activePartnerId || null;
    }
    return () => {
      if (typeof window !== "undefined") {
        (window as any).__omnigym_active_partner_id = null;
      }
    };
  }, [activePartnerId]);

  useEffect(() => {
    activePartnerRef.current = activePartner;
  }, [activePartner]);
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
  const [canChat, setCanChat] = useState<boolean>(true);
  const [isReadOnly, setIsReadOnly] = useState<boolean>(false);
  const [packageInfo, setPackageInfo] = useState<{
    id?: string;
    endDate?: string | null;
    remainingSessions?: number;
    status?: string | null;
    reason?: 'ACTIVE' | 'EXPIRED' | 'NO_PACKAGE' | 'NO_REMAINING_SESSIONS';
  } | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);
  const messagesContainerRef = useRef<HTMLDivElement | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);
  const processedMsgIdsRef = useRef<Set<string>>(new Set());

  // 1. Load customer conversations
  const loadConversations = useCallback(async () => {
    try {
      setIsLoadingConversations(true);
      const list = await chatService.getConversations();
      setConversations(list);

      setActivePartnerId((current) => {
        if (current) return current;
        if (coachParam) return coachParam;
        if (typeof window !== "undefined" && window.innerWidth >= 640) {
          return list.length > 0 ? list[0].partnerId : "";
        }
        return "";
      });
    } catch (err) {
      console.error("Failed to load conversation list:", err);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [coachParam]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // 2. Load messages when activePartnerId changes
  const loadMessages = useCallback(async (partnerId: string, options?: { silent?: boolean }) => {
    if (!partnerId) return;
    const silent = options?.silent ?? false;
    try {
      if (!silent) {
        setIsLoadingMessages(true);
      }
      const data = await chatService.getMessages(partnerId);
      setActivePartner(data.partner);
      setCanChat(data.canChat ?? true);
      setIsReadOnly(data.isReadOnly ?? false);
      setPackageInfo(data.packageInfo ?? null);
      const uniqueMessages = (data.messages || []).filter(
        (m, index, self) => index === self.findIndex((t) => t.id === m.id)
      );
      setMessages(uniqueMessages);

      setConversations((prev) => {
        const next = prev.map((c) =>
          c.partnerId === partnerId ? { ...c, unreadCount: 0 } : c
        );
        const total = next.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
        updateGlobalUnreadChatCount(total);
        return next;
      });
      chatService.markAsRead(partnerId).catch(() => {});
    } catch (err) {
      console.error(`Failed to load messages with ${partnerId}:`, err);
    } finally {
      if (!silent) {
        setIsLoadingMessages(false);
      }
    }
  }, []);

  useEffect(() => {
    if (activePartnerId) {
      loadMessages(activePartnerId);
    }
  }, [activePartnerId, loadMessages]);

  // 3. Auto-sync on window focus
  useEffect(() => {
    const handleFocusAutoReload = () => {
      if (activePartnerIdRef.current) {
        loadMessages(activePartnerIdRef.current, { silent: true });
      }
    };
    window.addEventListener("focus", handleFocusAutoReload);
    return () => window.removeEventListener("focus", handleFocusAutoReload);
  }, [loadMessages]);

  // Scroll to bottom inside messages container
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isPartnerTyping]);

  // 4. WebSocket setup (Luôn đồng bộ thời gian thực mượt mà)
  useEffect(() => {
    const socket = getChatSocket();
    if (!socket || !activePartnerId) return;

    // Tham gia phòng chat 1-1
    socket.emit("join_room", { partnerId: activePartnerId });

    const handleConnect = () => {
      socket.emit("join_room", { partnerId: activePartnerIdRef.current });
      if (activePartnerIdRef.current) {
        loadMessages(activePartnerIdRef.current, { silent: true });
      }
    };

    const handleNewMessage = (msg: ChatMessageItem) => {
      const currentPartnerId = activePartnerIdRef.current;
      const isRelated =
        msg.trnId === currentPartnerId ||
        msg.cusId === currentPartnerId ||
        (activePartnerRef.current &&
          (msg.trnId === activePartnerRef.current.id || msg.cusId === activePartnerRef.current.id));

      if (isRelated) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) {
            return prev;
          }
          const isMe = msg.senderType === "CUSTOMER";
          return [...prev, { ...msg, isMe }];
        });

        if (msg.senderType === "TRAINER") {
          socket.emit("mark_read", { partnerId: currentPartnerId });
          chatService.markAsRead(currentPartnerId).catch(() => {});
        }
      }

      const isDuplicate = processedMsgIdsRef.current.has(msg.id);
      processedMsgIdsRef.current.add(msg.id);

      setConversations((prev) => {
        const next = prev.map((c) =>
          c.partnerId === msg.trnId || c.partnerId === msg.cusId
            ? {
                ...c,
                lastMessage: msg.content || "Sent an attachment",
                lastMessageTime: msg.sentAt,
                unreadCount:
                  c.partnerId === currentPartnerId
                    ? 0
                    : !isDuplicate && msg.senderType === "TRAINER"
                    ? c.unreadCount + 1
                    : c.unreadCount,
              }
            : c
        );
        const total = next.reduce((acc, c) => acc + (c.unreadCount || 0), 0);
        updateGlobalUnreadChatCount(total);
        return next;
      });
    };

    const handlePartnerTyping = (data: { partnerId: string; isTyping: boolean }) => {
      if (data.partnerId === activePartnerId) {
        setIsPartnerTyping(data.isTyping);
      }
    };

    const handleMessagesRead = (data: { readerId: string; partnerId: string }) => {
      if (
        data.partnerId === activePartnerId ||
        data.readerId === activePartnerId
      ) {
        setMessages((prev) => prev.map((m) => ({ ...m, isRead: true })));
      }
    };

    socket.on("connect", handleConnect);
    socket.on("new_message", handleNewMessage);
    socket.on("user_typing", handlePartnerTyping);
    socket.on("messages_read", handleMessagesRead);

    return () => {
      socket.emit("leave_room", { partnerId: activePartnerId });
      socket.off("connect", handleConnect);
      socket.off("new_message", handleNewMessage);
      socket.off("user_typing", handlePartnerTyping);
      socket.off("messages_read", handleMessagesRead);
    };
  }, [activePartnerId, loadMessages]);

  // Handle file select
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds 5MB limit.");
      return;
    }

    setSelectedFile(file);
    const reader = new FileReader();
    reader.onload = () => {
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

  // Typing event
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

  // Send message
  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !selectedFile) || !activePartnerId || isSending) return;

    const textToSend = inputText.trim();
    const fileToSend = selectedFile;

    setInputText("");
    removeSelectedFile();
    setIsSending(true);

    try {
      let attachmentUrl = "";
      if (fileToSend) {
        setIsUploading(true);
        const uploadRes = await chatService.uploadAttachment(fileToSend);
        attachmentUrl = uploadRes.url;
        setIsUploading(false);
      }

      const sentMsg = await chatService.sendMessage({
        receiverId: activePartnerId,
        content: textToSend,
        attachmentUrl: attachmentUrl || undefined,
      });

      setMessages((prev) => {
        if (prev.some((m) => m.id === sentMsg.id)) {
          return prev;
        }
        return [...prev, { ...sentMsg, isMe: true }];
      });

      const socket = getChatSocket();
      if (socket) {
        socket.emit("typing", { partnerId: activePartnerId, isTyping: false });
      }

      setConversations((prev) =>
        prev.map((c) =>
          c.partnerId === activePartnerId
            ? {
                ...c,
                lastMessage: textToSend || "Sent an attachment",
                lastMessageTime: sentMsg.sentAt,
              }
            : c
        )
      );
    } catch (err: any) {
      console.error("Failed to send message:", err);
      alert(err.message || "Failed to send message. Please try again.");
    } finally {
      setIsSending(false);
      setIsUploading(false);
    }
  };

  const filteredConversations = conversations.filter((c) =>
    c.partnerName.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const totalUnread = conversations.reduce((acc, cur) => acc + (cur.unreadCount || 0), 0);

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("chat_unread_count_updated", { detail: { count: totalUnread } }));
  }, [totalUnread]);

  return (
    <div className="flex h-[calc(100dvh-9.5rem)] lg:h-[calc(100dvh-6.5rem)] w-full max-w-7xl mx-auto border border-white/[0.08] rounded-2xl overflow-hidden bg-[#111622] shadow-2xl">
      {/* Sidebar */}
      <div
        className={`w-full sm:w-80 md:w-88 lg:w-96 border-r border-white/[0.08] bg-[#111622] flex flex-col shrink-0 h-full min-h-0 ${
          activePartnerId ? "hidden sm:flex" : "flex"
        }`}
      >
        {/* Header */}
        <div className="p-4 border-b border-white/[0.08] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm font-semibold tracking-wide text-white">
                  Trainer Messages
                </h2>
                {totalUnread > 0 && (
                  <span className="min-w-[20px] h-5 px-1.5 bg-rose-500 text-white text-[10px] font-medium rounded-full flex items-center justify-center tabular-nums">
                    {totalUnread > 5 ? "5+" : totalUnread}
                  </span>
                )}
              </div>
            </div>
          </div>
          <button
            onClick={loadConversations}
            title="Refresh list"
            className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Search */}
        <div className="p-3 border-b border-white/[0.06]">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
            <input
              type="text"
              placeholder="Search by trainer name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none transition-colors"
            />
          </div>
        </div>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto p-2 space-y-1">
          {isLoadingConversations ? (
            <div className="flex flex-col items-center justify-center h-40 text-zinc-400">
              <GymLoader size="md" label="Loading trainers..." />
            </div>
          ) : filteredConversations.length === 0 ? (
            <div className="text-center py-10 px-4 text-zinc-500 text-xs">
              No conversations yet. Choose a trainer to get started!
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
                  className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left cursor-pointer ${
                    isActive
                      ? "bg-white/[0.07] border border-white/[0.12]"
                      : "hover:bg-white/[0.03] border border-transparent"
                  }`}
                >
                  <div className="relative shrink-0">
                    {c.partnerAvatar ? (
                      <img
                        src={c.partnerAvatar}
                        alt={c.partnerName}
                        className="w-10 h-10 rounded-full object-cover border border-white/[0.08]"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#090d14] border border-white/[0.08] flex items-center justify-center text-zinc-300 text-xs font-semibold">
                        {initials}
                      </div>
                    )}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-[#111622] rounded-full bg-emerald-500" />
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-baseline">
                      <h3
                        className={`text-xs truncate ${
                          c.unreadCount > 0
                            ? "font-semibold text-white"
                            : "font-medium text-zinc-300"
                        }`}
                      >
                        {c.partnerName}
                      </h3>
                      {c.lastMessageTime && (
                        <span
                          className={`text-[10px] font-medium tabular-nums ${
                            c.unreadCount > 0
                              ? "text-rose-400 font-semibold"
                              : "text-zinc-500"
                          }`}
                        >
                          {new Date(c.lastMessageTime).toLocaleTimeString("en-US", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>
                    {c.specialization && (
                      <p className="text-[10px] text-emerald-400 font-medium truncate mt-0.5">
                        {c.specialization}
                      </p>
                    )}
                    <p
                      className={`text-xs truncate mt-0.5 ${
                        c.unreadCount > 0
                          ? "text-zinc-100 font-medium"
                          : "text-zinc-400"
                      }`}
                    >
                      {c.lastMessage || "Click to start conversation..."}
                    </p>
                    {c.isReadOnly && (
                      <span className="inline-flex items-center gap-1 text-[9px] px-1.5 py-0.5 rounded bg-amber-500/10 text-amber-400 border border-amber-500/20 font-medium mt-1">
                        <Lock className="w-2.5 h-2.5" />
                        Read-only
                      </span>
                    )}
                  </div>

                  {c.unreadCount > 0 && (
                    <span
                      title={`${c.unreadCount} unread messages`}
                      className="min-w-[18px] h-4.5 px-1.5 bg-rose-500 text-white font-medium text-[10px] rounded-full flex items-center justify-center shrink-0 tabular-nums"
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

      {/* Chat Detail Screen */}
      <div
        className={`flex-1 flex flex-col bg-[#090d14] min-w-0 h-full min-h-0 ${
          !activePartnerId ? "hidden sm:flex" : "flex"
        }`}
      >
        {activePartner ? (
          <>
            {/* Chat Room Header */}
            <div className="py-3 px-3 md:px-5 border-b border-white/[0.08] bg-[#111622] flex items-center justify-between gap-3 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0 flex-1">
                <button
                  type="button"
                  onClick={() => setActivePartnerId("")}
                  className="sm:hidden p-1.5 -ml-1 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0 active:scale-[0.98]"
                  title="Back to trainers list"
                >
                  <ArrowLeft className="w-4 h-4" />
                </button>

                <Link
                  href={`/trainers/${activePartner.id}`}
                  className="flex items-center gap-3 group select-none hover:opacity-95 transition-all p-1 -m-1 rounded-lg min-w-0 flex-1"
                  title="Click to view trainer profile"
                >
                  <div className="relative shrink-0">
                    {activePartner.avatar ? (
                      <img
                        src={activePartner.avatar}
                        alt={activePartner.name}
                        className="w-10 h-10 rounded-full object-cover border border-white/[0.1] group-hover:scale-105 transition-all"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-[#090d14] border border-white/[0.08] flex items-center justify-center text-zinc-300 text-xs font-semibold group-hover:scale-105 transition-all">
                        {activePartner.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-[#111622] rounded-full bg-emerald-500" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 min-w-0 flex-wrap">
                      <h3 className="text-xs sm:text-sm font-semibold text-white truncate group-hover:text-emerald-400 transition-colors">
                        {activePartner.name}
                      </h3>
                      <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-medium px-1.5 py-0.5 rounded-full border border-emerald-500/20 whitespace-nowrap shrink-0">
                        Personal Trainer
                      </span>
                      {isReadOnly && (
                        <span className="text-[9px] bg-amber-500/15 text-amber-300 font-medium px-2 py-0.5 rounded-full border border-amber-500/30 inline-flex items-center gap-1 whitespace-nowrap shrink-0">
                          <Lock className="w-2.5 h-2.5 shrink-0" />
                          Read-Only
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-zinc-400 font-medium flex items-center gap-1 mt-0.5 truncate">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse shrink-0" />
                      Online • Ready to assist
                    </p>
                  </div>
                </Link>
              </div>

              {/* View Trainer Profile Link */}
              <Link
                href={`/trainers/${activePartner.id}`}
                className="px-2.5 sm:px-3 py-1.5 bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 hover:text-white rounded-lg border border-white/[0.08] transition-all flex items-center gap-1.5 text-xs font-medium shrink-0 whitespace-nowrap active:scale-[0.98]"
                title="View Trainer Profile"
              >
                <User className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span className="hidden lg:inline text-[11px]">View Trainer Profile</span>
                <span className="hidden sm:inline lg:hidden text-[11px]">Profile</span>
              </Link>
            </div>

            {/* Message Stream */}
            <div
              ref={messagesContainerRef}
              className="flex-1 overflow-y-auto min-h-0 p-4 space-y-4"
            >
              {isLoadingMessages ? (
                <div className="flex flex-col items-center justify-center h-48 text-zinc-400">
                  <GymLoader size="md" label="Loading messages..." />
                </div>
              ) : messages.length === 0 ? (
                <div className="flex flex-col items-center justify-center h-64 text-center text-zinc-400 space-y-2">
                  <div className="w-12 h-12 rounded-xl bg-white/[0.04] border border-white/[0.08] flex items-center justify-center text-emerald-400 mb-2">
                  </div>
                  <h4 className="text-sm font-semibold text-white">
                    Start a conversation with {activePartner.name}
                  </h4>
                  <p className="text-xs max-w-sm text-zinc-400 leading-relaxed">
                    You can ask questions about your workout schedule, meal plans, or share progress photos for coaching feedback.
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
                        <div className="w-7 h-7 rounded-full bg-[#111622] border border-white/[0.08] flex items-center justify-center text-zinc-300 text-[10px] font-semibold shrink-0">
                          {activePartner.name.slice(0, 2).toUpperCase()}
                        </div>
                      )}

                      <div className="space-y-1">
                        <div
                          className={`px-4 py-2.5 rounded-xl text-xs leading-relaxed ${
                            isMe
                              ? "bg-zinc-100 text-zinc-950 font-medium rounded-tr-none shadow-xs"
                              : "bg-[#111622] text-zinc-100 border border-white/[0.08] rounded-tl-none"
                          }`}
                        >
                          {msg.attachmentUrl && (
                            <div className="mb-2">
                              <img
                                src={msg.attachmentUrl}
                                alt="Attachment"
                                onClick={() => setPreviewModalImg(msg.attachmentUrl)}
                                className="max-h-60 rounded-lg object-cover cursor-pointer hover:opacity-90 transition-opacity border border-white/[0.1]"
                              />
                            </div>
                          )}
                          {msg.content && <p className="whitespace-pre-wrap">{msg.content}</p>}
                        </div>

                        <div
                          className={`text-[10px] text-zinc-500 font-medium tabular-nums flex items-center gap-1.5 ${
                            isMe ? "justify-end" : "justify-start"
                          }`}
                        >
                          <span>
                            {new Date(msg.sentAt).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                          {isMe && (
                            <span title={msg.isRead ? "Seen" : "Delivered"}>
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

              {/* Typing indicator */}
              {isPartnerTyping && (
                <div className="flex gap-2.5 max-w-[75%] mr-auto items-center">
                  <div className="w-7 h-7 rounded-full bg-[#111622] border border-white/[0.08] flex items-center justify-center text-zinc-300 text-[10px] font-semibold shrink-0">
                    {activePartner.name.slice(0, 2).toUpperCase()}
                  </div>
                  <div className="bg-[#111622] border border-white/[0.08] px-4 py-2.5 rounded-xl rounded-tl-none flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" style={{ animationDelay: "0ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" style={{ animationDelay: "200ms" }} />
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" style={{ animationDelay: "400ms" }} />
                    <span className="text-[10px] text-zinc-400 ml-1 font-medium">
                      {activePartner.name} is typing...
                    </span>
                  </div>
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Preview modal file */}
            {filePreview && (
              <div className="px-4 py-2 border-t border-white/[0.08] bg-[#111622] flex items-center gap-3">
                <div className="relative">
                  <img
                    src={filePreview}
                    alt="Preview"
                    className="w-14 h-14 rounded-lg object-cover border border-white/[0.1]"
                  />
                  <button
                    onClick={removeSelectedFile}
                    className="absolute -top-1.5 -right-1.5 p-1 bg-red-500 text-white rounded-full hover:bg-red-600 transition-colors cursor-pointer"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
                <div className="text-xs text-zinc-300">
                  <p className="font-medium truncate max-w-xs">{selectedFile?.name}</p>
                  <p className="text-[10px] text-zinc-500 tabular-nums">
                    {selectedFile && (selectedFile.size / 1024).toFixed(1)} KB • Ready to send
                  </p>
                </div>
              </div>
            )}

            {/* Input Bar or Read-Only Banner (BR-114, BR-115) */}
            {isReadOnly ? (
              <div className="p-4 border-t border-white/[0.08] bg-[#111622]/95 backdrop-blur-xs flex flex-col sm:flex-row items-center justify-between gap-3 text-xs shrink-0 z-10">
                <div className="flex items-center gap-3 text-zinc-300">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-200">
                      {packageInfo?.reason === "NO_PACKAGE"
                        ? "Active Personal Training Package Required"
                        : packageInfo?.reason === "NO_REMAINING_SESSIONS"
                        ? "Package Sessions Exhausted (Read-Only Mode)"
                        : "Package Expired (Read-Only Mode)"}
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                      {packageInfo?.reason === "NO_PACKAGE"
                        ? "Members can only send messages when holding an active Personal Training package with this trainer."
                        : "Conversation transitioned to Read-Only mode to preserve history. Please renew your package to continue messaging."}
                    </p>
                  </div>
                </div>
                <Link
                  href={activePartner?.id ? `/trainers/${activePartner.id}` : "/memberships"}
                  className="shrink-0 px-4 py-2 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 font-bold rounded-lg text-xs transition-all flex items-center gap-1.5 shadow-sm active:scale-[0.98]"
                >
                  <span>{packageInfo?.reason === "NO_PACKAGE" ? "Book PT Package" : "Renew Package"}</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </Link>
              </div>
            ) : (
              <form
                onSubmit={handleSendMessage}
                className="p-3 border-t border-white/[0.08] bg-[#111622] flex items-center gap-2 shrink-0 z-10"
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
                  title="Attach image (max 5MB)"
                  className="p-2 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer"
                >
                  <Paperclip className="w-4 h-4" />
                </button>

                <input
                  type="text"
                  placeholder={`Type a message to ${activePartner.name}...`}
                  value={inputText}
                  onChange={handleInputChange}
                  className="flex-1 px-3.5 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
                />

                <button
                  type="submit"
                  disabled={(!inputText.trim() && !filePreview) || isSending}
                  className="p-2.5 bg-zinc-100 hover:bg-white disabled:opacity-40 text-zinc-950 rounded-lg font-medium transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  {isSending ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Send className="w-4 h-4 shrink-0" />
                  )}
                </button>
              </form>
            )}
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8 text-center">
            <User className="w-12 h-12 text-zinc-600 mb-3" />
            <h3 className="text-sm font-semibold text-zinc-300">No conversation selected</h3>
            <p className="text-xs text-zinc-400 mt-1 max-w-sm">
              Please select a trainer from the list on the left to discuss your schedule and nutrition plans.
            </p>
          </div>
        )}
      </div>

      {/* Enlarged image preview modal */}
      {previewModalImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setPreviewModalImg(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <img
              src={previewModalImg}
              alt="Enlarged preview"
              className="rounded-xl max-h-[85vh] object-contain border border-white/[0.1] shadow-2xl"
            />
            <button
              onClick={() => setPreviewModalImg(null)}
              className="absolute top-3 right-3 p-2 bg-[#111622] hover:bg-white/[0.1] text-white rounded-full transition-colors cursor-pointer"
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
        <div className="flex items-center justify-center min-h-[500px] text-zinc-400">
          <GymLoader size="lg" label="Initializing chat portal..." />
        </div>
      }
    >
      <ChatContent />
    </Suspense>
  );
}
