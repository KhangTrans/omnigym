"use client";

import React, { useState, useEffect, useRef, useCallback } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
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
  MessageSquare,
  ExternalLink,
  ArrowLeft,
  Lock,
} from "lucide-react";
import {
  chatService,
  ConversationItem,
  ChatMessageItem,
  ChatPartner,
} from "@/services/chat.service";
import { GymLoader } from "@/components/ui/gym-loader";
import { getChatSocket, getNotificationSocket } from "@/lib/socket";
import { updateGlobalUnreadChatCount } from "@/hooks/useUnreadChatCount";
import { useAuth } from "@/app/AuthProvider";

const HEALTH_ASSESSMENT_PROMPT =
  "Hi! Please complete your initial Health Assessment in your profile so I can review your goals and start scheduling your training sessions.";

export function TrainerChat() {
  const { user } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const partnerIdParam = searchParams.get("partnerId");
  const promptParam = searchParams.get("prompt");
  const [conversations, setConversations] = useState<ConversationItem[]>([]);
  const [activePartnerId, setActivePartnerId] = useState<string>(partnerIdParam || "");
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
  const autoSentPromptRef = useRef<string | null>(null);

  // 1. Load trainer conversations list
  const loadConversations = useCallback(async () => {
    try {
      setIsLoadingConversations(true);
      const list = await chatService.getConversations();
      setConversations(list);
      setActivePartnerId((current) => {
        if (partnerIdParam) return partnerIdParam;
        if (current) return current;
        if (typeof window !== "undefined" && window.innerWidth >= 640) {
          return list.length > 0 ? list[0].partnerId : "";
        }
        return "";
      });
    } catch (err) {
      console.error("Error loading client conversations:", err);
    } finally {
      setIsLoadingConversations(false);
    }
  }, [partnerIdParam]);

  useEffect(() => {
    loadConversations();
  }, [loadConversations]);

  // 2. Load message history when activePartnerId changes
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

      // Reset unread count for this partner in local state and emit global sync event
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
      console.error(`Error loading messages with partner ${partnerId}:`, err);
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

  useEffect(() => {
    if (partnerIdParam && partnerIdParam !== activePartnerId) {
      setActivePartnerId(partnerIdParam);
    }
  }, [partnerIdParam, activePartnerId]);

  // Auto-send prompt message when navigated from Health Assessment Pending banner
  useEffect(() => {
    if (
      !partnerIdParam ||
      promptParam !== "health_assessment" ||
      activePartnerId !== partnerIdParam ||
      isLoadingMessages ||
      !canChat ||
      isReadOnly
    ) {
      return;
    }

    const sendKey = `${partnerIdParam}:${promptParam}`;
    if (autoSentPromptRef.current === sendKey) return;
    autoSentPromptRef.current = sendKey;

    (async () => {
      try {
        const newMsg = await chatService.sendMessage({
          partnerId: partnerIdParam,
          content: HEALTH_ASSESSMENT_PROMPT,
        });
        setMessages((prev) => {
          if (prev.some((m) => m.id === newMsg.id)) return prev;
          return [...prev, { ...newMsg, isMe: true }];
        });
        setConversations((prev) =>
          prev.map((c) =>
            c.partnerId === partnerIdParam
              ? {
                  ...c,
                  lastMessage: HEALTH_ASSESSMENT_PROMPT,
                  lastMessageTime: new Date().toISOString(),
                }
              : c
          )
        );
      } catch (err) {
        console.error("Failed to auto-send health assessment prompt:", err);
      } finally {
        router.replace(`/trainer/chat?partnerId=${encodeURIComponent(partnerIdParam)}`);
      }
    })();
  }, [
    partnerIdParam,
    promptParam,
    activePartnerId,
    isLoadingMessages,
    canChat,
    isReadOnly,
    router,
  ]);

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

  // Auto-scroll on new messages inside message container
  useEffect(() => {
    if (messagesContainerRef.current) {
      messagesContainerRef.current.scrollTop =
        messagesContainerRef.current.scrollHeight;
    }
  }, [messages, isPartnerTyping]);

  // 4. WebSocket connection
  useEffect(() => {
    const socket = getChatSocket();
    if (!socket || !activePartnerId) return;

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
        msg.cusId === currentPartnerId ||
        msg.trnId === currentPartnerId ||
        (activePartnerRef.current && (msg.cusId === activePartnerRef.current.id || msg.trnId === activePartnerRef.current.id));

      if (isRelated) {
        setMessages((prev) => {
          if (prev.some((m) => m.id === msg.id)) return prev;
          const isMe = msg.senderType === "TRAINER";
          return [...prev, { ...msg, isMe }];
        });

        if (msg.senderType === "CUSTOMER") {
          socket.emit("mark_read", { partnerId: currentPartnerId });
          chatService.markAsRead(currentPartnerId).catch(() => {});
        }
      }

      const isDuplicate = processedMsgIdsRef.current.has(msg.id);
      processedMsgIdsRef.current.add(msg.id);

      setConversations((prev) => {
        const next = prev.map((c) =>
          c.partnerId === msg.cusId || c.partnerId === msg.trnId
            ? {
                ...c,
                lastMessage: msg.content || "Sent an attachment",
                lastMessageTime: msg.sentAt,
                unreadCount:
                  c.partnerId === currentPartnerId
                    ? 0
                    : !isDuplicate && msg.senderType !== "TRAINER"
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
  }, [activePartnerId, loadMessages]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      alert("File size exceeds the 5MB allowed limit.");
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

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!inputText.trim() && !filePreview) || isSending || !activePartnerId) {
      return;
    }

    try {
      setIsSending(true);
      let attachmentUrl: string | undefined = undefined;

      if (filePreview) {
        setIsUploading(true);
        const uploadRes = await chatService.uploadAttachment(filePreview);
        attachmentUrl = uploadRes.secureUrl;
        setIsUploading(false);
      }

      const textToSend = inputText.trim();
      const newMsg = await chatService.sendMessage({
        partnerId: activePartnerId,
        content: textToSend,
        attachmentUrl,
      });

      setMessages((prev) => {
        if (prev.some((m) => m.id === newMsg.id)) return prev;
        return [...prev, { ...newMsg, isMe: true }];
      });

      const socket = getChatSocket();
      if (socket) {
        socket.emit("typing", { partnerId: activePartnerId, isTyping: false });
      }

      setInputText("");
      removeSelectedFile();

      setConversations((prev) =>
        prev.map((c) =>
          c.partnerId === activePartnerId
            ? {
                ...c,
                lastMessage: textToSend || "Sent an attachment",
                lastMessageTime: new Date().toISOString(),
              }
            : c
        )
      );
    } catch (err: any) {
      console.error("Failed to send message:", err);
      alert(err.message || "Unable to send message. Please try again.");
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

  useEffect(() => {
    window.dispatchEvent(new CustomEvent("chat:unread_updated", { detail: totalUnread }));
  }, [totalUnread]);

  return (
    <>
      <div className="card-surface h-[calc(100dvh-8.5rem)] lg:h-[calc(100dvh-6rem)] rounded-2xl border border-white/[0.08] bg-[#111622] shadow-xs overflow-hidden flex flex-col sm:flex-row">
        {/* Left Conversations Sidebar */}
        <div
          className={`w-full sm:w-80 md:w-88 lg:w-96 border-b sm:border-b-0 sm:border-r border-white/[0.08] flex flex-col bg-[#090d14] shrink-0 h-full min-h-0 ${
            activePartnerId ? "hidden sm:flex" : "flex"
          }`}
        >
          {/* Header */}
          <div className="p-4 border-b border-white/[0.07] flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-emerald-500/10 text-emerald-400">
                <MessageSquare className="w-4 h-4" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-white">
                    My Clients
                  </h2>
                  {totalUnread > 0 && (
                    <span className="min-w-[20px] h-5 px-1.5 bg-red-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center tabular-nums">
                      {totalUnread > 5 ? "5+" : totalUnread}
                    </span>
                  )}
                </div>
              </div>
            </div>
            <button
              onClick={loadConversations}
              title="Refresh list"
              className="p-1.5 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Search box */}
          <div className="p-3 border-b border-zinc-800/60">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500" />
              <input
                type="text"
                placeholder="Search by client name..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 bg-[#172033] border border-zinc-800 focus:border-emerald-500/50 rounded-xl text-xs text-zinc-200 placeholder-zinc-500 focus:outline-none transition-colors"
              />
            </div>
          </div>

          {/* Conversations list */}
          <div className="flex-1 overflow-y-auto p-2 space-y-1">
            {isLoadingConversations ? (
              <div className="flex flex-col items-center justify-center h-40 text-zinc-400">
                <GymLoader size="md" label="Loading clients list..." />
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="text-center py-10 px-4 text-zinc-500 text-xs">
                No clients found.
              </div>
            ) : (
              filteredConversations.map((c) => {
                const isActive = c.partnerId === activePartnerId;
                const initials =
                  c.partnerName
                    .split(" ")
                    .filter(Boolean)
                    .slice(-2)
                    .map((n) => n[0])
                    .join("")
                    .toUpperCase() || "CL";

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
                        <div className="w-11 h-11 rounded-full bg-zinc-800 border border-white/[0.08] flex items-center justify-center text-white text-xs font-semibold">
                          {initials}
                        </div>
                      )}
                      <span className="absolute bottom-0 right-0 w-3 h-3 border-2 border-[#090d14] rounded-full bg-emerald-500" />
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
                            {new Date(c.lastMessageTime).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </span>
                        )}
                      </div>
                      {c.partnerCode && (
                        <p className="text-[9px] text-emerald-400 font-bold uppercase tracking-wider truncate mt-0.5">
                          {c.partnerCode}
                        </p>
                      )}
                      <p
                        className={`text-[11px] truncate mt-1 ${
                          c.unreadCount > 0
                            ? "text-zinc-100 font-semibold"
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

        {/* Chat Main Screen */}
        <div
          className={`flex-1 flex flex-col bg-[#090d14] relative min-w-0 h-full min-h-0 ${
            !activePartnerId ? "hidden sm:flex" : "flex"
          }`}
        >
          {activePartner ? (
            <>
              {/* Header */}
              <div className="p-3.5 px-3 md:px-5 border-b border-white/[0.08] bg-[#111622] flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2 min-w-0">
                  <button
                    type="button"
                    onClick={() => setActivePartnerId("")}
                    className="sm:hidden p-1.5 -ml-1 text-zinc-400 hover:text-white rounded-lg hover:bg-white/[0.06] transition-colors cursor-pointer shrink-0"
                    title="Back to clients list"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <Link
                    href={`/trainer/customers/${activePartner.id}`}
                    className="flex items-center gap-3 group select-none hover:opacity-95 transition-all p-1 -m-1 rounded-lg hover:bg-white/[0.04] min-w-0"
                    title="Click to view client health profile and metrics"
                  >
                  <div className="relative">
                    {activePartner.avatar ? (
                      <img
                        src={activePartner.avatar}
                        alt={activePartner.name}
                        className="w-10 h-10 rounded-full object-cover border border-white/[0.1] group-hover:border-emerald-400/50 transition-all"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-zinc-800 border border-white/[0.08] flex items-center justify-center text-white text-xs font-semibold group-hover:border-emerald-400/50 transition-all">
                        {activePartner.name.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                    <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-2 border-[#111622] rounded-full bg-emerald-500" />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-white flex items-center gap-1.5 group-hover:text-emerald-400 transition-colors">
                      {activePartner.name}
                      <span className="text-[10px] bg-emerald-500/10 text-emerald-400 font-medium px-1.5 py-0.5 rounded border border-emerald-500/20">
                        {activePartner.code || "CLIENT"}
                      </span>
                      {isReadOnly && (
                        <span className="text-[9px] bg-amber-500/15 text-amber-300 font-medium px-2 py-0.5 rounded-full border border-amber-500/30 flex items-center gap-1">
                          <Lock className="w-2.5 h-2.5" />
                          Read-Only Mode
                        </span>
                      )}
                      <ExternalLink className="w-3 h-3 text-zinc-500 group-hover:text-emerald-400 transition-colors ml-0.5" />
                    </h3>
                    <p className="text-[10px] text-emerald-400/90 font-medium flex items-center gap-1.5 mt-0.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                      Online • Ready to assist
                    </p>
                  </div>
                </Link>
              </div>

              <Link
                  href={`/trainer/customers/${activePartner.id}`}
                  className="px-3 py-1.5 bg-[#090d14] hover:bg-white/[0.06] text-zinc-300 hover:text-white rounded-lg border border-white/[0.08] transition-all flex items-center gap-1.5 text-xs font-medium"
                  title="View client health profile and metrics"
                >
                  <User className="w-3.5 h-3.5 text-emerald-400" />
                  <span className="hidden sm:inline text-[11px]">Client Profile</span>
                </Link>
              </div>

              {/* Messages Stream */}
              <div
                ref={messagesContainerRef}
                className="flex-1 overflow-y-auto min-h-0 p-4 md:p-6 space-y-4 bg-[#090d14]"
              >
                {isLoadingMessages ? (
                  <div className="flex flex-col items-center justify-center h-48 text-zinc-400">
                    <GymLoader size="md" label="Loading messages..." />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-48 text-center text-zinc-500 text-xs space-y-2">
                    <div className="w-10 h-10 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-400 mb-1">
                    </div>
                    <p className="font-semibold text-zinc-300">
                      No conversation history with {activePartner.name} yet.
                    </p>
                    <p className="text-xs max-w-sm text-zinc-500 leading-relaxed">
                      You can send a welcome message, coordinate training schedules, or advise on nutrition plans.
                    </p>
                  </div>
                ) : (
                  messages.map((m, index) => {
                    const isMe = m.isMe;
                    return (
                      <div
                        key={`${m.id || "msg"}-${index}`}
                        className={`flex gap-2.5 max-w-[80%] ${
                          isMe ? "ml-auto flex-row-reverse" : "mr-auto"
                        }`}
                      >
                        {!isMe && (
                          <div className="w-7 h-7 rounded-full bg-zinc-800 border border-white/[0.08] flex items-center justify-center text-white text-[10px] font-semibold shrink-0">
                            {activePartner.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}

                        <div className="space-y-1">
                          <div
                            className={`px-4 py-2.5 rounded-2xl text-xs leading-relaxed ${
                              isMe
                                ? "bg-emerald-500 text-zinc-950 font-semibold rounded-tr-none shadow-xs"
                                : "bg-[#111622] text-zinc-200 border border-white/[0.08] rounded-tl-none"
                            }`}
                          >
                            {m.attachmentUrl && (
                              <div className="mb-2">
                                <img
                                  src={m.attachmentUrl}
                                  alt="Attachment"
                                  onClick={() => setPreviewModalImg(m.attachmentUrl)}
                                  className="max-h-60 rounded-lg object-cover cursor-pointer hover:opacity-90 transition-opacity border border-white/[0.08]"
                                />
                              </div>
                            )}
                            {m.content && <p className="whitespace-pre-wrap">{m.content}</p>}
                          </div>

                          <div
                            className={`text-[9px] text-zinc-400 font-medium tabular-nums flex items-center gap-1.5 ${
                              isMe ? "justify-end" : "justify-start"
                            }`}
                          >
                            <span>
                              {new Date(m.sentAt).toLocaleTimeString("en-US", {
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </span>
                            {isMe && (
                              <span title={m.isRead ? "Read" : "Delivered"}>
                                {m.isRead ? (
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
                    <div className="w-7 h-7 rounded-full bg-zinc-800 border border-white/[0.08] flex items-center justify-center text-white text-[10px] font-semibold shrink-0">
                      {activePartner.name.slice(0, 2).toUpperCase()}
                    </div>
                    <div className="bg-[#111622] border border-white/[0.08] px-4 py-3 rounded-2xl rounded-tl-none flex items-center gap-1.5">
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

              {/* Attachment Preview */}
              {filePreview && (
                <div className="px-4 py-2 border-t border-white/[0.08] bg-[#111622] flex items-center gap-3">
                  <div className="relative">
                    <img
                      src={filePreview}
                      alt="Preview"
                      className="w-14 h-14 rounded-lg object-cover border border-white/[0.08]"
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
                    <p className="text-[10px] text-zinc-500 tabular-nums">
                      {selectedFile && (selectedFile.size / 1024).toFixed(1)} KB • Ready to send
                    </p>
                  </div>
                </div>
              )}

              {/* Input Bar or Read-Only Notice (BR-115) */}
              {isReadOnly ? (
                <div className="p-4 border-t border-white/[0.08] bg-[#111622]/95 backdrop-blur-xs flex items-center gap-3 text-xs shrink-0 z-10 text-zinc-300">
                  <div className="w-9 h-9 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center shrink-0">
                    <Lock className="w-4 h-4 text-amber-400" />
                  </div>
                  <div>
                    <p className="font-semibold text-zinc-200">
                      Member package has expired or exhausted all sessions (Read-Only Mode)
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5 leading-relaxed">
                      Conversation history is securely preserved for review. Messaging is locked until the member renews or activates a new package.
                    </p>
                  </div>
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
                    className="p-2.5 text-zinc-400 hover:text-emerald-400 rounded-lg hover:bg-white/[0.04] transition-colors"
                  >
                    <Paperclip className="w-4 h-4" />
                  </button>

                  <input
                    type="text"
                    placeholder={`Type a message to ${activePartner.name}...`}
                    value={inputText}
                    onChange={handleInputChange}
                    className="flex-1 px-4 py-2 bg-[#090d14] border border-white/[0.08] focus:border-white/20 rounded-lg text-xs text-white placeholder-zinc-500 focus:outline-none transition-colors"
                  />

                  <button
                    type="submit"
                    disabled={(!inputText.trim() && !filePreview) || isSending}
                    className="p-2.5 bg-emerald-500 hover:bg-emerald-400 text-zinc-950 disabled:opacity-40 disabled:pointer-events-none rounded-lg font-bold transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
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
            <div className="flex-1 flex flex-col items-center justify-center text-zinc-500 p-8 text-center bg-[#090d14]">
              <User className="w-12 h-12 text-zinc-600 mb-3" />
              <h3 className="text-sm font-semibold text-zinc-300">No Conversation Selected</h3>
              <p className="text-xs text-zinc-500 mt-1 max-w-sm">
                Please select a client from the list on the left to start discussing training and nutrition plans.
              </p>
            </div>
          )}
        </div>
      </div>

      {previewModalImg && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setPreviewModalImg(null)}
        >
          <div className="relative max-w-3xl max-h-[90vh]">
            <img
              src={previewModalImg}
              alt="Preview image"
              className="rounded-xl max-h-[85vh] object-contain border border-white/[0.08] shadow-2xl"
            />
            <button
              onClick={() => setPreviewModalImg(null)}
              className="absolute top-3 right-3 p-2 bg-[#111622] hover:bg-white/[0.06] border border-white/[0.08] text-white rounded-lg transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
