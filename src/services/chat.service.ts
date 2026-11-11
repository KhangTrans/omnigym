import { api } from "@/lib/api-client";

export interface ChatPartner {
  id: string;
  name: string;
  avatar: string | null;
  role: "CUSTOMER" | "TRAINER";
  code?: string;
  specialization?: string | null;
}

export interface ConversationItem {
  partnerId: string;
  partnerName: string;
  partnerAvatar: string | null;
  partnerCode?: string;
  partnerRole: "CUSTOMER" | "TRAINER";
  specialization?: string | null;
  lastMessage: string | null;
  lastMessageTime: string | null;
  unreadCount: number;
  canChat?: boolean;
  isReadOnly?: boolean;
  packageStatus?: "ACTIVE" | "EXPIRED" | "NO_PACKAGE" | "NO_REMAINING_SESSIONS";
}

export interface ChatMessageItem {
  id: string;
  cusId: string;
  trnId: string;
  senderType: "CUSTOMER" | "TRAINER";
  content: string;
  attachmentUrl: string | null;
  isRead: boolean;
  sentAt: string;
  isMe: boolean;
  senderId?: string;
  receiverId?: string;
}

export interface ChatHistoryResponse {
  partner: ChatPartner;
  messages: ChatMessageItem[];
  canChat?: boolean;
  isReadOnly?: boolean;
  packageInfo?: {
    id?: string;
    endDate?: string | null;
    remainingSessions?: number;
    status?: string | null;
    reason?: "ACTIVE" | "EXPIRED" | "NO_PACKAGE" | "NO_REMAINING_SESSIONS";
  };
}

export const chatService = {
  /**
   * Lấy danh sách cuộc trò chuyện của người dùng hiện tại
   */
  async getConversations(): Promise<ConversationItem[]> {
    return api.get<ConversationItem[]>("/api/chat/conversations");
  },

  /**
   * Lấy tổng số lượng tin nhắn chưa đọc
   */
  async getUnreadCount(): Promise<{ unreadCount: number }> {
    return api.get<{ unreadCount: number }>("/api/chat/unread-count");
  },

  /**
   * Lấy chi tiết lịch sử tin nhắn với đối tác
   */
  async getMessages(partnerId: string, limit = 100): Promise<ChatHistoryResponse> {
    return api.get<ChatHistoryResponse>(`/api/chat/messages/${partnerId}`, {
      params: { limit },
    });
  },

  /**
   * Gửi tin nhắn mới
   */
  async sendMessage(payload: {
    partnerId?: string;
    receiverId?: string;
    content?: string;
    attachmentUrl?: string;
  }): Promise<ChatMessageItem> {
    const finalPayload = {
      partnerId: payload.partnerId || payload.receiverId || "",
      content: payload.content,
      attachmentUrl: payload.attachmentUrl,
    };
    return api.post<ChatMessageItem>("/api/chat/send", finalPayload);
  },

  /**
   * Đánh dấu các tin nhắn từ đối tác là đã đọc
   */
  async markAsRead(partnerId: string): Promise<{ updatedCount: number }> {
    return api.patch<{ updatedCount: number }>(`/api/chat/mark-read/${partnerId}`);
  },

  /**
   * Tải tệp đính kèm hoặc hình ảnh lên Cloudinary
   */
  async uploadAttachment(fileData: string | File): Promise<{ secureUrl: string; url: string }> {
    let payloadStr = "";
    if (typeof fileData === "string") {
      payloadStr = fileData;
    } else {
      payloadStr = await new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result as string);
        reader.onerror = reject;
        reader.readAsDataURL(fileData);
      });
    }
    const res = await api.post<{ secureUrl: string; url?: string }>("/api/chat/upload-attachment", {
      fileData: payloadStr,
    });
    return {
      secureUrl: res.secureUrl,
      url: res.url || res.secureUrl,
    };
  },
};
