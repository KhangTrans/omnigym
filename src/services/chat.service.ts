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
}

export interface ChatHistoryResponse {
  partner: ChatPartner;
  messages: ChatMessageItem[];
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
  async getMessages(partnerId: string, limit = 50): Promise<ChatHistoryResponse> {
    return api.get<ChatHistoryResponse>(`/api/chat/messages/${partnerId}`, {
      params: { limit },
    });
  },

  /**
   * Gửi tin nhắn mới
   */
  async sendMessage(payload: {
    partnerId: string;
    content?: string;
    attachmentUrl?: string;
  }): Promise<ChatMessageItem> {
    return api.post<ChatMessageItem>("/api/chat/send", payload);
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
  async uploadAttachment(fileData: string): Promise<{ secureUrl: string }> {
    return api.post<{ secureUrl: string }>("/api/chat/upload-attachment", {
      fileData,
    });
  },
};
